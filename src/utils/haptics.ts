export type HapticPattern = 'tap' | 'soft' | 'select' | 'success';

const PATTERNS: Record<HapticPattern, number | number[]> = {
  soft: 8,
  tap: 14,
  select: [12, 24, 14],
  success: [14, 30, 22],
};

/**
 * Triggers subtle tactile feedback on supported touch-capable devices using
 * the Navigator Vibration API, while safely no-oping on desktop/unsupported browsers
 * or when prefers-reduced-motion is enabled.
 */
export function triggerHaptic(pattern: HapticPattern = 'tap'): void {
  try {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return;
    }
    if (typeof navigator.vibrate !== 'function') {
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    navigator.vibrate(PATTERNS[pattern]);
  } catch {
    // Gracefully ignore restricted vibration calls
  }
}
