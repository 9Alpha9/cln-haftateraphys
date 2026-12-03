import { PublicHeader } from '@/components/landing/navbar';
import { Footer } from '@/components/landing/footer';
import { ErrorState } from '@/components/errors/error-state';
import { ErrorViewport } from '@/components/errors/error-viewport';

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <PublicHeader />

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
        <ErrorViewport context="public">
          <ErrorState
            code={404}
            description="Halaman yang Anda cari mungkin telah dipindahkan atau tidak lagi tersedia."
            primaryAction={{ href: '/', label: 'Kembali ke beranda' }}
          />
        </ErrorViewport>
      </main>

      <Footer />
    </div>
  );
}
