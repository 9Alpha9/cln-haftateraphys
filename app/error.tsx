'use client';

import { Component, useEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { ErrorState } from '@/components/errors/error-state';
import { ErrorViewport, StandaloneErrorScreen } from '@/components/errors/error-viewport';
import { PublicHeader } from '@/components/landing/navbar';
import { Footer } from '@/components/landing/footer';
import { resolveErrorOrigin } from '@/lib/error-catalog';

/**
 * Boundary untuk chrome publik. Error di dalam boundary ini tidak boleh
 * menjatuhkan seluruh halaman error; chrome hanya dihilangkan bila benar-benar
 * gagal dirender.
 */
class ChromeBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.warn('[app.error.chrome]', error.name);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Error boundary level aplikasi.
 *
 * - Error pada halaman di bawah root layout (termasuk kegagalan layout
 *   dashboard) ditangkap di sini.
 * - Konteks recovery mengikuti pathname: dashboard tidak pernah dikirim ke
 *   landing page.
 */
export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname();
  const origin = resolveErrorOrigin(pathname);

  useEffect(() => {
    // Log hanya digest/stack; jangan pernah menambahkan data pasien ke log.
    console.error('[app.error]', {
      digest: error.digest ?? null,
      name: error.name,
      message: process.env.NODE_ENV === 'production' ? undefined : error.message,
    });
  }, [error]);

  if (origin === 'dashboard') {
    return (
      <StandaloneErrorScreen>
        <ErrorState
          code={500}
          digest={error.digest}
          showReference
          announce
          onRetry={reset}
          title="Dashboard belum dapat dimuat"
          description="Terjadi kendala saat memuat panel dashboard. Silakan coba lagi, atau kembali ke dashboard."
          secondaryAction={{ href: '/dashboard', label: 'Kembali ke dashboard' }}
        />
      </StandaloneErrorScreen>
    );
  }

  if (origin === 'auth') {
    return (
      <StandaloneErrorScreen>
        <ErrorState
          code={500}
          digest={error.digest}
          showReference
          announce
          onRetry={reset}
          title="Halaman autentikasi belum dapat dimuat"
          description="Halaman autentikasi mengalami kendala. Silakan coba kembali beberapa saat lagi."
          secondaryAction={{ href: '/login', label: 'Kembali ke login' }}
        />
      </StandaloneErrorScreen>
    );
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <ChromeBoundary>
        <PublicHeader />
      </ChromeBoundary>

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
        <ErrorViewport context="public">
          <ErrorState
            code={500}
            digest={error.digest}
            showReference
            announce
            onRetry={reset}
            description="Terjadi kendala pada server saat memuat halaman ini. Silakan coba kembali."
            incidentAction={{ origin: 'public', from: pathname }}
          />
        </ErrorViewport>
      </main>

      <ChromeBoundary>
        <Footer />
      </ChromeBoundary>
    </div>
  );
}
