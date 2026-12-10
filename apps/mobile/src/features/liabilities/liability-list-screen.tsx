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
  KpiCard,
  RecordRow,
  type AppliedFilter,
} from '@/components/data';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PartialState,
  StateView,
  StatusIndicator,
} from '@/components/feedback';
import { SelectField } from '@/components/form';
import { BottomSheet } from '@/components/overlay';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { CURRENCY_OPTIONS } from '@/features/assets/asset-catalog';
import { HoldingsSegment } from '@/features/holdings/holdings-segment';
import { decimal, formatMoney, formatPercent, multiplyDecimal } from '@/money';
import { formatDate, todayInProductZone, type IsoDate } from '@/time';
import { useBreakpoint } from '@/ui/responsive';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  LIABILITY_CATEGORIES,
  LIABILITY_CATEGORY_LABELS,
  LIABILITY_SORTS,
  LIABILITY_SORT_LABELS,
  allowsNotApplicable,
  isLiabilityCategory,
  type LiabilitySort,
} from './liability-catalog';
import { rememberLiabilityListHref } from './liability-list-memory';
import {
  DEFAULT_LIABILITY_SORT,
  useLiabilityInsightsQuery,
  useLiabilityListQuery,
  type LiabilityInsights,
  type LiabilityListParams,
} from './liability-queries';
import { balanceInVnd, type Liability } from './liability-schema';
import { scheduleCue } from './liability-status';
import { liabilityTotals } from './liability-totals';

/** Section 8.1: search applies as the user types, debounced, with no submit. */
const SEARCH_DEBOUNCE_MS = 300;
const LIST_ROUTE = '/holdings/liabilities';

type Filters = Pick<LiabilityListParams, 'category' | 'currency' | 'sort'>;

const CATEGORY_OPTIONS = LIABILITY_CATEGORIES.map((value) => ({
  value,
  label: LIABILITY_CATEGORY_LABELS[value],
}));
const SORT_OPTIONS = LIABILITY_SORTS.map((value) => ({
  value,
  label: LIABILITY_SORT_LABELS[value],
}));

/** Search and filters live in the URL, so returning from a detail restores them. */
function readParams(params: Record<string, string | string[] | undefined>): LiabilityListParams {
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  const category = one(params.category);
  const currency = one(params.currency);
  const sort = one(params.sort);

  return {
    q: one(params.q) ?? '',
    category: isLiabilityCategory(category) ? category : '',
    currency: currency === 'VND' || currency === 'USD' ? currency : '',
    sort: (LIABILITY_SORTS as readonly string[]).includes(sort ?? '')
      ? (sort as LiabilitySort)
      : DEFAULT_LIABILITY_SORT,
  };
}

function toUrlParams(params: LiabilityListParams): Record<string, string | undefined> {
  return {
    q: params.q === '' ? undefined : params.q,
    category: params.category || undefined,
    currency: params.currency || undefined,
    sort: params.sort === DEFAULT_LIABILITY_SORT ? undefined : params.sort,
  };
}

/** `Thanh toán tiếp theo 20/12/2026 · Đáo hạn 20/06/2038`, absolute dates (section 9). */
export function scheduleLine(liability: Liability): string {
  const notApplicable = allowsNotApplicable(liability.category);
  const date = (value: IsoDate | null, emptyLabel: string) =>
    value === null ? emptyLabel : formatDate(value);

  return [
    `Thanh toán tiếp theo ${date(liability.nextPaymentDate, 'chưa nhập')}`,
    `Đáo hạn ${date(liability.maturityDate, notApplicable ? 'không áp dụng' : 'chưa nhập')}`,
  ].join(' · ');
}

/**
 * The no-results description: names the query, then says what is being kept (section 8.1), so
 * the user knows clearing is a choice rather than something that already happened.
 */
function noMatchDetail(query: string, filtered: boolean): string {
  const match =
    query === ''
      ? 'Không có công nợ nào khớp với bộ lọc hiện tại.'
      : `Không có công nợ nào khớp với “${query}”${filtered ? ' và bộ lọc hiện tại' : ''}.`;
  const kept = query !== '' && filtered ? 'Từ khóa và bộ lọc' : query !== '' ? 'Từ khóa' : 'Bộ lọc';

  return `${match} ${kept} đang được giữ.`;
}

