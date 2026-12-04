import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError, httpStatusOf } from '@/api';
import { ActionButton } from '@/components/action';
import { useSnackbar } from '@/components/feedback';
import { TextField } from '@/components/form';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { DEV_SIGN_IN_ENABLED, useGoogleSignIn } from '@/features/identity';
import { radius, rules, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';
import { ADMIN_EXPIRED_MESSAGE } from './admin-copy';
import { useAdminSession, useAdminSessionStore } from './admin-session';

/**
 * `/admin/sign-in`, the only public admin screen. Its copy is deliberately neutral. Google is
 * asked to re-authenticate (`prompt=login`). An account that is not an active Admin gets 404 and
 * is sent to `/` without a word, so the gate never confirms who is or is not an Admin.
 */
export function AdminGateScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const store = useAdminSessionStore();
  const { expiredNotice } = useAdminSession();
  const { show } = useSnackbar();
  const google = useGoogleSignIn({ callbackPath: 'admin/auth/callback', prompt: 'login' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devEmail, setDevEmail] = useState('admin@example.com');
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (!expiredNotice) return;

    show({ message: ADMIN_EXPIRED_MESSAGE });
    store.acknowledgeExpired();
  }, [expiredNotice, show, store]);

  async function run(signIn: () => Promise<'signed-in' | 'stopped'>) {
    setBusy(true);
    setError(null);

    try {
      if ((await signIn()) === 'signed-in') router.replace('/admin/members' as never);
    } catch (failure) {
      if (httpStatusOf(failure) === 404) {
        router.replace('/');

        return;
      }

      const presentation = classifyApiError(failure);

      if (mounted.current) setError(`${presentation.title}. ${presentation.message}`);
    } finally {
      if (mounted.current) setBusy(false);
    }
  }

  function startGoogle() {
    void run(async () => {
      const outcome = await google.prompt();

      if (outcome.kind !== 'code') return 'stopped';

      await store.signInWithGoogle(outcome.input);

      return 'signed-in';
    });
  }

  function startDev() {
    void run(async () => {
      await store.devSignIn(devEmail.trim());

      return 'signed-in';
    });
  }

  const card = [
    styles.card,
    {
      backgroundColor: theme.colors.surface,
      borderColor: theme.colors.outlineVariant,
      borderTopColor: theme.colors.brandNavy,
      borderTopWidth: rules.cardTop,
    },
  ];

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      style={{ backgroundColor: theme.colors.background }}
      testID="admin-gate"
    >
      <View style={styles.column}>
        <View style={card}>
          <ScreenHeading>Đăng nhập quản trị</ScreenHeading>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyLarge">
            Vui lòng xác thực lại bằng tài khoản Google.
          </Text>
          {error ? (
            <Text
              accessibilityRole="alert"
              style={{ color: theme.colors.error }}
              testID="admin-gate-error"
              variant="bodyMedium"
            >
              {error}
            </Text>
          ) : null}
          <ActionButton
            disabled={!google.ready || busy}
            icon="google"
            loading={busy}
            onPress={startGoogle}
            testID="admin-gate-google"
            variant="primary"
          >
            Tiếp tục với Google
          </ActionButton>
        </View>

        {DEV_SIGN_IN_ENABLED ? (
          <View style={[...card, styles.dev]} testID="admin-gate-dev">
            <Text variant="titleMedium">Đăng nhập phát triển</Text>
            <TextField
              autoCapitalize="none"
              keyboardType="email-address"
              label="Email"
              onChangeValue={setDevEmail}
              testID="admin-gate-dev-email"
              value={devEmail}
            />
            <ActionButton
              disabled={!devEmail.trim() || busy}
              onPress={startDev}
              testID="admin-gate-dev-submit"
              variant="secondary"
            >
              Đăng nhập phát triển
            </ActionButton>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.md,
  },
  column: {
    alignSelf: 'center',
    gap: spacing.md,
    maxWidth: 480,
    width: '100%',
  },
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg,
  },
  dev: {
    borderTopWidth: 1,
  },
});
