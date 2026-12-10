import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import {
  CardShell,
  FilterBar,
  FilterSheet,
  SegmentedControl,
  type AppliedFilter,
} from '@/components/data';
import { EmptyState, ErrorState, LoadingState, StateView } from '@/components/feedback';
import { SelectField } from '@/components/form';
import { BottomSheet } from '@/components/overlay';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { useGoalProjectionSummary } from '@/features/goal-projection';
import { STATUS_LABELS } from '@/features/goal-projection/projection-catalog';
import { useGoalProjectionsQuery } from '@/features/goal-projection/projection-queries';
import type { GoalProjectionStatus } from '@/features/goal-projection/projection-schema';
import { formatMoney } from '@/money';
import { formatDate } from '@/time';
import { useBreakpoint } from '@/ui/responsive';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  GOAL_SORTS,
  GOAL_SORT_LABELS,
  GOAL_SORT_PHRASES,
  GOAL_TYPES,
  GOAL_TYPE_LABELS,
  isGoalSort,
  type GoalSort,
} from './goal-catalog';
import { rememberGoalListHref } from './goal-list-memory';
import { GoalProjectionSlot } from './goal-projection-slot';
import { DEFAULT_GOAL_SORT, useGoalListQuery, type GoalListParams } from './goal-queries';
import type { Goal } from './goal-schema';
import { GoalTypeFilter } from './goal-type-filter';

export const GOAL_LIST_ROUTE = '/goals';
export const GOAL_CREATE_ROUTE = '/goals/new';

/** Section 8.1: search applies as the user types, debounced, with no submit. */
const SEARCH_DEBOUNCE_MS = 300;

const STATUSES: readonly GoalProjectionStatus[] = ['ON_TRACK', 'AT_RISK', 'BEHIND'];
const ALL_STATUSES = 'ALL';
const STATUS_SEGMENTS = [
  { value: ALL_STATUSES, label: 'Tất cả' },
  ...STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] })),
];
const SORT_OPTIONS = GOAL_SORTS.map((value) => ({ value, label: GOAL_SORT_LABELS[value] }));

/** The server narrows `q`, `type` and `sort`; the status is a projection result read on the client. */
interface GoalListState extends GoalListParams {
  status: GoalProjectionStatus | '';
}

type Filters = Pick<GoalListState, 'type' | 'sort'>;

/** Search, filters and status live in the URL, so a reload or a return from a detail restores them. */
function readParams(params: Record<string, string | string[] | undefined>): GoalListState {
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  const typeValues = [params.type ?? []]
    .flat()
    .flatMap((value) => value.split(','))
    .map((value) => value.trim());
  const sort = one(params.sort);
  const status = one(params.status);

  return {
    q: one(params.q) ?? '',
    /** Unknown values are dropped, and the rest kept in catalog order without repeats. */
    type: GOAL_TYPES.filter((type) => typeValues.includes(type)),
    sort: isGoalSort(sort) ? sort : DEFAULT_GOAL_SORT,
    status: (STATUSES as readonly string[]).includes(status ?? '')
      ? (status as GoalProjectionStatus)
      : '',
  };
}

function toUrlParams(state: GoalListState): Record<string, string | undefined> {
  return {
    q: state.q === '' ? undefined : state.q,
    type: state.type.length === 0 ? undefined : state.type.join(','),
    sort: state.sort === DEFAULT_GOAL_SORT ? undefined : state.sort,
    status: state.status || undefined,
  };
}

/** `15.000.000 ₫/tháng`, or the plain statement that no contribution was entered. */
export function contributionText(goal: Goal): string {
  return goal.plannedMonthlyContribution === null
    ? 'Chưa nhập đóng góp dự kiến'
    : `Dự kiến góp ${formatMoney(goal.plannedMonthlyContribution, 'VND')}/tháng`;
}

/** `“du phong”, loại mục tiêu đã chọn và trạng thái Có rủi ro`: what a search with no match kept. */
function narrowingText(state: GoalListState): string {
  const parts = [
    state.q.trim() === '' ? null : `“${state.q.trim()}”`,
    state.type.length === 0 ? null : 'loại mục tiêu đã chọn',
    state.status === '' ? null : `trạng thái ${STATUS_LABELS[state.status]}`,
  ].filter((part): part is string => part !== null);

  return parts.length <= 1
    ? (parts[0] ?? '')
    : `${parts.slice(0, -1).join(', ')} và ${parts[parts.length - 1]}`;
}

