/**
 * Redaksi event Sentry untuk aplikasi klinik.
 *
 * Aturan proyek melarang pengiriman data pasien ke layanan eksternal. SDK Sentry
 * sudah mematikan koleksi user, body HTTP, data query database, dan variabel
 * stack frame lewat `dataCollection`. Modul ini menutup celah yang tersisa:
 * query string pada URL, header/cookie request, breadcrumb console, serta nilai
 * pada `extra`, `contexts`, dan `tags` yang berpotensi memuat identitas pasien.
 */

const SENSITIVE_KEY =
  /(name|nama|email|surel|phone|telepon|telp|whatsapp|address|alamat|nik|birth|lahir|diagnos|complain|keluhan|symptom|gejala|note|catatan|record|pasien|patient|medical|medis|password|token|secret|cookie|authorization|session|consent|document|dokumen)/i;

const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE_PATTERN = /(?:\+?62|0)8\d{7,12}/g;
const NIK_PATTERN = /\b\d{16}\b/g;

const SAFE_HEADERS = ['user-agent', 'content-type', 'accept-language', 'accept'];

const MAX_DEPTH = 6;

export function redactText(value: string): string {
  return value
    .replace(EMAIL_PATTERN, '[email]')
    .replace(PHONE_PATTERN, '[telepon]')
    .replace(NIK_PATTERN, '[nik]');
}

export function stripQueryString(url: string | undefined): string | undefined {
  if (!url) return url;
  const queryIndex = url.indexOf('?');
  const hashIndex = url.indexOf('#');
  const cut = [queryIndex, hashIndex].filter((index) => index >= 0);
  if (cut.length === 0) return url;
  return url.slice(0, Math.min(...cut));
}

/**
 * Menghapus query string pada URL/path yang tertanam di teks bebas, mis.
 * breadcrumb "GET /api/patients?q=Ahmad" menjadi "GET /api/patients".
 */
export function stripQueryInText(value: string): string {
  return value.replace(/((?:https?:\/\/|\/)[^\s?#]*)\?[^\s#]*/g, '$1');
}

function scrubValue(value: unknown, depth = 0): unknown {
  if (depth > MAX_DEPTH) return '[dibatasi]';
  if (typeof value === 'string') return redactText(value);
  if (Array.isArray(value)) return value.map((item) => scrubValue(item, depth + 1));
  if (value && typeof value === 'object') return scrubRecord(value as Record<string, unknown>, depth + 1);
  return value;
}

function scrubRecord(record: Record<string, unknown>, depth = 0): Record<string, unknown> {
  if (depth > MAX_DEPTH) return { redacted: '[dibatasi]' };
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(record)) {
    result[key] = SENSITIVE_KEY.test(key) ? '[redacted]' : scrubValue(value, depth + 1);
  }
  return result;
}

type PlainEvent = {
  message?: string;
  user?: unknown;
  tags?: Record<string, unknown>;
  extra?: Record<string, unknown>;
  contexts?: Record<string, unknown>;
  exception?: {
    values?: Array<{ type?: string; value?: string }>;
  };
  logentry?: {
    message?: string;
    params?: unknown[];
  };
  request?: {
    url?: string;
    query_string?: unknown;
    data?: unknown;
    cookies?: unknown;
    headers?: Record<string, string>;
  };
  breadcrumbs?: Array<{
    category?: string;
    message?: string;
    data?: Record<string, unknown>;
  }>;
  transaction?: string;
};

/**
 * Membersihkan event sebelum dikirim. Dipakai untuk `beforeSend` dan
 * `beforeSendTransaction`.
 */
export function scrubSentryEvent<T extends PlainEvent>(event: T): T {
  delete event.user;

  if (event.request) {
    const headers = event.request.headers ?? {};
    const safeHeaders: Record<string, string> = {};
    for (const [key, value] of Object.entries(headers)) {
      if (SAFE_HEADERS.includes(key.toLowerCase())) safeHeaders[key] = redactText(value);
    }
    event.request = {
      url: stripQueryString(event.request.url),
      headers: safeHeaders,
    };
  }

  if (event.message) event.message = redactText(event.message);

  // Nilai exception menjadi judul issue di Sentry, jadi wajib diredaksi di sini.
  if (event.exception?.values) {
    event.exception.values = event.exception.values.map((value) => ({
      ...value,
      value: value.value ? stripQueryInText(redactText(value.value)) : value.value,
    }));
  }

  if (event.logentry) {
    event.logentry = {
      ...event.logentry,
      message: event.logentry.message
        ? stripQueryInText(redactText(event.logentry.message))
        : event.logentry.message,
    };
  }

  if (event.transaction) event.transaction = stripQueryString(event.transaction);
  if (event.tags) event.tags = scrubRecord(event.tags);
  if (event.extra) event.extra = scrubRecord(event.extra);
  if (event.contexts) event.contexts = scrubRecord(event.contexts);

  if (event.breadcrumbs) {
    event.breadcrumbs = event.breadcrumbs
      .map((breadcrumb) => scrubSentryBreadcrumb(breadcrumb))
      .filter((breadcrumb) => breadcrumb !== null);
  }

  return event;
}

/**
 * Membersihkan satu breadcrumb. Breadcrumb `console` dibuang karena dapat
 * memuat isi rekam atau data pasien yang dicetak ke log.
 */
export function scrubSentryBreadcrumb<
  B extends { category?: string; message?: string; data?: Record<string, unknown> },
>(breadcrumb: B): B | null {
  if (breadcrumb.category === 'console') return null;
  return {
    ...breadcrumb,
    message: breadcrumb.message
      ? stripQueryInText(redactText(breadcrumb.message))
      : breadcrumb.message,
    data: breadcrumb.data ? scrubRecord(breadcrumb.data) : breadcrumb.data,
  };
}

/**
 * Error yang memang bagian dari alur normal (redirect, 403 kebijakan, sesi
 * berakhir) tidak perlu masuk ke antrean insiden.
 */
export const IGNORED_SENTRY_ERRORS: Array<string | RegExp> = [
  'NEXT_REDIRECT',
  'NEXT_NOT_FOUND',
  'NEXT_HTTP_ERROR_FALLBACK',
  /Verifikasi email Anda/,
  /Aktifkan autentikasi dua faktor/,
  /^UnauthenticatedError/,
  /^ForbiddenError/,
];
