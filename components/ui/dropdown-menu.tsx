'use client';

import * as React from 'react';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import { Check, ChevronRight } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  OVERLAY_Z_INDEX,
  TOPBAR_SAFE_AREA_PX,
  isTriggerInsideOverlay,
  normalizeCollisionPadding,
  resolvePreferredSide,
  useResponsiveCollisionPadding,
  type OverlaySide,
} from '@/components/ui/overlay-positioning';

export { TOPBAR_SAFE_AREA_PX };

/**
 * Dua konteks dengan tugas berbeda:
 *
 * - `DropdownControlsContext` stabil dan dipakai trigger untuk melaporkan
 *   elemen anchor + layer overlay.
 * - `DropdownAnchorContext` berisi elemen anchor sebagai state supaya konten
 *   ikut re-render saat elemennya sudah terpasang.
 */
type DropdownControls = {
  setAnchor: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
  setInsideOverlay: React.Dispatch<React.SetStateAction<boolean>>;
};

type DropdownState = {
  anchor: HTMLElement | null;
  insideOverlay: boolean;
};

const DropdownControlsContext = React.createContext<DropdownControls | null>(null);
const DropdownStateContext = React.createContext<DropdownState>({ anchor: null, insideOverlay: false });

function setRefValue<T>(ref: React.Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as React.RefObject<T | null>).current = value;
}

