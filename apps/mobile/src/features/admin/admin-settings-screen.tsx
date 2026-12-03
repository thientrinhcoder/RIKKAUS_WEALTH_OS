import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Switch, Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { CardShell } from '@/components/data';
import { LoadingState, useSnackbar } from '@/components/feedback';
import { useConfirm } from '@/components/overlay';
import { QueryError } from '@/features/membership/query-error';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';
import { useAdminSettingsQuery, useSetBetaAllAccess } from './admin-api';
import { formatMoment } from './admin-format';
import { AdminPageHeader } from './admin-page-header';

/** `/admin/settings`: the `beta_all_access` switch that opens every feature to the Free plan. */
export function AdminSettingsScreen() {
  const theme = useAppTheme();
  const settings = useAdminSettingsQuery();
  const save = useSetBetaAllAccess();
  const { confirm, dialog } = useConfirm();
  const { show } = useSnackbar();
  const [error, setError] = useState<string | null>(null);

  async function toggle(enabled: boolean) {
    setError(null);

    if (
      !enabled &&
      !(await confirm({
        title: 'Tắt mở khoá toàn bộ cho gói Miễn phí?',
        consequence: 'Thành viên gói Miễn phí sẽ chỉ dùng được tính năng của gói ngay lập tức.',
        confirmLabel: 'Tắt',
        cancelLabel: 'Huỷ',
      }))
    ) {
      return;
    }

    save.mutate(enabled, {
      onSuccess: (saved) =>
        show({
          message: saved.betaAllAccess
            ? 'Đã bật mở khoá toàn bộ cho gói Miễn phí.'
            : 'Đã tắt mở khoá toàn bộ cho gói Miễn phí.',
        }),
      onError: (failure) => {
        const presentation = classifyApiError(failure);

        setError(`${presentation.title}. ${presentation.message}`);
      },
    });
  }

  const enabled = save.isPending ? save.variables : settings.data?.betaAllAccess;
  const updatedAt = formatMoment(settings.data?.updatedAt);

  return (
    <View style={styles.screen} testID="admin-settings">
      <AdminPageHeader description="Áp dụng cho mọi thành viên." title="Cài đặt" />

      {settings.isPending ? (
        <LoadingState accessibilityLabel="Đang tải cài đặt" reservedHeight={120} />
      ) : settings.isError ? (
        <QueryError
          error={settings.error}
          onRetry={() => void settings.refetch()}
          subject="cài đặt"
          testID="admin-settings-error"
        />
      ) : (
        <CardShell testID="admin-settings-beta">
          <View style={styles.row}>
            <View style={styles.copy}>
              <Text variant="titleMedium">Mở khoá toàn bộ cho gói Miễn phí</Text>
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                Khi bật, thành viên gói Miễn phí dùng được mọi tính năng trong giai đoạn thử nghiệm.
                Áp dụng ngay cho mọi thành viên.
              </Text>
              {updatedAt ? (
                <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodySmall">
                  {`Cập nhật ${updatedAt}`}
                </Text>
              ) : null}
            </View>
            <View style={styles.switch}>
              <Text testID="admin-settings-beta-state" variant="labelLarge">
                {enabled ? 'Bật' : 'Tắt'}
              </Text>
              <Switch
                accessibilityLabel="Mở khoá toàn bộ cho gói Miễn phí"
                disabled={save.isPending}
                onValueChange={(next) => void toggle(next)}
                testID="admin-settings-beta-switch"
                value={Boolean(enabled)}
              />
            </View>
          </View>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodySmall">
            beta_all_access
          </Text>
          {error ? (
            <Text
              accessibilityRole="alert"
              style={{ color: theme.colors.error }}
              variant="bodyMedium"
            >
              {error}
            </Text>
          ) : null}
        </CardShell>
      )}
      {dialog}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.lg,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  switch: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
});
