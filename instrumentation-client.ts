import * as Sentry from '@sentry/nextjs';
import { getSentryOptions } from '@/lib/monitoring/sentry-options';

Sentry.init(getSentryOptions());

// Menghubungkan transisi route App Router dengan tracing.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
