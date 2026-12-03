import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { TextareaField } from '@/components/form';
import { OverlayShell } from '@/components/overlay';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

export const REASON_MIN = 5;
export const REASON_MAX = 500;

/** The reason rule of the contract (5–500 characters), checked before anything is sent. */
export function reasonError(reason: string): string | null {
  const length = reason.trim().length;

  if (length === 0) return 'Nhập lý do truy cập.';
  if (length < REASON_MIN) return `Lý do cần ít nhất ${REASON_MIN} ký tự.`;
  if (length > REASON_MAX) return `Lý do tối đa ${REASON_MAX} ký tự.`;

  return null;
}

interface ImpersonationDialogProps {
  visible: boolean;
  memberName: string;
  busy: boolean;
  /** A server refusal, already worded. */
  error: string | null;
  onStart: (reason: string) => void;
  onCancel: () => void;
}

/**
 * Bắt đầu đăng nhập thay. Typing a reason is data the Admin would lose, so the dialog closes only
 * through `Huỷ` or a successful start, never a scrim tap.
 */
export function ImpersonationDialog({
  visible,
  memberName,
  busy,
  error,
  onStart,
  onCancel,
}: ImpersonationDialogProps) {
  const theme = useAppTheme();
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);
  const fieldError = touched ? reasonError(reason) : null;

  function start() {
    setTouched(true);

    if (reasonError(reason) === null) onStart(reason.trim());
  }

  function cancel() {
    setReason('');
    setTouched(false);
    onCancel();
  }

  const title = `Xem với tư cách ${memberName}`;

  return (
    <OverlayShell
      accessibilityLabel={title}
      dismissPolicy="explicit-only"
      onDismiss={cancel}
      testID="impersonation-dialog"
      visible={visible}
    >
      <Text accessibilityRole="header" variant="titleMedium">
        {title}
      </Text>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyLarge">
        Phiên chỉ xem, tối đa 30 phút, và mọi thao tác được ghi lại. Thành viên sẽ thấy lần truy cập
        này trong lịch sử.
      </Text>
      <TextareaField
        errorText={fieldError ?? undefined}
        helperText={`${REASON_MIN}–${REASON_MAX} ký tự`}
        label="Lý do truy cập"
        onBlur={() => setTouched(true)}
        onChangeValue={setReason}
        required
        rows={3}
        testID="impersonation-reason"
        value={reason}
      />
      {error ? (
        <Text
          accessibilityRole="alert"
          style={{ color: theme.colors.error }}
          testID="impersonation-dialog-error"
          variant="bodyMedium"
        >
          {error}
        </Text>
      ) : null}
      <View style={styles.actions}>
        <ActionButton onPress={cancel} testID="impersonation-cancel" variant="secondary">
          Huỷ
        </ActionButton>
        <ActionButton
          disabled={busy}
          loading={busy}
          onPress={start}
          testID="impersonation-start"
          variant="primary"
        >
          Bắt đầu xem
        </ActionButton>
      </View>
    </OverlayShell>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'flex-end',
  },
});