/**
 * `Mục tiêu`: the viewer's goals, searched by name, filtered by type and ordered on the server,
 * then narrowed by projection status on the client. A card shows the goal's own inputs; the
 * projection (#88) arrives in the slot each card already mounts.
 */
export function GoalListScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const wide = useBreakpoint() !== 'phone';
  const state = readParams(useLocalSearchParams());
  const [queryInput, setQueryInput] = useState(state.q);
  const [sheetOpen, setSheetOpen] = useState(false);

  const apply = (next: Partial<GoalListState>) =>
    router.setParams(toUrlParams({ ...state, ...next }) as never);

  useEffect(() => {
    if (queryInput === state.q) return undefined;

    /** Only `q` is written, so a filter changed while the timer runs is kept. */
    const timer = setTimeout(
      () => router.setParams({ q: queryInput === '' ? undefined : queryInput } as never),
      SEARCH_DEBOUNCE_MS,
    );

    return () => clearTimeout(timer);
    // The input alone decides when to search.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryInput]);

  useEffect(() => {
    const query = new URLSearchParams(
      Object.entries(toUrlParams(state)).filter((entry): entry is [string, string] =>
        Boolean(entry[1]),
      ),
    ).toString();

    rememberGoalListHref(query === '' ? GOAL_LIST_ROUTE : `${GOAL_LIST_ROUTE}?${query}`);
  });

  const list = useGoalListQuery({ q: state.q, type: state.type, sort: state.sort });
  /**
   * A new search that fails has no placeholder left, so the last list that loaded stays on screen
   * under the refresh failure instead of being replaced by a full-screen error.
   */
  const [lastLoaded, setLastLoaded] = useState<Goal[] | undefined>(list.data);

  if (list.data !== undefined && list.data !== lastLoaded) setLastLoaded(list.data);

  const goals = list.data ?? (list.isError ? lastLoaded : undefined);
  const projections = useGoalProjectionsQuery();

  const appliedFilters: AppliedFilter[] = state.type.map((type) => ({
    key: type,
    label: `Loại: ${GOAL_TYPE_LABELS[type]}`,
  }));

  const narrowed = state.q.trim() !== '' || state.type.length > 0 || state.status !== '';
  /** Without a status every goal shows; a goal with no status, or no projection, shows only then. */
  const statusReady = state.status === '' || projections.data !== undefined;
  const shown =
    goals === undefined || !statusReady
      ? undefined
      : state.status === ''
        ? goals
        : goals.filter(
            (goal) =>
              projections.data?.find((projection) => projection.goalId === goal.id)?.status ===
              state.status,
          );

  const goCreate = () => router.push(GOAL_CREATE_ROUTE);
  const clearAll = () => {
    setQueryInput('');
    apply({ q: '', type: [], status: '' });
  };

  const filterControls = (value: Filters, onChange: (next: Filters) => void, prefix: string) => (
    <View style={wide ? styles.inlineFilters : styles.sheetFilters}>
      <View style={wide ? styles.inlineTypes : undefined}>
        <GoalTypeFilter
          onChange={(type) => onChange({ ...value, type })}
          testID={`${prefix}-type`}
          value={value.type}
        />
      </View>
      <View style={wide ? styles.inlineSort : undefined}>
        <SelectField
          label="Sắp xếp"
          onChangeValue={(next) => onChange({ ...value, sort: next as GoalSort })}
          options={SORT_OPTIONS}
          testID={`${prefix}-sort`}
          value={value.sort}
        />
      </View>
    </View>
  );

  let body: React.ReactNode;

  if (
    (list.isPending && goals === undefined) ||
    (goals !== undefined && !statusReady && projections.isPending)
  ) {
    body = (
      <LoadingState
        accessibilityLabel="Đang tải danh sách mục tiêu"
        lines={6}
        reservedHeight={360}
        statusLabel="Đang tải"
        testID="goal-list-loading"
      />
    );
  } else if (goals === undefined) {
    const failure = classifyApiError(list.error);

    body = (
      <ErrorState
        message="Không thể tải danh sách mục tiêu"
        onRetry={() => void list.refetch()}
        onSafeReturn={() => router.replace('/')}
        preserved={[
          failure.message,
          'Chưa có mục tiêu nào bị thay đổi. Từ khóa và bộ lọc hiện tại được giữ nguyên.',
          failure.referenceLabel,
        ]
          .filter(Boolean)
          .join(' ')}
        retryLabel="Thử lại"
        safeReturnLabel="Quay lại Tổng quan"
        testID="goal-list-error"
        variant={failure.variant}
      />
    );
  } else if (shown === undefined) {
    /** A status is chosen but the projections could not be read: never pretend nothing matches. */
    const failure = classifyApiError(projections.error);

    body = (
      <ErrorState
        message="Không thể tải trạng thái mục tiêu"
        onRetry={() => void projections.refetch()}
        onSafeReturn={() => apply({ status: '' })}
        preserved={[
          failure.message,
          'Chưa lọc được theo trạng thái. Từ khóa và bộ lọc hiện tại được giữ nguyên.',
          failure.referenceLabel,
        ]
          .filter(Boolean)
          .join(' ')}
        retryLabel="Thử lại"
        safeReturnLabel="Xem tất cả trạng thái"
        testID="goal-list-status-error"
        variant={failure.variant}
      />
    );
  } else if (shown.length === 0) {
    body = narrowed ? (
      <EmptyState
        actionLabel="Xóa từ khóa và bộ lọc"
        detail={`Không có mục tiêu nào khớp với ${narrowingText(state)}. Từ khóa và bộ lọc vẫn được giữ cho đến khi bạn xóa.`}
        message="Không tìm thấy mục tiêu"
        onAction={clearAll}
        testID="goal-list-no-match"
      />
    ) : (
      <EmptyState
        actionLabel="Chọn mẫu mục tiêu"
        detail="Tạo mục tiêu đầu tiên từ một trong bảy mẫu, hoặc bắt đầu bằng Mục tiêu khác."
        message="Chưa có mục tiêu nào"
        onAction={goCreate}
        testID="goal-list-empty"
      />
    );
  } else {
    body = (
      <View style={[styles.grid, wide ? styles.gridWide : null]} testID="goal-list-records">
        {shown.map((goal) => (
          <View key={goal.id} style={wide ? styles.cellWide : undefined}>
            <GoalRow goal={goal} onPress={() => router.push(`/goals/${goal.id}`)} />
          </View>
        ))}
      </View>
    );
  }

  let countText = 'Mỗi mục tiêu dùng cùng một bộ trường, dù tạo từ mẫu nào.';

  if (shown !== undefined && shown.length > 0) {
    countText = narrowed
      ? `${shown.length} mục tiêu khớp tìm kiếm hoặc bộ lọc, ${GOAL_SORT_PHRASES[state.sort]}.`
      : `${shown.length} mục tiêu đang theo dõi, ${GOAL_SORT_PHRASES[state.sort]}.`;
  }

  return (
    <View style={styles.screen} testID="goal-list">
      <ScreenHeading>Mục tiêu</ScreenHeading>
      <View style={styles.titleRow}>
        <Text
          style={[styles.titleText, { color: theme.colors.onSurfaceVariant }]}
          testID="goal-list-count"
          variant="bodyMedium"
        >
          {countText}
        </Text>
        <ActionButton icon="plus" onPress={goCreate} testID="goal-list-create" variant="secondary">
          Tạo mục tiêu
        </ActionButton>
      </View>

      <SegmentedControl
        accessibilityLabel="Lọc theo trạng thái"
        items={STATUS_SEGMENTS}
        onChange={(next) =>
          apply({ status: next === ALL_STATUSES ? '' : (next as GoalProjectionStatus) })
        }
        testID="goal-list-status-segment"
        value={state.status === '' ? ALL_STATUSES : state.status}
      />

      <FilterBar
        appliedFilters={appliedFilters}
        matchCount={narrowed && shown !== undefined ? shown.length : undefined}
        onClearFilters={() => apply({ type: [] })}
        onQueryChange={setQueryInput}
        onRemoveFilter={(key) => apply({ type: state.type.filter((type) => type !== key) })}
        query={queryInput}
        searchLabel="Tìm theo tên mục tiêu"
        testID="goal-list-filter-bar"
      />

      {wide ? (
        filterControls(state, (next) => apply(next), 'goal-list-inline')
      ) : (
        <ActionButton
          icon="filter-variant"
          onPress={() => setSheetOpen(true)}
          testID="goal-list-open-filters"
          variant="tonal"
        >
          {appliedFilters.length > 0 ? `Bộ lọc (${appliedFilters.length})` : 'Bộ lọc và sắp xếp'}
        </ActionButton>
      )}

      {list.isError && goals !== undefined ? (
        <RefreshFailure error={list.error} onRetry={() => void list.refetch()} />
      ) : null}

      {body}

      <FilterSheet<Filters>
        applied={{ type: state.type, sort: state.sort }}
        container={BottomSheet}
        onApply={(next) => {
          setSheetOpen(false);
          apply({ type: next.type, sort: next.sort });
        }}
        onDismiss={() => setSheetOpen(false)}
        testID="goal-list-filter-sheet"
        title="Bộ lọc và sắp xếp"
        visible={sheetOpen}
      >
        {(staged, setStaged) => filterControls(staged, setStaged, 'goal-list-sheet')}
      </FilterSheet>
    </View>
  );
}

function GoalRow({ goal, onPress }: { goal: Goal; onPress: () => void }) {
  const theme = useAppTheme();
  const allocated = formatMoney(goal.currentAllocatedAmount, 'VND');
  const target = formatMoney(goal.targetAmount, 'VND');
  const date = formatDate(goal.targetDate);
  /** The card's accessible name replaces its children for a screen reader, so it carries the projection too. */
  const projection = useGoalProjectionSummary(goal);

  return (
    <CardShell
      accessibilityLabel={`${goal.name}. ${GOAL_TYPE_LABELS[goal.type]}. Đã phân bổ ${allocated} trên mục tiêu ${target}. Ngày đích ${date}. ${contributionText(goal)}.${projection === null ? '' : ` ${projection}`}`}
      onPress={onPress}
      testID={`goal-row-${goal.id}`}
    >
      <View style={styles.rowHead}>
        <Text style={styles.rowName} variant="titleMedium">
          {goal.name}
        </Text>
        <Text
          style={[styles.tag, { borderColor: theme.colors.outlineVariant }]}
          testID={`goal-row-${goal.id}-type`}
          variant="labelMedium"
        >
          {GOAL_TYPE_LABELS[goal.type]}
        </Text>
      </View>

      <Text style={styles.figure} variant="titleMedium">
        {allocated}
      </Text>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        đã phân bổ trên mục tiêu {target}
      </Text>

      <GoalProjectionSlot goal={goal} variant="row" />

      <View style={[styles.meta, { borderTopColor: theme.colors.outlineVariant }]}>
        <Text variant="bodyMedium">Đến {date}</Text>
        <Text
          style={{
            color:
              goal.plannedMonthlyContribution === null
                ? theme.colors.onSurfaceVariant
                : theme.colors.onSurface,
          }}
          variant="bodyMedium"
        >
          {contributionText(goal)}
        </Text>
      </View>
    </CardShell>
  );
}

/** A background refetch failed while the loaded list is still on screen. */
function RefreshFailure({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const theme = useAppTheme();
  const failure = classifyApiError(error);

  return (
    <StateView
      action={
        <ActionButton onPress={onRetry} testID="goal-list-refresh-retry" variant="secondary">
          Thử lại
        </ActionButton>
      }
      detail={
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          {[
            failure.message,
            'Danh sách bên dưới là dữ liệu đã tải trước đó và có thể chưa phải mới nhất.',
            failure.referenceLabel,
          ]
            .filter(Boolean)
            .join(' ')}
        </Text>
      }
      icon="alert-circle-outline"
      live="assertive"
      message="Không thể cập nhật danh sách mục tiêu"
      testID="goal-list-refresh-error"
      tone="error"
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.md,
    maxWidth: sizing.contentMaxWidth,
    width: '100%',
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  titleText: {
    flexBasis: 240,
    flexGrow: 1,
    flexShrink: 1,
  },
  inlineFilters: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  inlineTypes: {
    flexBasis: 480,
    flexGrow: 2,
  },
  inlineSort: {
    flexBasis: 240,
    flexGrow: 1,
  },
  sheetFilters: {
    gap: spacing.md,
  },
  grid: {
    gap: spacing.md,
  },
  /** Section 7.4 and the design: two columns from 768px so goals can be compared. */
  gridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cellWide: {
    flexBasis: 320,
    flexGrow: 1,
    maxWidth: '100%',
    minWidth: 0,
    width: '48%',
  },
  rowHead: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  rowName: {
    flexShrink: 1,
  },
  tag: {
    borderRadius: 2,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  meta: {
    borderTopWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
  },
});
