import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

import { useApiClient } from '@/api';
import { SessionUserSchema } from '@/features/identity/session-schema';

export const SupportAccessSchema = z.object({
  consentGranted: z.boolean(),
  consentRecordedAt: z.string().nullable(),
  activeSession: z.unknown(),
});

export const SupportAccessEntrySchema = z.object({
  sessionId: z.string(),
  adminDisplayName: z.string().nullable(),
  reason: z.string(),
  startedAt: z.string(),
  endedAt: z.string().nullable(),
  endCause: z.enum(['EXITED', 'EXPIRED', 'CONSENT_WITHDRAWN', 'REVOKED']).nullable(),
  requestCount: z.number(),
});

export type SupportAccessEntry = z.infer<typeof SupportAccessEntrySchema>;

const HistoryPageSchema = z.object({
  items: z.array(SupportAccessEntrySchema),
  page: z.number(),
  size: z.number(),
  totalItems: z.number(),
  totalPages: z.number(),
});

export const HISTORY_PAGE_SIZE = 20;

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

export function useSupportHistoryQuery(page: number) {
  const client = useApiClient();

  return useQuery({
    queryKey: ['support-access', 'history', page],
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }) =>
      (
        await client.request('get', '/api/v1/me/support-access/history', {
          query: { page, size: HISTORY_PAGE_SIZE },
          schema: HistoryPageSchema,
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
