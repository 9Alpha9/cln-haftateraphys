import type { Metadata } from 'next';
import { IncidentReport } from '@/components/errors/incident-report';
import { ErrorViewport } from '@/components/errors/error-viewport';
import { requireSession } from '@/lib/auth/require-session';
import {
  normalizeErrorCode,
  normalizeIncidentReference,
  parseIncidentTimestamp,
  resolveIncidentBackTarget,
} from '@/lib/error-catalog';

export const metadata: Metadata = {
  title: 'Informasi Kendala',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

/**
 * Informasi kendala di dalam dashboard shell.
 * Fallback tujuan kembali selalu dashboard home yang diotorisasi role.
 */
export default async function DashboardIncidentStatusPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; ref?: string; at?: string; from?: string }>;
}) {
  await requireSession({ redirectToLogin: true });

  const params = await searchParams;
  const code = normalizeErrorCode(params.code);
  const reference = normalizeIncidentReference(params.ref);
  const occurredAt = parseIncidentTimestamp(params.at);
  const backHref = resolveIncidentBackTarget({ from: params.from, origin: 'dashboard' });

  return (
    <ErrorViewport context="dashboard">
      <IncidentReport
        code={code}
        reference={reference}
        occurredAt={occurredAt}
        backHref={backHref}
      />
    </ErrorViewport>
  );
}
