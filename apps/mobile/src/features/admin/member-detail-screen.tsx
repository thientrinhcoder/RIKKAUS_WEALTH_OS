import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import {
  classifyApiError,
  httpStatusOf,
  MEMBERSHIP_PROBLEM,
  problemTypeOf,
  type AdminMember,
  type MemberPlan,
  type MemberRole,
} from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell, SegmentedControl } from '@/components/data';
import { LoadingState, StateView, StatusIndicator, useSnackbar } from '@/components/feedback';
import { useConfirm } from '@/components/overlay';
import { useSessionStore } from '@/features/identity';
import { QueryError } from '@/features/membership/query-error';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';
import { useMemberQuery, useStartImpersonation, useUpdateMember } from './admin-api';
import { adminProblemMessage, optionsOf, PLAN_LABEL, ROLE_LABEL, STATUS_LABEL } from './admin-copy';
import { formatDay, formatMoment, nameOf } from './admin-format';
import { AdminPageHeader } from './admin-page-header';
import { useAdminSession } from './admin-session';
import { ImpersonationDialog } from './impersonation-dialog';

const NOT_CONSENTED = 'Thành viên chưa đồng ý cho hỗ trợ truy cập dữ liệu.';
const SELF_CHANGE = 'Bạn không thể thay đổi chính tài khoản của mình.';
const SUSPENDED_VIEW = 'Tài khoản đang tạm khoá nên không thể bắt đầu phiên xem.';

function describe(error: unknown): string {
  if (problemTypeOf(error) === MEMBERSHIP_PROBLEM.memberSuspended) return SUSPENDED_VIEW;

  const own = adminProblemMessage(error);

  if (own) return own;

  const failure = classifyApiError(error);

  return `${failure.title}. ${failure.message}`;
}

/** `/admin/members/[memberId]` (design D6): one account and everything an Admin can do to it. */
export function MemberDetailScreen({ memberId }: { memberId: string }) {
  const theme = useAppTheme();
  const router = useRouter();
  const member = useMemberQuery(memberId);
  const toList = () => router.replace('/admin/members' as never);

  const back = (
    <View style={styles.back}>
      <ActionButton icon="arrow-left" onPress={toList} testID="admin-member-back" variant="text">
        Thành viên
      </ActionButton>
    </View>
  );

  if (member.isPending) {
    return (
      <View style={styles.screen}>
        {back}
        <LoadingState accessibilityLabel="Đang tải hồ sơ thành viên" reservedHeight={240} />
      </View>
    );
  }

  if (member.isError) {
    return (
      <View style={styles.screen}>
        {back}
        {httpStatusOf(member.error) === 404 ? (
          <StateView
            action={
              <ActionButton onPress={toList} testID="admin-member-notfound-back" variant="primary">
                Về danh sách thành viên
              </ActionButton>
            }
            detail={
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyLarge">
                Liên kết có thể đã cũ. Quay lại danh sách để chọn lại.
              </Text>
            }
            icon="link-variant-off"
            message="Không thể mở mục này"
            testID="admin-member-notfound"
            tone="neutral"
          />
        ) : (
          <QueryError
            error={member.error}
            onRetry={() => void member.refetch()}
            subject="hồ sơ thành viên"
            testID="admin-member-error"
          />
        )}
      </View>
    );
  }

  return <MemberDetail back={back} member={member.data} />;
}

