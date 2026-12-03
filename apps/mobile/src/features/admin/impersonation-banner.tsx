import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { useApiClient } from '@/api';
import { ActionButton } from '@/components/action';
import { useSession, useSessionStore } from '@/features/identity';
import { sansFamilyFor } from '@/ui/fonts';
import { spacing, statusTints } from '@/ui/tokens';

const TICK_MS = 15_000;

/** Whole minutes left, rounded up so the banner reads `còn 30 phút` at the start. */
export function minutesLeft(expiresAt: number, now: number): number {
  return Math.max(0, Math.ceil((expiresAt - now) / 60_000));
}

/**
 * The persistent strip above every member screen while an Admin views as a member. It cannot be
 * dismissed: `Thoát` is the only way out short of expiry, and it ends the session server-side.
 */
export function ImpersonationBanner() {
  const session = useSession();
  const store = useSessionStore();
  const client = useApiClient();
  const router = useRouter();
  const [now, setNow] = useState(() => Date.now());
  const [leaving, setLeaving] = useState(false);
  const impersonation = session.impersonation;

  useEffect(() => {
    if (!impersonation) return undefined;

    const timer = setInterval(() => setNow(Date.now()), TICK_MS);

    return () => clearInterval(timer);
  }, [impersonation]);

  if (!impersonation) return null;

  const memberId = impersonation.member.id;
  const name = impersonation.member.displayName ?? impersonation.member.email;

  async function leave() {
    setLeaving(true);

    try {
      await client.request('post', '/api/v1/me/impersonation/end', {});
    } catch {
      /** Already over on the server (401) or unreachable: the token is dropped either way. */
    } finally {
      store.endImpersonation('exited');
      router.replace(`/admin/members/${memberId}` as never);
    }
  }

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityRole="summary"
      style={[
        styles.banner,
        {
          backgroundColor: statusTints.warning.fill,
          borderBottomColor: statusTints.warning.border,
        },
      ]}
      testID="impersonation-banner"
    >
      <Icon color={statusTints.warning.text} size={20} source="eye-outline" />
      <Text style={[styles.message, { color: statusTints.warning.text }]} variant="bodyMedium">
        Bạn đang xem với tư cách{' '}
        <Text style={{ color: statusTints.warning.text, fontFamily: sansFamilyFor('600') }}>
          {name}
        </Text>
        {` · còn ${minutesLeft(impersonation.expiresAt, now)} phút`}
      </Text>
      <ActionButton
        disabled={leaving}
        loading={leaving}
        onPress={() => void leave()}
        testID="impersonation-exit"
        variant="secondary"
      >
        Thoát
      </ActionButton>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    alignItems: 'center',
    borderBottomWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  message: {
    flex: 1,
    minWidth: 180,
  },
});
