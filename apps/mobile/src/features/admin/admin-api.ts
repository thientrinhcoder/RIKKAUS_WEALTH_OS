import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

import type { AuditEventType, InvitationStatus, MemberPlan, MemberRole, MemberStatus } from '@/api';
import {
  AdminMemberSchema,
  AdminSettingsSchema,
  AuditEventSchema,
  ImpersonationSessionResponseSchema,
  InvitationSchema,
  pageSchema,
} from './admin-schemas';
import { useAdminSessionStore } from './admin-session';

/** Every admin query key starts with `admin`, so ending the admin session drops them all. */
export const PAGE_SIZE = 20;

export interface MemberFilters {
  q: string;
  status: MemberStatus | '';
  plan: MemberPlan | '';
  role: MemberRole | '';
  page: number;
}

function orUndefined<T extends string>(value: T | ''): T | undefined {
  return value === '' ? undefined : value;
}

export function useMembersQuery(filters: MemberFilters) {
  const { client } = useAdminSessionStore();

  return useQuery({
    queryKey: ['admin', 'members', filters],
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }) =>
      (
        await client.request('get', '/api/v1/admin/members', {
          query: {
            q: filters.q.trim() || undefined,
            status: orUndefined(filters.status),
            plan: orUndefined(filters.plan),
            role: orUndefined(filters.role),
            page: filters.page,
            size: PAGE_SIZE,
          },
          schema: pageSchema(AdminMemberSchema),
          signal,
        })
      ).data,
  });
}

/** Every account for a filter picker. The pilot has a handful of members, so one page holds them. */
export function useMemberOptionsQuery() {
  const { client } = useAdminSessionStore();

  return useQuery({
    queryKey: ['admin', 'members', 'options'],
    queryFn: async ({ signal }) =>
      (
        await client.request('get', '/api/v1/admin/members', {
          query: { page: 0, size: 100 },
          schema: pageSchema(AdminMemberSchema),
          signal,
        })
      ).data.items,
  });
}

export function useMemberQuery(memberId: string) {
  const { client } = useAdminSessionStore();

  return useQuery({
    queryKey: ['admin', 'member', memberId],
    queryFn: async ({ signal }) =>
      (
        await client.request('get', '/api/v1/admin/members/{memberId}', {
          pathParams: { memberId },
          schema: AdminMemberSchema,
          signal,
        })
      ).data,
  });
}

export function useUpdateMember(memberId: string) {
  const { client } = useAdminSessionStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (change: { status?: MemberStatus; plan?: MemberPlan; role?: MemberRole }) =>
      (
        await client.request('patch', '/api/v1/admin/members/{memberId}', {
          pathParams: { memberId },
          body: change,
          schema: AdminMemberSchema,
        })
      ).data,
    onSuccess: (member) => {
      queryClient.setQueryData(['admin', 'member', memberId], member);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'members'] });
    },
  });
}

export function useStartImpersonation(memberId: string) {
  const { client } = useAdminSessionStore();

  return useMutation({
    mutationFn: async (reason: string) =>
      (
        await client.request('post', '/api/v1/admin/members/{memberId}/impersonation', {
          pathParams: { memberId },
          body: { reason },
          schema: ImpersonationSessionResponseSchema,
        })
      ).data,
  });
}

export function useInvitationsQuery(status: InvitationStatus | '') {
  const { client } = useAdminSessionStore();

  return useQuery({
    queryKey: ['admin', 'invitations', status],
    queryFn: async ({ signal }) =>
      (
        await client.request('get', '/api/v1/admin/invitations', {
          query: { status: orUndefined(status) },
          schema: z.array(InvitationSchema),
          signal,
        })
      ).data,
  });
}

export function useCreateInvitation() {
  const { client } = useAdminSessionStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: { email: string; plan: MemberPlan }) =>
      (
        await client.request('post', '/api/v1/admin/invitations', {
          body: input,
          schema: InvitationSchema,
        })
      ).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'invitations'] }),
  });
}

export function useRevokeInvitation() {
  const { client } = useAdminSessionStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (invitationId: string) => {
      await client.request('delete', '/api/v1/admin/invitations/{invitationId}', {
        pathParams: { invitationId },
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'invitations'] }),
  });
}

export function useAdminSettingsQuery() {
  const { client } = useAdminSessionStore();

  return useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: async ({ signal }) =>
      (
        await client.request('get', '/api/v1/admin/settings', {
          schema: AdminSettingsSchema,
          signal,
        })
      ).data,
  });
}

export function useSetBetaAllAccess() {
  const { client } = useAdminSessionStore();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (enabled: boolean) =>
      (
        await client.request('put', '/api/v1/admin/settings/beta-all-access', {
          body: { enabled },
          schema: AdminSettingsSchema,
        })
      ).data,
    onSuccess: (settings) => queryClient.setQueryData(['admin', 'settings'], settings),
  });
}

export interface AuditFilters {
  type: AuditEventType | '';
  memberId: string;
  /** `YYYY-MM-DD`, Vietnamese civil dates; empty means unbounded. */
  from: string;
  to: string;
  page: number;
}

/** A Vietnamese civil date's first instant (UTC+7) as an ISO instant. */
function startOfDayInstant(date: string): string {
  return new Date(`${date}T00:00:00+07:00`).toISOString();
}

function endOfDayInstant(date: string): string {
  return new Date(new Date(`${date}T00:00:00+07:00`).getTime() + 86_400_000 - 1).toISOString();
}

export function useAuditEventsQuery(filters: AuditFilters) {
  const { client } = useAdminSessionStore();

  return useQuery({
    queryKey: ['admin', 'audit', filters],
    placeholderData: keepPreviousData,
    queryFn: async ({ signal }) =>
      (
        await client.request('get', '/api/v1/admin/audit-events', {
          query: {
            type: orUndefined(filters.type),
            memberId: filters.memberId || undefined,
            from: filters.from ? startOfDayInstant(filters.from) : undefined,
            to: filters.to ? endOfDayInstant(filters.to) : undefined,
            page: filters.page,
            size: PAGE_SIZE,
          },
          schema: pageSchema(AuditEventSchema),
          signal,
        })
      ).data,
  });
}
