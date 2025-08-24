import { useCallback } from 'react';

export enum HapticPattern {
  SUCCESS = 'success',
  WARNING = 'warning',
  ERROR = 'error',
  LIGHT = 'light',
  MEDIUM = 'medium',
  HEAVY = 'heavy',
  SAVE = 'save',
  DELETE = 'delete',
  SUBMIT = 'submit',
  UPLOAD = 'upload',
  DRAW = 'draw'
}

// Vibration patterns (in milliseconds)
const VIBRATION_PATTERNS = {
  [HapticPattern.SUCCESS]: [100, 50, 100],
  [HapticPattern.WARNING]: [200, 100, 200],
  [HapticPattern.ERROR]: [300, 100, 300, 100, 300],
  [HapticPattern.LIGHT]: [50],
  [HapticPattern.MEDIUM]: [100],
  [HapticPattern.HEAVY]: [200],
  [HapticPattern.SAVE]: [80, 40, 80],
  [HapticPattern.DELETE]: [150, 100, 150],
  [HapticPattern.SUBMIT]: [120, 60, 120, 60, 120],
  [HapticPattern.UPLOAD]: [100, 50, 100, 50, 100],
  [HapticPattern.DRAW]: [40]
};

interface HapticFeedbackOptions {
  enabled?: boolean;
  force?: boolean;
}

export function useHapticFeedback(options: HapticFeedbackOptions = {}) {
  const { enabled = true, force = false } = options;

  // Check if vibration is supported
  const isSupported = useCallback(() => {
    return 'vibrate' in navigator || 'webkitVibrate' in navigator;
  }, []);

  // Check if user has haptic feedback enabled
  const isHapticEnabled = useCallback(() => {
    if (force) return true;
    if (!enabled) return false;
    
    // Check user preference from localStorage
    const userPreference = localStorage.getItem('haptic-feedback-enabled');
    return userPreference !== 'false'; // Default to enabled
  }, [enabled, force]);

  // Trigger haptic feedback
  const triggerHaptic = useCallback((pattern: HapticPattern) => {
    if (!isSupported() || !isHapticEnabled()) {
      return;
    }

    try {
      const vibrationPattern = VIBRATION_PATTERNS[pattern];
      
      // Use webkit prefixed version as fallback
      if ('vibrate' in navigator) {
        navigator.vibrate(vibrationPattern);
      } else if ('webkitVibrate' in (navigator as any)) {
        (navigator as any).webkitVibrate(vibrationPattern);
      }
    } catch (error) {
      console.warn('Haptic feedback failed:', error);
    }
  }, [isSupported, isHapticEnabled]);

  // Convenience methods for common patterns
  const success = useCallback(() => triggerHaptic(HapticPattern.SUCCESS), [triggerHaptic]);
  const warning = useCallback(() => triggerHaptic(HapticPattern.WARNING), [triggerHaptic]);
  const error = useCallback(() => triggerHaptic(HapticPattern.ERROR), [triggerHaptic]);
  const save = useCallback(() => triggerHaptic(HapticPattern.SAVE), [triggerHaptic]);
  const deleteAction = useCallback(() => triggerHaptic(HapticPattern.DELETE), [triggerHaptic]);
  const submit = useCallback(() => triggerHaptic(HapticPattern.SUBMIT), [triggerHaptic]);
  const upload = useCallback(() => triggerHaptic(HapticPattern.UPLOAD), [triggerHaptic]);
  const draw = useCallback(() => triggerHaptic(HapticPattern.DRAW), [triggerHaptic]);
  const light = useCallback(() => triggerHaptic(HapticPattern.LIGHT), [triggerHaptic]);
  const medium = useCallback(() => triggerHaptic(HapticPattern.MEDIUM), [triggerHaptic]);
  const heavy = useCallback(() => triggerHaptic(HapticPattern.HEAVY), [triggerHaptic]);

  return {
    triggerHaptic,
    success,
    warning,
    error,
    save,
    delete: deleteAction,
    submit,
    upload,
    draw,
    light,
    medium,
    heavy,
    isSupported: isSupported(),
    isEnabled: isHapticEnabled(),
  };
}

// Hook for managing haptic preferences
export function useHapticPreferences() {
  const setHapticEnabled = useCallback((enabled: boolean) => {
    localStorage.setItem('haptic-feedback-enabled', enabled.toString());
    
    // Dispatch custom event to notify other components
    window.dispatchEvent(new CustomEvent('haptic-preference-changed', { 
      detail: { enabled } 
    }));
  }, []);

  const getHapticEnabled = useCallback(() => {
    const stored = localStorage.getItem('haptic-feedback-enabled');
    return stored !== 'false'; // Default to enabled
  }, []);

  return {
    setHapticEnabled,
    getHapticEnabled,
    isHapticEnabled: getHapticEnabled(),
  };
}