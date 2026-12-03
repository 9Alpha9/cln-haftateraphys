import { describe, expect, it } from 'vitest';
import {
  buildIncidentStatusHref,
  createIncidentReference,
  getErrorInfo,
  normalizeErrorCode,
  normalizeIncidentReference,
  parseIncidentTimestamp,
  resolveErrorOrigin,
  resolveIncidentBackTarget,
} from '@/lib/error-catalog';
import { isSafeInternalPath } from '@/lib/security/internal-path';
import {
  canAccessDashboardPath,
  isKnownDashboardPath,
} from '@/lib/permissions/dashboard-routes';

describe('isSafeInternalPath', () => {
  it.each([
    ['/dashboard', true],
    ['/dashboard/progress?tab=2', true],
    ['/', true],
    ['', false],
    [null, false],
    ['https://evil.example', false],
    ['//evil.example', false],
    ['/\\evil.example', false],
    ['/%5Cevil.example', false],
    ['/%2F%2Fevil.example', false],
    ['/dashboard\nLocation: https://evil.example', false],
    ['/dashboard with space', false],
  ])('%s -> %s', (value, expected) => {
    expect(isSafeInternalPath(value)).toBe(expected);
  });
});

describe('resolveIncidentBackTarget', () => {
  it('keeps public recovery inside public context', () => {
    expect(resolveIncidentBackTarget({ from: '/kontak', origin: 'public' })).toBe('/kontak');
    expect(resolveIncidentBackTarget({ from: '/dashboard/progress', origin: 'public' })).toBe('/');
    expect(resolveIncidentBackTarget({ from: '//evil.example', origin: 'public' })).toBe('/');
    expect(resolveIncidentBackTarget({ from: '/status?code=500', origin: 'public' })).toBe('/');
  });

  it('keeps dashboard recovery inside dashboard context', () => {
    expect(resolveIncidentBackTarget({ from: '/dashboard/progress', origin: 'dashboard' })).toBe(
      '/dashboard/progress',
    );
    expect(resolveIncidentBackTarget({ from: '/kontak', origin: 'dashboard' })).toBe('/dashboard');
    expect(
      resolveIncidentBackTarget({ from: '/dashboard/forbidden', origin: 'dashboard' }),
    ).toBe('/dashboard');
    expect(resolveIncidentBackTarget({ from: null, origin: 'dashboard' })).toBe('/dashboard');
  });
});

describe('buildIncidentStatusHref', () => {
  it('builds a dashboard status link in dashboard context', () => {
    const href = buildIncidentStatusHref({
      code: 500,
      origin: 'dashboard',
      reference: 'HF-500-ABCD1234',
      from: '/dashboard/progress',
    });
    expect(href).toBe(
      '/dashboard/status?code=500&ref=HF-500-ABCD1234&from=%2Fdashboard%2Fprogress',
    );
  });

  it('drops unsafe from values and uses the public status page', () => {
    const href = buildIncidentStatusHref({ code: 403, origin: 'public', from: '//evil.example' });
    expect(href).toBe('/status?code=403');
  });
});

describe('incident reference', () => {
  it('derives a stable reference from the server digest', () => {
    expect(createIncidentReference(500, 'a7c2-b1d9')).toBe('HF-500-A7C2B1D9');
    expect(createIncidentReference(500, 'a7c2-b1d9')).toBe('HF-500-A7C2B1D9');
  });

  it('uses a deterministic seed when no digest is available', () => {
    const first = createIncidentReference(500, null, 'seed-react-id');
    const second = createIncidentReference(500, null, 'seed-react-id');
    expect(first).toBe(second);
    expect(normalizeIncidentReference(first)).toBe(first);
  });

  it('accepts only Hafta reference format from URL', () => {
    expect(normalizeIncidentReference('hf-500-abcd1234')).toBe('HF-500-ABCD1234');
    expect(normalizeIncidentReference('HF-500')).toBeNull();
    expect(normalizeIncidentReference('<script>alert(1)</script>')).toBeNull();
    expect(normalizeIncidentReference(null)).toBeNull();
  });

  it('rejects fake or stale incident timestamps', () => {
    expect(parseIncidentTimestamp('not-a-date')).toBeNull();
    expect(parseIncidentTimestamp(new Date(Date.now() + 60 * 60 * 1000).toISOString())).toBeNull();
    expect(parseIncidentTimestamp(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())).toBeNull();
    expect(parseIncidentTimestamp(new Date().toISOString())).not.toBeNull();
  });
});

describe('error catalog', () => {
  it('maps unknown codes to a safe 500', () => {
    expect(normalizeErrorCode('418')).toBe(500);
    expect(normalizeErrorCode(undefined)).toBe(500);
    expect(getErrorInfo(404).illustration).toBe('not-found');
    expect(getErrorInfo(503).illustration).toBe('maintenance');
  });

  it('resolves error context from pathname', () => {
    expect(resolveErrorOrigin('/dashboard/progress')).toBe('dashboard');
    expect(resolveErrorOrigin('/login')).toBe('auth');
    expect(resolveErrorOrigin('/layanan')).toBe('public');
    expect(resolveErrorOrigin(null)).toBe('public');
  });
});

describe('dashboard route rules for error surfaces', () => {
  it('allows the in-shell error pages for every role', () => {
    for (const role of ['SUPER_ADMIN', 'ADMIN', 'THERAPIST', 'STAFF', 'USER'] as const) {
      expect(canAccessDashboardPath(role, '/dashboard/forbidden')).toBe(true);
      expect(canAccessDashboardPath(role, '/dashboard/status')).toBe(true);
    }
  });

  it('distinguishes known routes from unknown routes', () => {
    expect(isKnownDashboardPath('/dashboard/settings')).toBe(true);
    expect(isKnownDashboardPath('/dashboard/not-a-real-page')).toBe(false);
  });
});
