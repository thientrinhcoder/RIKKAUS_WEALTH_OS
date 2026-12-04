import { z } from 'zod';

/**
 * Runtime checks for the admin API. Each schema's output must be assignable to the contract type
 * the typed client expects, so a drift between the two fails typecheck at the call site.
 */
export const RoleSchema = z.enum(['ADMIN', 'MEMBER']);
export const StatusSchema = z.enum(['ACTIVE', 'SUSPENDED']);
export const PlanSchema = z.enum(['FREE', 'PAID']);

const IdentitySchema = z.object({
  id: z.string(),
  email: z.string(),
  displayName: z.string().nullable(),
});

export const AdminSessionResponseSchema = z.object({
  accessToken: z.string().min(1),
  tokenType: z.string(),
  expiresInSeconds: z.number(),
  expiresAt: z.string(),
  admin: IdentitySchema,
});

export const AdminMemberSchema = z.object({
  id: z.string(),
  email: z.string(),
  displayName: z.string().nullable(),
  role: RoleSchema,
  status: StatusSchema,
  plan: PlanSchema,
  joinedAt: z.string(),
  lastSignedInAt: z.string().nullable(),
  supportAccessConsent: z.boolean(),
});

export const InvitationSchema = z.object({
  id: z.string(),
  email: z.string(),
  plan: PlanSchema,
  status: z.enum(['PENDING', 'ACCEPTED', 'REVOKED']),
  invitedAt: z.string(),
  invitedBy: z.string().nullable(),
  acceptedAt: z.string().nullable(),
});

export const AdminSettingsSchema = z.object({
  betaAllAccess: z.boolean(),
  updatedAt: z.string().nullable(),
});

export const AUDIT_EVENT_TYPES = [
  'BOOTSTRAP_PROMOTION',
  'ADMIN_SIGN_IN',
  'ADMIN_SIGN_IN_REFUSED',
  'INVITATION_CREATED',
  'INVITATION_REVOKED',
  'INVITATION_ACCEPTED',
  'MEMBER_STATUS_CHANGED',
  'MEMBER_PLAN_CHANGED',
  'MEMBER_ROLE_CHANGED',
  'SETTING_CHANGED',
  'SUPPORT_CONSENT_CHANGED',
  'IMPERSONATION_STARTED',
  'IMPERSONATION_REQUEST',
  'IMPERSONATION_ENDED',
] as const;

const PersonSchema = z.object({ id: z.string(), displayName: z.string().nullable() });

export const AuditEventSchema = z.object({
  id: z.string(),
  occurredAt: z.string(),
  /** A type a newer server adds must not break the log: it shows with its code. */
  type: z.string(),
  actor: PersonSchema.nullable(),
  subject: PersonSchema.nullable(),
  impersonationSessionId: z.string().nullable(),
  httpMethod: z.string().nullable(),
  pathTemplate: z.string().nullable(),
  outcomeStatus: z.number().nullable(),
  detail: z.record(z.string(), z.unknown()).nullable(),
});

export const ImpersonationSessionResponseSchema = z.object({
  sessionId: z.string(),
  accessToken: z.string().min(1),
  tokenType: z.string(),
  expiresInSeconds: z.number(),
  expiresAt: z.string(),
  readOnly: z.boolean(),
  member: IdentitySchema,
});

export function pageSchema<T extends z.ZodType>(item: T) {
  return z.object({
    items: z.array(item),
    page: z.number(),
    size: z.number(),
    totalItems: z.number(),
    totalPages: z.number(),
  });
}
