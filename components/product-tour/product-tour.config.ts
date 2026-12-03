import type { Role } from '@/lib/permissions/roles';
import type { ProductTourDefinition, ProductTourId, TourStatus } from './product-tour.types';
import { patientDashboardTour } from './tours/patient-dashboard';
import { patientMedicalRecordTour } from './tours/patient-medical-record';
import { patientPageTours } from './tours/patient-pages';

/** Ubah versi ini untuk memperkenalkan ulang panduan setelah fitur baru. */
export const PRODUCT_TOUR_VERSION = '2';

const TOURS: ProductTourDefinition[] = [
  patientDashboardTour,
  patientMedicalRecordTour,
  ...patientPageTours,
];

export function getProductTour(tourId: ProductTourId): ProductTourDefinition | null {
  return TOURS.find((tour) => tour.id === tourId) ?? null;
}

export function getTourIdForPath(pathname: string, role?: Role): ProductTourId | null {
  const tour = TOURS.find(
    (candidate) =>
      candidate.match(pathname) && (!role || candidate.roles.includes(role)),
  );
  return tour?.id ?? null;
}

export function getOptionsForPath(pathname: string, role: Role): ProductTourDefinition[] {
  return TOURS.filter((tour) => tour.match(pathname) && tour.roles.includes(role));
}

export function productTourStorageKey(
  accountId: string,
  role: Role,
  tourId: ProductTourId,
): string {
  return `hafta:product-tour:${PRODUCT_TOUR_VERSION}:${accountId}:${role}:${tourId}`;
}

export function readTourStatus(key: string): TourStatus | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const status = (parsed as { status?: unknown }).status;
    if (status === 'completed' || status === 'skipped' || status === 'not-started') {
      return status;
    }
    return null;
  } catch {
    return null;
  }
}

export function writeTourStatus(key: string, status: TourStatus): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify({ status, updatedAt: new Date().toISOString() }));
  } catch {
    // Storage bisa diblokir (private mode/quota). Tour tetap berjalan tanpa persistensi.
  }
}

/**
 * Cari elemen target pertama yang benar-benar terlihat. Dipakai Driver.js
 * sebagai target function agar desktop sidebar dan mobile bottom navigation
 * bisa berbagi selector yang sama tanpa memilih elemen tersembunyi.
 */
export function visibleTourElement(target: string | string[]): Element | undefined {
  if (typeof document === 'undefined') return undefined;
  const selectors = Array.isArray(target) ? target : [target];
  for (const selector of selectors) {
    const nodes = Array.from(document.querySelectorAll(selector));
    for (const node of nodes) {
      if (!(node instanceof HTMLElement)) continue;
      const rect = node.getBoundingClientRect();
      const style = window.getComputedStyle(node);
      if (
        rect.width > 0 &&
        rect.height > 0 &&
        style.display !== 'none' &&
        style.visibility !== 'hidden' &&
        style.opacity !== '0'
      ) {
        return node;
      }
    }
  }
  return undefined;
}
