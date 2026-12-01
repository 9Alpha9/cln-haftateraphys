'use client';

import * as React from 'react';
import { Popover as PopoverPrimitive } from '@base-ui/react/popover';

import { cn } from '@/lib/utils';
import {
  OVERLAY_COLLISION_AVOIDANCE,
  normalizeCollisionPadding,
  resolvePreferredSide,
  useOverlayAnchor,
  useOverlayClamped,
  useOverlayTriggerRef,
  useResponsiveCollisionPadding,
  type CollisionPadding,
  type OverlayAnchorControls,
  type OverlaySide,
} from '@/components/ui/overlay-positioning';

/**
 * Popover global — shadcn/ui varian **Base UI** (`@base-ui/react/popover`).
 *
 * Dipakai untuk panel interaktif (kalender/tanggal) yang bukan menu aksi.
 * Positioning mengikuti kebijakan yang sama dengan DropdownMenu:
 * sisi dipilih sekali lalu dikunci (`collisionAvoidance.side = 'none'`),
 * ukuran dibatasi `--available-height`, dan panel disembunyikan otomatis saat
 * anchor tidak lagi terlihat (`data-anchor-hidden`).
 */

const OverlayControlsContext = React.createContext<OverlayAnchorControls | null>(null);
const OverlayStateContext = React.createContext<{ anchor: HTMLElement | null; insideOverlay: boolean }>({
  anchor: null,
  insideOverlay: false,
});

function Popover({ ...props }: PopoverPrimitive.Root.Props) {
  const { anchor, insideOverlay, controls } = useOverlayAnchor();
  const state = React.useMemo(() => ({ anchor, insideOverlay }), [anchor, insideOverlay]);

  return (
    <OverlayControlsContext.Provider value={controls}>
      <OverlayStateContext.Provider value={state}>
        <PopoverPrimitive.Root data-slot="popover" {...props} />
      </OverlayStateContext.Provider>
    </OverlayControlsContext.Provider>
  );
}

function PopoverTrigger({ ref, ...props }: PopoverPrimitive.Trigger.Props) {
  const controls = React.useContext(OverlayControlsContext);
  const handleRef = useOverlayTriggerRef(controls, ref);

  return <PopoverPrimitive.Trigger data-slot="popover-trigger" ref={handleRef} {...props} />;
}

type PopoverContentProps = PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    'align' | 'alignOffset' | 'side' | 'sideOffset'
  > & {
    /** Padding collision viewport (default: token responsif HAFTA). */
    collisionPadding?: number | Partial<Record<OverlaySide, number>>;
    /** Elemen induk portal (mis. container fullscreen). */
    container?: PopoverPrimitive.Portal.Props['container'];
  };

function PopoverContent({
  className,
  align = 'center',
  alignOffset = 0,
  side,
  sideOffset = 4,
  collisionPadding,
  container,
  ...props
}: PopoverContentProps) {
  const responsivePadding = useResponsiveCollisionPadding(12);
  const { anchor, insideOverlay } = React.useContext(OverlayStateContext);
  const padding: CollisionPadding = normalizeCollisionPadding(collisionPadding, responsivePadding);
  const [popupElement, setPopupElement] = React.useState<HTMLDivElement | null>(null);

  // Sisi dipilih sekali (saat anchor sudah terbaca) lalu dipakai tetap.
  const [preferredSide, setPreferredSide] = React.useState<OverlaySide | null>(null);
  if (!side && !preferredSide && anchor) {
    const offset = typeof sideOffset === 'number' ? sideOffset : 0;
    setPreferredSide(resolvePreferredSide(anchor, padding, offset));
  }
  const resolvedSide = side ?? preferredSide ?? 'bottom';

  /**
   * Panel hanya tampil selama tidak dipotong oleh `size()` Base UI. Sinyal
   * "dipotong" datang dari DOM panel (scrollHeight > tinggi render), jadi
   * panel disembunyikan tepat saat ruang di sisinya tidak lagi cukup — bukan
   * mengecil jadi sliver dan bukan pindah sisi.
   *
   * Jika panel memang lebih tinggi dari ruang sejak dibuka (viewport sangat
   * pendek), panel tetap tampil dengan tinggi dibatasi engine + internal scroll.
   */
  const clamped = useOverlayClamped(popupElement);
  const [fitsAtOpen, setFitsAtOpen] = React.useState<boolean | null>(null);
  if (fitsAtOpen === null && anchor && popupElement) {
    const rect = anchor.getBoundingClientRect();
    const offset = typeof sideOffset === 'number' ? sideOffset : 0;
    const naturalHeight = Math.max(popupElement.scrollHeight, popupElement.getBoundingClientRect().height);
    const space =
      resolvedSide === 'top'
        ? rect.top - padding.top
        : resolvedSide === 'bottom'
          ? window.innerHeight - padding.bottom - rect.bottom
          : 0;
    setFitsAtOpen(naturalHeight + offset <= space);
  }
  // Sembunyikan hanya jika panel sempat muat penuh lalu terpotong oleh engine.
  // Saat `fitsAtOpen` belum diketahui / memang tidak muat sejak dibuka, panel
  // tetap tampil (engine membatasi tinggi + internal scroll).
  const hasRoom = !clamped || fitsAtOpen !== true;

  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Positioner
        side={resolvedSide}
        align={align}
        alignOffset={alignOffset}
        sideOffset={sideOffset}
        collisionPadding={padding}
        collisionAvoidance={OVERLAY_COLLISION_AVOIDANCE}
        className={cn(
          'isolate z-[70] outline-none data-[anchor-hidden]:invisible',
          insideOverlay && 'z-[90]',
          !hasRoom && 'invisible pointer-events-none',
        )}
      >
        <PopoverPrimitive.Popup
          ref={setPopupElement}
          data-slot="popover-content"
          className={cn(
            'max-h-(--available-height) min-w-[8rem] origin-(--transform-origin) overflow-y-auto overflow-x-hidden rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-[0_1px_2px_rgba(28,25,23,0.06),0_12px_32px_-16px_rgba(28,25,23,0.18)] outline-none data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-open:duration-150 data-closed:duration-150',
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

export { Popover, PopoverContent, PopoverTrigger };
