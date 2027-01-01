import { describe, expect, it } from 'vitest';
import { lerp, magneticOffset } from './interactions';

describe('lerp', () => {
  it('moves a fraction of the way toward the target', () => {
    expect(lerp(0, 100, 0.25)).toBe(25);
    expect(lerp(100, 0, 0.5)).toBe(50);
  });

  it('returns the target at amount 1 and the start at amount 0', () => {
    expect(lerp(10, 40, 1)).toBe(40);
    expect(lerp(10, 40, 0)).toBe(10);
  });
});

describe('magneticOffset', () => {
  const center = { x: 100, y: 100 };

  it('pulls toward the pointer inside the radius', () => {
    const offset = magneticOffset({ x: 140, y: 100 }, center, 100, 0.3);
    expect(offset.x).toBeGreaterThan(0);
    expect(offset.y).toBeCloseTo(0);
  });

  it('is zero outside the radius', () => {
    expect(magneticOffset({ x: 300, y: 100 }, center, 100, 0.3)).toEqual({ x: 0, y: 0 });
  });

  it('pulls a larger share of the pointer offset the closer the pointer is', () => {
    const near = magneticOffset({ x: 110, y: 100 }, center, 100, 0.3);
    const far = magneticOffset({ x: 170, y: 100 }, center, 100, 0.3);
    expect(near.x / 10).toBeGreaterThan(far.x / 70);
  });

  it('never moves the element past the pointer', () => {
    const pointer = { x: 120, y: 90 };
    const offset = magneticOffset(pointer, center, 100, 0.3);
    expect(Math.abs(offset.x)).toBeLessThanOrEqual(Math.abs(pointer.x - center.x));
    expect(Math.abs(offset.y)).toBeLessThanOrEqual(Math.abs(pointer.y - center.y));
  });

  it('returns zero when the pointer sits exactly on the centre', () => {
    expect(magneticOffset(center, center, 100, 0.3)).toEqual({ x: 0, y: 0 });
  });
});
