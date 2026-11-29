import { useEffect } from 'react';
import { Platform } from 'react-native';

/**
 * Asks the browser to confirm before a web tab with unsaved input is closed or reloaded.
 *
 * The in-app back control and Hủy already raise the unsaved-changes dialog; closing the tab never
 * reaches the app's navigation, so only the browser's own prompt can warn about it. Native apps
 * have no such event.
 */
export function useWarnBeforeUnload(isDirty: boolean): void {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || !isDirty) return;

    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // Older browsers need a return value to show the prompt.
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', warn);

    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);
}
