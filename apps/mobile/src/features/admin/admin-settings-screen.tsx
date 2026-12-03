import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Switch, Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { CardShell } from '@/components/data';
import { LoadingState } from '@/components/feedback';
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
      <AdminPageHeader description="Cài đặt áp dụng cho mọi thành viên." title="Cài đặt" />

      {settings.isPending ? (
        <LoadingState accessibilityLabel="Đang tải cài đặt" reservedHeight={120} />
      ) : settings.isError ? (
        <QueryError
          error={settings.error}
          onRetry={() => void settings.refetch()}
          testID="admin-settings-error"
        />
      ) : (
        <CardShell testID="admin-settings-beta">
          <View style={styles.row}>
            <View style={styles.copy}>
              <Text variant="titleMedium">Mở khoá toàn bộ cho gói Miễn phí</Text>
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                {enabled
                  ? 'Đang bật: trong giai đoạn thử nghiệm, gói Miễn phí dùng được mọi tính năng.'
                  : 'Đang tắt: gói Miễn phí chỉ dùng được tính năng của gói.'}
                {updatedAt ? ` Cập nhật ${updatedAt}.` : ''}
              </Text>
            </View>
            <Switch
              accessibilityLabel="Mở khoá toàn bộ cho gói Miễn phí"
              disabled={save.isPending}
              onValueChange={(next) => void toggle(next)}
              testID="admin-settings-beta-switch"
              value={Boolean(enabled)}
            />
          </View>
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
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
});
