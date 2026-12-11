import * as Sentry from '@sentry/nextjs';
import { IGNORED_SENTRY_ERRORS, scrubSentryBreadcrumb, scrubSentryEvent } from './scrub';

/**
 * DSN Sentry bukan rahasia: hanya kunci write-only untuk mengirim event.
 * Fallback dipakai agar build/deploy tanpa env tetap terhubung ke project yang
 * sama; nilai dapat ditimpa lewat `SENTRY_DSN` / `NEXT_PUBLIC_SENTRY_DSN`.
 */
const FALLBACK_DSN =
  'https://c54addc39ee48ee8d5cbbd083815bd84@o4512543254577152.ingest.us.sentry.io/4512543267160064';

/**
 * Opsi init tunggal untuk server, edge, dan client.
 *
 * `dataCollection` mematikan koleksi yang bisa memuat data pasien sebelum event
 * dibuat. `beforeSend`/`beforeBreadcrumb` menjadi lapisan kedua untuk query
 * string, header, dan nilai pada extra/contexts/tags.
 */
export function getSentryOptions(): Parameters<typeof Sentry.init>[0] {
  return {
    dsn: process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN ?? FALLBACK_DSN,
    environment: process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ?? process.env.NODE_ENV,
    // Tracing sampel rendah; URL sudah dinormalisasi oleh scrubber.
    tracesSampleRate: Number(process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE ?? 0.1),
    dataCollection: {
      userInfo: false,
      httpBodies: [],
      databaseQueryData: false,
      stackFrameVariables: false,
      cookies: false,
      urlQueryParams: false,
      httpHeaders: false,
    },
    ignoreErrors: IGNORED_SENTRY_ERRORS,
    beforeSend: (event) => scrubSentryEvent(event),
    beforeBreadcrumb: (breadcrumb) => scrubSentryBreadcrumb(breadcrumb),
  };
}
