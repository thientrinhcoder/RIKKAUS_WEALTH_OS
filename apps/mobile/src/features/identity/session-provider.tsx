import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type PropsWithChildren,
} from 'react';
import { Platform } from 'react-native';

import { ApiClientProvider, readApiBaseUrlFromEnv } from '@/api';
import { useSnackbar } from '@/components/feedback';
import { clearProjectionChanges } from '@/features/goal-projection/projection-change';
import { createSessionStore, type SessionSnapshot, type SessionStore } from './session-store';
import { sessionTransport } from './session-transport';

const SessionContext = createContext<SessionStore | null>(null);

/**
 * The Google window lands on `/auth/callback` (or the admin gate's `/admin/auth/callback`), a
 * second copy of the app that only hands the result back to the window that opened it. Restoring
 * there would spend the refresh cookie a second time for nothing, so those pages skip the restore.
 */
function isOAuthCallbackPage(): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;

  const path = window.location.pathname;

  return path.startsWith('/auth/callback') || path.startsWith('/admin/auth/callback');
}

/** Toast copy for a write refused because the support session is view-only. */
export const READ_ONLY_REFUSAL_MESSAGE = 'Phiên hỗ trợ chỉ cho phép xem. Thay đổi chưa được lưu.';

export function SessionProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const snackbar = useSnackbar();
  const [store] = useState(() =>
    createSessionStore({ baseUrl: readApiBaseUrlFromEnv, transport: sessionTransport }),
  );

  useEffect(() => {
    if (!isOAuthCallbackPage()) void store.restore();
  }, [store]);

  /**
   * Whenever the session stops being live, cached server data goes with it, so nothing a
   * previous session read can reappear on screen or stay in memory for the next user.
   */
  useEffect(() => {
    let wasSignedIn = store.getSnapshot().status === 'signed-in';
    let viewing = store.getSnapshot().impersonation?.sessionId ?? null;

    return store.subscribe(() => {
      const next = store.getSnapshot();
      const signedIn = next.status === 'signed-in';
      const nextViewing = next.impersonation?.sessionId ?? null;

      /** Starting or leaving a view-as session swaps whose data is on screen. */
      if ((wasSignedIn && !signedIn) || viewing !== nextViewing) {
        queryClient.clear();
        clearProjectionChanges();
      }
      wasSignedIn = signedIn;
      viewing = nextViewing;
    });
  }, [store, queryClient]);

  const { show } = snackbar;

  useEffect(
    () => store.onReadOnlyRefusal(() => show({ message: READ_ONLY_REFUSAL_MESSAGE })),
    [store, show],
  );

  return (
    <SessionContext.Provider value={store}>
      <ApiClientProvider client={store.apiClient}>{children}</ApiClientProvider>
    </SessionContext.Provider>
  );
}

export function useSessionStore(): SessionStore {
  const store = useContext(SessionContext);

  if (!store) throw new Error('useSessionStore must be used inside SessionProvider');

  return store;
}

export function useSession(): SessionSnapshot {
  const store = useSessionStore();

  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}
