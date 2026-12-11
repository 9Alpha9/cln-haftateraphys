import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getProductTour,
  getTourIdForPath,
  PRODUCT_TOUR_VERSION,
  productTourStorageKey,
  readTourStatus,
  writeTourStatus,
} from '@/components/product-tour/product-tour.config';
import { patientDashboardTour } from '@/components/product-tour/tours/patient-dashboard';
import { patientMedicalRecordTour } from '@/components/product-tour/tours/patient-medical-record';
import { patientPageTours } from '@/components/product-tour/tours/patient-pages';

const store = new Map<string, string>();
const storage = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => {
    store.set(key, value);
  },
  removeItem: (key: string) => {
    store.delete(key);
  },
  clear: () => store.clear(),
  key: (index: number) => Array.from(store.keys())[index] ?? null,
  get length() {
    return store.size;
  },
};

beforeEach(() => {
  store.clear();
  vi.stubGlobal('window', { localStorage: storage });
});

describe('product tour registry', () => {
  it('memetakan halaman pasien ke tour yang terdaftar', () => {
    expect(getTourIdForPath('/dashboard', 'USER')).toBe('patient-dashboard');
    expect(getTourIdForPath('/dashboard/progress', 'USER')).toBe('patient-medical-record');
    expect(getTourIdForPath('/dashboard/appointments', 'USER')).toBe('patient-appointments');
    expect(getTourIdForPath('/dashboard/profile', 'USER')).toBe('patient-profile');
    expect(getTourIdForPath('/dashboard', 'THERAPIST')).toBeNull();
  });

  it('menyediakan definisi tour dengan target stabil', () => {
    const tour = getProductTour('patient-medical-record');
    expect(tour?.steps.length).toBeGreaterThan(0);
    expect(tour?.steps.every((step) => String(step.target).includes('[data-tour='))).toBe(true);
  });
});

describe('product tour copy', () => {
  const allTours = [patientDashboardTour, patientMedicalRecordTour, ...patientPageTours];

  it('tidak mengulang penjelasan yang sama antar langkah maupun antar tour', () => {
    const descriptions = allTours.flatMap((tour) => tour.steps.map((step) => step.description.trim().toLowerCase()));
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it('memakai judul langkah yang berbeda untuk tiap bagian', () => {
    const titles = allTours.flatMap((tour) => tour.steps.map((step) => step.title.trim().toLowerCase()));
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('tour halaman pasien fokus ke isi halaman, bukan mengulang menu global', () => {
    for (const tour of patientPageTours) {
      expect(tour.steps.map((step) => step.target)).toEqual([
        '[data-tour="page-header"]',
        '[data-tour="dashboard-main"]',
      ]);
    }
  });
});

describe('product tour persistence', () => {
  it('menyertakan versi, akun, role, dan tour id pada storage key', () => {
    const key = productTourStorageKey('user-123', 'USER', 'patient-dashboard');
    expect(key).toContain(PRODUCT_TOUR_VERSION);
    expect(key).toContain('user-123');
    expect(key).toContain('USER');
    expect(key).toContain('patient-dashboard');
  });

  it('menyimpan dan membaca status completed/skipped', () => {
    const key = productTourStorageKey('user-123', 'USER', 'patient-dashboard');
    expect(readTourStatus(key)).toBeNull();
    writeTourStatus(key, 'completed');
    expect(readTourStatus(key)).toBe('completed');
    writeTourStatus(key, 'skipped');
    expect(readTourStatus(key)).toBe('skipped');
  });

  it('mengabaikan JSON rusak atau status tidak dikenal', () => {
    const key = productTourStorageKey('user-123', 'USER', 'patient-dashboard');
    store.set(key, '{not-json');
    expect(readTourStatus(key)).toBeNull();
    store.set(key, JSON.stringify({ status: 'unknown' }));
    expect(readTourStatus(key)).toBeNull();
  });
});