function MemberDetail({ member, back }: { member: AdminMember; back: ReactNode }) {
  const theme = useAppTheme();
  const router = useRouter();
  const sessionStore = useSessionStore();
  const { admin } = useAdminSession();
  const { show } = useSnackbar();
  const update = useUpdateMember(member.id);
  const impersonate = useStartImpersonation(member.id);
  const { confirm, dialog } = useConfirm();
  const [role, setRole] = useState<MemberRole>(member.role as MemberRole);
  const [plan, setPlan] = useState<MemberPlan>(member.plan as MemberPlan);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [roleError, setRoleError] = useState<string | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewError, setViewError] = useState<string | null>(null);
  const name = nameOf(member);
  const self = admin?.id === member.id;
  const suspended = member.status === 'SUSPENDED';
  const muted = { color: theme.colors.onSurfaceVariant };
  const viewLock = !member.supportAccessConsent
    ? NOT_CONSENTED
    : self
      ? SELF_CHANGE
      : suspended
        ? SUSPENDED_VIEW
        : null;
  const dirty = role !== member.role || plan !== member.plan;

  async function toggleStatus() {
    setStatusError(null);

    if (!suspended) {
      const confirmed = await confirm({
        title: `Tạm khoá ${name}?`,
        consequence:
          'Thành viên sẽ bị đăng xuất khỏi mọi thiết bị và phiên hỗ trợ đang diễn ra (nếu có) sẽ kết thúc. Dữ liệu được giữ nguyên.',
        confirmLabel: 'Tạm khoá',
        cancelLabel: 'Huỷ',
      });

      if (!confirmed) return;
    }

    update.mutate(
      { status: suspended ? 'ACTIVE' : 'SUSPENDED' },
      {
        onSuccess: () => show({ message: `Đã lưu thay đổi cho ${name}.` }),
        onError: (error) => setStatusError(describe(error)),
      },
    );
  }

  function saveRoleAndPlan() {
    setRoleError(null);
    update.mutate(
      {
        ...(role !== member.role ? { role } : {}),
        ...(plan !== member.plan ? { plan } : {}),
      },
      {
        onSuccess: () => show({ message: `Đã lưu thay đổi cho ${name}.` }),
        onError: (error) => {
          setRole(member.role as MemberRole);
          setPlan(member.plan as MemberPlan);
          setRoleError(describe(error));
        },
      },
    );
  }

  function startViewing(reason: string) {
    setViewError(null);
    impersonate.mutate(reason, {
      onSuccess: (grant) => {
        setViewOpen(false);
        sessionStore.startImpersonation(grant);
        router.replace('/');
      },
      onError: (error) => setViewError(describe(error)),
    });
  }

  const errorText = (text: string | null, testID: string) =>
    text ? (
      <Text
        accessibilityRole="alert"
        style={{ color: theme.colors.error }}
        testID={testID}
        variant="bodyMedium"
      >
        {text}
      </Text>
    ) : null;

  return (
    <View style={styles.screen} testID="admin-member-detail">
      {back}
      <AdminPageHeader description={member.email} title={`${name}${self ? ' (bạn)' : ''}`} />

      <View style={styles.chips}>
        <StatusIndicator label={ROLE_LABEL[member.role as MemberRole]} tone="info" />
        <StatusIndicator
          label={STATUS_LABEL[member.status]}
          testID="admin-member-status"
          tone={suspended ? 'warning' : 'success'}
        />
        <StatusIndicator label={PLAN_LABEL[member.plan as MemberPlan]} tone="info" />
      </View>

      <View style={styles.columns}>
        <View style={styles.column}>
          <CardShell testID="admin-member-facts">
            <Text accessibilityRole="header" variant="titleMedium">
              Thông tin
            </Text>
            <Fact label="Tham gia" value={formatDay(member.joinedAt) ?? '—'} />
            <Fact
              label="Đăng nhập gần nhất"
              value={formatMoment(member.lastSignedInAt) ?? 'Chưa đăng nhập'}
            />
            <View style={styles.fact}>
              <Text style={muted} variant="bodyMedium">
                Hỗ trợ truy cập
              </Text>
              <StatusIndicator
                label={member.supportAccessConsent ? 'Đã đồng ý' : 'Chưa đồng ý'}
                testID="admin-member-consent"
                tone={member.supportAccessConsent ? 'success' : 'stale'}
              />
            </View>
          </CardShell>

          <CardShell testID="admin-member-support">
            <Text accessibilityRole="header" variant="titleMedium">
              Hỗ trợ truy cập chỉ xem
            </Text>
            <Text style={muted} variant="bodyMedium">
              Phiên chỉ xem, tối đa 30 phút, mọi yêu cầu được ghi vào nhật ký kiểm tra.
            </Text>
            <View style={styles.row}>
              <ActionButton
                disabled={viewLock !== null}
                icon="eye-outline"
                onPress={() => {
                  setViewError(null);
                  setViewOpen(true);
                }}
                testID="admin-member-view-as"
                variant="primary"
              >
                Xem với tư cách
              </ActionButton>
            </View>
            {viewLock ? (
              <Text style={muted} testID="admin-member-view-lock" variant="bodyMedium">
                {viewLock}
              </Text>
            ) : null}
          </CardShell>
        </View>

        <View style={styles.column}>
          <CardShell testID="admin-member-status-card">
            <Text accessibilityRole="header" variant="titleMedium">
              Trạng thái tài khoản
            </Text>
            <Text style={muted} variant="bodyMedium">
              {suspended
                ? 'Thành viên không thể đăng nhập. Dữ liệu được giữ nguyên.'
                : 'Tạm khoá sẽ đăng xuất thành viên khỏi mọi thiết bị.'}
            </Text>
            <View style={styles.row}>
              <ActionButton
                disabled={self || update.isPending}
                icon={suspended ? undefined : 'lock-outline'}
                onPress={() => void toggleStatus()}
                testID="admin-member-toggle-status"
                variant={suspended ? 'secondary' : 'destructive'}
              >
                {suspended ? 'Mở khoá tài khoản' : 'Tạm khoá tài khoản'}
              </ActionButton>
            </View>
            {self && !statusError ? (
              <Text style={muted} variant="bodyMedium">
                {SELF_CHANGE}
              </Text>
            ) : null}
            {errorText(statusError, 'admin-member-status-error')}
          </CardShell>

          <CardShell testID="admin-member-role-plan">
            <Text accessibilityRole="header" variant="titleMedium">
              Vai trò và gói
            </Text>
            <Text style={muted} variant="labelLarge">
              Vai trò
            </Text>
            <SegmentedControl
              accessibilityLabel="Vai trò"
              items={optionsOf(ROLE_LABEL)
                .reverse()
                .map((item) => ({ ...item, disabled: self }))}
              onChange={(value) => setRole(value as MemberRole)}
              testID="admin-member-role-select"
              value={role}
            />
            <Text style={muted} variant="labelLarge">
              Gói
            </Text>
            <SegmentedControl
              accessibilityLabel="Gói"
              items={optionsOf(PLAN_LABEL).map((item) => ({ ...item, disabled: self }))}
              onChange={(value) => setPlan(value as MemberPlan)}
              testID="admin-member-plan-select"
              value={plan}
            />
            {errorText(roleError, 'admin-member-role-error')}
            <View style={styles.row}>
              <ActionButton
                disabled={self || !dirty || update.isPending}
                loading={update.isPending && dirty}
                onPress={saveRoleAndPlan}
                testID="admin-member-save"
                variant="primary"
              >
                Lưu thay đổi
              </ActionButton>
            </View>
          </CardShell>
        </View>
      </View>

      <ImpersonationDialog
        busy={impersonate.isPending}
        error={viewError}
        memberName={name}
        onCancel={() => setViewOpen(false)}
        onStart={startViewing}
        visible={viewOpen}
      />
      {dialog}
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  const theme = useAppTheme();

  return (
    <View style={styles.fact}>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        {label}
      </Text>
      <Text style={styles.factValue} variant="bodyMedium">
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.lg,
  },
  back: {
    alignItems: 'flex-start',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  columns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
  },
  column: {
    flexBasis: 320,
    flexGrow: 1,
    gap: spacing.lg,
  },
  fact: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  factValue: {
    flexShrink: 1,
    textAlign: 'right',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
