import { describe, expect, it } from 'vitest';
import { Axis, Direction } from '../engine/types';
import { computeSwipeThresholds, interpretSwipe } from './swipeController';

describe('swipeController', () => {
  const bounds = { left: 0, top: 0, right: 400, bottom: 400 };

  it('scales swipe thresholds to cell size', () => {
    const small = computeSwipeThresholds({ left: 0, top: 0, right: 200, bottom: 200 }, 5, 5);
    const large = computeSwipeThresholds({ left: 0, top: 0, right: 600, bottom: 600 }, 3, 3);
    expect(small.commitThreshold).toBeLessThan(large.commitThreshold);
    expect(small.previewThreshold).toBeLessThan(small.commitThreshold);
  });

  it('detects horizontal and vertical swipes accurately', () => {
    // Row 1 (y=150), drag right
    const r = interpretSwipe(100, 150, 160, 154, bounds, 4, 4, 20);
    expect(r).not.toBeNull();
    expect(r!.axis).toBe(Axis.HORIZONTAL);
    expect(r!.direction).toBe(Direction.FORWARD);
    expect(r!.offset).toBe(1);

    // Col 2 (x=250), drag up
    const u = interpretSwipe(250, 200, 245, 140, bounds, 4, 4, 20);
    expect(u).not.toBeNull();
    expect(u!.axis).toBe(Axis.VERTICAL);
    expect(u!.direction).toBe(Direction.BACKWARD);
    expect(u!.offset).toBe(2);
  });

  it('rejects short drags, diagonals, and gestures starting outside bounds', () => {
    // Too short
    expect(interpretSwipe(100, 100, 110, 100, bounds, 4, 4, 20)).toBeNull();
    // 45-degree diagonal
    expect(interpretSwipe(100, 100, 160, 160, bounds, 4, 4, 20)).toBeNull();
    // Outside bounds
    expect(interpretSwipe(-10, 100, 60, 100, bounds, 4, 4, 20)).toBeNull();
  });
});
