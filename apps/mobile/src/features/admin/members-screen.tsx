import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { MemberPlan, MemberRole, MemberStatus } from '@/api';
import { CardShell, RecordRow } from '@/components/data';
import { EmptyState, LoadingState } from '@/components/feedback';
import { SearchField, SelectField } from '@/components/form';
import { PageControls } from '@/features/membership/page-controls';
import { QueryError } from '@/features/membership/query-error';
import { spacing } from '@/ui/tokens';
import { useMembersQuery, type MemberFilters } from './admin-api';
import { optionsOf, PLAN_LABEL, ROLE_LABEL, STATUS_LABEL } from './admin-copy';
import { formatDay, nameOf } from './admin-format';
import { AdminPageHeader } from './admin-page-header';

const SEARCH_DEBOUNCE_MS = 300;
const EMPTY_FILTERS: MemberFilters = { q: '', status: '', plan: '', role: '', page: 0 };

/** `/admin/members`: search and filter every account, then open one. */
export function MembersScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<MemberFilters>(EMPTY_FILTERS);
  const members = useMembersQuery(filters);

  useEffect(() => {
    const timer = setTimeout(
      () =>
        setFilters((current) =>
          current.q === search ? current : { ...current, q: search, page: 0 },
        ),
      SEARCH_DEBOUNCE_MS,
    );

    return () => clearTimeout(timer);
  }, [search]);

  function filter(change: Partial<MemberFilters>) {
    setFilters((current) => ({ ...current, ...change, page: 0 }));
  }

  return (
    <View style={styles.screen} testID="admin-members">
      <AdminPageHeader
        description="Tài khoản được mời, trạng thái, gói và vai trò."
        title="Thành viên"
      />

      <View style={styles.filters}>
        <View style={styles.search}>
          <SearchField
            clearAccessibilityLabel="Xoá từ khoá tìm kiếm"
            label="Tìm theo tên hoặc email"
            onChangeValue={setSearch}
            testID="admin-members-search"
            value={search}
          />
        </View>
        <View style={styles.select}>
          <SelectField
            emptyLabel="Tất cả"
            label="Trạng thái"
            onChangeValue={(value) => filter({ status: value as MemberStatus })}
            options={[{ value: '', label: 'Tất cả' }, ...optionsOf(STATUS_LABEL)]}
            testID="admin-members-status"
            value={filters.status}
          />
        </View>
        <View style={styles.select}>
          <SelectField
            emptyLabel="Tất cả"
            label="Gói"
            onChangeValue={(value) => filter({ plan: value as MemberPlan })}
            options={[{ value: '', label: 'Tất cả' }, ...optionsOf(PLAN_LABEL)]}
            testID="admin-members-plan"
            value={filters.plan}
          />
        </View>
        <View style={styles.select}>
          <SelectField
            emptyLabel="Tất cả"
            label="Vai trò"
            onChangeValue={(value) => filter({ role: value as MemberRole })}
            options={[{ value: '', label: 'Tất cả' }, ...optionsOf(ROLE_LABEL)]}
            testID="admin-members-role"
            value={filters.role}
          />
        </View>
      </View>

      {members.isPending ? (
        <LoadingState accessibilityLabel="Đang tải danh sách thành viên" reservedHeight={240} />
      ) : members.isError ? (
        <QueryError
          error={members.error}
          onRetry={() => void members.refetch()}
          testID="admin-members-error"
        />
      ) : members.data.items.length === 0 ? (
        <EmptyState
          actionLabel="Xoá bộ lọc"
          detail="Thử từ khoá khác hoặc bỏ bớt bộ lọc."
          message="Không có thành viên phù hợp"
          onAction={() => {
            setSearch('');
            setFilters(EMPTY_FILTERS);
          }}
          testID="admin-members-empty"
        />
      ) : (
        <CardShell testID="admin-members-list">
          {members.data.items.map((member) => (
            <RecordRow
              category={member.email}
              date={`Tham gia ${formatDay(member.joinedAt) ?? '—'}`}
              key={member.id}
              onPress={() => router.push(`/admin/members/${member.id}` as never)}
              primaryValue={PLAN_LABEL[member.plan]}
              secondaryValue={ROLE_LABEL[member.role]}
              status={{
                tone: member.status === 'ACTIVE' ? 'success' : 'warning',
                label: STATUS_LABEL[member.status],
              }}
              testID={`admin-member-${member.email}`}
              title={nameOf(member)}
            />
          ))}
          <PageControls
            onChange={(page) => setFilters((current) => ({ ...current, page }))}
            page={members.data.page}
            testID="admin-members-pager"
            totalPages={members.data.totalPages}
          />
        </CardShell>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.lg,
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
});
