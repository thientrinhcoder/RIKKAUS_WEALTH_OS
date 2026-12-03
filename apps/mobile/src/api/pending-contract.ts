/**
 * Membership and admin routes of feature #200, typed by hand from the feature contract until the
 * API publishes them in `services/api/openapi/openapi.json`. `contract-types.ts` merges these
 * under the generated `paths` with `Omit<…, keyof paths>`, so once `npm run api:generate` brings a
 * route in, the generated declaration wins and the entry here becomes inert and can be deleted.
 * Nothing here exists at runtime.
 */

export type MemberRole = 'ADMIN' | 'MEMBER';
export type MemberStatus = 'ACTIVE' | 'SUSPENDED';
export type MemberPlan = 'FREE' | 'PAID';
export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'REVOKED';
export type ImpersonationEndCause = 'EXITED' | 'EXPIRED' | 'CONSENT_WITHDRAWN' | 'REVOKED';

export type AuditEventType =
  | 'BOOTSTRAP_PROMOTION'
  | 'ADMIN_SIGN_IN'
  | 'ADMIN_SIGN_IN_REFUSED'
  | 'INVITATION_CREATED'
  | 'INVITATION_REVOKED'
  | 'INVITATION_ACCEPTED'
  | 'MEMBER_STATUS_CHANGED'
  | 'MEMBER_PLAN_CHANGED'
  | 'MEMBER_ROLE_CHANGED'
  | 'SETTING_CHANGED'
  | 'SUPPORT_CONSENT_CHANGED'
  | 'IMPERSONATION_STARTED'
  | 'IMPERSONATION_REQUEST'
  | 'IMPERSONATION_ENDED';

export interface PendingSchemas {
  AuthenticatedUserResponse: {
    id: string;
    email: string;
    displayName: string | null;
    invitationAccepted: boolean;
    plan?: MemberPlan;
    adminPortal?: boolean;
  };
  AdminIdentity: { id: string; email: string; displayName: string | null };
  AdminSessionResponse: {
    accessToken: string;
    tokenType: string;
    expiresInSeconds: number;
    expiresAt: string;
    admin: PendingSchemas['AdminIdentity'];
  };
  AdminMember: {
    id: string;
    email: string;
    displayName: string | null;
    role: MemberRole;
    status: MemberStatus;
    plan: MemberPlan;
    joinedAt: string;
    lastSignedInAt: string | null;
    supportAccessConsent: boolean;
  };
  Invitation: {
    id: string;
    email: string;
    plan: MemberPlan;
    status: InvitationStatus;
    invitedAt: string;
    invitedBy: string | null;
    acceptedAt: string | null;
  };
  AdminSettings: { betaAllAccess: boolean; updatedAt: string | null };
  AuditPerson: { id: string; displayName: string | null };
  AuditEvent: {
    id: string;
    occurredAt: string;
    type: AuditEventType;
    actor: PendingSchemas['AuditPerson'] | null;
    subject: PendingSchemas['AuditPerson'] | null;
    impersonationSessionId: string | null;
    httpMethod: string | null;
    pathTemplate: string | null;
    outcomeStatus: number | null;
    detail: Record<string, unknown> | null;
  };
  ImpersonationSessionResponse: {
    sessionId: string;
    accessToken: string;
    tokenType: string;
    expiresInSeconds: number;
    expiresAt: string;
    readOnly: boolean;
    member: PendingSchemas['AdminIdentity'];
  };
  SupportAccessResponse: {
    consentGranted: boolean;
    consentRecordedAt: string | null;
    activeSession: {
      sessionId: string;
      adminDisplayName: string | null;
      startedAt: string;
      expiresAt: string;
    } | null;
  };
  SupportAccessEntry: {
    sessionId: string;
    adminDisplayName: string | null;
    reason: string;
    startedAt: string;
    endedAt: string | null;
    endCause: ImpersonationEndCause | null;
    requestCount: number;
  };
}

/** The page envelope of `GET /admin/audit-events`, the one paged list (`page` counts from 0). */
export interface PageOf<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

type Json<T> = { headers: { [name: string]: unknown }; content: { 'application/json': T } };
type NoContent = { headers: { [name: string]: unknown }; content?: never };

interface Operation<Query, Path, Body, Responses> {
  parameters: { query?: Query; header?: never; path: Path; cookie?: never };
  requestBody: [Body] extends [never] ? never : { content: { 'application/json': Body } };
  responses: Responses;
}

