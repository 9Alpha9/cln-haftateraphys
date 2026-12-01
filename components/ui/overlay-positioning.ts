'use client';

import * as React from 'react';

/**
 * Kebijakan positioning terpusat untuk overlay mengambang (DropdownMenu, Popover, AppSelect).
 * Tidak menggantikan floating engine Radix UI / Base UI — hanya menyatukan
 * safe-area viewport, z-index layer, dan responsivitas mobile vs desktop.
 */

/** Tinggi topbar aplikasi (68px) + jarak aman 8px. */
export const TOPBAR_SAFE_AREA_PX = 76;

/** Jarak aman bawah pada mobile (< 768px) agar tidak menabrak bottom navigation. */
export const MOBILE_BOTTOM_NAV_SAFE_AREA_PX = 80;

/** Jarak aman bawah pada tablet/desktop (>= 768px) tanpa bottom navigation. */
export const DESKTOP_BOTTOM_SAFE_AREA_PX = 16;

export const VIEWPORT_EDGE_PADDING_PX = 12;

export const OVERLAY_Z_INDEX = {
  dropdown: 54,
  topbarDropdown: 60,
  popover: 70,
  /**
   * Layer konten dropdown/popover yang dibuka DARI DALAM overlay
   * (drawer z-60+, dialog z-80). Tanpa ini panel mengambang akan tertimbun
   * di belakang panel overlay dan terbaca sebagai "dropdown tidak menempel".
   */
  insideOverlay: 90,
} as const;

/**
 * Penanda elemen panel overlay (drawer, dialog, modal, sheet). Dipakai
 * `resolveOverlayAwareZIndex` sebagai acuan: trigger yang berada di dalam
 * surface ini akan memunculkan kontennya di layer `insideOverlay`.
 */
export const OVERLAY_SURFACE_ATTRIBUTE = 'data-overlay-surface';

export const overlaySurfaceProps = { [OVERLAY_SURFACE_ATTRIBUTE]: '' } as const;

/**
 * Menentukan apakah konten mengambang perlu dinaikkan ke layer overlay.
 * Dipanggil saat trigger dibuka (event handler) sehingga selalu sinkron
 * dengan DOM yang benar-benar dirender.
 */
export function isTriggerInsideOverlay(trigger: Element | null): boolean {
  if (!trigger) return false;
  return trigger.closest(`[${OVERLAY_SURFACE_ATTRIBUTE}]`) !== null;
}


export type CollisionPadding = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type OverlaySide = 'top' | 'right' | 'bottom' | 'left';

export function isOverlaySide(value: string | null | undefined): value is OverlaySide {
  return value === 'top' || value === 'right' || value === 'bottom' || value === 'left';
}

/** Normalisasi `collisionPadding` engine (number | partial per sisi) ke 4 sisi. */
export function normalizeCollisionPadding(
  padding: number | Partial<Record<OverlaySide, number>> | undefined,
  fallback: CollisionPadding,
): CollisionPadding {
  if (padding === undefined) return fallback;
  if (typeof padding === 'number') {
    return { top: padding, right: padding, bottom: padding, left: padding };
  }
  return {
    top: padding.top ?? 0,
    right: padding.right ?? 0,
    bottom: padding.bottom ?? 0,
    left: padding.left ?? 0,
  };
}

/**
 * Sisi penempatan awal dipilih dari geometri anchor yang sebenarnya, sekali
 * saat panel dibuka. Sisi dengan ruang lebih besar menang (seri → bawah),
 * sama seperti keputusan `flip` engine — tetapi hasilnya dipakai sebagai
 * preferensi tetap supaya panel tidak berpindah sisi saat scroll.
 */
export function resolvePreferredSide(
  anchor: HTMLElement | null,
  padding: CollisionPadding,
  sideOffset: number,
): OverlaySide | null {
  if (!anchor || typeof window === 'undefined') return null;

  const rect = anchor.getBoundingClientRect();
  const spaceBelow = window.innerHeight - padding.bottom - rect.bottom - sideOffset;
  const spaceAbove = rect.top - padding.top - sideOffset;

  return spaceAbove > spaceBelow ? 'top' : 'bottom';
}

/**
 * Tinggi render panel mengambang (dari DOM, bukan dihitung sendiri).
 * Dipakai untuk menentukan kapan panel tidak lagi muat utuh di sisinya.
 */
