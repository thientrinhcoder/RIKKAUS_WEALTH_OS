import { useRouter } from 'expo-router';
import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import { StyleSheet, View } from 'react-native';

import { classifyApiError } from '@/api';
import { CardShell } from '@/components/data';
import { ErrorState, LoadingState, SuccessState, useSnackbar } from '@/components/feedback';
import { FormShell, TextField, type ValidationResult } from '@/components/form';
import { UnsavedChangesDialog } from '@/components/overlay';
import { focusFieldByTestId } from '@/features/settings/focus-field';
import { RefreshFailedBanner } from '@/features/settings/refresh-failed-banner';
import { SettingsScreenFrame } from '@/features/settings/settings-screen-frame';
import { useWarnBeforeUnload } from '@/features/settings/use-warn-before-unload';
import { spacing } from '@/ui/tokens';
import {
  useProfileQuery,
  useUpdateProfileMutation,
  validateDisplayName,
  type Profile,
} from './profile-api';

const SETTINGS_ROUTE = '/settings';
const NAME_FIELD = 'displayName';
const NAME_TEST_ID = 'profile-display-name';
const NAME_LABEL = 'Tên hiển thị';

/**
 * Hồ sơ cá nhân (design #48): the display name is the only editable field, the email is
 * read-only. Saving keeps the user here and confirms what changed.
 */
export function ProfileScreen() {
  const router = useRouter();
  const query = useProfileQuery();
  const goBack = () => router.replace(SETTINGS_ROUTE as never);
  /** Set by the form, so the back control asks before discarding an unsaved name. */
  const leaveGuardRef = useRef<(() => void) | null>(null);

  return (
    <SettingsScreenFrame
      backLabel="Quay lại Hồ sơ và cài đặt"
      description="Tên hiển thị là thông tin duy nhất bạn chỉnh sửa tại đây."
      onBack={() => (leaveGuardRef.current === null ? goBack() : leaveGuardRef.current())}
      testID="profile-screen"
      title="Hồ sơ cá nhân"
    >
      {query.data !== undefined ? (
        <>
          {query.isError ? (
            <RefreshFailedBanner
              error={query.error}
              onRetry={() => void query.refetch()}
              subject="hồ sơ"
              testID="profile-refresh-failed"
            />
          ) : null}
          <ProfileForm
            key={query.data.id}
            leaveGuardRef={leaveGuardRef}
            onLeave={goBack}
            profile={query.data}
          />
        </>
      ) : query.isError ? (
        <ProfileLoadError
          error={query.error}
          onBack={goBack}
          onRetry={() => void query.refetch()}
        />
      ) : (
        <LoadingState
          accessibilityLabel="Đang tải hồ sơ cá nhân"
          lines={4}
          reservedHeight={260}
          statusLabel="Đang tải"
          testID="profile-loading"
        />
      )}
    </SettingsScreenFrame>
  );
}

function ProfileLoadError({
  error,
  onRetry,
  onBack,
}: {
  error: unknown;
  onRetry: () => void;
  onBack: () => void;
}) {
  const presentation = classifyApiError(error);

  return (
    <ErrorState
      message={`Không tải được hồ sơ cá nhân. ${presentation.title}. ${presentation.message}`}
      onRetry={onRetry}
      onSafeReturn={onBack}
      preserved="Hồ sơ của bạn không bị thay đổi."
      retryLabel="Thử lại"
      safeReturnLabel="Quay lại"
      testID="profile-load-error"
      variant={presentation.variant}
    />
  );
}

interface ProfileFormProps {
  profile: Profile;
  onLeave: () => void;
  leaveGuardRef: MutableRefObject<(() => void) | null>;
}

