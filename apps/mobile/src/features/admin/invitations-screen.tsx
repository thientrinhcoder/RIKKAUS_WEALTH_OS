import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError, isProblemType, type KnownProblemType } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell, SegmentedControl, Tabs } from '@/components/data';
import { LoadingState, StateView, StatusIndicator, useSnackbar } from '@/components/feedback';
import { TextField } from '@/components/form';
import { useConfirm } from '@/components/overlay';
import { QueryError } from '@/features/membership/query-error';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';
import { useCreateInvitation, useInvitationsQuery, useRevokeInvitation } from './admin-api';
import { adminProblemMessage, INVITATION_STATUS_LABEL, optionsOf, PLAN_LABEL } from './admin-copy';
import type { InvitationStatus, MemberPlan } from './admin-schemas';
import { formatMoment } from './admin-format';
import { AdminPageHeader } from './admin-page-header';
import { AdminTable } from './admin-table';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INVALID_EMAIL = 'Nhập một địa chỉ email hợp lệ, ví dụ ten@example.com.';

/** Refusals that belong under the email field, keeping what was typed (design D7). */
const EMAIL_PROBLEMS: KnownProblemType[] = [
  'urn:rikkaus:problem:invitation-exists',
  'urn:rikkaus:problem:member-exists',
];

const COLUMNS = [
  { label: 'Email', flex: 2.4 },
  { label: 'Gói', flex: 1 },
  { label: 'Trạng thái', flex: 1.2 },
  { label: 'Mời lúc', flex: 1.6 },
  { label: 'Người mời', flex: 1.3 },
  { label: 'Thao tác', flex: 1 },
];

const STATUS_TONE = { PENDING: 'warning', ACCEPTED: 'success', REVOKED: 'stale' } as const;

const EMPTY_COPY: Record<InvitationStatus, { title: string; detail: string }> = {
  PENDING: {
    title: 'Chưa có lời mời nào đang chờ',
    detail: 'Lời mời đã nhận hoặc đã thu hồi nằm ở hai thẻ bên cạnh.',
  },
  ACCEPTED: { title: 'Chưa có lời mời nào đã nhận', detail: 'Lời mời được nhận sẽ hiện ở đây.' },
  REVOKED: { title: 'Chưa có lời mời nào bị thu hồi', detail: 'Lời mời bị thu hồi sẽ hiện ở đây.' },
};

function describe(error: unknown): string {
  const own = adminProblemMessage(error);

  if (own) return own;

  const failure = classifyApiError(error);

  return `${failure.title}. ${failure.message}`;
}

