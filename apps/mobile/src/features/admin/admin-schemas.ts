import { z } from 'zod';

import type { ContractSchemas } from '@/api';

/**
 * Runtime checks for the admin API. Each schema's output must be assignable to the contract type
 * the typed client expects, so a drift between the two fails typecheck at the call site.
 */
export const RoleSchema = z.enum(['ADMIN', 'MEMBER']);
export const StatusSchema = z.enum(['ACTIVE', 'SUSPENDED']);
export const PlanSchema = z.enum(['FREE', 'PAID']);
export const InvitationStatusSchema = z.enum(['PENDING', 'ACCEPTED', 'REVOKED']);

export type MemberRole = z.infer<typeof RoleSchema>;
export type MemberStatus = z.infer<typeof StatusSchema>;
export type MemberPlan = z.infer<typeof PlanSchema>;
export type InvitationStatus = z.infer<typeof InvitationStatusSchema>;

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

export type AdminMember = z.infer<typeof AdminMemberSchema>;

export const InvitationSchema = z.object({
  id: z.string(),
  email: z.string(),
  plan: PlanSchema,
  status: InvitationStatusSchema,
  invitedAt: z.string(),
  invitedBy: z.string().nullable(),
  acceptedAt: z.string().nullable(),
});

export type Invitation = z.infer<typeof InvitationSchema>;

export const AdminSettingsSchema = z.object({
  betaAllAccess: z.boolean(),
  updatedAt: z.string(),
});

export type AdminSettings = z.infer<typeof AdminSettingsSchema>;

export type AuditEventType = NonNullable<ContractSchemas['AuditEvent']['type']>;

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
] as const satisfies readonly AuditEventType[];

const PartySchema = z.object({ id: z.string(), displayName: z.string().nullable() });

export const AuditEventSchema = z.object({
  id: z.string(),
  occurredAt: z.string(),
  /**
   * A type a newer server adds must not break the log: any string is accepted and shown with its
   * code when no label matches. The cast only satisfies the contract's closed list.
   */
  type: z.string().transform((type) => type as AuditEventType),
  actor: PartySchema.nullable(),
  subject: PartySchema.nullable(),
  impersonationSessionId: z.string().nullable(),
  httpMethod: z.string().nullable(),
  pathTemplate: z.string().nullable(),
  outcomeStatus: z.number().nullable(),
  /** Always an object; `{}` when the event records no change. */
  detail: z.record(z.string(), z.unknown()),
});

export type AuditEvent = z.infer<typeof AuditEventSchema>;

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
