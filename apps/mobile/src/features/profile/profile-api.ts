import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

import { useApiClient } from '@/api';

/**
 * `GET/PUT /api/v1/profile`. The display name is the only editable field; the email comes from
 * the verified Google identity and is read-only here, so the request carries no email at all.
 */
export const PROFILE_QUERY_KEY = ['profile'] as const;

/** The API refuses a blank name and one longer than 120 characters after trimming. */
export const DISPLAY_NAME_MAX_LENGTH = 120;

const ProfileSchema = z.object({
  id: z.string(),
  email: z.string(),
  /** `null` for an account that never had a name: Google sent none and the user set none. */
  displayName: z.string().nullable(),
});

export type Profile = z.infer<typeof ProfileSchema>;

export function useProfileQuery() {
  const client = useApiClient();

  return useQuery({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: async ({ signal }) =>
      (await client.request('get', '/api/v1/profile', { schema: ProfileSchema, signal })).data,
  });
}

export function useUpdateProfileMutation() {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (displayName: string) =>
      (
        await client.request('put', '/api/v1/profile', {
          body: { displayName },
          schema: ProfileSchema,
        })
      ).data,
    /** The response is the profile after the change, so the cache takes it without a refetch. */
    onSuccess: (profile) => queryClient.setQueryData(PROFILE_QUERY_KEY, profile),
  });
}

/**
 * The client-side check mirrors the contract so the common mistakes are caught before a round
 * trip; the server still decides, and its `validation-failed` is mapped onto the same field.
 * Length is counted in UTF-16 units, as the server counts it.
 */
export function validateDisplayName(value: string): string | undefined {
  const trimmed = value.trim();

  if (trimmed === '') return 'Nhập tên hiển thị để tiếp tục.';
  if (trimmed.length > DISPLAY_NAME_MAX_LENGTH) {
    return `Tên hiển thị tối đa ${DISPLAY_NAME_MAX_LENGTH} ký tự.`;
  }
  if (trimmed.includes('\u0000')) return 'Tên hiển thị chứa ký tự không hợp lệ.';

  return undefined;
}
