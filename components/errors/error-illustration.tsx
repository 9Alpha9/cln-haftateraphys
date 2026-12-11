'use client';

import { motion, useReducedMotion, type TargetAndTransition } from 'motion/react';
import { cn } from '@/lib/utils';
import type { ErrorIllustration as ErrorIllustrationVariant } from '@/lib/error-catalog';

/**
 * Ilustrasi semantik Hafta Unified Error System.
 *
 * Semua varian memakai frame, ketebalan garis, dan palet yang sama sehingga
 * halaman error terasa satu keluarga. Animasi hanya dekoratif: bila JS/motion
 * tidak tersedia, SVG tetap tampil statis. Pemilik animasi = lapisan
 * ilustrasi saja (lihat docs/ERROR-SYSTEM.md); entrance halaman dimiliki CSS.
 */

const INK = 'var(--hafta-500)';
const INK_SOFT = 'var(--hafta-400)';
const ACCENT = 'var(--hafta-300)';
const PAPER = 'var(--card)';
const MUTED = 'var(--hafta-200)';
const DANGER = 'var(--hafta-red-500)';

type ArtProps = { reduceMotion: boolean };

function ClockHands({ reduceMotion }: ArtProps) {
  const hands = (
    <>
      <line x1="143" y1="63" x2="143" y2="54" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="143" y1="63" x2="150" y2="66" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    </>
  );

  if (reduceMotion) return <g>{hands}</g>;

  return (
    <motion.g
      style={{ transformBox: 'view-box', transformOrigin: '143px 63px' }}
      animate={{ rotate: [0, -18, 6, 0] }}
      transition={{ duration: 1.3, ease: 'easeInOut' }}
    >
      {hands}
    </motion.g>
  );
}

function SmallClock({ reduceMotion }: ArtProps) {
  return (
    <g>
      <circle cx="143" cy="63" r="15" fill={PAPER} stroke={ACCENT} strokeWidth="2.5" />
      <circle cx="143" cy="63" r="1.8" fill={INK} />
      <ClockHands reduceMotion={reduceMotion} />
    </g>
  );
}

function SessionArt({ reduceMotion }: ArtProps) {
  return (
    <g>
      <ellipse cx="100" cy="150" rx="32" ry="4" fill={MUTED} opacity="0.8" />
      <path
        d="M82 92 V78a18 18 0 0 1 36 0v14"
        fill="none"
        stroke={INK}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <rect x="70" y="91" width="60" height="50" rx="13" fill={PAPER} stroke={INK} strokeWidth="2.5" />
      <circle cx="100" cy="111" r="4.5" fill={INK} />
      <line x1="100" y1="115" x2="100" y2="124" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <SmallClock reduceMotion={reduceMotion} />
    </g>
  );
}

function ForbiddenArt({ reduceMotion }: ArtProps) {
  const art: TargetAndTransition = { scale: [1, 1.03, 1] };
  return (
    <g>
      <path
        d="M100 51 137 65v31c0 22.5-15.5 38.5-37 50-21.5-11.5-37-27.5-37-50V65Z"
        fill={PAPER}
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        animate={reduceMotion ? undefined : art}
        transition={{ duration: 1.1, ease: 'easeInOut' }}
      >
        <circle cx="100" cy="97" r="21" fill="none" stroke={DANGER} strokeWidth="3" />
        <line x1="85.5" y1="82.5" x2="114.5" y2="111.5" stroke={DANGER} strokeWidth="3" strokeLinecap="round" />
      </motion.g>
    </g>
  );
}