export function LiabilityListScreen() {
  const router = useRouter();
  const breakpoint = useBreakpoint();
  const wide = breakpoint !== 'phone';
  const params = readParams(useLocalSearchParams());
  const [queryInput, setQueryInput] = useState(params.q);
  /** The `q` the field last showed or wrote, so its own write is not taken as navigation. */
  const [shownQuery, setShownQuery] = useState(params.q);
  const [sheetOpen, setSheetOpen] = useState(false);

  const apply = (next: Partial<LiabilityListParams>) =>
    router.setParams(toUrlParams({ ...params, ...next }) as never);

  useEffect(() => {
    if (queryInput === params.q) return undefined;

    /** Only `q` is written, so a filter changed while the timer runs is kept. */
    const timer = setTimeout(() => {
      setShownQuery(queryInput);
      router.setParams({ q: queryInput === '' ? undefined : queryInput } as never);
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
    // The input alone decides when to search.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryInput]);

  /** The address changed from outside the field (navigation, back/forward): show its query. */
  if (shownQuery !== params.q) {
    setShownQuery(params.q);
    setQueryInput(params.q);
  }

  useEffect(() => {
    const query = new URLSearchParams(
      Object.entries(toUrlParams(params)).filter((entry): entry is [string, string] =>
        Boolean(entry[1]),
      ),
    ).toString();

    rememberLiabilityListHref(query === '' ? LIST_ROUTE : `${LIST_ROUTE}?${query}`);
  });

  const list = useLiabilityListQuery(params);
  const insights = useLiabilityInsightsQuery();

  const appliedFilters: AppliedFilter[] = [
    params.category === ''
      ? null
      : { key: 'category', label: `Danh mục: ${LIABILITY_CATEGORY_LABELS[params.category]}` },
    params.currency === '' ? null : { key: 'currency', label: `Tiền tệ: ${params.currency}` },
  ].filter((filter): filter is AppliedFilter => filter !== null);

  const narrowed = params.q.trim() !== '' || appliedFilters.length > 0;
  const goCreate = () => router.push('/holdings/new-liability');
  const clearAll = () => {
    setQueryInput('');
    router.setParams(
      toUrlParams({ q: '', category: '', currency: '', sort: params.sort }) as never,
    );
  };

  const filterControls = (value: Filters, onChange: (next: Filters) => void, prefix: string) => (
    <View style={wide ? styles.inlineFilters : styles.sheetFilters}>
      <View style={wide ? styles.inlineFilter : undefined}>
        <SelectField
          emptyLabel="Tất cả danh mục"
          label="Danh mục"
          onChangeValue={(next) => onChange({ ...value, category: next as Filters['category'] })}
          options={CATEGORY_OPTIONS}
          testID={`${prefix}-category`}
          value={value.category}
        />
      </View>
      <View style={wide ? styles.inlineFilter : undefined}>
        <SelectField
          emptyLabel="Tất cả tiền tệ"
          label="Tiền tệ"
          onChangeValue={(next) => onChange({ ...value, currency: next as Filters['currency'] })}
          options={CURRENCY_OPTIONS}
          testID={`${prefix}-currency`}
          value={value.currency}
        />
      </View>
      <View style={wide ? styles.inlineFilter : undefined}>
        <SelectField
          label="Sắp xếp"
          onChangeValue={(next) => onChange({ ...value, sort: next as LiabilitySort })}
          options={SORT_OPTIONS}
          testID={`${prefix}-sort`}
          value={value.sort}
        />
      </View>
    </View>
  );

  const theme = useAppTheme();

  const header = (
    <>
      <ScreenHeading>Tài sản & Nợ</ScreenHeading>
      <HoldingsSegment value="liabilities" />
      <View style={styles.titleRow}>
        <View style={styles.titleText}>
          <Text accessibilityRole="header" variant="titleLarge">
            Công nợ
          </Text>
          {list.data === undefined ? null : (
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              {list.data.length} bản ghi
            </Text>
          )}
        </View>
        <ActionButton
          icon="plus"
          onPress={goCreate}
          testID="liability-list-create"
          variant="secondary"
        >
          Thêm công nợ
        </ActionButton>
      </View>

      <FilterBar
        appliedFilters={appliedFilters}
        matchCount={narrowed && list.data !== undefined ? list.data.length : undefined}
        onClearFilters={() => apply({ category: '', currency: '' })}
        onQueryChange={setQueryInput}
        onRemoveFilter={(key) => apply({ [key]: '' } as Partial<LiabilityListParams>)}
        query={queryInput}
        searchLabel="Tìm theo tên hoặc ghi chú"
        testID="liability-list-filter-bar"
      />

      {wide ? (
        filterControls(params, (next) => apply(next), 'liability-list-inline')
      ) : (
        <ActionButton
          icon="filter-variant"
          onPress={() => setSheetOpen(true)}
          testID="liability-list-open-filters"
          variant="tonal"
        >
          {appliedFilters.length > 0 ? `Bộ lọc (${appliedFilters.length})` : 'Bộ lọc và sắp xếp'}
        </ActionButton>
      )}
    </>
  );

  let body: React.ReactNode;

  if (list.isPending) {
    body = (
      <LoadingState
        accessibilityLabel="Đang tải danh mục công nợ"
        lines={6}
        reservedHeight={360}
        statusLabel="Đang tải"
        testID="liability-list-loading"
      />
    );
  } else if (list.isError && list.data === undefined) {
    const failure = classifyApiError(list.error);

    body = (
      <ErrorState
        message="Không thể tải danh mục công nợ"
        onRetry={() => void list.refetch()}
        onSafeReturn={() => router.replace('/')}
        preserved={[
          failure.message,
          'Bối cảnh Công nợ, từ khóa và bộ lọc hiện tại được giữ nguyên.',
          failure.referenceLabel,
        ]
          .filter(Boolean)
          .join(' ')}
        retryLabel="Thử lại"
        safeReturnLabel="Quay lại Tổng quan"
        testID="liability-list-error"
        variant={failure.variant}
      />
    );
  } else if (list.data.length === 0) {
    body = narrowed ? (
      <EmptyState
        actionLabel="Xóa từ khóa và bộ lọc"
        detail={noMatchDetail(params.q.trim(), appliedFilters.length > 0)}
        message="Không tìm thấy công nợ"
        onAction={clearAll}
        testID="liability-list-no-match"
      />
    ) : (
      <EmptyState
        actionLabel="Thêm công nợ"
        detail="Danh mục vẫn hiện hữu. Dùng Thêm để ghi nhận nghĩa vụ đầu tiên; dư nợ và lịch thanh toán là do bạn nhập."
        message="Chưa có công nợ"
        onAction={goCreate}
        testID="liability-list-empty"
      />
    );
  } else {
    body = (
      <CatalogBody
        insights={insights.data ?? null}
        liabilities={list.data}
        narrowed={narrowed}
        searched={
          params.q.trim() === '' ? 'filter' : appliedFilters.length === 0 ? 'search' : 'both'
        }
        onOpen={(liability) => router.push(`/holdings/liabilities/${liability.id}`)}
        onOpenEdit={(liability) => router.push(`/holdings/liabilities/${liability.id}/edit`)}
      />
    );
  }

  return (
    <View style={styles.screen} testID="liability-list">
      {header}
      {list.isError && list.data !== undefined ? (
        <RefreshFailure error={list.error} onRetry={() => void list.refetch()} />
      ) : null}
      {body}

      <FilterSheet<Filters>
        applied={params}
        container={BottomSheet}
        onApply={(next) => {
          setSheetOpen(false);
          apply(next);
        }}
        onDismiss={() => setSheetOpen(false)}
        testID="liability-list-filter-sheet"
        title="Bộ lọc và sắp xếp"
        visible={sheetOpen}
      >
        {(staged, setStaged) => filterControls(staged, setStaged, 'liability-list-sheet')}
      </FilterSheet>
    </View>
  );
}

const NARROWING_LABELS = {
  search: 'tìm kiếm',
  filter: 'bộ lọc',
  both: 'tìm kiếm và bộ lọc',
} as const;

/** A background refetch failed while the loaded list is still on screen. */
function RefreshFailure({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const theme = useAppTheme();
  const failure = classifyApiError(error);

  return (
    <StateView
      action={
        <ActionButton onPress={onRetry} testID="liability-list-refresh-retry" variant="secondary">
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
      message="Không thể cập nhật danh mục công nợ"
      testID="liability-list-refresh-error"
      tone="error"
    />
  );
}

/** `12,8%` from the six-decimal fraction the insights return. */
function fractionPercent(value: number): string {
  return formatPercent(multiplyDecimal(decimal(String(value)), decimal('100'), 1));
}

function DebtRatio({ insights }: { insights: LiabilityInsights }) {
  const theme = useAppTheme();
  const ratio = insights.debtToAssetRatio;
  const threshold = fractionPercent(insights.maxDebtToAssetRatio);

  if (ratio === null) return null;

  return (
    <CardShell testID="liability-list-debt-ratio">
      <View style={styles.ratioHead}>
        <Text style={styles.figure} variant="titleLarge">
          {fractionPercent(ratio.value)}
        </Text>
        <StatusIndicator
          label={ratio.attention ? 'Trên ngưỡng tham chiếu' : 'Trong ngưỡng tham chiếu'}
          testID="liability-list-debt-ratio-status"
          tone={ratio.attention ? 'warning' : 'success'}
        />
      </View>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        Công nợ bằng {fractionPercent(ratio.value)} tổng tài sản. Ngưỡng tham chiếu của hệ thống:
        tối đa {threshold}.
      </Text>
    </CardShell>
  );
}

function CatalogBody({
  liabilities,
  insights,
  narrowed,
  searched,
  onOpen,
  onOpenEdit,
}: {
  liabilities: Liability[];
  insights: LiabilityInsights | null;
  narrowed: boolean;
  /** Which narrowing is active, so the caption names it. */
  searched: 'search' | 'filter' | 'both';
  onOpen: (liability: Liability) => void;
  onOpenEdit: (liability: Liability) => void;
}) {
  const today = todayInProductZone();
  const totals = liabilityTotals(liabilities);
  const missingRate = liabilities.find(
    (liability) => liability.currency === 'USD' && liability.rate === null,
  );

  const caption = [
    narrowed
      ? `${liabilities.length} công nợ khớp ${NARROWING_LABELS[searched]}`
      : `${liabilities.length} công nợ`,
    totals.usdCount > 0
      ? `Gồm ${totals.usdCount} khoản USD quy đổi theo tỷ giá riêng của từng khoản`
      : undefined,
    totals.total === null ? 'Chưa đủ tỷ giá để tính' : undefined,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View style={styles.body}>
      <KpiCard
        caption={caption}
        label="Tổng công nợ quy đổi"
        testID="liability-list-total"
        value={totals.total === null ? undefined : formatMoney(totals.total, 'VND')}
      />

      {narrowed || insights === null ? null : <DebtRatio insights={insights} />}

      {missingRate === undefined ? null : (
        <PartialState
          available={`Đã có ${totals.usdCount} khoản công nợ USD với dư nợ gốc.`}
          completionLabel="Bổ sung tỷ giá"
          impact="Tổng công nợ quy đổi và tỷ trọng chưa hiển thị, không dùng số 0 thay thế."
          missing={`“${missingRate.name}” chưa có tỷ giá USD/VND và ngày tỷ giá riêng.`}
          onComplete={() => onOpenEdit(missingRate)}
          testID="liability-list-rate-missing"
        />
      )}

      <CardShell testID="liability-list-composition">
        <Text accessibilityRole="header" variant="titleMedium">
          Cơ cấu theo loại công nợ
        </Text>
        {totals.categories.map(({ category, amount, share, count }) => (
          <View key={category} style={styles.splitRow} testID={`liability-composition-${category}`}>
            <Text variant="bodyLarge">
              {LIABILITY_CATEGORY_LABELS[category]} ({count})
            </Text>
            <Text style={styles.figure} variant="labelLarge">
              {share ?? '—'}
              {'  '}
              {amount === null ? 'Không khả dụng' : formatMoney(amount, 'VND')}
            </Text>
          </View>
        ))}
      </CardShell>

      <CardShell testID="liability-list-records">
        <Text accessibilityRole="header" variant="titleMedium">
          Danh sách công nợ
        </Text>
        {liabilities.map((liability) => {
          const vnd = balanceInVnd(liability);
          const cue = scheduleCue(liability, today, insights?.dueWindowDays ?? null);
          const usd = liability.currency === 'USD';

          return (
            <RecordRow
              category={`${LIABILITY_CATEGORY_LABELS[liability.category]}${
                usd ? ` · ${formatMoney(liability.outstandingBalance, 'USD')}` : ''
              }`}
              date={scheduleLine(liability)}
              key={liability.id}
              onPress={() => onOpen(liability)}
              primaryValue={vnd === null ? undefined : formatMoney(vnd, 'VND')}
              secondaryValue={usd && vnd === null ? 'Chưa có tỷ giá riêng để quy đổi' : undefined}
              status={{ tone: cue.tone, label: cue.label }}
              testID={`liability-row-${liability.id}`}
              title={liability.name}
            />
          );
        })}
      </CardShell>
    </View>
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
    gap: spacing.xs,
  },
  inlineFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  inlineFilter: {
    flexBasis: 280,
    flexGrow: 1,
  },
  sheetFilters: {
    gap: spacing.md,
  },
  body: {
    gap: spacing.md,
  },
  splitRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  ratioHead: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
