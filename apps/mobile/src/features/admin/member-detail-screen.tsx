import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError, type AdminMember, type MemberPlan, type MemberRole } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { LoadingState, StatusIndicator, useSnackbar } from '@/components/feedback';
import { SelectField } from '@/components/form';
import { useConfirm } from '@/components/overlay';
import { useSessionStore } from '@/features/identity';
import { QueryError } from '@/features/membership/query-error';
import { sansFamilyFor } from '@/ui/fonts';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';
import { useMemberQuery, useStartImpersonation, useUpdateMember } from './admin-api';
import { adminProblemMessage, optionsOf, PLAN_LABEL, ROLE_LABEL, STATUS_LABEL } from './admin-copy';
import { formatDay, formatMoment, nameOf } from './admin-format';
import { AdminPageHeader } from './admin-page-header';
import { ImpersonationDialog } from './impersonation-dialog';

const NOT_CONSENTED = 'Thành viên chưa đồng ý cho hỗ trợ truy cập dữ liệu.';

function describe(error: unknown): string {
  const own = adminProblemMessage(error);

  if (own) return own;

  const failure = classifyApiError(error);

  return `${failure.title}. ${failure.message}`;
}

/** `/admin/members/[memberId]`: one account, its status, plan and role, and the view-as entry. */
export function MemberDetailScreen({ memberId }: { memberId: string }) {
  const router = useRouter();
  const member = useMemberQuery(memberId);

  const back = (
    <ActionButton
      accessibilityLabel="Quay lại danh sách thành viên"
      icon="arrow-left"
      onPress={() => router.replace('/admin/members' as never)}
      testID="admin-member-back"
      variant="text"
    />
  );

  if (member.isPending) {
    return (
      <View style={styles.screen}>
        <AdminPageHeader description="Đang tải hồ sơ" leading={back} title="Thành viên" />
        <LoadingState accessibilityLabel="Đang tải hồ sơ thành viên" reservedHeight={240} />
      </View>
    );
  }

  if (member.isError) {
    return (
      <View style={styles.screen}>
        <AdminPageHeader description="Không tải được hồ sơ" leading={back} title="Thành viên" />
        <QueryError
          error={member.error}
          onRetry={() => void member.refetch()}
          testID="admin-member-error"
        />
      </View>
    );
  }

  return <MemberDetail back={back} member={member.data} />;
}