function ProfileForm({ profile, onLeave, leaveGuardRef }: ProfileFormProps) {
  const snackbar = useSnackbar();
  const mutation = useUpdateProfileMutation();
  /**
   * What the form was seeded from, updated only by this form's own save, so a background refetch
   * never turns an untouched field dirty or overwrites what the user is typing.
   */
  const [savedDisplayName, setSavedDisplayName] = useState(profile.displayName ?? '');
  const [draft, setDraft] = useState(savedDisplayName);
  /** One save at a time, whether it starts from the submit button or from the error's retry. */
  const inFlightRef = useRef(false);
  const [nameError, setNameError] = useState<string | undefined>();
  const [saveError, setSaveError] = useState<unknown>(null);
  const [savedName, setSavedName] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);

  /** Compared with what the server holds, so typing a name back to its saved value is clean. */
  const isDirty = draft.trim() !== savedDisplayName;

  useWarnBeforeUnload(isDirty);

  const validate = (): ValidationResult => {
    const message = validateDisplayName(draft);

    setNameError(message);

    return message === undefined ? [] : [{ name: NAME_FIELD, label: NAME_LABEL, message }];
  };

  const save = async () => {
    if (inFlightRef.current) return;

    inFlightRef.current = true;
    setSaveError(null);

    try {
      const updated = await mutation.mutateAsync(draft.trim());

      setSavedDisplayName(updated.displayName ?? '');
      setDraft(updated.displayName ?? '');
      setSavedName(updated.displayName ?? '');
      snackbar.show({ message: 'Đã lưu hồ sơ.' });
    } catch (error) {
      const presentation = classifyApiError(error);

      if (presentation.fields.includes(NAME_FIELD)) {
        setNameError(`Máy chủ không nhận tên này. Nhập tên không để trống, tối đa 120 ký tự.`);
        focusFieldByTestId(`${NAME_TEST_ID}-input`);
        return;
      }

      setSaveError(error);
    } finally {
      inFlightRef.current = false;
    }
  };

  /** A retry is a submit: it validates first and shares the single-save guard. */
  const retry = () => {
    if (validate().length === 0) void save();
  };

  const requestLeave = () => {
    if (isDirty) setLeaving(true);
    else onLeave();
  };

  /** Refreshed after every render so the back control sees the current dirty state. */
  useEffect(() => {
    leaveGuardRef.current = requestLeave;
  });
  useEffect(
    () => () => {
      leaveGuardRef.current = null;
    },
    [leaveGuardRef],
  );

  return (
    <View style={styles.stack}>
      {savedName !== null && !isDirty ? (
        <SuccessState
          message={`Đã lưu hồ sơ. Tên hiển thị đã đổi thành “${savedName}”.`}
          nextActionLabel="Quay lại Hồ sơ & cài đặt"
          onNextAction={onLeave}
          testID="profile-saved"
        />
      ) : null}

      {saveError === null ? null : (
        <ErrorState
          message={`Chưa lưu được hồ sơ. ${classifyApiError(saveError).title}. ${classifyApiError(saveError).message}`}
          onRetry={retry}
          preserved="Tên bạn vừa nhập vẫn còn trong ô bên dưới."
          retryLabel="Thử lại"
          testID="profile-save-error"
          variant={classifyApiError(saveError).variant}
        />
      )}

      <CardShell testID="profile-card">
        <FormShell
          onCancel={requestLeave}
          onFocusField={() => focusFieldByTestId(`${NAME_TEST_ID}-input`)}
          onSubmit={save}
          submitLabel="Lưu hồ sơ"
          testID="profile-form"
          validate={validate}
        >
          <TextField
            errorText={nameError}
            helperText="Tên xuất hiện trong lời chào và khu vực tài khoản. Tối đa 120 ký tự."
            label={NAME_LABEL}
            onBlur={() => setNameError(validateDisplayName(draft))}
            onChangeValue={(next) => {
              setDraft(next);
              setSavedName(null);
              if (nameError !== undefined) setNameError(undefined);
            }}
            required
            testID={NAME_TEST_ID}
            value={draft}
          />

          <TextField
            autoCapitalize="none"
            helperText="Email đến từ tài khoản Google bạn dùng để đăng nhập và không chỉnh sửa tại đây."
            keyboardType="email-address"
            label="Email tài khoản"
            readOnly
            testID="profile-email"
            value={profile.email}
          />
        </FormShell>
      </CardShell>

      <UnsavedChangesDialog
        consequence="Tên hiển thị bạn vừa nhập chưa được lưu. Bạn có thể tiếp tục chỉnh sửa hoặc bỏ thay đổi để quay lại."
        discardLabel="Bỏ thay đổi"
        isDirty={isDirty}
        keepEditingLabel="Tiếp tục chỉnh sửa"
        onDiscard={() => {
          setLeaving(false);
          onLeave();
        }}
        onKeepEditing={() => {
          setLeaving(false);
          focusFieldByTestId(`${NAME_TEST_ID}-input`);
        }}
        testID="profile-unsaved"
        title="Giữ thay đổi chưa lưu?"
        visible={leaving}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: spacing.md,
  },
});
