import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { ActionButton } from '@/components/action';
import { EmptyState, LoadingState, StatusIndicator } from '@/components/feedback';
import { SearchField, SelectField } from '@/components/form';
import { QueryError } from '@/features/membership/query-error';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';
import { useInvitationsQuery, useMembersQuery, type MemberFilters } from './admin-api';
import { optionsOf, PLAN_LABEL, ROLE_LABEL, STATUS_LABEL } from './admin-copy';
import type { AdminMember, MemberPlan, MemberRole, MemberStatus } from './admin-schemas';
import { formatDay, formatMoment, nameOf } from './admin-format';
import { AdminPageHeader } from './admin-page-header';
import { AdminTable } from './admin-table';

const SEARCH_DEBOUNCE_MS = 300;
const EMPTY_FILTERS: MemberFilters = { q: '', status: '', plan: '', role: '' };

const COLUMNS = [
  { label: 'Thành viên', flex: 2.4 },
  { label: 'Vai trò', flex: 1.2 },
  { label: 'Trạng thái', flex: 1.3 },
  { label: 'Gói', flex: 1 },
  { label: 'Hỗ trợ truy cập', flex: 1.1 },
  { label: 'Tham gia', flex: 1 },
  { label: 'Đăng nhập gần nhất', flex: 1.6 },
];

const FILTER_LABELS = {
  status: ['Trạng thái', STATUS_LABEL],
  plan: ['Gói', PLAN_LABEL],
  role: ['Vai trò', ROLE_LABEL],
} as const;

type FilterKey = keyof typeof FILTER_LABELS;

