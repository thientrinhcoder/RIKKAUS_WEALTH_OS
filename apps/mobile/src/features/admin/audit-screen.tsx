import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { AuditEventType } from '@/api';
import { CardShell, RecordRow } from '@/components/data';
import { EmptyState, LoadingState } from '@/components/feedback';
import { DateField, SelectField } from '@/components/form';
import { PageControls } from '@/features/membership/page-controls';
import { QueryError } from '@/features/membership/query-error';
import { spacing } from '@/ui/tokens';
import { useAuditEventsQuery, useMemberOptionsQuery, type AuditFilters } from './admin-api';
import { AUDIT_TYPE_LABEL, optionsOf } from './admin-copy';
import { formatMoment, nameOf } from './admin-format';

import { AdminPageHeader } from './admin-page-header';

const EMPTY_FILTERS: AuditFilters = { type: '', memberId: '', from: '', to: '', page: 0 };

/** `/admin/audit`: the append-only record of admin actions and view-as requests. */
export function AuditScreen() {
  const [filters, setFilters] = useState<AuditFilters>(EMPTY_FILTERS);
  const events = useAuditEventsQuery(filters);
  const members = useMemberOptionsQuery();

  function filter(change: Partial<AuditFilters>) {
    setFilters((current) => ({ ...current, ...change, page: 0 }));
  }

  const memberOptions = [
    { value: '', label: 'Tất cả' },
    ...(members.data ?? []).map((member) => ({ value: member.id, label: nameOf(member) })),
  ];

  return (
    <View style={styles.screen} testID="admin-audit">
      <AdminPageHeader
        description="Mọi thao tác quản trị và mọi yêu cầu trong phiên xem thay, mới nhất trước."
        title="Nhật ký"
      />

      <View style={styles.filters}>
        <View style={styles.field}>
          <SelectField
            emptyLabel="Tất cả"
            label="Loại sự kiện"
            onChangeValue={(value) => filter({ type: value as AuditEventType })}
            options={[{ value: '', label: 'Tất cả' }, ...optionsOf(AUDIT_TYPE_LABEL)]}
            testID="admin-audit-type"
            value={filters.type}
          />
        </View>
        <View style={styles.field}>
          <SelectField
            emptyLabel="Tất cả"
            label="Thành viên"
            onChangeValue={(memberId) => filter({ memberId })}
            options={memberOptions}
            testID="admin-audit-member"
            value={filters.memberId}
          />
        </View>
        <View style={styles.field}>
          <DateField
            label="Từ ngày"
            onChangeValue={(from) => filter({ from })}
            testID="admin-audit-from"
            value={filters.from}
          />
        </View>
        <View style={styles.field}>
          <DateField
            label="Đến ngày"
            onChangeValue={(to) => filter({ to })}
            testID="admin-audit-to"
            value={filters.to}
          />
        </View>
      </View>

      {events.isPending ? (
        <LoadingState accessibilityLabel="Đang tải nhật ký" reservedHeight={240} />
      ) : events.isError ? (
        <QueryError
          error={events.error}
          onRetry={() => void events.refetch()}
          testID="admin-audit-error"
        />
      ) : events.data.items.length === 0 ? (
        <EmptyState
          actionLabel="Xoá bộ lọc"
          detail="Không có sự kiện nào khớp với bộ lọc đang chọn."
          message="Không có sự kiện phù hợp"
          onAction={() => setFilters(EMPTY_FILTERS)}
          testID="admin-audit-empty"
        />
      ) : (
        <CardShell testID="admin-audit-list">
          {events.data.items.map((event) => (
            <RecordRow
              category={`${nameOf(event.actor)}${event.subject ? ` → ${nameOf(event.subject)}` : ''}`}
              date={formatMoment(event.occurredAt) ?? undefined}
              key={event.id}
              primaryValue={
                event.pathTemplate
                  ? `${event.httpMethod ?? ''} ${event.pathTemplate}`.trim()
                  : AUDIT_TYPE_LABEL[event.type]
              }
              secondaryValue={
                event.outcomeStatus === null ? undefined : `HTTP ${event.outcomeStatus}`
              }
              testID={`admin-audit-${event.id}`}
              title={AUDIT_TYPE_LABEL[event.type]}
            />
          ))}
          <PageControls
            onChange={(page) => setFilters((current) => ({ ...current, page }))}
            page={events.data.page}
            testID="admin-audit-pager"
            totalPages={events.data.totalPages}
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
  field: {
    flexBasis: 200,
    flexGrow: 1,
  },
});
