import { createContext, useContext, useEffect } from 'react';

/**
 * Scrolls the shell's content back to its top. The shell remounts its scroll view when the
 * pathname changes; a screen that serves several views under one pathname, told apart by query
 * parameters, uses this instead so each view still opens at its top.
 */
export const ShellScrollContext = createContext<() => void>(() => {});

/** Scrolls the shell's content to its top once, when the calling view mounts. */
export function useScrollToTopOnMount(): void {
  const scrollToTop = useContext(ShellScrollContext);
  useEffect(() => {
    scrollToTop();
  }, [scrollToTop]);
}