type Op<Responses, Body = never, Path = never, Query = never> = Operation<
  Query,
  Path,
  Body,
  Responses
>;

type Methods = 'get' | 'put' | 'post' | 'delete' | 'options' | 'head' | 'patch' | 'trace';

/** One path item in the generated shape: every method key present, unsupported ones `undefined`. */
type PathItem<Ops extends Partial<Record<Methods, unknown>>> = {
  parameters: { query?: never; header?: never; path?: never; cookie?: never };
} & { [M in Methods]: M extends keyof Ops ? Ops[M] : undefined };

type S = PendingSchemas;
type MemberId = { memberId: string };
type PageQuery = { page?: number; size?: number };

export interface PendingPaths {
  /** Exists only under the API's `local` profile; the app reaches it only from dev bundles. */
  '/api/v1/auth/dev-sign-in': PathItem<{
    post: Op<
      {
        200: Json<{
          accessToken: string;
          tokenType: string;
          expiresInSeconds: number;
          refreshToken?: string;
          user: S['AuthenticatedUserResponse'];
        }>;
      },
      { email: string; displayName?: string }
    >;
  }>;
  '/api/v1/me/invitation-acceptance': PathItem<{
    post: Op<{ 200: Json<S['AuthenticatedUserResponse']> }, { supportAccessConsent: boolean }>;
  }>;
  '/api/v1/me/support-access': PathItem<{ get: Op<{ 200: Json<S['SupportAccessResponse']> }> }>;
  '/api/v1/me/support-access/consent': PathItem<{
    put: Op<{ 200: Json<S['SupportAccessResponse']> }, { granted: boolean }>;
  }>;
  '/api/v1/me/support-access/history': PathItem<{
    get: Op<{ 200: Json<S['SupportAccessEntry'][]> }>;
  }>;
  '/api/v1/me/impersonation/end': PathItem<{ post: Op<{ 204: NoContent }> }>;
  '/api/v1/auth/admin/google': PathItem<{
    post: Op<
      { 200: Json<S['AdminSessionResponse']> },
      { authorizationCode: string; codeVerifier: string; redirectUri: string }
    >;
  }>;
  '/api/v1/auth/admin/dev-sign-in': PathItem<{
    post: Op<{ 200: Json<S['AdminSessionResponse']> }, { email: string }>;
  }>;
  '/api/v1/auth/admin/logout': PathItem<{ post: Op<{ 204: NoContent }> }>;
  '/api/v1/admin/members': PathItem<{
    get: Op<
      { 200: Json<S['AdminMember'][]> },
      never,
      never,
      { q?: string; status?: MemberStatus; plan?: MemberPlan; role?: MemberRole }
    >;
  }>;
  '/api/v1/admin/members/{memberId}': PathItem<{
    get: Op<{ 200: Json<S['AdminMember']> }, never, MemberId>;
    patch: Op<
      { 200: Json<S['AdminMember']> },
      { status?: MemberStatus; plan?: MemberPlan; role?: MemberRole },
      MemberId
    >;
  }>;
  '/api/v1/admin/members/{memberId}/impersonation': PathItem<{
    post: Op<{ 201: Json<S['ImpersonationSessionResponse']> }, { reason: string }, MemberId>;
  }>;
  '/api/v1/admin/invitations': PathItem<{
    get: Op<{ 200: Json<S['Invitation'][]> }, never, never, { status?: InvitationStatus }>;
    post: Op<{ 201: Json<S['Invitation']> }, { email: string; plan: MemberPlan }>;
  }>;
  '/api/v1/admin/invitations/{invitationId}': PathItem<{
    delete: Op<{ 204: NoContent }, never, { invitationId: string }>;
  }>;
  '/api/v1/admin/settings': PathItem<{ get: Op<{ 200: Json<S['AdminSettings']> }> }>;
  '/api/v1/admin/settings/beta-all-access': PathItem<{
    put: Op<{ 200: Json<S['AdminSettings']> }, { enabled: boolean }>;
  }>;
  '/api/v1/admin/audit-events': PathItem<{
    get: Op<
      { 200: Json<PageOf<S['AuditEvent']>> },
      never,
      never,
      PageQuery & { type?: AuditEventType; memberId?: string; from?: string; to?: string }
    >;
  }>;
}

export type AdminMember = PendingSchemas['AdminMember'];
export type AdminSettings = PendingSchemas['AdminSettings'];
export type AuditEvent = PendingSchemas['AuditEvent'];
export type Invitation = PendingSchemas['Invitation'];
