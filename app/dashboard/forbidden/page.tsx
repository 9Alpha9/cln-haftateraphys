import type { Metadata } from 'next';
import { ErrorState } from '@/components/errors/error-state';
import { ErrorViewport } from '@/components/errors/error-viewport';
import { requireSession } from '@/lib/auth/require-session';

export const metadata: Metadata = {
  title: 'Akses Ditolak',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

/**
 * 403 di dalam dashboard context.
 *
 * Dirender di dalam `app/dashboard/layout.tsx` sehingga sidebar/topbar tetap
 * tersedia, tetapi tidak membaca resource yang ditolak.
 */
export default async function DashboardForbiddenPage() {
  await requireSession({ redirectToLogin: true });

  return (
    <ErrorViewport context="dashboard">
      <ErrorState
        code={403}
        primaryAction={{ href: '/dashboard', label: 'Kembali ke dashboard' }}
        incidentAction={{ origin: 'dashboard' }}
      />
    </ErrorViewport>
  );
}
