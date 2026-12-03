import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { CardShell, RecordRow } from '@/components/data';
import { useSession } from '@/features/identity';
import { useSupportAccessQuery } from '@/features/membership/membership-api';
import { useProfileQuery } from '@/features/profile/profile-api';
import { formatRateLine } from '@/money';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';
import { useExchangeRateQuery, useRateStalenessQuery } from './exchange-rate-api';
import { SettingsScreenFrame, SettingsSectionTitle } from './settings-screen-frame';

interface SettingsHubScreenProps {
  /** Opens the shared sign-out confirmation, which the shell layout owns. */
  onSignOut: () => void;
}

/**
 * Hồ sơ & cài đặt (design #48), opened from the top app bar avatar. It is a secondary entry
 * point, not a sixth destination. Each row summarises what it opens, so the current name and
 * rate are readable without opening either screen.
 */
export function SettingsHubScreen({ onSignOut }: SettingsHubScreenProps) {
  const router = useRouter();
  const theme = useAppTheme();
  const profile = useProfileQuery();
  /** While an Admin views as this member, signing out would end the Admin's own session. */
  const viewingAs = useSession().impersonation !== null;
  const supportAccess = useSupportAccessQuery();
  const supportSummary =
    supportAccess.data !== undefined
      ? supportAccess.data.consentGranted
        ? 'Đang cho phép hỗ trợ truy cập'
        : 'Không cho phép hỗ trợ truy cập'
      : supportAccess.isError
        ? 'Chưa tải được'
        : 'Đang tải';
  const rate = useExchangeRateQuery();
  const staleness = useRateStalenessQuery(rate.data?.rate != null);

  /** A cached answer stays readable when a background reload fails. */
  const profileSummary =
    profile.data !== undefined
      ? (profile.data.displayName ?? 'Chưa đặt tên hiển thị')
      : profile.isError
        ? 'Chưa tải được hồ sơ'
        : 'Đang tải';

  const rateSummary =
    rate.data !== undefined
      ? rate.data.rate === null
        ? 'Chưa thiết lập tỷ giá'
        : formatRateLine(rate.data.rate)
      : rate.isError
        ? 'Chưa tải được tỷ giá'
        : 'Đang tải';

  return (
    <SettingsScreenFrame
      backLabel="Quay lại Tổng quan"
      description="Thông tin dùng để cá nhân hóa và quy đổi báo cáo."
      onBack={() => router.replace('/' as never)}
      testID="settings-hub"
      title="Hồ sơ & cài đặt"
    >
      <View style={styles.section}>
        <SettingsSectionTitle>Tài khoản</SettingsSectionTitle>
        <CardShell>
          <RecordRow
            onPress={() => router.push('/settings/profile' as never)}
            primaryValue={profileSummary}
            secondaryValue="Email chỉ đọc"
            testID="settings-row-profile"
            title="Hồ sơ cá nhân"
          />
        </CardShell>
      </View>

      <View style={styles.section}>
        <SettingsSectionTitle>Tiền tệ báo cáo</SettingsSectionTitle>
        <CardShell>
          <RecordRow
            onPress={() => router.push('/settings/exchange-rate' as never)}
            primaryValue={rateSummary}
            secondaryValue={
              staleness.data?.stale === true && !staleness.isError
                ? 'Cần cập nhật · VND là tiền tệ báo cáo'
                : 'VND là tiền tệ báo cáo'
            }
            testID="settings-row-rate"
            title="Tỷ giá USD/VND"
          />
        </CardShell>
      </View>

      <View style={styles.section}>
        <SettingsSectionTitle>Quyền riêng tư</SettingsSectionTitle>
        <CardShell>
          <RecordRow
            onPress={() => router.push('/settings/support-access' as never)}
            primaryValue={supportSummary}
            secondaryValue="Đồng ý hỗ trợ và các lần truy cập"
            testID="settings-row-support-access"
            title="Lịch sử truy cập hỗ trợ"
          />
        </CardShell>
      </View>

      {viewingAs ? null : (
        <View style={styles.section}>
          <SettingsSectionTitle>Phiên đăng nhập</SettingsSectionTitle>
          <CardShell>
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              Đăng xuất kết thúc quyền truy cập dữ liệu trên thiết bị này. Bạn sẽ được hỏi lại trước
              khi đăng xuất.
            </Text>
            <View style={styles.actions}>
              <ActionButton onPress={onSignOut} testID="settings-sign-out" variant="destructive">
                Đăng xuất
              </ActionButton>
            </View>
          </CardShell>
        </View>
      )}
    </SettingsScreenFrame>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
  },
});
