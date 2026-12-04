import {
  ApiError,
  createApiClient,
  isApiError,
  isProblemType,
  type ApiClient,
  type UnauthorizedContext,
  type UnauthorizedDecision,
} from '@/api';
import { SessionResponseSchema, type SessionResponse, type SessionUser } from './session-schema';
import type { SessionTransport } from './session-transport-types';

/**
 * - `restoring`: the app just started and is asking the server whether a session survives.
 * - `signed-out`: there is no session; protected routes redirect to sign-in.
 * - `signed-in`: an access token is held in memory.
 * - `ended`: a session existed and the server refused to renew it. Protected content is replaced,
 *   never overlaid, by the expired or revoked screen.
 * - `unreachable`: the restore could not reach the server, so whether a session exists is unknown.
 */
export type SessionStatus = 'restoring' | 'signed-out' | 'signed-in' | 'ended' | 'unreachable';

/**
 * The server answers a refused renewal with the same 401 whatever the cause, so the reason is
 * inferred from when it happened. Refused while the app was closed (on restore): the session ran
 * out, `expired`. Refused while the app was in use: it was ended under the user, `revoked`, which
 * includes reuse of a retired refresh token and a sign-out from elsewhere.
 */
export type SessionEndReason = 'expired' | 'revoked';

export interface SessionSnapshot {
  status: SessionStatus;
  user: SessionUser | null;
  endReason: SessionEndReason | null;
  /** Why the restore could not complete, for the `unreachable` screen. */
  restoreError: ApiError | null;
  /** An Admin is viewing the member app as `user`, read-only, until `expiresAt`. */
  impersonation: ImpersonationState | null;
  /** The view-as session just ended on its own (expiry, 401); the gate says so once. */
  impersonationEnded: { memberId: string } | null;
}

export interface ImpersonationState {
  sessionId: string;
  member: { id: string; email: string; displayName?: string };
  /** Epoch milliseconds. */
  expiresAt: number;
}

/** What `POST /api/v1/admin/members/{memberId}/impersonation` returns, as the store needs it. */
export interface ImpersonationGrant {
  sessionId: string;
  accessToken: string;
  /** Lifetime from now; timed on this device's clock, so a skewed clock cannot shorten it. */
  expiresInSeconds: number;
  member: ImpersonationState['member'];
}

export interface GoogleSignInInput {
  authorizationCode: string;
  codeVerifier: string;
  redirectUri: string;
}

export interface DevSignInInput {
  email: string;
  displayName?: string;
}

type RenewalOutcome =
  | { kind: 'renewed' }
  /** The server refused the refresh token: 401, or 400 when none was sent. */
  | { kind: 'refused'; status: number }
  | { kind: 'failed'; error: unknown };

export interface SessionStore {
  getSnapshot(): SessionSnapshot;
  subscribe(listener: () => void): () => void;
  /** The client every screen uses: it attaches the access token and renews once on a 401. */
  apiClient: ApiClient;
  restore(): Promise<void>;
  signInWithGoogle(input: GoogleSignInInput): Promise<void>;
  devSignIn(input: DevSignInInput): Promise<void>;
  /** Throws when the server could not be told, so the caller can keep the session and say so. */
  signOut(): Promise<void>;
  /** Leaves the expired/revoked screen for the sign-in screen. */
  acknowledgeEnded(): void;
  /** The invitation was accepted: the server's answer replaces the signed-in user. */
  updateUser(user: SessionUser): void;
  /**
   * Swaps the member app onto an impersonation token. The token lives in memory only, is never
   * renewed, and the member session underneath is kept to come back to.
   */
  startImpersonation(grant: ImpersonationGrant): void;
  /** `exited` is the Admin's own Thoát; `ended` is expiry or the server refusing the token. */
  endImpersonation(cause: 'exited' | 'ended'): void;
  /** Leaves the "Phiên xem đã kết thúc" screen. */
  acknowledgeImpersonationEnded(): void;
  /** Called with every write the server refused because the session is view-only. */
  onReadOnlyRefusal(listener: () => void): () => void;
}

interface SessionStoreOptions {
  baseUrl: () => string | undefined;
  transport: SessionTransport;
  fetchImpl?: typeof fetch;
}

const UNAUTHORIZED = 'urn:rikkaus:problem:unauthorized';

function problemStatus(error: unknown): number | null {
  if (!isApiError(error)) return null;

  return error.failure.kind === 'problem' || error.failure.kind === 'http'
    ? error.failure.status
    : null;
}

function isRefusal(error: unknown): boolean {
  if (!isApiError(error) || error.failure.kind !== 'problem') return false;

  const { status, problem } = error.failure;

  /** 400 means no refresh token was presented at all: there is simply no session. */
  return problem.type === UNAUTHORIZED || status === 400 || status === 401;
}

