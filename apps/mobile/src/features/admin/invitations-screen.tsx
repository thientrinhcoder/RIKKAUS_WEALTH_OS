import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError, type InvitationStatus, type MemberPlan } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell, RecordRow, Tabs } from '@/components/data';
import { LoadingState, StateView, useSnackbar } from '@/components/feedback';
import { SelectField, TextField } from '@/components/form';
import { useConfirm } from '@/components/overlay';
import { QueryError } from '@/features/membership/query-error';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';
import { useCreateInvitation, useInvitationsQuery, useRevokeInvitation } from './admin-api';
import { adminProblemMessage, INVITATION_STATUS_LABEL, optionsOf, PLAN_LABEL } from './admin-copy';
import { formatMoment } from './admin-format';
import { AdminPageHeader } from './admin-page-header';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STATUS_TABS = [
  { value: 'PENDING', label: 'Đang chờ' },
  { value: 'ACCEPTED', label: 'Đã nhận' },
  { value: 'REVOKED', label: 'Đã thu hồi' },
  { value: 'ALL', label: 'Tất cả' },
] as const;

const STATUS_TONE = { PENDING: 'warning', ACCEPTED: 'success', REVOKED: 'info' } as const;

function describe(error: unknown): string {
  const own = adminProblemMessage(error);

  if (own) return own;

  const failure = classifyApiError(error);

  return `${failure.title}. ${failure.message}`;
}

/** `/admin/invitations`: invite an email with a plan, see pending invitations, revoke one. */
export function InvitationsScreen() {
  const theme = useAppTheme();
  const { show } = useSnackbar();
  const { confirm, dialog } = useConfirm();
  const [tab, setTab] = useState<(typeof STATUS_TABS)[number]['value']>('PENDING');
  const invitations = useInvitationsQuery(tab === 'ALL' ? '' : (tab as InvitationStatus));
  const create = useCreateInvitation();
  const revoke = useRevokeInvitation();
  const [email, setEmail] = useState('');
  const [plan, setPlan] = useState<MemberPlan | ''>('');
  const [touched, setTouched] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  const emailError = !touched
    ? null
    : !email.trim()
      ? 'Nhập email người được mời.'
      : EMAIL_PATTERN.test(email.trim())
        ? null
        : 'Email chưa đúng định dạng.';
  const planError = touched && !plan ? 'Chọn gói cho lời mời.' : null;

  function submit() {
    setTouched(true);
    setFormError(null);

    if (!email.trim() || !EMAIL_PATTERN.test(email.trim()) || !plan) return;

    create.mutate(
      { email: email.trim(), plan },
      {
        onSuccess: (invitation) => {
          show({ message: `Đã gửi lời mời tới ${invitation.email}.` });
          setEmail('');
          setPlan('');
          setTouched(false);
          setTab('PENDING');
        },
        onError: (error) => setFormError(describe(error)),
      },
    );
  }

  async function revokeOne(id: string, address: string) {
    setListError(null);

    const confirmed = await confirm({
      title: `Thu hồi lời mời của ${address}?`,
      consequence: 'Email này sẽ không thể nhận lời mời để đăng nhập nữa.',
      confirmLabel: 'Thu hồi',
      cancelLabel: 'Huỷ',
    });

    if (!confirmed) return;

    revoke.mutate(id, {
      onSuccess: () => show({ message: `Đã thu hồi lời mời của ${address}.` }),
      onError: (error) => setListError(describe(error)),
    });
  }

  return (
    <View style={styles.screen} testID="admin-invitations">
      <AdminPageHeader
        description="Rikkaus chỉ mở cho người được mời. Mỗi email có một lời mời đang chờ."
        title="Lời mời"
      />

      <CardShell testID="admin-invite-form">
        <Text accessibilityRole="header" variant="titleMedium">
          Mời thành viên
        </Text>
        <View style={styles.form}>
          <View style={styles.email}>
            <TextField
              autoCapitalize="none"
              errorText={emailError ?? undefined}
              keyboardType="email-address"
              label="Email"
              onBlur={() => email && setTouched(true)}
              onChangeValue={setEmail}
              required
              testID="admin-invite-email"
              value={email}
            />
          </View>
          <View style={styles.plan}>
            <SelectField
              emptyLabel="Chọn gói"
              errorText={planError ?? undefined}
              label="Gói"
              onChangeValue={(value) => setPlan(value as MemberPlan)}
              options={optionsOf(PLAN_LABEL)}
              required
              testID="admin-invite-plan"
              value={plan}
            />
          </View>
        </View>
        {formError ? (
          <Text
            accessibilityRole="alert"
            style={{ color: theme.colors.error }}
            testID="admin-invite-error"
            variant="bodyMedium"
          >
            {formError}
          </Text>
        ) : null}
        <View style={styles.row}>
          <ActionButton
            disabled={create.isPending}
            loading={create.isPending}
            onPress={submit}
            testID="admin-invite-submit"
            variant="primary"
          >
            Gửi lời mời
          </ActionButton>
        </View>
      </CardShell>

      <Tabs
        accessibilityLabel="Trạng thái lời mời"
        items={STATUS_TABS}
        onChange={(value) => setTab(value as typeof tab)}
        testID="admin-invitations-tabs"
        value={tab}
      />

      {listError ? (
        <Text accessibilityRole="alert" style={{ color: theme.colors.error }} variant="bodyMedium">
          {listError}
        </Text>
      ) : null}

      {invitations.isPending ? (
        <LoadingState accessibilityLabel="Đang tải lời mời" reservedHeight={160} />
      ) : invitations.isError ? (
        <QueryError
          error={invitations.error}
          onRetry={() => void invitations.refetch()}
          testID="admin-invitations-error"
        />
      ) : invitations.data.length === 0 ? (
        <StateView
          icon="email-outline"
          message="Chưa có lời mời nào ở mục này"
          testID="admin-invitations-empty"
          tone="neutral"
        />
      ) : (
        <CardShell testID="admin-invitations-list">
          {invitations.data.map((invitation) => (
            <View key={invitation.id} style={styles.item}>
              <View style={styles.itemRow}>
                <RecordRow
                  category={`Mời bởi ${invitation.invitedBy ?? '—'}`}
                  date={formatMoment(invitation.invitedAt) ?? undefined}
                  primaryValue={PLAN_LABEL[invitation.plan]}
                  status={{
                    tone: STATUS_TONE[invitation.status],
                    label: INVITATION_STATUS_LABEL[invitation.status],
                  }}
                  testID={`admin-invitation-${invitation.email}`}
                  title={invitation.email}
                />
              </View>
              {invitation.status === 'PENDING' ? (
                <ActionButton
                  disabled={revoke.isPending}
                  onPress={() => void revokeOne(invitation.id, invitation.email)}
                  testID={`admin-invitation-revoke-${invitation.email}`}
                  variant="text"
                >
                  Thu hồi
                </ActionButton>
              ) : null}
            </View>
          ))}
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
  form: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  email: {
    flexBasis: 280,
    flexGrow: 2,
  },
  plan: {
    flexBasis: 160,
    flexGrow: 1,
  },
  row: {
    flexDirection: 'row',
  },
  item: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    justifyContent: 'flex-end',
  },
  itemRow: {
    flexBasis: 260,
    flexGrow: 1,
  },
});
