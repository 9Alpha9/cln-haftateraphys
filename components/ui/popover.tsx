"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import * as React from "react";

import { cn } from "@/lib/utils";
import {
  OVERLAY_Z_INDEX,
  isTriggerInsideOverlay,
  normalizeCollisionPadding,
  usePanelClearance,
  usePanelHeight,
  resolvePreferredSide,
  useResponsiveCollisionPadding,
  type OverlaySide,
} from "@/components/ui/overlay-positioning";

/**
 * Dua konteks dengan tugas berbeda:
 *
 * - `PopoverControlsContext` stabil (tidak pernah berubah identitas) dan
 *   dipakai trigger untuk melaporkan elemen anchor + layer overlay.
 * - `PopoverStateContext` berisi nilai terkini (elemen anchor + layer) sehingga
 *   konten popover ikut re-render saat anchor sudah terpasang.
 *
 * Dipisah agar ref callback trigger tidak berubah identitas pada setiap
 * perubahan state (bisa memicu detach/attach ref berulang).
 */
type PopoverControls = {
  setAnchor: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
  setInsideOverlay: React.Dispatch<React.SetStateAction<boolean>>;
};

type PopoverState = {
  anchor: HTMLElement | null;
  insideOverlay: boolean;
};

const PopoverControlsContext = React.createContext<PopoverControls | null>(null);
const PopoverStateContext = React.createContext<PopoverState>({ anchor: null, insideOverlay: false });

function setRefValue<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) (ref as React.RefObject<T | null>).current = value;
}

/**
 * Root popover global: satu kebijakan untuk layer overlay, anchor tracking,
 * dan stabilitas sisi penempatan.
 */
function Popover({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
  const [insideOverlay, setInsideOverlay] = React.useState(false);
  const controls = React.useMemo<PopoverControls>(() => ({ setAnchor, setInsideOverlay }), []);
  const state = React.useMemo<PopoverState>(() => ({ anchor, insideOverlay }), [anchor, insideOverlay]);

  return (
    <PopoverControlsContext.Provider value={controls}>
      <PopoverStateContext.Provider value={state}>
        <PopoverPrimitive.Root data-slot="popover" {...props} />
      </PopoverStateContext.Provider>
    </PopoverControlsContext.Provider>
  );
}

function PopoverTrigger({
  ref,
  onPointerDown,
  onKeyDown,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  const controls = React.useContext(PopoverControlsContext);

  const handleRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      if (node && controls) {
        controls.setAnchor((current) => (current === node ? current : node));
        controls.setInsideOverlay(isTriggerInsideOverlay(node));
      }
      setRefValue(ref, node);
    },
    [controls, ref],
  );

  const syncLayer = (element: Element | null) => {
    controls?.setInsideOverlay(isTriggerInsideOverlay(element));
  };

  return (
    <PopoverPrimitive.Trigger
      data-slot="popover-trigger"
      ref={handleRef}
      onPointerDown={(event) => {
        syncLayer(event.currentTarget);
        onPointerDown?.(event);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
          syncLayer(event.currentTarget);
        }
        onKeyDown?.(event);
      }}
      {...props}
    />
  );
}

const PopoverAnchor = PopoverPrimitive.Anchor;

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> & {
    showArrow?: boolean;
  }
>(
  (
    {
      className,
      align = "center",
      side,
      sideOffset = 4,
      collisionPadding,
      showArrow = false,
      style,
      ...props
    },
    ref,
  ) => {
    const responsivePadding = useResponsiveCollisionPadding(12);
    const { anchor, insideOverlay } = React.useContext(PopoverStateContext);
    const [contentElement, setContentElement] = React.useState<HTMLDivElement | null>(null);
    const padding = normalizeCollisionPadding(collisionPadding, responsivePadding);

    /**
     * Sisi + tinggi panel dibaca dari engine, lalu dipakai untuk menilai
     * apakah panel masih muat utuh di sisinya. Selama muat: engine tidak
     * menggeser/mengecilkan/memindah sisi, jadi posisi relatif terhadap
     * trigger konstan selama scroll. Saat tidak muat: panel disembunyikan
     * (bukan mengecil atau melompat ke sisi lain).
     */
    const panelHeight = usePanelHeight(contentElement);

    /**
     * Sisi penempatan dipilih sekali dari geometri anchor lalu dipakai tetap.
     * Panel hanya tampil selama masih muat utuh di sisi itu; kalau tidak muat
     * ia disembunyikan, bukan pindah sisi. Saat pengguna scroll balik, panel
     * kembali di sisi yang sama (tidak ada perpindahan sisi yang terlihat).
     */
    const [anchorSide, setAnchorSide] = React.useState<OverlaySide | null>(null);
    const [panelFitsAtOpen, setPanelFitsAtOpen] = React.useState<boolean | null>(null);
    if (!anchorSide && anchor) setAnchorSide(resolvePreferredSide(anchor, padding, sideOffset));
    if (panelFitsAtOpen === null && anchor && anchorSide && panelHeight > 0) {
      const rect = anchor.getBoundingClientRect();
      const space =
        anchorSide === 'top'
          ? rect.top - padding.top
          : anchorSide === 'bottom'
            ? window.innerHeight - padding.bottom - rect.bottom
            : 0;
      setPanelFitsAtOpen(panelHeight + sideOffset <= space);
    }
    const resolvedSide = side ?? anchorSide ?? null;
    const hasRoom = usePanelClearance({
      anchor,
      side: resolvedSide,
      panelHeight,
      sideOffset,
      padding,
      enabled: panelFitsAtOpen !== false,
    });

    const handleRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        setContentElement(node);
        setRefValue(ref, node);
      },
      [ref],
    );

    return (
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          ref={handleRef}
          align={align}
          side={resolvedSide ?? undefined}
          sideOffset={sideOffset}
          updatePositionStrategy="always"
          collisionPadding={padding}
          style={{
            ...style,
            ...(insideOverlay ? { zIndex: OVERLAY_Z_INDEX.insideOverlay } : null),
            // Tidak ada ruang utuh di sisi penempatan → jangan biarkan panel
            // mengecil/melompat/tertinggal sendirian.
            ...(hasRoom ? null : { visibility: "hidden", pointerEvents: "none" }),
          }}
          className={cn(
            "z-[70] max-h-[var(--radix-popover-content-available-height)] min-w-[8rem] overflow-y-auto overflow-x-hidden rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-[0_1px_2px_rgba(28,25,23,0.06),0_12px_32px_-16px_rgba(28,25,23,0.18)] outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=open]:duration-150 data-[state=closed]:duration-150",
            className,
          )}
          {...props}
        >
          {props.children}
          {showArrow && (
            <PopoverPrimitive.Arrow className="-my-px fill-popover drop--[0_1px_0_hsl(var(--border))]" />
          )}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    );
  },
);
PopoverContent.displayName = PopoverPrimitive.Content.displayName;

export { Popover, PopoverAnchor, PopoverContent, PopoverTrigger };
