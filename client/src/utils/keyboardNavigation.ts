export interface RovingFocusOptions {
  /** Enable ArrowDown / ArrowUp in addition to ArrowRight / ArrowLeft. */
  allowVertical?: boolean;
}

/**
 * Computes the next focusable index for WAI-ARIA roving tabindex widgets
 * (such as tablists and radiogroups), returning `null` for unhandled keys.
 */
export function resolveRovingIndex(
  key: string,
  currentIndex: number,
  total: number,
  options: RovingFocusOptions = {}
): number | null {
  if (total <= 0) {
    return null;
  }

  const { allowVertical = false } = options;

  if (key === 'ArrowRight' || (allowVertical && key === 'ArrowDown')) {
    return (currentIndex + 1) % total;
  }
  if (key === 'ArrowLeft' || (allowVertical && key === 'ArrowUp')) {
    return (currentIndex - 1 + total) % total;
  }
  if (key === 'Home') {
    return 0;
  }
  if (key === 'End') {
    return total - 1;
  }

  return null;
}
