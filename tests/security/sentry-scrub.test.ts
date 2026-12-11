import { describe, expect, it } from 'vitest';
import {
  IGNORED_SENTRY_ERRORS,
  redactText,
  scrubSentryBreadcrumb,
  scrubSentryEvent,
  stripQueryString,
} from '@/lib/monitoring/scrub';

describe('Sentry scrubber', () => {
  it('membuang query string dan hash dari URL', () => {
    expect(stripQueryString('https://hafta.test/dashboard/search?q=Ahmad&nik=123')).toBe(
      'https://hafta.test/dashboard/search',
    );
    expect(stripQueryString('/dashboard/patients/abc#section')).toBe('/dashboard/patients/abc');
    expect(stripQueryString(undefined)).toBeUndefined();
  });

  it('meredaksi email, telepon, dan NIK pada teks bebas', () => {
    expect(redactText('Hubungi ahmad@example.com / 081234567890 / 3171234567890001')).toBe(
      'Hubungi [email] / [telepon] / [nik]',
    );
  });

  it('menghapus user, cookie, body, dan header sensitif dari event', () => {
    const event = scrubSentryEvent({
      user: { id: 'u1', email: 'pasien@example.com' },
      message: 'Pasien Ahmad (081234567890) gagal disimpan',
      transaction: '/dashboard/patients/abc?tab=progress',
      request: {
        url: 'https://hafta.test/api/documents/abc?token=rahasia',
        query_string: 'token=rahasia',
        data: { fullName: 'Ahmad' },
        cookies: { 'better-auth.session_token': 'abc' },
        headers: {
          authorization: 'Bearer abc',
          cookie: 'session=abc',
          'user-agent': 'Playwright/1.0',
        },
      },
      extra: { patientName: 'Ahmad', complaint: 'nyeri lutut', safe: 'ok' },
      contexts: { patient: { email: 'pasien@example.com' } },
      tags: { route: '/dashboard', patientId: 'abc' },
      breadcrumbs: [
        { category: 'console', message: 'Ahmad diagnosis' },
        { category: 'http', message: 'GET /api/patients?q=Ahmad', data: { url: '/x?y=1' } },
      ],
    });

    expect(event.user).toBeUndefined();
    expect(event.message).toBe('Pasien Ahmad ([telepon]) gagal disimpan');
    expect(event.transaction).toBe('/dashboard/patients/abc');
    expect(event.request).toEqual({
      url: 'https://hafta.test/api/documents/abc',
      headers: { 'user-agent': 'Playwright/1.0' },
    });
    expect(event.extra).toEqual({ patientName: '[redacted]', complaint: '[redacted]', safe: 'ok' });
    expect(event.contexts).toEqual({ patient: '[redacted]' });
    expect(event.tags).toEqual({ route: '/dashboard', patientId: '[redacted]' });
    expect(event.breadcrumbs).toHaveLength(1);
    expect(event.breadcrumbs?.[0]?.message).toBe('GET /api/patients');
  });

  it('meredaksi nilai exception dan logentry', () => {
    const event = scrubSentryEvent({
      exception: {
        values: [
          {
            type: 'Error',
            value: 'Gagal menyimpan ahmad@example.com 081234567890 dari /api/patients?q=Ahmad',
          },
        ],
      },
      logentry: { message: 'Kirim email ke ahmad@example.com' },
    });

    expect(event.exception?.values?.[0]?.value).toBe(
      'Gagal menyimpan [email] [telepon] dari /api/patients',
    );
    expect(event.logentry?.message).toBe('Kirim email ke [email]');
  });

  it('membuang breadcrumb console', () => {
    expect(scrubSentryBreadcrumb({ category: 'console', message: 'debug' })).toBeNull();
    expect(scrubSentryBreadcrumb({ category: 'navigation', message: '/dashboard' })).toEqual({
      category: 'navigation',
      message: '/dashboard',
    });
  });

  it('mengabaikan error alur normal', () => {
    const messages = ['NEXT_REDIRECT', 'Verifikasi email Anda sebelum melakukan operasi ini.'];
    for (const message of messages) {
      expect(
        IGNORED_SENTRY_ERRORS.some((pattern) =>
          typeof pattern === 'string' ? message.includes(pattern) : pattern.test(message),
        ),
      ).toBe(true);
    }
  });
});
