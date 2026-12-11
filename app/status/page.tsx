import type { Metadata } from 'next';
import { PublicHeader } from '@/components/landing/navbar';
import { Footer } from '@/components/landing/footer';
import { IncidentReport } from '@/components/errors/incident-report';
import { ErrorViewport } from '@/components/errors/error-viewport';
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
 * Informasi kendala konteks publik/auth.
 *
 * Query string hanya dipakai sebagai referral, bukan sumber kebenaran:
 * kode dinormalisasi, referensi divalidasi formatnya, dan tujuan kembali
 * dibatasi ke path internal pada konteks yang sama.
 */
export default async function IncidentStatusPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string; ref?: string; at?: string; from?: string }>;
}) {
  const params = await searchParams;
  const code = normalizeErrorCode(params.code);
  const reference = normalizeIncidentReference(params.ref);
  const occurredAt = parseIncidentTimestamp(params.at);
  const backHref = resolveIncidentBackTarget({ from: params.from, origin: 'public' });

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <PublicHeader />

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
        <ErrorViewport context="public">
          <IncidentReport
            code={code}
            reference={reference}
            occurredAt={occurredAt}
            backHref={backHref}
          />
        </ErrorViewport>
      </main>

      <Footer />
    </div>
  );
}
