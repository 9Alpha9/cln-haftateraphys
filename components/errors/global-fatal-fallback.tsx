'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createIncidentReference } from '@/lib/error-catalog';

const INK = '#A65700';
const ACCENT = '#FF951C';
const WARNING = '#D47200';
const MUTED = '#FFD093';
const HEADING = '#181700';
const BODY = '#6B6259';
const BACKGROUND = '#FCFCFB';

/**
 * Fallback fatal yang berdiri sendiri.
 *
 * Dipakai `app/global-error.tsx` ketika root layout/provider gagal. Sengaja
 * TIDAK memakai Tailwind, design token runtime, provider, animasi, atau
 * komponen aplikasi lain agar tetap dapat dirender saat stylesheet utama dan
 * provider bermasalah. Ini satu-satunya pengecualian dari shared ErrorState.
 */
export function GlobalFatalFallback({
  digest,
  onReload,
}: {
  digest?: string | null;
  onReload: () => void;
}) {
  const reference = useMemo(() => createIncidentReference(500, digest), [digest]);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'error'>('idle');
  const resetTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, []);

  async function copyReference() {
    if (resetTimer.current) window.clearTimeout(resetTimer.current);
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(reference);
      setCopyState('copied');
    } catch {
      setCopyState('error');
    }
    resetTimer.current = window.setTimeout(() => setCopyState('idle'), 2200);
  }

  return (
    <div
      style={{
        boxSizing: 'border-box',
        minHeight: '100svh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(32px, 8vw, 64px) clamp(20px, 5vw, 32px)',
        background: BACKGROUND,
        color: HEADING,
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        WebkitFontSmoothing: 'antialiased',
      }}
    >
      <main style={{ width: '100%', maxWidth: 440, textAlign: 'center' }}>
        <svg
          viewBox="0 0 200 200"
          width="100%"
          aria-hidden="true"
          focusable="false"
          fill="none"
          style={{ display: 'block', width: 'clamp(7rem, 32vw, 10.5rem)', margin: '0 auto' }}
        >
          <circle cx="100" cy="100" r="74" fill="#FFF5E5" />
          <circle
            cx="100"
            cy="100"
            r="86"
            stroke={MUTED}
            strokeWidth="1.5"
            strokeDasharray="2 9"
            strokeLinecap="round"
            opacity="0.9"
          />
          <rect x="58" y="62" width="84" height="58" rx="9" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
          <line x1="58" y1="78" x2="142" y2="78" stroke={MUTED} strokeWidth="2.5" />
          <circle cx="68" cy="70" r="2.4" fill={ACCENT} />
          <line x1="88" y1="126" x2="112" y2="126" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="100" y1="120" x2="100" y2="126" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <path
            d="M136 100 158 140h-44Z"
            fill="#FFFFFF"
            stroke={WARNING}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <line x1="136" y1="112" x2="136" y2="123" stroke={WARNING} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="136" cy="129" r="1.7" fill={WARNING} />
        </svg>

        <p
          style={{
            margin: '16px 0 0',
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: '#7F4100',
          }}
        >
          Error 500
        </p>

        <h1
          style={{
            margin: '8px 0 0',
            fontSize: 'clamp(22px, 5.6vw, 28px)',
            lineHeight: 1.25,
            fontWeight: 600,
            letterSpacing: '-0.01em',
          }}
        >
          Terjadi kesalahan sistem
        </h1>

        <p
          style={{
            margin: '12px auto 0',
            maxWidth: 360,
            fontSize: 14,
            lineHeight: 1.7,
            color: BODY,
          }}
        >
          Aplikasi mengalami kendala yang tidak terduga. Silakan muat ulang halaman.
        </p>

        <div
          style={{
            marginTop: 24,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <a
            href=""
            onClick={(event) => {
              event.preventDefault();
              onReload();
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 44,
              minWidth: 176,
              padding: '0 24px',
              border: 0,
              borderRadius: 9999,
              background: ACCENT,
              color: HEADING,
              font: 'inherit',
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              textDecoration: 'none',
            }}
          >
            Muat ulang
          </a>
          <a
            href="/kontak"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: 44,
              padding: '0 12px',
              fontSize: 12,
              fontWeight: 600,
              color: '#5E2F00',
              textDecoration: 'underline',
              textUnderlineOffset: 4,
            }}
          >
            Hubungi tim Hafta
          </a>
        </div>

        <p
          style={{
            margin: '24px 0 0',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '4px 6px',
            fontSize: 11,
            color: BODY,
          }}
        >
          <span>Referensi:</span>
          <span
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontWeight: 600,
              color: '#3F1E00',
              userSelect: 'all',
            }}
          >
            {reference}
          </span>
          <button
            type="button"
            onClick={() => void copyReference()}
            style={{
              minHeight: 32,
              padding: '0 8px',
              border: 0,
              borderRadius: 9999,
              background: 'transparent',
              color: '#5E2F00',
              font: 'inherit',
              fontSize: 11,
              fontWeight: 600,
              cursor: 'pointer',
              textDecoration: 'underline',
              textUnderlineOffset: 3,
            }}
          >
            {copyState === 'copied' ? 'Tersalin' : copyState === 'error' ? 'Gagal menyalin' : 'Salin'}
          </button>
        </p>

        <p style={{ margin: '32px 0 0', fontSize: 11, lineHeight: 1.6, color: '#8A8175' }}>
          Halaman ini tidak menampilkan data rekam medis. Jangan sertakan data pasien saat melapor.
        </p>
      </main>
    </div>
  );
}
