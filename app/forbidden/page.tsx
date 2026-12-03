import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { PublicHeader } from '@/components/landing/navbar';
import { Footer } from '@/components/landing/footer';
import { ErrorState } from '@/components/errors/error-state';
import { ErrorViewport } from '@/components/errors/error-viewport';
import { isDashboardPath, isSafeInternalPath } from '@/lib/security/internal-path';

export const metadata: Metadata = {
  title: 'Akses Ditolak',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

/**
 * 403 untuk konteks publik. Bila asal permintaan adalah dashboard, pengguna
 * dikembalikan ke 403 in-shell agar sidebar/topbar tetap tersedia.
 */
export default async function ForbiddenPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const params = await searchParams;
  const headerPath = (await headers()).get('x-pathname');
  const from = isSafeInternalPath(params.from)
    ? params.from
    : isSafeInternalPath(headerPath)
      ? headerPath
      : null;

  if (from && isDashboardPath(from)) {
    redirect(`/dashboard/forbidden?from=${encodeURIComponent(from)}`);
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <PublicHeader />

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
        <ErrorViewport context="public">
          <ErrorState
            code={403}
            primaryAction={{ href: '/', label: 'Kembali ke beranda' }}
            incidentAction={{ origin: 'public' }}
          />
        </ErrorViewport>
      </main>

      <Footer />
    </div>
  );
}