function NotFoundArt({ reduceMotion }: ArtProps) {
  const art: TargetAndTransition = { x: [0, -5, 4, 0], y: [0, 2, -1, 0], rotate: [0, -3, 2, 0] };
  return (
    <g>
      <path
        d="M76 54h38l18 18v58a10 10 0 0 1-10 10H76a10 10 0 0 1-10-10V64a10 10 0 0 1 10-10Z"
        fill={PAPER}
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M114 54v10a4 4 0 0 0 4 4h14" fill="none" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <line x1="80" y1="88" x2="114" y2="88" stroke={MUTED} strokeWidth="3" strokeLinecap="round" />
      <line x1="80" y1="100" x2="108" y2="100" stroke={MUTED} strokeWidth="3" strokeLinecap="round" />
      <line x1="80" y1="112" x2="99" y2="112" stroke={MUTED} strokeWidth="3" strokeLinecap="round" />
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        animate={reduceMotion ? undefined : art}
        transition={{ duration: 1.3, ease: 'easeInOut' }}
      >
        <line x1="140" y1="138" x2="156" y2="154" stroke={ACCENT} strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="126" cy="124" r="21" fill={PAPER} stroke={ACCENT} strokeWidth="3.5" />
        <line x1="116" y1="124" x2="136" y2="124" stroke={ACCENT} strokeWidth="3.5" strokeLinecap="round" />
      </motion.g>
    </g>
  );
}

function ServerArt({ reduceMotion }: ArtProps) {
  const art: TargetAndTransition = { scale: [1, 1.08, 1], y: [0, -2, 0] };
  const units = [66, 96, 126] as const;
  return (
    <g>
      {units.map((y) => (
        <g key={y}>
          <rect x="58" y={y} width="76" height="24" rx="7" fill={PAPER} stroke={INK} strokeWidth="2.5" />
          <circle cx="70" cy={y + 12} r="2.6" fill={ACCENT} />
          <line
            x1="82"
            y1={y + 12}
            x2="122"
            y2={y + 12}
            stroke={MUTED}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      ))}
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        animate={reduceMotion ? undefined : art}
        transition={{ duration: 1.1, ease: 'easeInOut' }}
      >
        <path
          d="M146 48 164 80h-36Z"
          fill={PAPER}
          stroke={INK_SOFT}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <line x1="146" y1="58" x2="146" y2="67" stroke={INK_SOFT} strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="146" cy="72.5" r="1.6" fill={INK_SOFT} />
      </motion.g>
    </g>
  );
}

const WRENCH_PATH =
  'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z';

function MaintenanceArt({ reduceMotion }: ArtProps) {
  return (
    <g>
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        animate={reduceMotion ? undefined : { rotate: [-7, 0] }}
        transition={{ duration: 1.1, ease: 'easeInOut' }}
      >
        <g transform="translate(52 56) scale(3.6)">
          <path
            d={WRENCH_PATH}
            fill="none"
            stroke={INK}
            strokeWidth="0.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </motion.g>
      <SmallClock reduceMotion={reduceMotion} />
    </g>
  );
}

export function ErrorIllustration({
  variant,
  className,
}: {
  variant: ErrorIllustrationVariant;
  className?: string;
}) {
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <div className={cn('mx-auto flex w-full justify-center', className)}>
      <svg
        viewBox="0 0 200 200"
        role="presentation"
        focusable="false"
        aria-hidden="true"
        fill="none"
        className="size-[clamp(9rem,38vw,12.5rem)]"
      >
        <circle cx="100" cy="100" r="74" fill="var(--hafta-50)" />
        <circle
          cx="100"
          cy="100"
          r="86"
          stroke="var(--hafta-200)"
          strokeWidth="1.5"
          strokeDasharray="2 9"
          strokeLinecap="round"
          opacity="0.9"
        />
        {variant === 'session' ? <SessionArt reduceMotion={reduceMotion} /> : null}
        {variant === 'forbidden' ? <ForbiddenArt reduceMotion={reduceMotion} /> : null}
        {variant === 'not-found' ? <NotFoundArt reduceMotion={reduceMotion} /> : null}
        {variant === 'server' ? <ServerArt reduceMotion={reduceMotion} /> : null}
        {variant === 'maintenance' ? <MaintenanceArt reduceMotion={reduceMotion} /> : null}
      </svg>
    </div>
  );
}