/** `/admin/members` (design D5): search and filter every account, then open one. */
export function MembersScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<MemberFilters>(EMPTY_FILTERS);
  const members = useMembersQuery(filters);
  const pending = useInvitationsQuery('PENDING');

  useEffect(() => {
    const timer = setTimeout(
      () => setFilters((current) => (current.q === search ? current : { ...current, q: search })),
      SEARCH_DEBOUNCE_MS,
    );

    return () => clearTimeout(timer);
  }, [search]);

  const applied = (Object.keys(FILTER_LABELS) as FilterKey[]).filter((key) => filters[key] !== '');
  const count = members.data?.length ?? 0;
  // While a new search or filter is in flight the previous list stays on screen as placeholder
  // data, so its count must not be paired with the new term.
  const searching = members.isPlaceholderData;
  const query = filters.q.trim();

  const summary =
    members.data === undefined
      ? 'Đang tải'
      : `${count} thành viên${pending.data ? ` · ${pending.data.length} lời mời đang chờ` : ''}`;

  return (
    <View style={styles.screen} testID="admin-members">
      <View style={styles.headerRow}>
        <View style={styles.headerCopy}>
          <AdminPageHeader description={summary} title="Thành viên" />
        </View>
        <ActionButton
          icon="email-outline"
          onPress={() => router.push('/admin/invitations' as never)}
          testID="admin-members-invite"
          variant="secondary"
        >
          Mời thành viên
        </ActionButton>
      </View>

      <View style={styles.filters}>
        <View style={styles.search}>
          <SearchField
            clearAccessibilityLabel="Xoá từ khoá tìm kiếm"
            label="Tìm thành viên"
            placeholder="Tên hoặc email"
            onChangeValue={setSearch}
            testID="admin-members-search"
            value={search}
          />
        </View>
        {(Object.keys(FILTER_LABELS) as FilterKey[]).map((key) => (
          <View key={key} style={styles.select}>
            <SelectField
              emptyLabel="Tất cả"
              label={FILTER_LABELS[key][0]}
              onChangeValue={(value) => setFilters((current) => ({ ...current, [key]: value }))}
              options={[
                { value: '', label: 'Tất cả' },
                ...optionsOf(FILTER_LABELS[key][1] as Record<string, string>),
              ]}
              testID={`admin-members-${key}`}
              value={filters[key]}
            />
          </View>
        ))}
      </View>

      {query && members.data ? (
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: theme.colors.onSurfaceVariant }}
          testID="admin-members-search-status"
          variant="bodyMedium"
        >
          {searching ? `Đang tìm “${query}”…` : `${count} thành viên khớp “${query}”`}
        </Text>
      ) : null}

      {applied.length > 0 && members.data ? (
        <View style={styles.chips} testID="admin-members-applied">
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            {`${applied.length} bộ lọc · ${searching ? 'Đang tải' : `${count} thành viên`}`}
          </Text>
          {applied.map((key) => (
            <ActionButton
              icon="close"
              key={key}
              onPress={() => setFilters((current) => ({ ...current, [key]: '' }))}
              testID={`admin-members-chip-${key}`}
              variant="secondary"
            >
              {`${FILTER_LABELS[key][0]}: ${(FILTER_LABELS[key][1] as Record<string, string>)[filters[key]]}`}
            </ActionButton>
          ))}
          <ActionButton
            onPress={() => setFilters((current) => ({ ...EMPTY_FILTERS, q: current.q }))}
            testID="admin-members-clear-filters"
            variant="text"
          >
            Xoá tất cả bộ lọc
          </ActionButton>
        </View>
      ) : null}

      {members.isPending || (searching && count === 0) ? (
        <LoadingState accessibilityLabel="Đang tải danh sách thành viên" reservedHeight={240} />
      ) : members.isError ? (
        <QueryError
          error={members.error}
          onRetry={() => void members.refetch()}
          subject="danh sách thành viên"
          testID="admin-members-error"
        />
      ) : count === 0 ? (
        query ? (
          <EmptyState
            actionLabel="Xoá từ khoá"
            detail="Không có tên hay email nào chứa từ khoá này. Lời mời đang chờ nằm ở mục Lời mời."
            message={`Không có thành viên khớp “${query}”`}
            onAction={() => setSearch('')}
            testID="admin-members-empty"
          />
        ) : (
          <EmptyState
            actionLabel="Xoá tất cả bộ lọc"
            detail="Không có thành viên nào khớp với bộ lọc đang chọn."
            message="Không có thành viên phù hợp"
            onAction={() => setFilters(EMPTY_FILTERS)}
            testID="admin-members-empty"
          />
        )
      ) : (
        <AdminTable
          columns={COLUMNS}
          footer={
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodySmall">
              {`${count} thành viên`}
            </Text>
          }
          rows={members.data.map((member) => ({
            key: member.id,
            accessibilityLabel: `Mở hồ sơ ${nameOf(member)}`,
            onPress: () => router.push(`/admin/members/${member.id}` as never),
            testID: `admin-member-${member.email}`,
            cells: memberCells(member, theme.colors.onSurfaceVariant),
          }))}
          testID="admin-members-list"
        />
      )}
    </View>
  );
}

function memberCells(member: AdminMember, muted: string) {
  return [
    <View key="who">
      <Text variant="titleSmall">{nameOf(member)}</Text>
      <Text style={{ color: muted }} variant="bodySmall">
        {member.email}
      </Text>
    </View>,
    <StatusIndicator key="role" label={ROLE_LABEL[member.role as MemberRole]} tone="info" />,
    <StatusIndicator
      key="status"
      label={STATUS_LABEL[member.status as MemberStatus]}
      tone={member.status === 'ACTIVE' ? 'success' : 'warning'}
    />,
    <StatusIndicator key="plan" label={PLAN_LABEL[member.plan as MemberPlan]} tone="info" />,
    <StatusIndicator
      key="consent"
      label={member.supportAccessConsent ? 'Đã đồng ý' : 'Chưa đồng ý'}
      tone={member.supportAccessConsent ? 'success' : 'stale'}
    />,
    formatDay(member.joinedAt) ?? '—',
    formatMoment(member.lastSignedInAt) ?? 'Chưa đăng nhập',
  ];
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.lg,
  },
  headerRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  headerCopy: {
    flexBasis: 240,
    flexGrow: 1,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  search: {
    flexBasis: 320,
    flexGrow: 2,
  },
  select: {
    flexBasis: 160,
    flexGrow: 1,
  },
  chips: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
