'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { driver, type Config, type DriveStep, type Driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import type { Role } from '@/lib/permissions/roles';
import { ProductTourContext } from './use-product-tour';
import {
  getProductTour,
  getTourIdForPath,
  productTourStorageKey,
  readTourStatus,
  visibleTourElement,
  writeTourStatus,
} from './product-tour.config';
import type { ProductTourApi, ProductTourId, TourStatus } from './product-tour.types';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const CONFLICT_SELECTOR = '[aria-modal="true"], .driver-active';
const MAX_AUTO_START_ATTEMPTS = 20;
const AUTO_START_DELAY_MS = 500;

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function hasOverlayConflict() {
  if (typeof document === 'undefined') return false;
  return Array.from(document.querySelectorAll(CONFLICT_SELECTOR)).some((node) => {
    if (!(node instanceof HTMLElement)) return false;
    const rect = node.getBoundingClientRect();
    const style = window.getComputedStyle(node);
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.display !== 'none' &&
      style.visibility !== 'hidden' &&
      style.opacity !== '0'
    );
  });
}

export function ProductTourProvider({
  accountId,
  role,
  children,
}: {
  accountId: string;
  role: Role;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [isTourActive, setIsTourActive] = useState(false);
  const [activeTour, setActiveTour] = useState<ProductTourId | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [totalSteps, setTotalSteps] = useState(0);

  const driverRef = useRef<Driver | null>(null);
  const activeTourRef = useRef<ProductTourId | null>(null);
  const startTourRef = useRef<(tourId: ProductTourId) => void>(() => {});
  const skipTourRef = useRef<() => void>(() => {});
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const lastPathnameRef = useRef(pathname);

  const statusKeyFor = useCallback(
    (tourId: ProductTourId) => productTourStorageKey(accountId, role, tourId),
    [accountId, role],
  );

  const persistStatus = useCallback(
    (tourId: ProductTourId, status: TourStatus) => {
      writeTourStatus(statusKeyFor(tourId), status);
    },
    [statusKeyFor],
  );

  const resetUiState = useCallback(() => {
    activeTourRef.current = null;
    driverRef.current = null;
    setActiveTour(null);
    setIsTourActive(false);
    setCurrentStep(0);
    setTotalSteps(0);
  }, []);

  const startTour = useCallback(
    (tourId: ProductTourId) => {
      const definition = getProductTour(tourId);
      if (!definition || !definition.roles.includes(role)) return;

      // Hanya satu instance aktif. Tour sebelumnya dihentikan tanpa menimpa
      // status yang sudah tersimpan.
      if (driverRef.current?.isActive()) {
        driverRef.current.destroy();
      }

      const availableSteps = definition.steps.filter((step) =>
        Boolean(visibleTourElement(step.target)),
      );
      if (availableSteps.length === 0) return;

      const driveSteps: DriveStep[] = availableSteps.map((step) => ({
        element: () => visibleTourElement(step.target) as Element,
        popover: {
          title: step.title,
          description: step.description,
          side: step.side,
          align: step.align,
        },
        waitForElement: 4000,
        skipMissingElement: true,
      }));

      previousFocusRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;

      const config: Config = {
        steps: driveSteps,
        animate: !prefersReducedMotion(),
        duration: 300,
        overlayColor: '#181700',
        overlayOpacity: 0.58,
        smoothScroll: !prefersReducedMotion(),
        allowClose: true,
        allowScroll: false,
        disableActiveInteraction: false,
        stagePadding: 8,
        stageRadius: 14,
        popoverOffset: 12,
        popoverClass: 'hafta-tour-popover',
        showProgress: true,
        progressText: '{{current}} dari {{total}}',
        nextBtnText: 'Selanjutnya',
        prevBtnText: 'Kembali',
        doneBtnText: 'Selesai',
        closeBtnLabel: 'Tutup panduan',
        skipMissingElement: true,
        waitForElement: 4000,
        overlayClickBehavior: 'none',
        onHighlighted: (element, _step, opts) => {
          // Driver menambahkan aria-haspopup/aria-expanded/aria-controls ke
          // elemen target. Untuk target non-kontrol (mis. <header>), atribut
          // tersebut tidak valid dan memicu axe aria-allowed-attr.
          if (element) {
            element.removeAttribute('aria-haspopup');
            element.removeAttribute('aria-expanded');
            element.removeAttribute('aria-controls');
          }
          const index = opts.index ?? driverRef.current?.getActiveIndex() ?? 0;
          setCurrentStep(index);
        },
        onPopoverRender: (popover) => {
          if (popover.footer.querySelector('.hafta-tour-skip-btn')) return;
          const skipButton = document.createElement('button');
          skipButton.type = 'button';
          skipButton.className = 'driver-popover-footer-btn hafta-tour-skip-btn';
          skipButton.textContent = 'Lewati';
          skipButton.addEventListener(
            'click',
            () => {
              skipTourRef.current();
            },
            { once: true },
          );
          popover.footerButtons.prepend(skipButton);
        },
        onDestroyed: (_element, _step, opts) => {
          const tour = activeTourRef.current;
          const reason = opts.reason;
          if (tour && reason === 'done') {
            persistStatus(tour, 'completed');
          } else if (tour && (reason === 'close' || reason === 'escape' || reason === 'overlay')) {
            persistStatus(tour, 'skipped');
          }
          // Driver sudah mengembalikan fokus ke elemen pemicu; fallback aman
          // bila fokus berada di body setelah destroy.
          const previous = previousFocusRef.current;
          if (previous?.isConnected && document.activeElement === document.body) {
            previous.focus({ preventScroll: true });
          }
          previousFocusRef.current = null;
          resetUiState();
        },
      };

      activeTourRef.current = tourId;
      setActiveTour(tourId);
      setIsTourActive(true);
      setCurrentStep(0);
      setTotalSteps(availableSteps.length);

      const tourDriver = driver(config);
      driverRef.current = tourDriver;
      tourDriver.drive();
    },
    [persistStatus, resetUiState, role],
  );

  const stopTour = useCallback(() => {
    if (driverRef.current?.isActive()) driverRef.current.destroy();
  }, []);

  const skipTour = useCallback(() => {
    const tour = activeTourRef.current;
    if (tour) persistStatus(tour, 'skipped');
    if (driverRef.current?.isActive()) driverRef.current.destroy();
  }, [persistStatus]);

  useEffect(() => {
    startTourRef.current = startTour;
  }, [startTour]);

  useEffect(() => {
    skipTourRef.current = skipTour;
  }, [skipTour]);

  const completeTour = useCallback(() => {
    const tour = activeTourRef.current;
    if (tour) persistStatus(tour, 'completed');
    if (driverRef.current?.isActive()) driverRef.current.destroy();
  }, [persistStatus]);

  const restartTour = useCallback(
    (tourId: ProductTourId) => {
      writeTourStatus(statusKeyFor(tourId), 'not-started');
      startTour(tourId);
    },
    [startTour, statusKeyFor],
  );

  // Hentikan tour bila pengguna berpindah halaman. Tandai skipped agar tour
  // tidak muncul berulang saat kembali ke halaman tersebut.
  useEffect(() => {
    if (lastPathnameRef.current === pathname) return;
    lastPathnameRef.current = pathname;
    const tour = activeTourRef.current;
    if (tour) persistStatus(tour, 'skipped');
    if (driverRef.current?.isActive()) driverRef.current.destroy();
  }, [pathname, persistStatus]);

  // Refresh/close tab saat tour aktif dianggap skip agar tidak muncul lagi.
  useEffect(() => {
    if (!isTourActive || !activeTour) return;
    const handleBeforeUnload = () => persistStatus(activeTour, 'skipped');
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [activeTour, isTourActive, persistStatus]);

  // Auto-start hanya sekali per kombinasi path/tour/versi. Menunggu hydration,
  // target tersedia, dan tidak ada modal/overlay yang sedang terbuka.
  //
  // Gate sesi: satu akun hanya mendapat satu auto-tour per sesi browser.
  // Tour halaman lain tetap tersedia lewat menu Panduan, tetapi tidak lagi
  // muncul otomatis dan menutupi tugas berulang.
  useEffect(() => {
    const tourId = getTourIdForPath(pathname, role);
    if (!tourId) return;
    if (readTourStatus(statusKeyFor(tourId))) return;
    if (activeTourRef.current) return;
    const autoStartKey = `hafta:product-tour:auto-started:${accountId}`;
    try {
      if (window.sessionStorage.getItem(autoStartKey) === '1') return;
    } catch {
      // sessionStorage bisa diblokir; auto-start tetap boleh berjalan.
    }

    let cancelled = false;
    let attempts = 0;
    let timer: number | undefined;

    const tryStart = () => {
      if (cancelled || driverRef.current?.isActive()) return;
      if (hasOverlayConflict()) {
        attempts += 1;
        if (attempts < MAX_AUTO_START_ATTEMPTS) {
          timer = window.setTimeout(tryStart, AUTO_START_DELAY_MS);
        }
        return;
      }
      const definition = getProductTour(tourId);
      const targetReady = definition
        ? (definition.readyTargets ?? definition.steps.map((step) => step.target)).every((target) =>
            Boolean(visibleTourElement(target)),
          )
        : false;
      if (!targetReady) {
        attempts += 1;
        if (attempts < MAX_AUTO_START_ATTEMPTS) {
          timer = window.setTimeout(tryStart, AUTO_START_DELAY_MS);
        }
        return;
      }
      try {
        window.sessionStorage.setItem(autoStartKey, '1');
      } catch {
        // abaikan
      }
      startTourRef.current(tourId);
    };

    timer = window.setTimeout(tryStart, AUTO_START_DELAY_MS);
    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [accountId, pathname, role, statusKeyFor]);

  // Bersihkan engine dan listener ketika provider unmount.
  useEffect(() => {
    return () => {
      const tour = activeTourRef.current;
      if (tour) writeTourStatus(productTourStorageKey(accountId, role, tour), 'skipped');
      if (driverRef.current?.isActive()) driverRef.current.destroy();
      driverRef.current = null;
    };
  }, [accountId, role]);

  const value = useMemo<ProductTourApi>(
    () => ({
      isTourActive,
      activeTour,
      currentStep,
      totalSteps,
      startTour,
      stopTour,
      nextStep: () => {
        if (driverRef.current?.isActive()) driverRef.current.moveNext();
      },
      previousStep: () => {
        if (driverRef.current?.isActive()) driverRef.current.movePrevious();
      },
      skipTour,
      completeTour,
      restartTour,
    }),
    [activeTour, completeTour, currentStep, isTourActive, restartTour, skipTour, startTour, stopTour, totalSteps],
  );

  return <ProductTourContext.Provider value={value}>{children}</ProductTourContext.Provider>;
}
