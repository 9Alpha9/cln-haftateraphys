"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import * as React from "react";

import { cn } from "@/lib/utils";
import {
  OVERLAY_Z_INDEX,
  isTriggerInsideOverlay,
  useResponsiveCollisionPadding,
} from "@/components/ui/overlay-positioning";

type PopoverLayerState = {
  insideOverlay: boolean;
  setInsideOverlay: (insideOverlay: boolean) => void;
};

const PopoverLayerContext = React.createContext<PopoverLayerState | null>(null);

/**
 * Root popover global. Menjaga konten tetap memakai layer overlay-aware:
 * popover yang dibuka dari dalam drawer/dialog dinaikkan ke
 * `OVERLAY_Z_INDEX.insideOverlay` supaya tidak tertimbun panel overlay.
 */
function Popover({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  const [insideOverlay, setInsideOverlay] = React.useState(false);
  const layer = React.useMemo(() => ({ insideOverlay, setInsideOverlay }), [insideOverlay]);

  return (
    <PopoverLayerContext.Provider value={layer}>
      <PopoverPrimitive.Root data-slot="popover" {...props} />
    </PopoverLayerContext.Provider>
  );
}

function PopoverTrigger({ onPointerDown, onKeyDown, ...props }: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  const layer = React.useContext(PopoverLayerContext);

  const syncLayer = (element: Element | null) => {
    layer?.setInsideOverlay(isTriggerInsideOverlay(element));
  };

  return (
    <PopoverPrimitive.Trigger
      data-slot="popover-trigger"
      onPointerDown={(event) => {
        syncLayer(event.currentTarget);
        onPointerDown?.(event);
      }}
      onKeyDown={(event) => {
        if (!layer?.insideOverlay && (event.key === "Enter" || event.key === " " || event.key === "ArrowDown")) {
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
>(({ className, align = "center", sideOffset = 4, collisionPadding, showArrow = false, style, ...props }, ref) => {
  const responsivePadding = useResponsiveCollisionPadding(12);
  const layer = React.useContext(PopoverLayerContext);

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={ref}
        align={align}
        sideOffset={sideOffset}
        updatePositionStrategy="always"
        collisionPadding={collisionPadding ?? responsivePadding}
        style={layer?.insideOverlay ? { ...style, zIndex: OVERLAY_Z_INDEX.insideOverlay } : style}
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
});
PopoverContent.displayName = PopoverPrimitive.Content.displayName;

export { Popover, PopoverAnchor, PopoverContent, PopoverTrigger };
