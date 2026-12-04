import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

import { absentWhenNull, useApiClient } from '@/api';
import { SessionUserSchema } from '@/features/identity/session-schema';

/** `null` from the server reads as absent; see `absentWhenNull`. */
export const SupportAccessSchema = z.object({
  consentGranted: z.boolean(),
  consentRecordedAt: absentWhenNull(z.string()),
  /** The support session running right now, if any; withdrawing consent ends it at once. */
  activeSession: absentWhenNull(
    z.object({
      sessionId: z.string(),
      adminDisplayName: absentWhenNull(z.string()),
      startedAt: z.string(),
      expiresAt: z.string(),
    }),
  ),
});

export const EndCauseSchema = z.enum(['EXITED', 'EXPIRED', 'CONSENT_WITHDRAWN', 'REVOKED']);

export type ImpersonationEndCause = z.infer<typeof EndCauseSchema>;

export const SupportAccessEntrySchema = z.object({
  sessionId: z.string(),
  adminDisplayName: absentWhenNull(z.string()),
  reason: z.string(),
  startedAt: z.string(),
  endedAt: absentWhenNull(z.string()),
  endCause: absentWhenNull(EndCauseSchema),
  requestCount: z.number(),
});

export type SupportAccessEntry = z.infer<typeof SupportAccessEntrySchema>;

/** How a support session ended, worded for both the member's history and the audit log. */
export const END_CAUSE_LABEL: Record<ImpersonationEndCause, string> = {
  EXITED: 'Đã thoát',
  EXPIRED: 'Hết thời gian',
  CONSENT_WITHDRAWN: 'Đã rút đồng ý',
  REVOKED: 'Bị kết thúc',
};

export function useAcceptInvitation() {
  const client = useApiClient();

  return useMutation({
    mutationFn: async (supportAccessConsent: boolean) =>
      (
        await client.request('post', '/api/v1/me/invitation-acceptance', {
          body: { supportAccessConsent },
          schema: SessionUserSchema,
        })
      ).data,
  });
}

export function useSupportAccessQuery() {
  const client = useApiClient();

  return useQuery({
    queryKey: ['support-access'],
    queryFn: async ({ signal }) =>
      (
        await client.request('get', '/api/v1/me/support-access', {
          schema: SupportAccessSchema,
          signal,
        })
      ).data,
  });
}

/** Every support session on this account, newest first; the list is whole and unpaged. */
export function useSupportHistoryQuery() {
  const client = useApiClient();

  return useQuery({
    queryKey: ['support-access', 'history'],
    queryFn: async ({ signal }) =>
      (
        await client.request('get', '/api/v1/me/support-access/history', {
          schema: z.array(SupportAccessEntrySchema),
          signal,
        })
      ).data,
  });
}

export function useSetSupportConsent() {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (granted: boolean) =>
      (
        await client.request('put', '/api/v1/me/support-access/consent', {
          body: { granted },
          schema: SupportAccessSchema,
        })
      ).data,
    onSuccess: (access) => {
      queryClient.setQueryData(['support-access'], access);
      void queryClient.invalidateQueries({ queryKey: ['support-access', 'history'] });
    },
  });
}
