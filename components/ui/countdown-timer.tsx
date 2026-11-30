'use client';

import { useEffect, useRef, useState } from 'react';
import { Clock3 } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Format sisa waktu menjadi `mm:ss` atau `HH:MM:SS`. */
export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Hook countdown berbasis timestamp absolut. `onExpire` dipanggil sekali saat
 * waktu habis (atau langsung bila target sudah lewat).
 */
export function useCountdown(expiresAt: number | null, onExpire?: () => void) {
  const [remainingMs, setRemainingMs] = useState(() => (expiresAt ? Math.max(0, expiresAt - Date.now()) : 0));
  const onExpireRef = useRef(onExpire);
  const firedRef = useRef(false);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (!expiresAt) return;

    firedRef.current = false;
    const update = () => {
      const next = Math.max(0, expiresAt - Date.now());
      setRemainingMs(next);
      if (next <= 0 && !firedRef.current) {
        firedRef.current = true;
        onExpireRef.current?.();
      }
    };

    const initial = window.setTimeout(update, 0);
    const timer = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [expiresAt]);

  return remainingMs;
}

export function CountdownTimer({
  expiresAt,
  label = 'Sisa waktu',
  onExpire,
  className,
  tone = 'neutral',
}: {
  expiresAt: number | null;
  label?: string;
  onExpire?: () => void;
  className?: string;
  tone?: 'neutral' | 'warning' | 'danger';
}) {
  const remainingMs = useCountdown(expiresAt, onExpire);
  if (!expiresAt) return null;

  const toneClass =
    tone === 'danger'
      ? 'border-red-200 bg-red-50 text-red-700'
      : tone === 'warning'
        ? 'border-[var(--hafta-org-200)] bg-[var(--hafta-org-50)] text-[var(--hafta-org-700)]'
        : 'border-border bg-card text-muted-foreground';

  return (
    <p
      role="timer"
      aria-live="polite"
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold',
        toneClass,
        className,
      )}
    >
      <Clock3 aria-hidden="true" className="h-3 w-3 shrink-0" />
      <span>{label}</span>
      <span className="font-mono tabular-nums text-foreground">{formatCountdown(remainingMs)}</span>
    </p>
  );
}
