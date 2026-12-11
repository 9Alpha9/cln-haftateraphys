import { ErrorState } from '@/components/errors/error-state';
import { ErrorViewport } from '@/components/errors/error-viewport';

/**
 * 404 di dalam dashboard shell. Dipakai oleh `app/dashboard/not-found.tsx`
 * (unknown nested route) dan oleh layout untuk route yang tidak diizinkan role.
 * Sidebar/topbar tetap tersedia karena komponen ini dirender di dalam
 * `app/dashboard/layout.tsx`.
 */
export default function DashboardNotFound() {
  return (
    <ErrorViewport context="dashboard">
      <ErrorState
        code={404}
        description="Halaman ini tidak tersedia. Kembali ke dashboard untuk melanjutkan aktivitas Anda."
        primaryAction={{ href: '/dashboard', label: 'Kembali ke dashboard' }}
      />
    </ErrorViewport>
  );
}
