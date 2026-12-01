import type { CSSProperties, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function SkeletonBlock({ className, style }: { className?: string; style?: CSSProperties }) {
  return <div aria-hidden="true" style={style} className={cn('animate-pulse rounded-lg bg-stone-200/70', className)} />;
}

export function SkeletonLine({ className, style }: { className?: string; style?: CSSProperties }) {
  return <SkeletonBlock style={style} className={cn('h-3 rounded-md bg-stone-200/60', className)} />;
}

export function SkeletonPanel({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <div aria-hidden="true" className={cn('animate-pulse rounded-3xl border border-stone-200 bg-white', className)}>
      {children}
    </div>
  );
}

type HeaderSkeletonProps = {
  action?: 'none' | 'single' | 'double';
  className?: string;
};

/**
 * Mirrors `DashboardPageHeader`: breadcrumb row, 48px icon tile, 2xl title,
 * description lines, and an 44px action button on the right.
 */
export function PageHeaderSkeleton({ action = 'none', className }: HeaderSkeletonProps) {
  return (
    <header className={cn('w-full border-b border-stone-200/90 pb-3 pt-3 sm:pb-5 sm:pt-4', className)}>
      <div className="flex flex-wrap items-center gap-1.5">
        <SkeletonBlock className="h-3 w-14 rounded-md bg-stone-100" />
        <SkeletonBlock className="h-3.5 w-3.5 rounded-sm bg-stone-100" />
        <SkeletonBlock className="h-3 w-16 rounded-md bg-stone-100" />
        {action !== 'none' ? (
          <>
            <SkeletonBlock className="h-3.5 w-3.5 rounded-sm bg-stone-100" />
            <SkeletonBlock className="h-3 w-20 rounded-md bg-stone-100" />
          </>
        ) : null}
      </div>

      <div className="mt-3 flex flex-col gap-4 sm:gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <SkeletonBlock className="h-12 w-12 shrink-0 rounded-xl bg-stone-200" />
          <div className="min-w-0 flex-1">
            <SkeletonBlock className="h-7 w-52 max-w-full rounded-lg bg-stone-200" />
            <SkeletonLine className="mt-1.5 w-full max-w-2xl" />
            <SkeletonLine className="mt-1 w-2/3 max-w-lg bg-stone-100" />
          </div>
        </div>

        {action !== 'none' ? (
          <div className="flex w-full flex-wrap items-center gap-2 lg:w-auto lg:justify-end">
            <SkeletonBlock className="h-11 w-full rounded-full bg-stone-200 sm:w-[168px]" />
            {action === 'double' ? (
              <SkeletonBlock className="h-11 w-full rounded-full bg-stone-200 sm:w-[152px]" />
            ) : null}
          </div>
        ) : null}
      </div>
    </header>
  );
}

/**
 * Mirrors the repeated `search input (flex-1) + SmartFilterMenu` row used by
 * patients, intake, history, progress and appointments pages.
 */
export function SearchRowSkeleton({ trailing = true, className }: { trailing?: boolean; className?: string }) {
  return (
    <div className={cn('flex w-full items-center justify-between gap-2.5', className)}>
      <SkeletonBlock className="h-10 w-full flex-1 rounded-full bg-stone-100" />
      {trailing ? <SkeletonBlock className="h-10 w-[104px] shrink-0 rounded-full bg-stone-100" /> : null}
    </div>
  );
}

/** Mirrors `PaginationBar` (border-top, page label, 36px square controls). */
export function PaginationSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('mt-4 border-t border-stone-200 px-1 pb-1 pt-3', className)}>
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <SkeletonLine className="w-28" />
          <div className="flex items-center gap-2">
            <SkeletonLine className="w-24 bg-stone-100" />
            <SkeletonBlock className="h-8 w-24 rounded-xl bg-stone-100 sm:h-9 sm:w-32" />
          </div>
        </div>
        <div className="flex items-center justify-center gap-1 sm:justify-end">
          {[0, 1, 2, 3, 4].map((item) => (
            <SkeletonBlock key={item} className="h-9 w-9 rounded-lg bg-stone-100" />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Field label + 44px input, two columns from `sm`, matching shared forms. */
export function FormFieldsSkeleton({ fields = 6 }: { fields?: number }) {
  return (
    <div className="grid gap-4 sm:gap-5 sm:grid-cols-2">
      {Array.from({ length: fields }, (_, index) => (
        <div key={index} className={cn('space-y-2', index === fields - 1 && fields % 2 === 1 && 'sm:col-span-2')}>
          <SkeletonLine className="w-24" />
          <SkeletonBlock className="h-11 w-full rounded-xl bg-stone-100" />
        </div>
      ))}
    </div>
  );
}

/** Full-width card footer used by profile/form pages. */
export function FormActionsSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('flex justify-end gap-2', className)}>
      <SkeletonBlock className="h-10 w-24 rounded-full bg-stone-100" />
      <SkeletonBlock className="h-10 w-36 rounded-full bg-stone-200" />
    </div>
  );
}
