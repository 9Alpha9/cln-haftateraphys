'use client';

import * as React from 'react';
import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import { Check, ChevronRight } from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  OVERLAY_COLLISION_AVOIDANCE,
  OVERLAY_Z_INDEX,
  TOPBAR_SAFE_AREA_PX,
  normalizeCollisionPadding,
  resolvePreferredSide,
  useOverlayAnchor,
  useOverlayTriggerRef,
  useResponsiveCollisionPadding,
  type CollisionPadding,
  type OverlayAnchorControls,
  type OverlaySide,
} from '@/components/ui/overlay-positioning';

export { TOPBAR_SAFE_AREA_PX };

/**
 * DropdownMenu global — shadcn/ui varian **Base UI** (`@base-ui/react/menu`).
 *
 * Positioning memakai API resmi Base UI (`Portal` → `Positioner` → `Popup`):
 * - Sisi penempatan dipilih sekali dari geometri anchor (`resolvePreferredSide`)
 *   lalu dikunci lewat `collisionAvoidance.side = 'none'` sehingga panel tidak
 *   berpindah sisi saat halaman di-scroll.
 * - `collisionAvoidance.align = 'shift'` hanya mengoreksi sumbu alignment dan
 *   mengaktifkan `size()` Base UI, jadi `--available-height` bisa dipakai untuk
 *   membatasi tinggi panel + internal scroll.
 * - `data-anchor-hidden` dari Base UI menyembunyikan panel saat anchor tidak
 *   lagi terlihat di area tampak.
 */

const OverlayControlsContext = React.createContext<OverlayAnchorControls | null>(null);
const OverlayStateContext = React.createContext<{ anchor: HTMLElement | null; insideOverlay: boolean }>({
  anchor: null,
  insideOverlay: false,
});

function DropdownMenu({ modal = false, ...props }: MenuPrimitive.Root.Props) {
  const { anchor, insideOverlay, controls } = useOverlayAnchor();
  const state = React.useMemo(() => ({ anchor, insideOverlay }), [anchor, insideOverlay]);

  return (
    <OverlayControlsContext.Provider value={controls}>
      <OverlayStateContext.Provider value={state}>
        <MenuPrimitive.Root data-slot="dropdown-menu" modal={modal} {...props} />
      </OverlayStateContext.Provider>
    </OverlayControlsContext.Provider>
  );
}

function DropdownMenuPortal({ ...props }: MenuPrimitive.Portal.Props) {
  return <MenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />;
}

function DropdownMenuTrigger({ ref, ...props }: MenuPrimitive.Trigger.Props) {
  const controls = React.useContext(OverlayControlsContext);
  const handleRef = useOverlayTriggerRef(controls, ref);

  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" ref={handleRef} {...props} />;
}

type DropdownMenuContentProps = MenuPrimitive.Popup.Props &
  Pick<MenuPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'> & {
    /** Padding collision viewport (default: token responsif HAFTA). */
    collisionPadding?: number | Partial<Record<OverlaySide, number>>;
    /** Elemen induk portal (mis. container fullscreen). */
    container?: MenuPrimitive.Portal.Props['container'];
    /** Override layer z-index untuk panel (mis. menu topbar di atas chrome). */
    zIndex?: number;
  };

function DropdownMenuContent({
  align = 'start',
  alignOffset = 0,
  side,
  sideOffset = 4,
  collisionPadding,
  container,
  zIndex,
  className,
  ...props
}: DropdownMenuContentProps) {
  const responsivePadding = useResponsiveCollisionPadding();
  const { anchor, insideOverlay } = React.useContext(OverlayStateContext);
  const padding: CollisionPadding = normalizeCollisionPadding(collisionPadding, responsivePadding);

  // Sisi dipilih sekali (saat anchor sudah terbaca) lalu dipakai tetap.
  const [preferredSide, setPreferredSide] = React.useState<OverlaySide | null>(null);
  if (!side && !preferredSide && anchor) {
    const offset = typeof sideOffset === 'number' ? sideOffset : 0;
    setPreferredSide(resolvePreferredSide(anchor, padding, offset));
  }
  const resolvedSide = side ?? preferredSide ?? 'bottom';

  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Positioner
        side={resolvedSide}
        align={align}
        alignOffset={alignOffset}
        sideOffset={sideOffset}
        collisionPadding={padding}
        collisionAvoidance={OVERLAY_COLLISION_AVOIDANCE}
        className={cn(
          // z-[54]: di bawah topnav (z-[55]) dan sidebar (z-[58]), di atas
          // konten halaman, di bawah dialog (z-[80]) dan drawer (z-60+).
          // Trigger di dalam overlay dinaikkan ke z-[90] (lihat di bawah).
          'isolate z-[54] outline-none data-[anchor-hidden]:invisible',
          insideOverlay && 'z-[90]',
        )}
        style={zIndex !== undefined ? { zIndex } : undefined}
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          className={cn(
            // Animasi opacity-only: transform tetap milik Positioner engine.
            'max-h-(--available-height) min-w-32 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-2xl bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 outline-none data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 data-closed:overflow-hidden',
            className,
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

function DropdownMenuGroup({ ...props }: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />;
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean;
}) {
  return (
    <MenuPrimitive.GroupLabel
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
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean;
  variant?: 'default' | 'destructive';
}) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "group/dropdown-menu-item relative flex cursor-default items-center gap-1.5 rounded-xl px-1.5 py-1 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-inset:pl-7 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[variant=destructive]:focus:text-destructive dark:data-[variant=destructive]:focus:bg-destructive/20 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-[variant=destructive]:*:[svg]:text-destructive",
        className,
      )}
      {...props}
    />
  );
}

function DropdownMenuSub({ ...props }: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />;
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean;
}) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "flex cursor-default items-center gap-1.5 rounded-xl px-1.5 py-1 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-inset:pl-7 data-popup-open:bg-accent data-popup-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRight className="ml-auto" />
    </MenuPrimitive.SubmenuTrigger>
  );
}

function DropdownMenuSubContent({
  align = 'start',
  alignOffset = -3,
  side = 'right',
  sideOffset = 2,
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-slot="dropdown-menu-sub-content"
      className={cn(
        'w-auto min-w-[96px] rounded-2xl bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10 duration-100',
        className,
      )}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  );
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  inset?: boolean;
}) {
  return (
    <MenuPrimitive.CheckboxItem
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
        <MenuPrimitive.CheckboxItemIndicator>
          <Check />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

function DropdownMenuRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />;
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: MenuPrimitive.RadioItem.Props & {
  inset?: boolean;
}) {
  return (
    <MenuPrimitive.RadioItem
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
        <MenuPrimitive.RadioItemIndicator>
          <Check />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  );
}

function DropdownMenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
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