export function createSessionStore({
  baseUrl,
  transport,
  fetchImpl,
}: SessionStoreOptions): SessionStore {
  const listeners = new Set<() => void>();
  let snapshot: SessionSnapshot = {
    status: 'restoring',
    user: null,
    endReason: null,
    restoreError: null,
    impersonation: null,
    impersonationEnded: null,
  };
  /** Memory only. Never written to any storage, on any platform. */
  let accessToken: string | null = null;
  /** Memory only, like the member token, and never renewed. */
  let impersonationToken: string | null = null;
  let impersonationTimer: ReturnType<typeof setTimeout> | null = null;
  /** The member session (or its absence) underneath an impersonation. */
  let beforeImpersonation: Pick<SessionSnapshot, 'status' | 'user'> | null = null;
  const readOnlyListeners = new Set<() => void>();
  /** Every impersonation token this tab was given, so a late 401 for one is never retried. */
  const issuedImpersonationTokens = new Set<string>();
  let renewal: Promise<RenewalOutcome> | null = null;
  let restoring: Promise<void> | null = null;

  /** Auth routes are called without a bearer token and with the platform's transport. */
  const authClient = createApiClient({ baseUrl, fetchImpl });

  function setSnapshot(next: Partial<SessionSnapshot>) {
    snapshot = { ...snapshot, ...next };
    listeners.forEach((listener) => listener());
  }

  async function accept(session: SessionResponse) {
    accessToken = session.accessToken;
    await transport.saveRefreshToken(session.refreshToken);

    /** A renewal that lands mid-impersonation refreshes the session underneath, not the view. */
    if (impersonationToken) {
      beforeImpersonation = { status: 'signed-in', user: session.user };

      return;
    }

    setSnapshot({ status: 'signed-in', user: session.user, endReason: null, restoreError: null });
  }

  async function clearLocal() {
    accessToken = null;
    await transport.clearRefreshToken();
  }

  async function end(reason: SessionEndReason) {
    await clearLocal();
    setSnapshot({ status: 'ended', user: null, endReason: reason, restoreError: null });
  }

  /** One `POST /auth/refresh`, serialised across tabs by the transport's lock. */
  function renewOnce(): Promise<RenewalOutcome> {
    return transport.withRefreshLock(async () => {
      try {
        const stored = await transport.readRefreshToken();

        if (transport.mode === 'native' && !stored) return { kind: 'refused', status: 400 };

        const { data } = await authClient.request('post', '/api/v1/auth/refresh', {
          auth: false,
          body: stored ? { refreshToken: stored } : {},
          schema: SessionResponseSchema,
          ...transport.requestInit,
        });

        await accept(data);

        return { kind: 'renewed' };
      } catch (error) {
        if (isRefusal(error)) return { kind: 'refused', status: problemStatus(error) ?? 401 };

        return { kind: 'failed', error };
      }
    });
  }

  /**
   * Single flight: every caller that needs a renewal while one is running awaits the same
   * promise, so concurrent 401s produce exactly one `POST /auth/refresh`.
   */
  function renew(): Promise<RenewalOutcome> {
    if (!renewal) {
      renewal = renewOnce().finally(() => {
        renewal = null;
      });
    }

    return renewal;
  }

  async function handleUnauthorized(
    _error: ApiError,
    { accessToken: rejected }: UnauthorizedContext,
  ): Promise<UnauthorizedDecision> {
    /** An impersonation token is never renewed: a 401 means the view-as session is over. */
    if (impersonationToken) {
      if (rejected === impersonationToken) endImpersonation('ended');

      return 'fail';
    }

    /** Sent during a view-as session that has since ended: never resend it as the Admin. */
    if (rejected && issuedImpersonationTokens.has(rejected)) return 'fail';

    if (snapshot.status !== 'signed-in') return 'fail';

    /** Another request already renewed after this one was sent: retry with the new token. */
    if (rejected && accessToken && rejected !== accessToken) return 'retry';

    const outcome = await renew();

    if (outcome.kind === 'renewed') return 'retry';

    if (outcome.kind === 'refused') {
      await end('revoked');

      return 'fail';
    }

    /**
     * The renewal itself could not reach the server. The session may still be fine, so it is
     * kept, and the caller sees the network failure rather than a misleading "expired".
     */
    throw outcome.error;
  }

  function handleFailure(error: ApiError) {
    if (isProblemType(error, 'urn:rikkaus:problem:impersonation-read-only')) {
      readOnlyListeners.forEach((listener) => listener());
    } else if (
      isProblemType(error, 'urn:rikkaus:problem:invitation-not-accepted') &&
      !impersonationToken &&
      snapshot.user?.invitationAccepted
    ) {
      /** The server is the authority: the gate now leads to the acceptance screen. */
      setSnapshot({ user: { ...snapshot.user, invitationAccepted: false } });
    }
  }

  const apiClient = createApiClient({
    baseUrl,
    fetchImpl,
    auth: {
      getAccessToken: () => impersonationToken ?? accessToken,
      onUnauthorized: handleUnauthorized,
      onFailure: handleFailure,
    },
  });

  function clearImpersonationTimer() {
    if (impersonationTimer) clearTimeout(impersonationTimer);
    impersonationTimer = null;
  }

  function startImpersonation(grant: ImpersonationGrant) {
    clearImpersonationTimer();
    beforeImpersonation ??= { status: snapshot.status, user: snapshot.user };
    impersonationToken = grant.accessToken;
    issuedImpersonationTokens.add(grant.accessToken);

    const lifetimeMs = Math.max(0, grant.expiresInSeconds * 1000);
    const expiresAt = Date.now() + lifetimeMs;

    impersonationTimer = setTimeout(() => endImpersonation('ended'), lifetimeMs);
    setSnapshot({
      status: 'signed-in',
      user: {
        ...grant.member,
        displayName: grant.member.displayName ?? null,
        invitationAccepted: true,
      },
      impersonation: { sessionId: grant.sessionId, member: grant.member, expiresAt },
      impersonationEnded: null,
    });
  }

  function endImpersonation(cause: 'exited' | 'ended') {
    const current = snapshot.impersonation;

    if (!current) {
      /**
       * Already ended by a 401 or the timer while Thoát was in flight: the Admin chose to leave,
       * so the "ended" screen must not linger for their next visit to the app.
       */
      if (cause === 'exited' && snapshot.impersonationEnded) {
        setSnapshot({ impersonationEnded: null });
      }

      return;
    }

    clearImpersonationTimer();
    impersonationToken = null;

    const restored = beforeImpersonation ?? { status: 'signed-out' as const, user: null };

    beforeImpersonation = null;
    setSnapshot({
      ...restored,
      impersonation: null,
      impersonationEnded: cause === 'ended' ? { memberId: current.member.id } : null,
    });
  }

  async function restore() {
    if (restoring) return restoring;

    restoring = (async () => {
      setSnapshot({ status: 'restoring', restoreError: null });

      const outcome = await renew();

      if (outcome.kind === 'renewed') return;

      if (outcome.kind === 'refused') {
        /** No token at all is a plain signed-out state; a refused one is an expired session. */
        if (outcome.status === 400) {
          await clearLocal();
          setSnapshot({ status: 'signed-out', user: null, endReason: null });
        } else {
          await end('expired');
        }

        return;
      }

      setSnapshot({
        status: 'unreachable',
        restoreError: isApiError(outcome.error)
          ? outcome.error
          : new ApiError({ kind: 'network' }, null),
      });
    })().finally(() => {
      restoring = null;
    });

    return restoring;
  }

  async function signInWithGoogle(input: GoogleSignInInput) {
    const { data } = await authClient.request('post', '/api/v1/auth/google', {
      auth: false,
      body: input,
      schema: SessionResponseSchema,
      ...transport.requestInit,
    });

    await accept(data);
  }

  /**
   * `POST /api/v1/auth/dev-sign-in` exists only under the API's `local` profile. It answers with
   * the same problems as Google sign-in (`invitation-required`, `account-suspended`).
   */
  async function devSignIn(input: DevSignInInput) {
    const { data } = await authClient.postLocalProfile('/api/v1/auth/dev-sign-in', {
      body: { ...input },
      schema: SessionResponseSchema,
      ...transport.requestInit,
    });

    await accept(data);
  }

  async function signOut() {
    const stored = await transport.readRefreshToken();

    try {
      await authClient.request('post', '/api/v1/auth/logout', {
        auth: false,
        body: stored ? { refreshToken: stored } : {},
        ...transport.requestInit,
      });
    } catch (error) {
      /**
       * A problem answer (such as 400 when the cookie is already gone) means the server holds no
       * session for this device either, so signing out locally is correct. Only a failure to
       * reach the server is surfaced: on web the cookie would otherwise survive and silently
       * restore the session on the next load.
       */
      if (!isApiError(error) || error.failure.kind !== 'problem') throw error;
    }

    await clearLocal();
    setSnapshot({ status: 'signed-out', user: null, endReason: null });
  }

  function acknowledgeEnded() {
    if (snapshot.status === 'ended') {
      setSnapshot({ status: 'signed-out', endReason: null });
    }
  }

  return {
    getSnapshot: () => snapshot,
    updateUser(user) {
      if (snapshot.status === 'signed-in' && !impersonationToken) setSnapshot({ user });
    },
    startImpersonation,
    endImpersonation,
    acknowledgeImpersonationEnded() {
      if (snapshot.impersonationEnded) setSnapshot({ impersonationEnded: null });
    },
    onReadOnlyRefusal(listener) {
      readOnlyListeners.add(listener);

      return () => readOnlyListeners.delete(listener);
    },
    subscribe(listener) {
      listeners.add(listener);

      return () => listeners.delete(listener);
    },
    apiClient,
    restore,
    signInWithGoogle,
    devSignIn,
    signOut,
    acknowledgeEnded,
  };
}
