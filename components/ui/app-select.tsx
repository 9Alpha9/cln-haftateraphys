'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export type AppSelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export type AppSelectGroup = {
  label: string;
  options: AppSelectOption[];
};

type AppSelectProps = {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  options?: AppSelectOption[];
  groups?: AppSelectGroup[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  menuClassName?: string;
  size?: 'default' | 'sm' | 'compact';
  align?: 'left' | 'right';
  /** Pesan saat tidak ada opsi sama sekali (mis. belum ada pasien terhubung). */
  emptyMessage?: string;
  'aria-label'?: string;
};

/**
 * Select aplikasi.
 *
 * Implementasi WAJIB memakai primitif global `DropdownMenu`
 * (`components/ui/dropdown-menu.tsx`) — bukan library/menu buatan sendiri —
 * supaya seluruh dropdown berbagi satu kebijakan positioning:
 *
 * - Konten di-portal ke `document.body` dengan wrapper `position: fixed`
 *   yang dilacak engine floating Radix (`updatePositionStrategy="always"`),
 *   sehingga panel selalu menempel ke trigger saat halaman/overlay di-scroll.
 * - Non-modal (`modal={false}`): membuka select tidak mengunci scroll halaman.
 *
 * Select lama berbasis Base UI membekukan posisi popup (anchor tracking
 * dimatikan oleh mode `alignItemWithTrigger`) sekaligus mengunci scroll body,
 * sehingga daftar opsi bisa tertinggal dari tombolnya saat scroll.
 */
export function AppSelect({
  id,
  name,
  value,
  defaultValue,
  onChange,
  options = [],
  groups,
  placeholder = 'Pilih opsi',
  disabled = false,
  required = false,
  className,
  menuClassName,
  size = 'default',
  align = 'left',
  emptyMessage = 'Tidak ada opsi tersedia.',
  'aria-label': ariaLabel,
}: AppSelectProps) {
  const allOptions = groups?.flatMap((group) => group.options) ?? options;
  const [internalValue, setInternalValue] = useState(defaultValue ?? '');
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  const selected = allOptions.find((option) => option.value === currentValue);

  function selectOption(nextValue: string) {
    if (!isControlled) setInternalValue(nextValue);
    onChange?.(nextValue);
  }

  return (
    <div className={cn('relative w-full', className)}>
      {/* Nilai tetap terkirim bersama form seperti select native. */}
      {name ? (
        <input type="hidden" name={name} value={currentValue} required={required} readOnly />
      ) : null}

      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          id={id}
          aria-label={ariaLabel}
          disabled={disabled}
          className={cn(
            'group flex w-full cursor-pointer items-center justify-between gap-2 border border-stone-200/90 bg-white text-left text-[#181700] transition-colors hover:border-stone-300 focus-visible:border-[var(--hafta-950)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--hafta-300)]/35 disabled:cursor-not-allowed disabled:opacity-60',
            size === 'sm'
              ? 'h-8 rounded-full px-3 text-[11px] font-semibold'
              : size === 'compact'
                ? 'h-9 rounded-lg px-2.5 text-xs font-semibold'
                : 'h-11 rounded-xl px-3 text-sm',
          )}
        >
          <span className={cn('min-w-0 flex-1 truncate', !selected && 'text-stone-400')}>
            {selected?.label ?? placeholder}
          </span>
          <ChevronDown
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-stone-400 transition-transform group-data-[state=open]:rotate-180"
          />
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align={align === 'right' ? 'end' : 'start'}
          side="bottom"
          sideOffset={6}
          className={cn(
            'max-h-[min(280px,var(--radix-dropdown-menu-content-available-height))] w-[var(--radix-dropdown-menu-trigger-width)] min-w-[var(--radix-dropdown-menu-trigger-width)] overflow-x-hidden overflow-y-auto rounded-2xl border border-stone-200/90 bg-white p-1.5 text-[#181700] shadow-[0_12px_32px_rgba(24,23,0,0.14)]',
            menuClassName,
          )}
        >
          {allOptions.length === 0 ? (
            <p className="px-3 py-2.5 text-xs leading-relaxed text-stone-500">{emptyMessage}</p>
          ) : (
            <DropdownMenuRadioGroup className="flex flex-col gap-1" value={currentValue} onValueChange={selectOption}>
              {groups
                ? groups.map((group) => (
                    <DropdownMenuGroup key={group.label} className="flex flex-col gap-1">
                      <DropdownMenuLabel className="px-2.5 pb-0.5 pt-1 text-[10px] font-bold uppercase tracking-[0.12em] text-stone-400">
                        {group.label}
                      </DropdownMenuLabel>
                      {group.options.map((option) => (
                        <OptionItem key={option.value} option={option} />
                      ))}
                    </DropdownMenuGroup>
                  ))
                : options.map((option) => <OptionItem key={option.value} option={option} />)}
            </DropdownMenuRadioGroup>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function OptionItem({ option }: { option: AppSelectOption }) {
  return (
    <DropdownMenuRadioItem
      value={option.value}
      disabled={option.disabled}
      className={cn(
        'flex w-full cursor-pointer items-center gap-2.5 rounded-xl border py-2.5 pl-3 pr-8 text-left text-xs transition-colors outline-none sm:text-[13px]',
        'border-transparent font-medium text-stone-600',
        'focus:bg-stone-100 focus:text-[#181700]',
        'data-[state=checked]:border-stone-200 data-[state=checked]:bg-[#F4F4F1] data-[state=checked]:font-bold data-[state=checked]:text-[#181700]',
        'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40',
      )}
    >
      <span className="min-w-0 flex-1 truncate">{option.label}</span>
    </DropdownMenuRadioItem>
  );
}
