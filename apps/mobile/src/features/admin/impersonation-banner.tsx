import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button, Icon, Text } from 'react-native-paper';

import { useApiClient } from '@/api';
import { useSession, useSessionStore } from '@/features/identity';
import { sansFamilyFor } from '@/ui/fonts';
import { colors, radius, rules, spacing, statusTints } from '@/ui/tokens';

const TICK_MS = 15_000;
/** One polite status message when this many minutes remain; the countdown is never read out. */
const WARN_MINUTES = 5;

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

  const minutes = minutesLeft(impersonation.expiresAt, now);

  return (
    <View
      aria-label="Phiên hỗ trợ chỉ xem"
      role="region"
      style={[
        styles.banner,
        { backgroundColor: statusTints.warning.fill, borderBottomColor: colors.warning },
      ]}
      testID="impersonation-banner"
    >
      <Icon color={colors.warning} size={20} source="eye-outline" />
      <Text style={[styles.message, { color: colors.ink }]} variant="bodyMedium">
        Bạn đang xem với tư cách{' '}
        <Text style={{ color: colors.ink, fontFamily: sansFamilyFor('600') }}>{name}</Text>
        {` · còn ${minutes} phút`}
      </Text>
      {/** Secondary shape in the warning colour (guideline 11.2), so it is drawn here. */}
      <Button
        accessibilityLabel="Thoát"
        buttonColor={colors.surface}
        contentStyle={styles.exitContent}
        disabled={leaving}
        loading={leaving}
        mode="outlined"
        onPress={() => void leave()}
        style={[styles.exit, { borderColor: colors.warning }]}
        testID="impersonation-exit"
        textColor={colors.warning}
      >
        Thoát
      </Button>
      <Text accessibilityLiveRegion="polite" style={styles.srOnly}>
        {minutes > 0 && minutes <= WARN_MINUTES
          ? 'Phiên hỗ trợ sắp kết thúc, còn tối đa 5 phút.'
          : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    alignItems: 'center',
    borderBottomWidth: rules.cardTop,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  message: {
    flex: 1,
    minWidth: 0,
  },
  exit: {
    borderRadius: radius.input,
  },
  exitContent: {
    minHeight: 44,
  },
  srOnly: {
    height: 1,
    overflow: 'hidden',
    position: 'absolute',
    width: 1,
  },
});
