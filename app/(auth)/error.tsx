'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { ErrorState } from '@/components/errors/error-state';
import { ErrorViewport } from '@/components/errors/error-viewport';

const COPY = {
  login: {
    title: 'Belum dapat masuk',
    description: 'Halaman autentikasi mengalami kendala. Silakan coba kembali beberapa saat lagi.',
  },
  register: {
    title: 'Pendaftaran belum dapat dimuat',
    description: 'Halaman pendaftaran mengalami kendala. Silakan coba kembali beberapa saat lagi.',
  },
  other: {
    title: 'Halaman ini belum dapat dimuat',
    description: 'Halaman autentikasi mengalami kendala. Silakan coba kembali beberapa saat lagi.',
  },
} as const;

/**
 * Error boundary untuk halaman auth. Dirender di dalam `app/(auth)/layout.tsx`
 * sehingga AuthShell tetap tersedia; kegagalan layout auth ditangani
 * `app/error.tsx` dengan fallback autentikasi yang aman.
 */
export default function AuthError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname();

  useEffect(() => {
    console.error('[auth.error]', {
      digest: error.digest ?? null,
      name: error.name,
      message: process.env.NODE_ENV === 'production' ? undefined : error.message,
    });
  }, [error]);

  const copy = pathname?.startsWith('/login')
    ? COPY.login
    : pathname?.startsWith('/register')
      ? COPY.register
      : COPY.other;

  return (
    <ErrorViewport context="auth">
      <ErrorState
        code={500}
        digest={error.digest}
        showReference
        announce
        onRetry={reset}
        title={copy.title}
        description={copy.description}
        secondaryAction={{ href: '/login', label: 'Kembali ke login' }}
      />
    </ErrorViewport>
  );
}
