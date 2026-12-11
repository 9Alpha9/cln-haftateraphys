'use client';

import { useEffect } from 'react';
import * as Sentry from '@sentry/nextjs';
import { GlobalFatalFallback } from '@/components/errors/global-fatal-fallback';

/**
 * Global error menangani kegagalan pada root layout/provider. Karena root
 * layout tidak dapat dipertahankan, halaman ini memakai fallback mandiri
 * (inline style, tanpa provider/animasi) agar tombol recovery tetap berfungsi.
 * Lihat docs/ERROR-SYSTEM.md.
 */
export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log hanya metadata aman; tidak pernah data pasien.
    console.error('[global.error]', {
      digest: error.digest ?? null,
      name: error.name,
      message: process.env.NODE_ENV === 'production' ? undefined : error.message,
    });
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="id">
      <head>
        <title>Terjadi kesalahan sistem | Hafta Fisioterapi</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body style={{ margin: 0, background: '#FCFCFB' }}>
        <GlobalFatalFallback
          digest={error.digest}
          onReload={() => {
            window.location.reload();
          }}
        />
      </body>
    </html>
  );
}