function MemberDetail({ member, back }: { member: AdminMember; back: React.ReactNode }) {
  const theme = useAppTheme();
  const router = useRouter();
  const sessionStore = useSessionStore();
  const { show } = useSnackbar();
  const update = useUpdateMember(member.id);
  const impersonate = useStartImpersonation(member.id);
  const { confirm, dialog } = useConfirm();
  const [changeError, setChangeError] = useState<string | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewError, setViewError] = useState<string | null>(null);
  const name = nameOf(member);
  const canView = member.supportAccessConsent && member.status === 'ACTIVE';

  function change(patch: Parameters<typeof update.mutate>[0], done: string) {
    setChangeError(null);
    update.mutate(patch, {
      onSuccess: () => show({ message: done }),
      onError: (error) => setChangeError(describe(error)),
    });
  }

  async function toggleStatus() {
    if (member.status === 'ACTIVE') {
      const confirmed = await confirm({
        title: `Tạm khoá ${name}?`,
        consequence:
          'Thành viên bị đăng xuất khỏi mọi thiết bị và không thể đăng nhập cho đến khi được mở lại. Dữ liệu vẫn được giữ nguyên.',
        confirmLabel: 'Tạm khoá',
        cancelLabel: 'Huỷ',
      });

      if (confirmed) change({ status: 'SUSPENDED' }, 'Đã tạm khoá tài khoản.');
    } else {
      change({ status: 'ACTIVE' }, 'Đã mở lại tài khoản.');
    }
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

  const facts: [string, string][] = [
    ['Email', member.email],
    ['Tham gia', formatDay(member.joinedAt) ?? '—'],
    ['Đăng nhập gần nhất', formatMoment(member.lastSignedInAt) ?? 'Chưa đăng nhập'],
    ['Đồng ý hỗ trợ truy cập', member.supportAccessConsent ? 'Có' : 'Không'],
  ];

  return (
    <View style={styles.screen} testID="admin-member-detail">
      <AdminPageHeader description={member.email} leading={back} title={name} />

      <View style={styles.chips}>
        <StatusIndicator
          label={STATUS_LABEL[member.status]}
          testID="admin-member-status"
          tone={member.status === 'ACTIVE' ? 'success' : 'warning'}
        />
        <StatusIndicator label={ROLE_LABEL[member.role]} testID="admin-member-role" tone="info" />
        <StatusIndicator label={PLAN_LABEL[member.plan]} testID="admin-member-plan" tone="info" />
      </View>

      <View style={styles.columns}>
        <View style={styles.column}>
          <CardShell testID="admin-member-facts">
            <Text accessibilityRole="header" variant="titleMedium">
              Thông tin
            </Text>
            {facts.map(([label, value]) => (
              <View key={label} style={styles.fact}>
                <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                  {label}
                </Text>
                <Text
                  style={[styles.factValue, { fontFamily: sansFamilyFor('500') }]}
                  testID={`admin-member-fact-${label}`}
                  variant="bodyMedium"
                >
                  {value}
                </Text>
              </View>
            ))}
          </CardShell>

          <CardShell testID="admin-member-support">
            <Text accessibilityRole="header" variant="titleMedium">
              Hỗ trợ truy cập
            </Text>
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              Xem ứng dụng với tư cách thành viên, chỉ xem, tối đa 30 phút.
            </Text>
            {member.supportAccessConsent ? null : (
              <Text
                style={{ color: theme.colors.onSurfaceVariant }}
                testID="admin-member-not-consented"
                variant="bodyMedium"
              >
                {NOT_CONSENTED}
              </Text>
            )}
            <View style={styles.row}>
              <ActionButton
                disabled={!canView}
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
          </CardShell>
        </View>

        <View style={styles.column}>
          <CardShell testID="admin-member-changes">
            <Text accessibilityRole="header" variant="titleMedium">
              Thay đổi
            </Text>
            <SelectField
              disabled={update.isPending}
              label="Gói"
              onChangeValue={(value) =>
                value !== member.plan &&
                change(
                  { plan: value as MemberPlan },
                  `Đã đổi gói thành ${PLAN_LABEL[value as MemberPlan]}.`,
                )
              }
              options={optionsOf(PLAN_LABEL)}
              testID="admin-member-plan-select"
              value={member.plan}
            />
            <SelectField
              disabled={update.isPending}
              label="Vai trò"
              onChangeValue={(value) =>
                value !== member.role &&
                change(
                  { role: value as MemberRole },
                  `Đã đổi vai trò thành ${ROLE_LABEL[value as MemberRole]}.`,
                )
              }
              options={optionsOf(ROLE_LABEL)}
              testID="admin-member-role-select"
              value={member.role}
            />
            <View style={styles.row}>
              <ActionButton
                disabled={update.isPending}
                onPress={() => void toggleStatus()}
                testID="admin-member-toggle-status"
                variant={member.status === 'ACTIVE' ? 'destructive' : 'secondary'}
              >
                {member.status === 'ACTIVE' ? 'Tạm khoá tài khoản' : 'Mở lại tài khoản'}
              </ActionButton>
            </View>
            {changeError ? (
              <Text
                accessibilityRole="alert"
                style={{ color: theme.colors.error }}
                testID="admin-member-change-error"
                variant="bodyMedium"
              >
                {changeError}
              </Text>
            ) : null}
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

const styles = StyleSheet.create({
  screen: {
    gap: spacing.lg,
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
