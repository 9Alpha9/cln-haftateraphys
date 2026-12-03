import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  OVERLAY_COLLISION_AVOIDANCE,
  isOverlaySide,
  resolvePositionMethod,
  normalizeCollisionPadding,
  resolvePreferredSide,
  type CollisionPadding,
} from '@/components/ui/overlay-positioning';

/**
 * Regression guard untuk keputusan penempatan overlay mengambang.
 *
 * `resolvePreferredSide` menentukan sisi panel SEKALI saat dibuka. Sisi ini
 * yang membuat panel tidak berpindah sisi (flip) saat halaman di-scroll, jadi
 * perhitungannya harus stabil terhadap geometri anchor yang sebenarnya.
 */

const PADDING: CollisionPadding = { top: 76, right: 12, bottom: 16, left: 12 };
const SIDE_OFFSET = 8;

function fakeAnchor(rect: { top: number; bottom: number; height: number }): HTMLElement {
  return {
    getBoundingClientRect: () => ({
      top: rect.top,
      bottom: rect.bottom,
      height: rect.height,
      left: 0,
      right: 0,
      width: 0,
      x: 0,
      y: rect.top,
      toJSON: () => ({}),
    }),
  } as unknown as HTMLElement;
}

function setViewportHeight(height: number) {
  vi.stubGlobal('window', { innerHeight: height });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('resolvePreferredSide', () => {
  it('memilih sisi atas ketika ruang di atas lebih besar (field dekat bawah viewport)', () => {
    setViewportHeight(760);
    // Space above = 578 - 76 - 8 = 494; space below = 760 - 16 - 622 - 8 = 114.
    const anchor = fakeAnchor({ top: 578, bottom: 622, height: 44 });

    expect(resolvePreferredSide(anchor, PADDING, SIDE_OFFSET)).toBe('top');
  });

  it('memilih sisi bawah ketika ruang di bawah lebih besar (field dekat atas viewport)', () => {
    setViewportHeight(760);
    // Space above = 120 - 76 - 8 = 36; space below = 760 - 16 - 164 - 8 = 572.
    const anchor = fakeAnchor({ top: 120, bottom: 164, height: 44 });

    expect(resolvePreferredSide(anchor, PADDING, SIDE_OFFSET)).toBe('bottom');
  });

  it('memilih bawah saat ruang atas dan bawah sama (seri)', () => {
    setViewportHeight(400);
    // Tinggi trigger 44 → titik seri: bottom = (H + padding.top + padding.bottom + 2*offset + height)/2.
    // H=400, padding 76/16, offset 8, height 44 → bottom 272-... dihitung agar
    // spaceAbove === spaceBelow.
    const anchor = fakeAnchor({ top: 208, bottom: 252, height: 44 });
    const spaceAbove = 208 - PADDING.top - SIDE_OFFSET;
    const spaceBelow = 400 - PADDING.bottom - 252 - SIDE_OFFSET;
    expect(spaceAbove).toBe(spaceBelow);

    expect(resolvePreferredSide(anchor, PADDING, SIDE_OFFSET)).toBe('bottom');
  });

  it('mengembalikan null tanpa anchor atau di luar browser', () => {
    setViewportHeight(760);
    expect(resolvePreferredSide(null, PADDING, SIDE_OFFSET)).toBeNull();

    vi.unstubAllGlobals();
    const anchor = fakeAnchor({ top: 100, bottom: 144, height: 44 });
    expect(resolvePreferredSide(anchor, PADDING, SIDE_OFFSET)).toBeNull();
  });

  it('hasilnya konsisten untuk scroll kecil (tidak berubah sisi)', () => {
    setViewportHeight(800);
    // Panel 364px: pada posisi ini ruang atas (494) tetap dominan untuk rentang
    // scroll pendek, sehingga sisi tidak boleh berpindah.
    const sides = [0, 24, 48, 72].map((delta) =>
      resolvePreferredSide(fakeAnchor({ top: 578 - delta, bottom: 622 - delta, height: 44 }), PADDING, SIDE_OFFSET),
    );

    expect(new Set(sides)).toEqual(new Set(['top']));
  });
});

describe('normalizeCollisionPadding', () => {
  it('mengembalikan fallback ketika padding tidak diberikan', () => {
    expect(normalizeCollisionPadding(undefined, PADDING)).toBe(PADDING);
  });

  it('memperluas nilai angka ke semua sisi', () => {
    expect(normalizeCollisionPadding(12, PADDING)).toEqual({ top: 12, right: 12, bottom: 12, left: 12 });
  });

  it('mengisi sisi yang tidak diberikan dengan 0 seperti perilaku engine', () => {
    expect(normalizeCollisionPadding({ top: 76, bottom: 16 }, PADDING)).toEqual({
      top: 76,
      right: 0,
      bottom: 16,
      left: 0,
    });
  });
});

describe('isOverlaySide', () => {
  it('hanya menerima empat sisi yang valid', () => {
    expect(isOverlaySide('top')).toBe(true);
    expect(isOverlaySide('right')).toBe(true);
    expect(isOverlaySide('bottom')).toBe(true);
    expect(isOverlaySide('left')).toBe(true);
    expect(isOverlaySide('center')).toBe(false);
    expect(isOverlaySide(null)).toBe(false);
    expect(isOverlaySide(undefined)).toBe(false);
  });
});

describe('OVERLAY_COLLISION_AVOIDANCE', () => {
  it('mengunci sisi penempatan agar panel tidak flip saat scroll', () => {
    expect(OVERLAY_COLLISION_AVOIDANCE.side).toBe('none');
    expect(OVERLAY_COLLISION_AVOIDANCE.fallbackAxisSide).toBe('none');
  });

  it('menjaga koreksi hanya pada sumbu alignment (size clamp tetap aktif)', () => {
    expect(OVERLAY_COLLISION_AVOIDANCE.align).toBe('shift');
  });
});

describe('resolvePositionMethod', () => {
  it('memakai absolute untuk anchor di aliran dokumen (Kalender/Select)', () => {
    expect(resolvePositionMethod(false)).toBe('absolute');
  });

  it('memakai fixed untuk anchor di konteks sticky/fixed (Top Navigation)', () => {
    expect(resolvePositionMethod(true)).toBe('fixed');
  });
});
