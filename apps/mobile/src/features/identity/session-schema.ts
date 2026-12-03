import { z } from 'zod';

/**
 * The `SessionResponse` every sign-in and renewal returns. `refreshToken` is present for a native
 * client and omitted for the web client, whose refresh token travels in the HttpOnly cookie.
 * `displayName` is null for a Google account without a name claim and no preferred name.
 */
export const SessionUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  displayName: z.string().nullable(),
  /**
   * False until the member accepts the invitation screen (`/welcome`). An API that predates
   * invitations omits it; those accounts predate invitations too, so it reads as accepted.
   */
  invitationAccepted: z.boolean().optional().default(true),
  /** The plan the member was invited with, named on `/welcome`. */
  plan: z.enum(['FREE', 'PAID']).optional(),
  /** Present, and true, only for an Admin. Never rendered: it only decides who may see the gate. */
  adminPortal: z.boolean().optional(),
});

export type SessionUser = z.infer<typeof SessionUserSchema>;

export const SessionResponseSchema = z.object({
  accessToken: z.string().min(1),
  tokenType: z.string(),
  expiresInSeconds: z.number(),
  refreshToken: z.string().min(1).optional(),
  user: SessionUserSchema,
});

export type SessionResponse = z.infer<typeof SessionResponseSchema>;
