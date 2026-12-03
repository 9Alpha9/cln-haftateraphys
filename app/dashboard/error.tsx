'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ErrorState } from '@/components/errors/error-state';
import { ErrorViewport } from '@/components/errors/error-viewport';

/**
 * Error boundary segment dashboard.
 *
 * Karena `error.tsx` berada DI DALAM `app/dashboard/layout.tsx`, sidebar dan
 * topbar tetap dirender. Error yang berasal dari layout dashboard sendiri
 * ditangani `app/error.tsx` (konteks dashboard, tanpa redirect ke landing).
 */
export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname();

  useEffect(() => {
    console.error('[dashboard.error]', {
      digest: error.digest ?? null,
      name: error.name,
      message: process.env.NODE_ENV === 'production' ? undefined : error.message,
    });
  }, [error]);

  return (
    <ErrorViewport context="dashboard">
      <ErrorState
        code={500}
        digest={error.digest}
        showReference
        announce
        onRetry={reset}
        description="Terjadi kendala saat memuat halaman ini. Silakan coba kembali untuk melanjutkan."
        incidentAction={{ origin: 'dashboard', from: pathname }}
      />
    </ErrorViewport>
  );
}
