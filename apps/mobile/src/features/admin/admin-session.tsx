import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type PropsWithChildren,
} from 'react';

import {
  createApiClient,
  httpStatusOf,
  readApiBaseUrlFromEnv,
  type ApiClient,
  type UnauthorizedDecision,
} from '@/api';
import { AdminSessionResponseSchema } from './admin-schemas';

/**
 * The admin session, kept apart from the member session. Its token is held in this closure only:
 * never in localStorage, sessionStorage, a cookie or secure storage, on any platform. A reload
 * drops it, which sends the Admin back to the gate. It is never renewed; at expiry (900 s) or on
 * the first 401 it ends and the gate says so.
 */
export interface AdminIdentity {
  id: string;
  email: string;
  displayName: string | null;
}

export interface AdminSnapshot {
  admin: AdminIdentity | null;
  /** Epoch milliseconds, or null when there is no admin session. */
  expiresAt: number | null;
  /** Set when a live session ran out, so the gate can show the expiry toast once. */
  expiredNotice: boolean;
}

export interface GoogleAdminInput {
  authorizationCode: string;
  codeVerifier: string;
  redirectUri: string;
}

export interface AdminSessionStore {
  getSnapshot(): AdminSnapshot;
  subscribe(listener: () => void): () => void;
  /** Sends the admin bearer token; every `/api/v1/admin/**` call goes through it. */
  client: ApiClient;
  signInWithGoogle(input: GoogleAdminInput): Promise<void>;
  devSignIn(email: string): Promise<void>;
  signOut(): Promise<void>;
  acknowledgeExpired(): void;
}

const ADMIN_COLLECTIONS = new Set([
  '/api/v1/admin/members',
  '/api/v1/admin/invitations',
  '/api/v1/admin/settings',
  '/api/v1/admin/audit-events',
]);

export function createAdminSessionStore({
  baseUrl,
  fetchImpl,
}: {
  baseUrl: () => string | undefined;
  fetchImpl?: typeof fetch;
}): AdminSessionStore {
  const listeners = new Set<() => void>();
  let snapshot: AdminSnapshot = { admin: null, expiresAt: null, expiredNotice: false };
  let token: string | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;

  function setSnapshot(next: Partial<AdminSnapshot>) {
    snapshot = { ...snapshot, ...next };
    listeners.forEach((listener) => listener());
  }

  function clear(expired: boolean) {
    if (timer) clearTimeout(timer);
    timer = null;
    token = null;
    setSnapshot({ admin: null, expiresAt: null, expiredNotice: expired });
  }

  const authClient = createApiClient({ baseUrl, fetchImpl });
  const client = createApiClient({
    baseUrl,
    fetchImpl,
    auth: {
      getAccessToken: () => token,
      onUnauthorized: (_error, { accessToken }): UnauthorizedDecision => {
        if (token && accessToken === token) clear(true);

        return 'fail';
      },
      /**
       * The server answers 404 on every admin path once the account is no longer an active Admin.
       * A 404 on a collection (not a single record) can only mean that, so the session ends.
       */
      onFailure: (error) => {
        if (
          token &&
          httpStatusOf(error) === 404 &&
          error.request &&
          ADMIN_COLLECTIONS.has(error.request.path)
        ) {
          clear(false);
        }
      },
    },
  });

  function accept(session: {
    accessToken: string;
    expiresInSeconds: number;
    admin: AdminIdentity;
  }) {
    if (timer) clearTimeout(timer);
    token = session.accessToken;

    /** Timed from the lifetime, not `expiresAt`, so a skewed device clock cannot end it early. */
    const lifetimeMs = Math.max(0, session.expiresInSeconds * 1000);
    const expiresAt = Date.now() + lifetimeMs;

    timer = setTimeout(() => clear(true), lifetimeMs);
    setSnapshot({ admin: session.admin, expiresAt, expiredNotice: false });
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);

      return () => listeners.delete(listener);
    },
    client,
    async signInWithGoogle(input) {
      const { data } = await authClient.request('post', '/api/v1/auth/admin/google', {
        auth: false,
        body: input,
        schema: AdminSessionResponseSchema,
      });

      accept(data);
    },
    async devSignIn(email) {
      const { data } = await authClient.request('post', '/api/v1/auth/admin/dev-sign-in', {
        auth: false,
        body: { email },
        schema: AdminSessionResponseSchema,
      });

      accept(data);
    },
    async signOut() {
      try {
        if (token) await client.request('post', '/api/v1/auth/admin/logout', {});
      } finally {
        /** The token is dropped either way; an unreachable server only keeps it until expiry. */
        clear(false);
      }
    },
    acknowledgeExpired() {
      if (snapshot.expiredNotice) setSnapshot({ expiredNotice: false });
    },
  };
}

const AdminSessionContext = createContext<AdminSessionStore | null>(null);

export function AdminSessionProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const [store] = useState(() => createAdminSessionStore({ baseUrl: readApiBaseUrlFromEnv }));

  /** Admin data never outlives the admin session that read it. */
  useEffect(
    () =>
      store.subscribe(() => {
        if (!store.getSnapshot().admin) queryClient.removeQueries({ queryKey: ['admin'] });
      }),
    [store, queryClient],
  );

  return <AdminSessionContext.Provider value={store}>{children}</AdminSessionContext.Provider>;
}

export function useAdminSessionStore(): AdminSessionStore {
  const store = useContext(AdminSessionContext);

  if (!store) throw new Error('useAdminSessionStore must be used inside AdminSessionProvider');

  return store;
}

export function useAdminSession(): AdminSnapshot {
  const store = useAdminSessionStore();

  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}
