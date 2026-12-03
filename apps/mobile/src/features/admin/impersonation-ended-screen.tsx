import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { StateView } from '@/components/feedback';
import { useSession, useSessionStore } from '@/features/identity';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

/** Replaces the member app once a view-as session ends by itself (expiry or a refused token). */
export function ImpersonationEndedScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const store = useSessionStore();
  const ended = useSession().impersonationEnded;

  function back() {
    const memberId = ended?.memberId;

    store.acknowledgeImpersonationEnded();
    router.replace((memberId ? `/admin/members/${memberId}` : '/admin') as never);
  }

  return (
    <View style={[styles.frame, { backgroundColor: theme.colors.background }]}>
      <View style={styles.column}>
        <StateView
          action={
            <ActionButton onPress={back} testID="impersonation-ended-back" variant="primary">
              Về cổng quản trị
            </ActionButton>
          }
          detail={
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyLarge">
              Quay lại hồ sơ thành viên.
            </Text>
          }
          icon="clock-alert-outline"
          live="assertive"
          message="Phiên xem đã kết thúc"
          testID="impersonation-ended"
          tone="warning"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.md,
  },
  column: {
    alignSelf: 'center',
    maxWidth: 480,
    width: '100%',
  },
});
