import type { Metadata } from 'next';
import { ErrorState } from '@/components/errors/error-state';
import { ErrorViewport, StandaloneErrorScreen } from '@/components/errors/error-viewport';

export const metadata: Metadata = {
  title: 'Sesi Berakhir',
  robots: { index: false, follow: false },
};

/**
 * 401 — layout recovery autentikasi yang aman.
 * Tidak merender dashboard/protected content dan tidak mengarah ke landing
 * page sebagai default recovery.
 */
export default function UnauthorizedPage() {
  return (
    <StandaloneErrorScreen>
      <ErrorViewport context="standalone">
        <ErrorState
          code={401}
          primaryAction={{ href: '/login', label: 'Masuk kembali' }}
          secondaryAction={{ href: '/kontak', label: 'Butuh bantuan?' }}
        />
      </ErrorViewport>
    </StandaloneErrorScreen>
  );
}
