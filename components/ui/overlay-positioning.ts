'use client';

import * as React from 'react';

/**
 * Kebijakan positioning terpusat untuk overlay mengambang (Menu, Popover, Select)
 * yang dibangun di atas shadcn/ui Base UI.
 *
 * Engine floating Base UI tetap yang menghitung posisi; modul ini hanya
 * menyatukan safe-area viewport, layer z-index, dan kebijakan collision.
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
   * di belakang panel overlay.
   */
  insideOverlay: 90,
} as const;

/**
 * Penanda elemen panel overlay (drawer, dialog, modal, sheet). Trigger yang
 * berada di dalam surface ini memunculkan kontennya di layer `insideOverlay`.
 */
export const OVERLAY_SURFACE_ATTRIBUTE = 'data-overlay-surface';

export const overlaySurfaceProps = { [OVERLAY_SURFACE_ATTRIBUTE]: '' } as const;

/**
 * Kebijakan collision resmi Base UI untuk seluruh overlay aplikasi.
 *
 * - `side: 'none'` — sisi penempatan TIDAK boleh berubah saat scroll. Sisi
 *   dipilih sekali ketika panel dibuka lewat `resolvePreferredSide()`.
 * - `align: 'shift'` — hanya koreksi pada sumbu alignment (horizontal untuk
 *   panel atas/bawah) agar panel tidak keluar tepi; sekaligus mengaktifkan
 *   middleware `size()` Base UI sehingga `--available-height/width` tersedia
 *   untuk membatasi tinggi panel (internal scroll) alih-alih meluber.
 * - `fallbackAxisSide: 'none'` — jangan pernah fallback ke sisi lain.
 */
export const OVERLAY_COLLISION_AVOIDANCE = {
  side: 'none',
  align: 'shift',
  fallbackAxisSide: 'none',
} as const;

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
 * Memilih sisi penempatan awal dari geometri anchor yang sebenarnya.
 *
 * Dipakai sekali saat panel dibuka, karena `collisionAvoidance.side` diset
 * `'none'` (anti-flip). Sisi dengan ruang lebih besar menang; seri → bawah.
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
 * State bersama untuk satu root overlay (Menu/Popover):
 * elemen anchor + apakah trigger berada di dalam surface overlay.
 */
export type OverlayAnchorControls = {
  setAnchor: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
  setInsideOverlay: React.Dispatch<React.SetStateAction<boolean>>;
};

export function useOverlayAnchor() {
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
  const [insideOverlay, setInsideOverlay] = React.useState(false);
  const controls = React.useMemo<OverlayAnchorControls>(
    () => ({ setAnchor, setInsideOverlay }),
    [],
  );

  return { anchor, insideOverlay, controls };
}

function setRefValue<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as React.RefObject<T | null>).current = value;
}

/**
 * Ref callback trigger: melaporkan elemen anchor + layer overlay ke root,
 * lalu meneruskan ref milik consumer. Identitasnya stabil agar tidak terjadi
 * detach/attach ref berulang.
 */
export function useOverlayTriggerRef(
  controls: OverlayAnchorControls | null,
  ref: React.Ref<HTMLButtonElement> | undefined,
) {
  return React.useCallback(
    (node: HTMLButtonElement | null) => {
      if (node && controls) {
        controls.setAnchor((current) => (current === node ? current : node));
        controls.setInsideOverlay(isTriggerInsideOverlay(node));
      }
      setRefValue(ref, node);
    },
    [controls, ref],
  );
}

/**
 * Tinggi alami panel mengambang (dari DOM, bukan dihitung sendiri).
 * `scrollHeight` dipakai supaya nilai tetap "tinggi penuh" walaupun engine
 * sedang membatasi tinggi panel lewat `--available-height`.
 */
export function usePanelHeight(content: HTMLElement | null): number {
  const [height, setHeight] = React.useState(0);

  React.useEffect(() => {
    if (!content) return;

    const read = () => {
      const natural = Math.max(content.getBoundingClientRect().height, content.scrollHeight);
      const next = Math.round(natural);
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
 * Selama muat penuh, engine tidak perlu mengecilkan panel (size clamp) atau
 * memindahkan sisi (flip). Begitu ruang menyusut melewati tinggi panel, panel
 * disembunyikan supaya tidak mengecil jadi sliver dan tidak tertinggal.
 *
 * Memakai IntersectionObserver dengan `rootMargin` (bukan scroll listener)
 * dan geometri anchor/panel aktual — tanpa koordinat layar hardcode.
 */
export function useOverlayRoom(options: {
  anchor: HTMLElement | null;
  side: OverlaySide | null;
  panelHeight: number;
  sideOffset: number;
  padding: CollisionPadding;
  /** Panel memang lebih tinggi dari ruang yang ada sejak dibuka → biarkan engine membatasi ukuran. */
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
    // engine sempat mengecilkan panel (callback observer datang satu frame
    // setelah scroll).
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
 * secara sinkron saat mount (tanpa state flip pasca-render).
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
