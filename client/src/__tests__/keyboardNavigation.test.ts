import { describe, expect, it } from 'vitest';
import { resolveRovingIndex } from '../utils/keyboardNavigation';

describe('resolveRovingIndex', () => {
  it('navigates horizontally with wrap-around, Home, and End', () => {
    expect(resolveRovingIndex('ArrowRight', 0, 4)).toBe(1);
    expect(resolveRovingIndex('ArrowRight', 3, 4)).toBe(0);
    expect(resolveRovingIndex('ArrowLeft', 0, 4)).toBe(3);
    expect(resolveRovingIndex('ArrowLeft', 2, 4)).toBe(1);
    expect(resolveRovingIndex('Home', 2, 4)).toBe(0);
    expect(resolveRovingIndex('End', 0, 4)).toBe(3);
  });

  it('supports vertical keys only when allowVertical is enabled', () => {
    expect(resolveRovingIndex('ArrowDown', 1, 4)).toBeNull();
    expect(resolveRovingIndex('ArrowUp', 1, 4)).toBeNull();

    expect(
      resolveRovingIndex('ArrowDown', 3, 4, { allowVertical: true })
    ).toBe(0);
    expect(
      resolveRovingIndex('ArrowUp', 0, 4, { allowVertical: true })
    ).toBe(3);
  });

  it('returns null for unhandled keys or empty collections', () => {
    expect(resolveRovingIndex('Enter', 0, 4)).toBeNull();
    expect(resolveRovingIndex('ArrowRight', 0, 0)).toBeNull();
  });
});
