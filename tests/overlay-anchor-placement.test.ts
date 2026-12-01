import { describe, expect, it } from 'vitest';
import {
  getAnchoredPlacement,
  getResponsiveCollisionPadding,
} from '@/components/ui/overlay-positioning';

describe('anchored overlay placement', () => {
  const viewport = { top: 0, left: 0, right: 1280, bottom: 800 };
  const padding = getResponsiveCollisionPadding(false);

  it('chooses the side with more vertical room near the top', () => {
    expect(getAnchoredPlacement(
      { top: 160, bottom: 204, left: 100, right: 380 },
      viewport,
      padding,
    )).toEqual({ side: 'bottom', align: 'start' });
  });

  it('chooses top and end near the bottom-right without a fixed screen position', () => {
    expect(getAnchoredPlacement(
      { top: 620, bottom: 664, left: 920, right: 1200 },
      viewport,
      padding,
    )).toEqual({ side: 'top', align: 'end' });
  });

  it('respects shared mobile bottom-navigation padding', () => {
    const mobileViewport = { top: 0, left: 0, right: 390, bottom: 800 };
    const anchor = { top: 400, bottom: 444, left: 16, right: 374 };
    expect(getAnchoredPlacement(
      anchor,
      mobileViewport,
      getResponsiveCollisionPadding(true),
    ).side).toBe('top');
    expect(getAnchoredPlacement(
      anchor,
      mobileViewport,
      getResponsiveCollisionPadding(false),
    ).side).toBe('bottom');
  });

  it('accounts for a visual viewport with a nonzero origin', () => {
    expect(getAnchoredPlacement(
      { top: 260, bottom: 304, left: 320, right: 460 },
      { top: 150, left: 100, right: 600, bottom: 650 },
      padding,
    )).toEqual({ side: 'bottom', align: 'end' });
  });
});