export function usePanelHeight(content: HTMLElement | null): number {
  const [height, setHeight] = React.useState(0);

  React.useEffect(() => {
    if (!content) return;

    const read = () => {
      const next = Math.round(content.getBoundingClientRect().height);
      setHeight((current) => (current === next ? current : next));
    };

    read();
    if (typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(read);
    observer.observe(content);
    return () => observer.disconnect();
  }, [content]);

  return height;
}

/**
 * Menentukan apakah panel masih punya ruang utuh di sisi penempatannya.
 *
 * Selama panel muat penuh, engine tidak perlu menggeser (shift), mengecilkan
 * (size), atau memindahkan sisi (flip) — jadi posisi relatif terhadap trigger
 * tetap konstan selama scroll. Begitu ruang menyusut melewati tinggi panel,
 * panel disembunyikan supaya tidak mengecil, tidak melompat sisi, dan tidak
 * tertinggal sendirian di layar.
 *
 * Memakai IntersectionObserver dengan `rootMargin` (bukan scroll listener)
 * dan geometri anchor/panel aktual — tanpa koordinat layar hardcode.
 */
export function usePanelClearance(options: {
  anchor: HTMLElement | null;
  side: OverlaySide | null;
  panelHeight: number;
  sideOffset: number;
  padding: CollisionPadding;
  /** Panel lebih tinggi dari ruang yang ada sejak dibuka → biarkan engine membatasi ukuran. */
  enabled: boolean;
}): boolean {
  const { anchor, side, panelHeight, sideOffset, padding, enabled } = options;
  const [hasRoom, setHasRoom] = React.useState(true);

  React.useEffect(() => {
    if (!enabled) return;
    if (!anchor || !side || panelHeight <= 0) return;
    if (typeof IntersectionObserver === 'undefined') return;

    const rect = anchor.getBoundingClientRect();
    const edgePadding = side === 'top' ? padding.top : side === 'bottom' ? padding.bottom : 0;
    const required = panelHeight + sideOffset;

    // Margin mengikuti titik saat panel TIDAK lagi muat utuh di sisinya:
    // ruang yang dibutuhkan panel + padding chrome + tinggi trigger, karena
    // IntersectionObserver berhenti beririsan ketika SISI TERJAUH trigger
    // melewati batas (bukan saat titik terdekatnya). Satu tinggi trigger
    // ditambahkan sebagai jarak aman agar panel sudah tersembunyi sebelum
    // engine sempat mengecilkan/memindahkan sisi (callback observer datang
    // satu frame setelah scroll).
    const margin = Math.round(required + edgePadding + rect.height * 2);
    const rootMargin =
      side === 'top'
        ? `-${margin}px 0px 0px 0px`
        : side === 'bottom'
          ? `0px 0px -${margin}px 0px`
          : side === 'left'
            ? `0px 0px 0px -${margin}px`
            : `0px -${margin}px 0px 0px`;

    const observer = new IntersectionObserver(
      ([entry]) => setHasRoom(entry.isIntersecting),
      { threshold: 0, rootMargin },
    );
    observer.observe(anchor);
    return () => observer.disconnect();
  }, [anchor, side, panelHeight, sideOffset, padding.top, padding.bottom, enabled]);

  // Saat `enabled` false (panel memang lebih tinggi dari ruang yang ada sejak
  // dibuka) panel tetap tampil dan ukurannya dibatasi engine.
  return enabled ? hasRoom : true;
}

export function getResponsiveCollisionPadding(
  isMobile: boolean,
  top: number = TOPBAR_SAFE_AREA_PX,
): CollisionPadding {
  return {
    top,
    right: VIEWPORT_EDGE_PADDING_PX,
    bottom: isMobile ? MOBILE_BOTTOM_NAV_SAFE_AREA_PX : DESKTOP_BOTTOM_SAFE_AREA_PX,
    left: VIEWPORT_EDGE_PADDING_PX,
  };
}

const MOBILE_MQ = '(max-width: 767px)';

function subscribeMediaQuery(callback: () => void) {
  const mq = window.matchMedia(MOBILE_MQ);
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function getMobileSnapshot() {
  return window.matchMedia(MOBILE_MQ).matches;
}

function getServerSnapshot() {
  return false;
}

/**
 * Mengembalikan collisionPadding yang menyesuaikan viewport mobile vs desktop
 * secara sinkron saat mount (tanpa state flip pasca-render) sehingga desktop
 * tidak terkena padding bottom-nav mobile 80px.
 */
export function useResponsiveCollisionPadding(top: number = TOPBAR_SAFE_AREA_PX): CollisionPadding {
  const isMobile = React.useSyncExternalStore(
    subscribeMediaQuery,
    getMobileSnapshot,
    getServerSnapshot,
  );

  return React.useMemo(() => getResponsiveCollisionPadding(isMobile, top), [isMobile, top]);
}

function subscribeFullscreen(callback: () => void) {
  document.addEventListener('fullscreenchange', callback);
  return () => document.removeEventListener('fullscreenchange', callback);
}

function getFullscreenSnapshot(): HTMLElement | null {
  const element = document.fullscreenElement;
  return element instanceof HTMLElement ? element : null;
}

/**
 * Elemen yang sedang fullscreen (Fullscreen API). Dipakai overlay global
 * (drawer/modal) untuk mem-portal kontennya KE DALAM elemen fullscreen —
 * tanpa ini, portal ke `document.body` tidak pernah tampil karena browser
 * hanya merender elemen fullscreen beserta turunannya.
 */
export function useFullscreenElement(): HTMLElement | null {
  return React.useSyncExternalStore(subscribeFullscreen, getFullscreenSnapshot, () => null);
}
