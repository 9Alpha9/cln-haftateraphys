'use client';

import { Compass } from 'lucide-react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useProductTour } from './use-product-tour';
import { getTourIdForPath } from './product-tour.config';
import type { Role } from '@/lib/permissions/roles';

/**
 * Tombol manual untuk menjalankan ulang panduan halaman aktif.
 * Mengembalikan null bila halaman tidak memiliki tour terdaftar.
 */
export function ProductTourTrigger({
  role,
  className,
  label = 'Panduan Interaktif',
}: {
  role: Role;
  className?: string;
  label?: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { startTour, isTourActive } = useProductTour();
  const tourId =
    pathname === '/dashboard/progress' && searchParams.get('tab') !== 'ringkasan'
      ? null
      : getTourIdForPath(pathname, role);
  if (!tourId) return null;

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isTourActive}
      onClick={() => startTour(tourId)}
      className={className}
    >
      <Compass aria-hidden="true" className="h-3.5 w-3.5" />
      {label}
    </Button>
  );
}