function DropdownMenu({ modal = false, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
  const [insideOverlay, setInsideOverlay] = React.useState(false);
  const controls = React.useMemo<DropdownControls>(() => ({ setAnchor, setInsideOverlay }), []);
  const state = React.useMemo<DropdownState>(() => ({ anchor, insideOverlay }), [anchor, insideOverlay]);

  return (
    <DropdownControlsContext.Provider value={controls}>
      <DropdownStateContext.Provider value={state}>
        <DropdownMenuPrimitive.Root data-slot="dropdown-menu" modal={modal} {...props} />
      </DropdownStateContext.Provider>
    </DropdownControlsContext.Provider>
  );
}

function DropdownMenuPortal({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />;
}

function DropdownMenuTrigger({
  ref,
  onPointerDown,
  onKeyDown,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  const controls = React.useContext(DropdownControlsContext);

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
    <DropdownMenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      ref={handleRef}
      onPointerDown={(event) => {
        syncLayer(event.currentTarget);
        onPointerDown?.(event);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
          syncLayer(event.currentTarget);
        }
        onKeyDown?.(event);
      }}
      {...props}
    />
  );
}

function DropdownMenuContent({
  className,
  side,
  sideOffset = 4,
  collisionPadding,
  container,
  style,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content> & {
  container?: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>['container'];
}) {
  const responsivePadding = useResponsiveCollisionPadding();
  const { anchor, insideOverlay } = React.useContext(DropdownStateContext);
  const padding = normalizeCollisionPadding(collisionPadding, responsivePadding);

  /**
   * Sisi penempatan dipilih sekali dari geometri anchor lalu dipakai sebagai
   * preferensi tetap, supaya menu tidak berpindah sisi saat halaman scroll.
   * Menu relatif pendek: engine tetap boleh menggeser/membatasi ukuran, dan
   * `hideWhenDetached` menyembunyikan menu saat anchor keluar dari area tampak.
   */
  const [anchorSide, setAnchorSide] = React.useState<OverlaySide | null>(null);
  if (!anchorSide && anchor) setAnchorSide(resolvePreferredSide(anchor, padding, sideOffset));
  const resolvedSide = side ?? anchorSide ?? null;

  return (
    <DropdownMenuPrimitive.Portal container={container}>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        side={resolvedSide ?? undefined}
        sideOffset={sideOffset}
        updatePositionStrategy="always"
        collisionPadding={padding}
        hideWhenDetached
        style={{
          ...style,
          ...(insideOverlay ? { zIndex: OVERLAY_Z_INDEX.insideOverlay } : null),
        }}
        className={cn(
          // z-[54]: di bawah topnav (z-[55]) dan sidebar (z-[58]) agar panel
          // dropdown tidak pernah menembus chrome aplikasi, tetapi di atas
          // konten halaman (bottom-nav z-40, tooltip z-50) dan di bawah
          // dialog (z-[80]) serta drawer (z-60+).
          // Opacity-only animation agar transform/scale/slide tidak bertabrakan dengan floating positioner.
          'z-[54] max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-32 origin-[var(--radix-dropdown-menu-content-transform-origin)] overflow-x-hidden overflow-y-auto rounded-2xl bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:overflow-hidden',
          className,
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}

function DropdownMenuGroup({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />;
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & {
  inset?: boolean;
}) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      data-inset={inset}
      className={cn('px-1.5 py-1 text-xs font-medium text-muted-foreground data-inset:pl-7', className)}
      {...props}
    />
  );
}

function DropdownMenuItem({
  className,
  inset,
  variant = 'default',
  disabled,
  onClick,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean;
  variant?: 'default' | 'destructive';
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      disabled={disabled}
      onClick={(event) => {
        // Radix tidak memakai elemen <button> disabled secara native pada item,
        // jadi blokir klik manual saat disabled agar pola consumer
        // (`disabled` + `onClick`) tetap aman seperti pada implementasi lama.
        if (disabled) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        onClick?.(event);
      }}
      className={cn(
        "group/dropdown-menu-item relative flex cursor-default items-center gap-1.5 rounded-xl px-1.5 py-1 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-inset:pl-7 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[variant=destructive]:focus:text-destructive dark:data-[variant=destructive]:focus:bg-destructive/20 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-[variant=destructive]:*:[svg]:text-destructive",
        className,
      )}
      {...props}
    />
  );
}

function DropdownMenuSub({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />;
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & {
  inset?: boolean;
}) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "flex cursor-default items-center gap-1.5 rounded-xl px-1.5 py-1 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-inset:pl-7 data-[state=open]:bg-accent data-[state=open]:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRight className="ml-auto" />
    </DropdownMenuPrimitive.SubTrigger>
  );
}

function DropdownMenuSubContent({
  alignOffset = -3,
  sideOffset = 2,
  collisionPadding,
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>) {
  const responsivePadding = useResponsiveCollisionPadding();

  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.SubContent
        data-slot="dropdown-menu-sub-content"
        alignOffset={alignOffset}
        sideOffset={sideOffset}
        updatePositionStrategy="always"
        collisionPadding={collisionPadding ?? responsivePadding}
        className={cn(
          'z-[54] max-h-[var(--radix-dropdown-menu-content-available-height)] w-auto min-w-[96px] origin-[var(--radix-dropdown-menu-content-transform-origin)] overflow-x-hidden overflow-y-auto rounded-2xl bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10 duration-100 outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 data-[state=closed]:overflow-hidden',
          className,
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> & {
  inset?: boolean;
}) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      className={cn(
        "relative flex cursor-default items-center gap-1.5 rounded-xl py-1 pr-8 pl-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground focus:**:text-accent-foreground data-inset:pl-7 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      checked={checked}
      {...props}
    >
      <span
        className="pointer-events-none absolute right-2 flex items-center justify-center"
        data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <DropdownMenuPrimitive.ItemIndicator>
          <Check />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  );
}

function DropdownMenuRadioGroup({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return <DropdownMenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />;
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem> & {
  inset?: boolean;
}) {
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      className={cn(
        "relative flex cursor-default items-center gap-1.5 rounded-xl py-1 pr-8 pl-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground focus:**:text-accent-foreground data-inset:pl-7 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <span
        className="pointer-events-none absolute right-2 flex items-center justify-center"
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <DropdownMenuPrimitive.ItemIndicator>
          <Check />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  );
}

function DropdownMenuSeparator({ className, ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn('-mx-1 my-1 h-px bg-border', className)}
      {...props}
    />
  );
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn(
        'ml-auto text-xs tracking-widest text-muted-foreground group-focus/dropdown-menu-item:text-accent-foreground',
        className,
      )}
      {...props}
    />
  );
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
};
