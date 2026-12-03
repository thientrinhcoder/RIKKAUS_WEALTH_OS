import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Switch, Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { CardShell, RecordRow } from '@/components/data';
import { LoadingState, StateView } from '@/components/feedback';
import { useConfirm } from '@/components/overlay';
import {
  SettingsScreenFrame,
  SettingsSectionTitle,
} from '@/features/settings/settings-screen-frame';
import { formatTimestamp, parseInstant } from '@/time';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';
import {
  useSetSupportConsent,
  useSupportAccessQuery,
  useSupportHistoryQuery,
  type SupportAccessEntry,
} from './membership-api';
import { PageControls } from './page-controls';
import { QueryError } from './query-error';

const END_CAUSE_LABEL: Record<NonNullable<SupportAccessEntry['endCause']>, string> = {
  EXITED: 'Đã thoát',
  EXPIRED: 'Hết thời gian',
  CONSENT_WITHDRAWN: 'Đã rút đồng ý',
  REVOKED: 'Đã kết thúc',
};

function timeOf(value: string | null): string | null {
  const instant = parseInstant(value);

  return instant ? formatTimestamp(instant) : null;
}

/**
 * Lịch sử truy cập hỗ trợ (`/settings/support-access`): the member's own record of every time an
 * Admin viewed their data, and the switch that grants or withdraws that access.
 */
export function SupportAccessScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const access = useSupportAccessQuery();
  const [page, setPage] = useState(0);
  const history = useSupportHistoryQuery(page);
  const setConsent = useSetSupportConsent();
  const { confirm, dialog } = useConfirm();
  const [consentError, setConsentError] = useState<string | null>(null);

  async function toggle(next: boolean) {
    setConsentError(null);

    if (
      !next &&
      !(await confirm({
        title: 'Rút lại đồng ý?',
        consequence: 'Phiên hỗ trợ đang diễn ra (nếu có) sẽ kết thúc ngay.',
        confirmLabel: 'Rút lại',
        cancelLabel: 'Giữ nguyên',
      }))
    ) {
      return;
    }

    setConsent.mutate(next, {
      onError: (error) => {
        const failure = classifyApiError(error);

        setConsentError(`${failure.title}. ${failure.message}`);
      },
    });
  }

  const granted = setConsent.isPending ? setConsent.variables : access.data?.consentGranted;
  const recordedAt = timeOf(access.data?.consentRecordedAt ?? null);

  return (
    <SettingsScreenFrame
      backLabel="Quay lại Hồ sơ và cài đặt"
      description="Những lần đội ngũ Rikkaus xem dữ liệu của bạn ở chế độ chỉ xem để hỗ trợ."
      onBack={() => router.replace('/settings' as never)}
      testID="support-access"
      title="Lịch sử truy cập hỗ trợ"
    >
      <View style={styles.section}>
        <SettingsSectionTitle>Đồng ý hỗ trợ truy cập</SettingsSectionTitle>
        <CardShell>
          {access.isPending ? (
            <LoadingState accessibilityLabel="Đang tải quyền hỗ trợ truy cập" reservedHeight={72} />
          ) : access.isError ? (
            <QueryError
              error={access.error}
              onRetry={() => void access.refetch()}
              testID="support-access-error"
            />
          ) : (
            <View style={styles.consent}>
              <View style={styles.consentCopy}>
                <Text variant="titleSmall">Cho phép xem dữ liệu khi cần hỗ trợ</Text>
                <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                  {granted
                    ? 'Đang bật. Mỗi lần truy cập đều được ghi lại bên dưới.'
                    : 'Đang tắt. Đội ngũ Rikkaus không thể xem dữ liệu của bạn.'}
                  {recordedAt ? ` Cập nhật ${recordedAt}.` : ''}
                </Text>
              </View>
              <Switch
                accessibilityLabel="Cho phép xem dữ liệu khi cần hỗ trợ"
                disabled={setConsent.isPending}
                onValueChange={(next) => void toggle(next)}
                testID="support-access-consent"
                value={Boolean(granted)}
              />
            </View>
          )}
          {consentError ? (
            <Text
              accessibilityRole="alert"
              style={{ color: theme.colors.error }}
              testID="support-access-consent-error"
              variant="bodyMedium"
            >
              {consentError}
            </Text>
          ) : null}
        </CardShell>
      </View>

      <View style={styles.section}>
        <SettingsSectionTitle>Lịch sử</SettingsSectionTitle>
        {history.isPending ? (
          <LoadingState accessibilityLabel="Đang tải lịch sử truy cập" reservedHeight={160} />
        ) : history.isError ? (
          <QueryError
            error={history.error}
            onRetry={() => void history.refetch()}
            testID="support-history-error"
          />
        ) : history.data.items.length === 0 ? (
          <StateView
            detail={
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyLarge">
                Khi đội ngũ Rikkaus xem dữ liệu của bạn để hỗ trợ, mỗi lần sẽ hiện ở đây.
              </Text>
            }
            icon="history"
            message="Chưa có lần truy cập hỗ trợ nào"
            testID="support-history-empty"
            tone="neutral"
          />
        ) : (
          <CardShell>
            {history.data.items.map((entry) => {
              const started = timeOf(entry.startedAt);
              const ended = timeOf(entry.endedAt);

              return (
                <RecordRow
                  category={entry.reason}
                  date={ended ? `${started} – ${ended}` : (started ?? undefined)}
                  key={entry.sessionId}
                  primaryValue={`${entry.requestCount} yêu cầu`}
                  status={
                    entry.endCause
                      ? { tone: 'info', label: END_CAUSE_LABEL[entry.endCause] }
                      : { tone: 'warning', label: 'Đang diễn ra' }
                  }
                  testID={`support-history-${entry.sessionId}`}
                  title={entry.adminDisplayName ?? 'Đội ngũ Rikkaus'}
                />
              );
            })}
            <PageControls
              onChange={setPage}
              page={history.data.page}
              testID="support-history-pager"
              totalPages={history.data.totalPages}
            />
          </CardShell>
        )}
      </View>
      {dialog}
    </SettingsScreenFrame>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  consent: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  consentCopy: {
    flex: 1,
    gap: spacing.xs,
  },
});
