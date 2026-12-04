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

  return length < REASON_MIN || length > REASON_MAX ? 'Nhập lý do từ 5 đến 500 ký tự.' : null;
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
  /** Checked when leaving the field and on `Bắt đầu xem`, never while typing (design D10). */
  const [fieldError, setFieldError] = useState<string | null>(null);

  function start() {
    const error = reasonError(reason);

    setFieldError(error);

    if (error === null) onStart(reason.trim());
  }

  function cancel() {
    /** Once the start request is out the session will exist; cancelling cannot take it back. */
    if (busy) return;
    setReason('');
    setFieldError(null);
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
        helperText={`Thành viên sẽ thấy lý do này trong lịch sử truy cập. · ${reason.trim().length}/${REASON_MAX}`}
        label="Lý do truy cập"
        onBlur={() => reason && setFieldError(reasonError(reason))}
        onChangeValue={(next) => {
          setReason(next);
          /** A cleared field drops the old error; the next blur or submit checks again. */
          if (next.trim() === '') setFieldError(null);
        }}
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
        <ActionButton
          disabled={busy}
          onPress={cancel}
          testID="impersonation-cancel"
          variant="secondary"
        >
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
