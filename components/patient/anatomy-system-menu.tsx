'use client';

import { FlipHorizontal2, Layers } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu';
import { VIEWPORT_EDGE_PADDING_PX } from '@/components/ui/overlay-positioning';
import NextImage from 'next/image';
import { cn } from '@/lib/utils';
import {
  ANATOMY_SYSTEMS,
  type AnatomySystemKey,
  type AnatomyViewKey,
} from '@/components/patient/body-anatomy-atlas';

const SYSTEM_THUMBNAIL: Record<AnatomySystemKey, string> = {
  muscular: '/assets/body-anatomy/muscular-anterior.webp',
  skeletal: '/assets/body-anatomy/skeletal-anterior.webp',
  nervous: '/assets/body-anatomy/nervous-anterior.webp',
  articular: '/assets/body-anatomy/articular-system.webp',
};

export function AnatomySystemMenu({
  system,
  view,
  container,
  onSelectSystem,
  onToggleView,
}: {
  system: AnatomySystemKey;
  view: AnatomyViewKey;
  container?: HTMLElement | null;
  onSelectSystem: (value: AnatomySystemKey) => void;
  onToggleView: () => void;
}) {
  const systemEntry = ANATOMY_SYSTEMS.find((item) => item.key === system);

  return (
    <div data-tour="anatomy-system-selector" className="absolute left-3 top-1/2 z-20 flex -translate-y-1/2 flex-col items-center gap-1 rounded-full border border-border bg-popover p-1 shadow-sm">
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          aria-label={`Sistem anatomi: ${systemEntry?.label ?? ''}`}
          title={`Sistem anatomi: ${systemEntry?.label ?? ''}`}
          className="tap-target inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--hafta-300)]/35 data-[state=open]:bg-accent"
        >
          <Layers aria-hidden="true" className="h-4 w-4" />
        </DropdownMenuTrigger>

        <DropdownMenuContent
          container={container ?? undefined}
          side="right"
          align="start"
          sideOffset={8}
          collisionPadding={VIEWPORT_EDGE_PADDING_PX}
          hideWhenDetached
          className="max-w-[min(240px,var(--radix-dropdown-menu-content-available-width))] min-w-[168px] border border-border/70 bg-popover/85 p-1.5 backdrop-blur-md"
        >
          <DropdownMenuRadioGroup value={system} onValueChange={(value) => onSelectSystem(value as AnatomySystemKey)}>
            {ANATOMY_SYSTEMS.map((item) => (
              <DropdownMenuRadioItem
                key={item.key}
                value={item.key}
                className="min-h-[40px] cursor-pointer gap-2.5 py-2 pl-3 pr-8 text-xs font-semibold [&_[data-slot=dropdown-menu-radio-item-indicator]]:text-[var(--hafta-300)]"
              >
                <NextImage
                  src={SYSTEM_THUMBNAIL[item.key]}
                  alt=""
                  aria-hidden="true"
                  width={28}
                  height={28}
                  className="h-7 w-7 shrink-0 rounded-lg object-cover object-top"
                />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <button
        type="button"
        disabled={!systemEntry?.posterior}
        aria-label={`Tampakan ${view === 'anterior' ? 'depan' : 'belakang'} — ganti tampakan`}
        title={systemEntry?.posterior ? 'Ganti tampakan depan/belakang' : 'Tampakan belakang tidak tersedia'}
        aria-pressed={view === 'posterior'}
        onClick={onToggleView}
        className={cn(
          'tap-target inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--hafta-300)]/35 disabled:cursor-not-allowed disabled:opacity-40',
          view === 'posterior' ? 'text-foreground' : 'text-muted-foreground',
        )}
      >
        <FlipHorizontal2 aria-hidden="true" className="h-4 w-4" />
      </button>
    </div>
  );
}
