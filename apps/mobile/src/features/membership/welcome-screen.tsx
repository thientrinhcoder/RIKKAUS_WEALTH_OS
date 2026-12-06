import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Checkbox, Text } from 'react-native-paper';

import { classifyApiError, isProblemType } from '@/api';
import { ActionButton } from '@/components/action';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { useSession, useSessionStore, useSignOutDialog } from '@/features/identity';
import { sansFamilyFor } from '@/ui/fonts';
import { radius, rules, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';
import { useAcceptInvitation } from './membership-api';

export const SUPPORT_CONSENT_LABEL =
  'Tôi đồng ý cho đội ngũ Rikkaus truy cập dữ liệu tài chính của tôi ở chế độ chỉ xem khi cần hỗ trợ. Mỗi lần truy cập đều được ghi lại và tôi có thể rút lại đồng ý bất cứ lúc nào trong Cài đặt.';

/**
 * Nhận lời mời (`/welcome`): shown once, before any member data, to an invited account whose
 * `invitationAccepted` is false. The support-access consent is a separate, unticked checkbox and
 * `Bắt đầu` works with or without it (PDPL: consent is never a condition of using the service).
 */
export function WelcomeScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const store = useSessionStore();
  const accept = useAcceptInvitation();
  /** One sign-out at a time, with a retry snackbar when the server cannot be reached. */
  const signOut = useSignOutDialog();
  const [consent, setConsent] = useState(false);
  /** An API that predates plans omits it; every such account is on the Free plan. */
  const plan = useSession().user?.plan ?? 'FREE';
  const [error, setError] = useState<string | null>(null);

  function start() {
    setError(null);
    accept.mutate(consent, {
      onSuccess: (user) => {
        store.updateUser(user);
        router.replace('/');
      },
      onError: (failure) => {
        const user = store.getSnapshot().user;

        /** Already accepted (another tab): the server agrees, so continue. */
        if (isProblemType(failure, 'urn:rikkaus:problem:invitation-already-accepted') && user) {
          store.updateUser({ ...user, invitationAccepted: true });
          router.replace('/');

          return;
        }

        const presentation = classifyApiError(failure);

        setError(
          presentation.kind === 'network'
            ? 'Kết nối bị gián đoạn. Lựa chọn đồng ý vẫn giữ nguyên trên màn hình; hãy bấm Bắt đầu lần nữa.'
            : presentation.message,
        );
      },
    });
  }

  return (
    <ScrollView
      contentContainerStyle={styles.scroll}
      style={{ backgroundColor: theme.colors.background }}
      testID="welcome-screen"
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.outlineVariant,
            borderTopColor: theme.colors.brandNavy,
            borderTopWidth: rules.cardTop,
          },
        ]}
      >
        <ScreenHeading>Chào mừng bạn đến với Rikkaus</ScreenHeading>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyLarge">
          Bạn đã được mời dùng thử với gói{' '}
          <Text style={{ color: theme.colors.onSurface, fontFamily: sansFamilyFor('600') }}>
            {plan === 'PAID' ? 'Trả phí' : 'Miễn phí'}
          </Text>{' '}
          — trong giai đoạn thử nghiệm, mọi tính năng đều mở.
        </Text>

        <View style={styles.block} testID="welcome-terms">
          <Text variant="titleSmall">Điều khoản dùng thử</Text>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            Rikkaus đang thử nghiệm; tính năng và giao diện có thể thay đổi. Dữ liệu tài chính bạn
            nhập chỉ dùng để tính toán cho chính bạn. Bạn đăng nhập bằng Google; Rikkaus không lưu
            mật khẩu của bạn.
          </Text>
        </View>

        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelLarge">
          Tuỳ chọn
        </Text>

        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: consent }}
          // react-native-web does not turn accessibilityState.checked into aria-checked.
          aria-checked={consent}
          onPress={() => setConsent((value) => !value)}
          style={[
            styles.consent,
            {
              backgroundColor: theme.colors.surfaceVariant,
              borderColor: theme.colors.outlineVariant,
            },
          ]}
          testID="welcome-consent"
        >
          {/** The whole row is the control; the box itself only draws the state. */}
          <View pointerEvents="none">
            <Checkbox.Android
              color={theme.colors.primary}
              status={consent ? 'checked' : 'unchecked'}
            />
          </View>
          <Text style={styles.consentText} variant="bodyMedium">
            {SUPPORT_CONSENT_LABEL}
          </Text>
        </Pressable>

        {error ? (
          <View accessibilityRole="alert" style={styles.block} testID="welcome-error">
            <Text style={{ color: theme.colors.error }} variant="titleSmall">
              Chưa lưu được lựa chọn của bạn
            </Text>
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              {error}
            </Text>
          </View>
        ) : null}

        <ActionButton
          loading={accept.isPending}
          disabled={accept.isPending}
          onPress={start}
          testID="welcome-start"
          variant="primary"
        >
          Bắt đầu
        </ActionButton>
        {/** Signed in with the wrong Google account: leave without accepting. */}
        <ActionButton
          disabled={accept.isPending}
          onPress={signOut.open}
          testID="welcome-sign-out"
          variant="text"
        >
          Đăng xuất
        </ActionButton>
      </View>
      {signOut.dialog}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.md,
  },
  card: {
    alignSelf: 'center',
    borderRadius: radius.card,
    borderWidth: 1,
    gap: spacing.md,
    maxWidth: 480,
    padding: spacing.lg,
    width: '100%',
  },
  block: {
    gap: spacing.xs,
  },
  consent: {
    alignItems: 'flex-start',
    borderRadius: radius.input,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    padding: spacing.sm,
  },
  consentText: {
    flex: 1,
    paddingTop: spacing.xs,
  },
});