/** `/admin/invitations` (design D7): invite an email with a plan; pending, accepted and revoked. */
export function InvitationsScreen() {
  const theme = useAppTheme();
  const { show } = useSnackbar();
  const { confirm, dialog } = useConfirm();
  const [tab, setTab] = useState<InvitationStatus>('PENDING');
  const invitations = useInvitationsQuery(tab);
  const pending = useInvitationsQuery('PENDING');
  const create = useCreateInvitation();
  const revoke = useRevokeInvitation();
  const [email, setEmail] = useState('');
  const [plan, setPlan] = useState<MemberPlan>('FREE');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  function submit() {
    setFormError(null);

    const address = email.trim();

    if (!EMAIL_PATTERN.test(address)) {
      setEmailError(INVALID_EMAIL);

      return;
    }

    setEmailError(null);
    create.mutate(
      { email: address, plan },
      {
        onSuccess: (invitation) => {
          show({
            message: `Đã tạo lời mời cho ${invitation.email}, gói ${PLAN_LABEL[invitation.plan as MemberPlan]}.`,
          });
          setEmail('');
          setTab('PENDING');
        },
        onError: (error) => {
          if (EMAIL_PROBLEMS.some((type) => isProblemType(error, type))) {
            setEmailError(describe(error));
          } else {
            setFormError(describe(error));
          }
        },
      },
    );
  }

  async function revokeOne(id: string, address: string) {
    setListError(null);

    const confirmed = await confirm({
      title: `Thu hồi lời mời gửi ${address}?`,
      consequence: 'Email này sẽ không đăng nhập được Rikkaus cho tới khi được mời lại.',
      confirmLabel: 'Thu hồi',
      cancelLabel: 'Huỷ',
    });

    if (!confirmed) return;

    revoke.mutate(id, {
      onSuccess: () => show({ message: `Đã thu hồi lời mời gửi ${address}.` }),
      onError: (error) => setListError(describe(error)),
    });
  }

  const pendingCount = pending.data?.length;
  const tabs = [
    {
      value: 'PENDING',
      label: pendingCount === undefined ? 'Đang chờ' : `Đang chờ (${pendingCount})`,
    },
    { value: 'ACCEPTED', label: 'Đã nhận' },
    { value: 'REVOKED', label: 'Đã thu hồi' },
  ];

  return (
    <View style={styles.screen} testID="admin-invitations">
      <AdminPageHeader
        description="Chỉ email được mời mới đăng nhập được. Thành viên dùng đúng email này với Google."
        title="Lời mời"
      />

      <CardShell testID="admin-invite-form">
        <Text accessibilityRole="header" variant="titleMedium">
          Mời thành viên mới
        </Text>
        <View style={styles.form}>
          <View style={styles.email}>
            <TextField
              autoCapitalize="none"
              errorText={emailError ?? undefined}
              keyboardType="email-address"
              label="Email"
              onBlur={() =>
                setEmailError(
                  email.trim() && !EMAIL_PATTERN.test(email.trim()) ? INVALID_EMAIL : null,
                )
              }
              onChangeValue={setEmail}
              required
              testID="admin-invite-email"
              value={email}
            />
          </View>
          <View style={styles.plan}>
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelLarge">
              Gói
            </Text>
            <SegmentedControl
              accessibilityLabel="Gói"
              items={optionsOf(PLAN_LABEL)}
              onChange={(value) => setPlan(value as MemberPlan)}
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
            icon="plus"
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
        items={tabs}
        onChange={(value) => setTab(value as InvitationStatus)}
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
          subject="danh sách lời mời"
          testID="admin-invitations-error"
        />
      ) : invitations.data.length === 0 ? (
        <StateView
          detail={
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyLarge">
              {EMPTY_COPY[tab].detail}
            </Text>
          }
          icon="email-outline"
          message={EMPTY_COPY[tab].title}
          testID="admin-invitations-empty"
          tone="neutral"
        />
      ) : (
        <AdminTable
          columns={COLUMNS}
          rows={invitations.data.map((invitation) => ({
            key: invitation.id,
            testID: `admin-invitation-${invitation.email}`,
            cells: [
              invitation.email,
              <StatusIndicator
                key="plan"
                label={PLAN_LABEL[invitation.plan as MemberPlan]}
                tone="info"
              />,
              <StatusIndicator
                key="status"
                label={INVITATION_STATUS_LABEL[invitation.status as InvitationStatus]}
                tone={STATUS_TONE[invitation.status as InvitationStatus]}
              />,
              formatMoment(invitation.invitedAt) ?? '—',
              invitation.invitedBy ?? '—',
              invitation.status === 'PENDING' ? (
                <View key="action" style={styles.action}>
                  <ActionButton
                    disabled={revoke.isPending}
                    onPress={() => void revokeOne(invitation.id, invitation.email)}
                    testID={`admin-invitation-revoke-${invitation.email}`}
                    variant="destructive"
                  >
                    Thu hồi
                  </ActionButton>
                </View>
              ) : (
                '—'
              ),
            ],
          }))}
          testID="admin-invitations-list"
        />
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
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  email: {
    flexBasis: 280,
    flexGrow: 2,
  },
  plan: {
    flexBasis: 200,
    flexGrow: 1,
    gap: spacing.xs,
  },
  row: {
    flexDirection: 'row',
  },
  action: {
    alignItems: 'flex-start',
  },
});
