import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import type { AuditEventType } from '@/api';
import { ActionButton } from '@/components/action';
import { EmptyState, LoadingState } from '@/components/feedback';
import { DateField, SelectField } from '@/components/form';
import { PageControls } from '@/features/membership/page-controls';
import { QueryError } from '@/features/membership/query-error';
import { formatDate, parseIsoDate } from '@/time';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';
import { useAuditEventsQuery, useMemberOptionsQuery, type AuditFilters } from './admin-api';
import { AUDIT_TYPE_LABEL, auditTypeLabel, optionsOf } from './admin-copy';
import { formatMoment, nameOf } from './admin-format';
import { AdminPageHeader } from './admin-page-header';
import { AdminTable } from './admin-table';

const EMPTY_FILTERS: AuditFilters = { type: '', memberId: '', from: '', to: '', page: 0 };

const COLUMNS = [
  { label: 'Thời điểm', flex: 1.5 },
  { label: 'Sự kiện', flex: 1.8 },
  { label: 'Người thực hiện', flex: 1.3 },
  { label: 'Đối tượng', flex: 1.3 },
  { label: 'Chi tiết', flex: 2 },
];

function day(value: string): string {
  const date = parseIsoDate(value);

  return date ? formatDate(date) : value;
}

/** `/admin/audit` (design D8): the append-only log, newest first, 50 events a page. */
export function AuditScreen() {
  const theme = useAppTheme();
  const [filters, setFilters] = useState<AuditFilters>(EMPTY_FILTERS);
  const events = useAuditEventsQuery(filters);
  const members = useMemberOptionsQuery();
  const muted = { color: theme.colors.onSurfaceVariant };

  function filter(change: Partial<AuditFilters>) {
    setFilters((current) => ({ ...current, ...change, page: 0 }));
  }

  const memberName = (id: string) =>
    nameOf(members.data?.find((member) => member.id === id) ?? null);

  const chips: { key: string; label: string; clear: Partial<AuditFilters> }[] = [
    ...(filters.type
      ? [
          {
            key: 'type',
            label: `Loại: ${auditTypeLabel(filters.type)}`,
            clear: { type: '' as const },
          },
        ]
      : []),
    ...(filters.memberId
      ? [
          {
            key: 'member',
            label: `Thành viên: ${memberName(filters.memberId)}`,
            clear: { memberId: '' },
          },
        ]
      : []),
    ...(filters.from || filters.to
      ? [
          {
            key: 'range',
            label: `${filters.from ? day(filters.from) : '…'} – ${filters.to ? day(filters.to) : '…'}`,
            clear: { from: '', to: '' },
          },
        ]
      : []),
  ];

  return (
    <View style={styles.screen} testID="admin-audit">
      <AdminPageHeader
        description="Chỉ thêm, không sửa. Lý do truy cập không ghi ở đây; xem trong hồ sơ phiên của thành viên."
        title="Nhật ký kiểm tra"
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
            options={[
              { value: '', label: 'Tất cả' },
              ...(members.data ?? []).map((member) => ({
                value: member.id,
                label: nameOf(member),
              })),
            ]}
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

      {chips.length > 0 && events.data ? (
        <View style={styles.chips} testID="admin-audit-applied">
          <Text style={muted} variant="bodyMedium">
            {`${chips.length} bộ lọc · ${events.data.totalItems} sự kiện`}
          </Text>
          {chips.map((chip) => (
            <ActionButton
              icon="close"
              key={chip.key}
              onPress={() => filter(chip.clear)}
              testID={`admin-audit-chip-${chip.key}`}
              variant="secondary"
            >
              {chip.label}
            </ActionButton>
          ))}
          <ActionButton
            onPress={() => setFilters(EMPTY_FILTERS)}
            testID="admin-audit-clear"
            variant="text"
          >
            Xoá tất cả bộ lọc
          </ActionButton>
        </View>
      ) : null}

      {events.isPending ? (
        <LoadingState accessibilityLabel="Đang tải nhật ký kiểm tra" reservedHeight={240} />
      ) : events.isError ? (
        <QueryError
          error={events.error}
          onRetry={() => void events.refetch()}
          subject="nhật ký kiểm tra"
          testID="admin-audit-error"
        />
      ) : events.data.items.length === 0 ? (
        <EmptyState
          actionLabel="Xoá tất cả bộ lọc"
          detail="Thử mở rộng khoảng ngày hoặc bỏ bộ lọc loại."
          message="Không có sự kiện nào trong khoảng này"
          onAction={() => setFilters(EMPTY_FILTERS)}
          testID="admin-audit-empty"
        />
      ) : (
        <AdminTable
          columns={COLUMNS}
          footer={
            <View style={styles.footer}>
              <Text style={muted} variant="bodySmall">
                {`${events.data.totalItems} sự kiện`}
              </Text>
              <PageControls
                onChange={(page) => setFilters((current) => ({ ...current, page }))}
                page={events.data.page}
                testID="admin-audit-pager"
                totalPages={events.data.totalPages}
              />
            </View>
          }
          rows={events.data.items.map((event) => ({
            key: event.id,
            testID: `admin-audit-${event.id}`,
            cells: [
              formatMoment(event.occurredAt) ?? '—',
              <View key="type">
                <Text variant="bodyMedium">{auditTypeLabel(event.type)}</Text>
                <Text style={[muted, styles.code]} variant="bodySmall">
                  {event.type}
                </Text>
              </View>,
              event.actor ? nameOf(event.actor) : 'Hệ thống',
              event.subject ? nameOf(event.subject) : '—',
              <Text key="detail" style={styles.code} variant="bodySmall">
                {[
                  event.pathTemplate
                    ? `${event.httpMethod ?? ''} ${event.pathTemplate}`.trim()
                    : null,
                  event.outcomeStatus === null ? null : String(event.outcomeStatus),
                ]
                  .filter(Boolean)
                  .join(' · ') || '—'}
              </Text>,
            ],
          }))}
          testID="admin-audit-list"
        />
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
  chips: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  footer: {
    gap: spacing.xs,
  },
  code: {
    fontVariant: ['tabular-nums'],
  },
});
