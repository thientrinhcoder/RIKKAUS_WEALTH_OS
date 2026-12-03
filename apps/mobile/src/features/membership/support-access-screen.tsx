import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Switch, Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { CardShell, RecordRow } from '@/components/data';
import { LoadingState, StateView, useSnackbar } from '@/components/feedback';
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
import { QueryError } from './query-error';

const END_CAUSE_LABEL: Record<NonNullable<SupportAccessEntry['endCause']>, string> = {
  EXITED: 'Đã thoát',
  EXPIRED: 'Hết thời gian',
  CONSENT_WITHDRAWN: 'Đã rút đồng ý',
  REVOKED: 'Bị kết thúc',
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
  const history = useSupportHistoryQuery();
  const setConsent = useSetSupportConsent();
  const { confirm, dialog } = useConfirm();
  const { show } = useSnackbar();
  const [consentError, setConsentError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);

    return () => clearInterval(timer);
  }, []);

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
      onSuccess: (saved) => {
        if (!saved.consentGranted) show({ message: 'Đã rút lại đồng ý hỗ trợ truy cập.' });
      },
      onError: (error) => {
        const failure = classifyApiError(error);

        setConsentError(`${failure.title}. ${failure.message}`);
      },
    });
  }

  const granted = setConsent.isPending ? setConsent.variables : access.data?.consentGranted;
  /**
   * The server refuses an expired session at once but marks it EXPIRED only on its next
   * once-a-minute sweep, so `expiresAt`, not the record, decides whether it is still live.
   */
  const reported = access.data?.activeSession ?? null;
  const active =
    reported && (parseInstant(reported.expiresAt)?.getTime() ?? 0) > now ? reported : null;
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
              subject="quyền hỗ trợ truy cập"
              testID="support-access-error"
            />
          ) : (
            <View style={styles.consent}>
              <View style={styles.consentCopy}>
                <Text variant="titleSmall">Cho phép hỗ trợ truy cập chỉ xem</Text>
                <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                  {granted
                    ? 'Đội ngũ Rikkaus có thể xem dữ liệu của bạn khi cần hỗ trợ, tối đa 30 phút mỗi lần, không thể thay đổi gì.'
                    : 'Đội ngũ Rikkaus không thể xem dữ liệu của bạn.'}
                </Text>
                {recordedAt ? (
                  <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodySmall">
                    {granted ? `Đồng ý ghi nhận ${recordedAt}` : `Rút đồng ý lúc ${recordedAt}`}
                  </Text>
                ) : null}
              </View>
              <Text testID="support-access-consent-state" variant="labelLarge">
                {granted ? 'Bật' : 'Tắt'}
              </Text>
              <Switch
                accessibilityLabel="Cho phép hỗ trợ truy cập chỉ xem"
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
        <SettingsSectionTitle>Các lần truy cập</SettingsSectionTitle>
        {history.isPending ? (
          <LoadingState accessibilityLabel="Đang tải lịch sử truy cập" reservedHeight={160} />
        ) : history.isError ? (
          <QueryError
            error={history.error}
            onRetry={() => void history.refetch()}
            subject="các lần truy cập"
            testID="support-history-error"
          />
        ) : history.data.length === 0 && !active ? (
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
            {active && !history.data.some((entry) => entry.sessionId === active.sessionId) ? (
              <RecordRow
                category="chỉ xem"
                date={timeOf(active.startedAt) ?? undefined}
                primaryValue="Đang diễn ra"
                status={{ tone: 'warning', label: 'Đang diễn ra' }}
                testID="support-access-active"
                title={active.adminDisplayName ?? 'Đội ngũ Rikkaus'}
              />
            ) : null}
            {history.data.map((entry) => {
              const started = timeOf(entry.startedAt);
              const ended = timeOf(entry.endedAt);

              return (
                <RecordRow
                  category={entry.reason}
                  date={`${ended ? `${started} – ${ended}` : started} · ${entry.requestCount} yêu cầu · chỉ xem`}
                  key={entry.sessionId}
                  primaryValue={`${entry.requestCount} yêu cầu`}
                  status={
                    entry.endCause
                      ? { tone: 'info', label: END_CAUSE_LABEL[entry.endCause] }
                      : entry.sessionId === active?.sessionId
                        ? { tone: 'warning', label: 'Đang diễn ra' }
                        : { tone: 'info', label: END_CAUSE_LABEL.EXPIRED }
                  }
                  testID={`support-history-${entry.sessionId}`}
                  title={entry.adminDisplayName ?? 'Đội ngũ Rikkaus'}
                />
              );
            })}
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
