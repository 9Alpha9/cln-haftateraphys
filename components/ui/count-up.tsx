'use client';

import { useState } from 'react';
import { SlidingNumber } from '@animate-ui/react/primitives/texts/sliding-number';

/**
 * Angka "sliding" (odometer) berbasis animate-ui `SlidingNumber`.
 *
 * Animasi hanya berjalan SEKALI saat elemen pertama kali terlihat setelah
 * skeleton halaman selesai dimuat. Setelah nilai akhir tercapai, perubahan
 * nilai berikutnya (mis. `router.refresh`) langsung ditampilkan tanpa memutar
 * ulang animasi dari 0.
 *
 * Animasi dekoratif lain (bell, heart-pulse, lifeline) tetap boleh looping;
 * aturan one-shot ini khusus konten yang dimuat setelah skeleton.
 */
export function CountUp({
  value,
  decimals = 0,
  className,
  animate = true,
}: {
  value: number;
  decimals?: number;
  className?: string;
  /** Set false untuk menampilkan nilai final tanpa memutar animasi masuk. */
  animate?: boolean;
}) {
  const target = Number.isFinite(value) ? value : 0;
  const [hasAnimated, setHasAnimated] = useState(false);
  const shouldAnimate = animate && !hasAnimated;

  return (
    <SlidingNumber
      number={target}
      fromNumber={shouldAnimate ? 0 : undefined}
      initiallyStable={!shouldAnimate}
      decimalPlaces={decimals}
      inView
      inViewOnce
      inViewMargin="0px 0px -8% 0px"
      className={className}
      transition={{ stiffness: 70, damping: 20, mass: 1 }}
      onNumberChange={(next) => {
        if (!shouldAnimate) return;
        // Toleransi kecil karena spring berhenti mendekati nilai target.
        if (Math.abs(next - target) <= 0.5) {
          setHasAnimated(true);
        }
      }}
    />
  );
}
