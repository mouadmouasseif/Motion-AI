export type HapticPattern =
  | 'tap'
  | 'soft'
  | 'select'
  | 'success'
  | 'hover'
  | 'rotate'
  | 'pulse';

const PATTERNS: Record<HapticPattern, number | number[]> = {
  hover: 6,
  soft: 8,
  tap: 14,
  rotate: [10, 14, 10],
  select: [12, 24, 14],
  pulse: [16, 20, 10, 20, 18],
  success: [14, 30, 22],
};

const HAPTICS_STORAGE_KEY = 'motion-ai-haptics-enabled';

export function isHapticsEnabled(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    const stored = window.localStorage.getItem(HAPTICS_STORAGE_KEY);
    return stored !== 'false';
  } catch {
    return true;
  }
}

export function setHapticsEnabled(enabled: boolean): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(HAPTICS_STORAGE_KEY, String(enabled));
    }
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

/**
 * Triggers subtle tactile feedback on supported touch-capable devices using
 * the Navigator Vibration API, while safely no-oping on desktop/unsupported browsers,
 * when muted by the user, or when prefers-reduced-motion is enabled.
 */
export function triggerHaptic(pattern: HapticPattern = 'tap'): void {
  try {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') {
      return;
    }
    if (!isHapticsEnabled()) {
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
