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
  RecordRow,
  SegmentedControl,
  type AppliedFilter,
} from '@/components/data';
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PartialState,
  StateView,
} from '@/components/feedback';
import { SelectField } from '@/components/form';
import { BottomSheet } from '@/components/overlay';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { CURRENCY_OPTIONS } from '@/features/assets/asset-catalog';
import { FORECAST_HREF } from '@/features/cash-flow-forecast/forecast-catalog';
import { MONTH_REPORT_HREF } from '@/features/financial-health/financial-health-catalog';
import { useOwnedAssets } from '@/features/liabilities/collateral-picker';
import { useExchangeRateQuery } from '@/features/settings/exchange-rate-api';
import { formatMoney, type ExchangeRateSnapshot } from '@/money';
import { todayInProductZone } from '@/time';
import { useBreakpoint } from '@/ui/responsive';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  CASH_FLOW_CATEGORIES,
  CATEGORY_LABELS,
  ENTRY_TYPE_LABELS,
  TIMINGS,
  TIMING_LABELS,
  categoriesOf,
  formatMonth,
  formatMonthShort,
  isCashFlowCategory,
  isEntryType,
  isMonthKey,
  isTiming,
  monthOf,
  shiftMonth,
  type MonthKey,
} from './cash-flow-catalog';
import { rowCadence, signedMoney, signedTotal } from './cash-flow-format';
import { rememberCashFlowListHref } from './cash-flow-list-memory';
import {
  useCashFlowListQuery,
  useMonthlyTotalsQuery,
  type CashFlowListParams,
} from './cash-flow-queries';
import { entryConversion, type CashFlowEntry, type MonthlyTotals } from './cash-flow-schema';
import { useOwnedLiabilities } from './linked-record-picker';

/** Section 8.1: search applies as the user types, debounced, with no submit. */
const SEARCH_DEBOUNCE_MS = 300;
const LIST_ROUTE = '/cash-flow';

interface ScreenParams extends CashFlowListParams {
  month: MonthKey;
}

type Filters = Pick<CashFlowListParams, 'timing' | 'category' | 'currency'>;

const TYPE_SEGMENTS = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'INCOME', label: ENTRY_TYPE_LABELS.INCOME },
  { value: 'EXPENSE', label: ENTRY_TYPE_LABELS.EXPENSE },
] as const;

const TIMING_OPTIONS = TIMINGS.map((value) => ({ value, label: TIMING_LABELS[value] }));

/** Month, search and filters live in the URL, so returning from a detail restores them. */
function readParams(
  params: Record<string, string | string[] | undefined>,
  currentMonth: MonthKey,
): ScreenParams {
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  const month = one(params.month);
  const type = one(params.type);
  const timing = one(params.timing);
  const category = one(params.category);
  const currency = one(params.currency);

  return {
    month: isMonthKey(month) ? month : currentMonth,
    q: one(params.q) ?? '',
    entryType: isEntryType(type) ? type : '',
    timing: isTiming(timing) ? timing : '',
    category: isCashFlowCategory(category) ? category : '',
    currency: currency === 'VND' || currency === 'USD' ? currency : '',
  };
}

function toUrlParams(
  params: ScreenParams,
  currentMonth: MonthKey,
): Record<string, string | undefined> {
  return {
    month: params.month === currentMonth ? undefined : params.month,
    q: params.q === '' ? undefined : params.q,
    type: params.entryType || undefined,
    timing: params.timing || undefined,
    category: params.category || undefined,
    currency: params.currency || undefined,
  };
}

/**
 * The no-results description: names the query, then says what is being kept (section 8.1). The
 * month is always kept, because clearing the search never moves the period.
 */
function noMatchDetail(query: string, filtered: boolean): string {
  const match =
    query === ''
      ? 'Không có bản ghi nào khớp với bộ lọc hiện tại.'
      : `Không có bản ghi nào có ghi chú khớp với “${query}”${filtered ? ' và bộ lọc hiện tại' : ''}.`;
  const kept =
    query !== '' && filtered
      ? 'Tháng, từ khóa và bộ lọc'
      : query !== ''
        ? 'Tháng và từ khóa'
        : 'Tháng và bộ lọc';

  return `${match} ${kept} đang được giữ.`;
}

export function CashFlowListScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const breakpoint = useBreakpoint();
  const wide = breakpoint !== 'phone';
  const currentMonth = monthOf(todayInProductZone());
  const params = readParams(useLocalSearchParams(), currentMonth);
  const [queryInput, setQueryInput] = useState(params.q);
  /** The `q` the field last showed or wrote, so its own write is not taken as navigation. */
  const [shownQuery, setShownQuery] = useState(params.q);
  const [sheetOpen, setSheetOpen] = useState(false);

  const apply = (next: Partial<ScreenParams>) =>
    router.setParams(toUrlParams({ ...params, ...next }, currentMonth) as never);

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
      Object.entries(toUrlParams(params, currentMonth)).filter((entry): entry is [string, string] =>
        Boolean(entry[1]),
      ),
    ).toString();

    rememberCashFlowListHref(query === '' ? LIST_ROUTE : `${LIST_ROUTE}?${query}`);
  });

  const list = useCashFlowListQuery({
    q: params.q,
    entryType: params.entryType,
    timing: params.timing,
    category: params.category,
    currency: params.currency,
  });
  const totals = useMonthlyTotalsQuery(params.month);
  const rate = useExchangeRateQuery();
  const linkNames = useLinkNames();

  const appliedFilters: AppliedFilter[] = [
    params.timing === ''
      ? null
      : { key: 'timing', label: `Thời điểm: ${TIMING_LABELS[params.timing]}` },
    params.category === ''
      ? null
      : { key: 'category', label: `Danh mục: ${CATEGORY_LABELS[params.category]}` },
    params.currency === '' ? null : { key: 'currency', label: `Tiền tệ: ${params.currency}` },
  ].filter((filter): filter is AppliedFilter => filter !== null);

  const narrowed = params.q.trim() !== '' || params.entryType !== '' || appliedFilters.length > 0;
  const goCreate = (type: 'income' | 'expense') => router.push(`/cash-flow/new-${type}`);
  const clearAll = () => {
    setQueryInput('');
    apply({ q: '', entryType: '', timing: '', category: '', currency: '' });
  };

  /** Categories follow the type segment, so a filter never offers a category that cannot match. */
  const categoryOptions = (
    params.entryType === '' ? CASH_FLOW_CATEGORIES : categoriesOf(params.entryType)
  ).map((value) => ({ value, label: CATEGORY_LABELS[value] }));

  const filterControls = (value: Filters, onChange: (next: Filters) => void, prefix: string) => (
    <View style={wide ? styles.inlineFilters : styles.sheetFilters}>
      <View style={wide ? styles.inlineFilter : undefined}>
        <SelectField
          emptyLabel="Tất cả"
          label="Thời điểm"
          onChangeValue={(next) => onChange({ ...value, timing: next as Filters['timing'] })}
          options={TIMING_OPTIONS}
          testID={`${prefix}-timing`}
          value={value.timing}
        />
      </View>
      <View style={wide ? styles.inlineFilter : undefined}>
        <SelectField
          emptyLabel="Tất cả danh mục"
          label="Danh mục"
          onChangeValue={(next) => onChange({ ...value, category: next as Filters['category'] })}
          options={categoryOptions}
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
    </View>
  );

  let body: React.ReactNode;

  if (list.isPending) {
    body = (
      <LoadingState
        accessibilityLabel="Đang tải danh mục dòng tiền"
        lines={6}
        reservedHeight={360}
        statusLabel="Đang tải dòng tiền"
        testID="cash-flow-list-loading"
      />
    );
  } else if (list.isError && list.data === undefined) {
    const failure = classifyApiError(list.error);

    body = (
      <ErrorState
        message="Không thể tải danh mục dòng tiền"
        onRetry={() => {
          void list.refetch();
          void totals.refetch();
        }}
        onSafeReturn={() => router.replace('/')}
        preserved={[
          failure.message,
          'Tháng đang xem, từ khóa và bộ lọc hiện tại được giữ nguyên.',
          failure.referenceLabel,
        ]
          .filter(Boolean)
          .join(' ')}
        retryLabel="Thử lại"
        safeReturnLabel="Quay lại Tổng quan"
        testID="cash-flow-list-error"
        variant={failure.variant}
      />
    );
  } else if (list.data.length === 0) {
    const query = params.q.trim();

    body = narrowed ? (
      <EmptyState
        actionLabel="Xóa từ khóa và bộ lọc"
        detail={noMatchDetail(query, params.entryType !== '' || appliedFilters.length > 0)}
        message="Không tìm thấy bản ghi thu chi"
        onAction={clearAll}
        testID="cash-flow-list-no-match"
      />
    ) : (
      <EmptyState
        actionLabel="Thêm thu nhập"
        detail="Danh mục vẫn hiện hữu. Dùng Thêm thu nhập hoặc Thêm chi phí để ghi nhận bản ghi đầu tiên; số tiền và lịch là do bạn nhập."
        message="Chưa có dòng tiền"
        onAction={() => goCreate('income')}
        testID="cash-flow-list-empty"
      />
    );
  } else {
    body = (
      <CatalogBody
        entries={list.data}
        linkName={linkNames}
        month={params.month}
        narrowed={narrowed}
        onOpen={(entry) => router.push(`/cash-flow/entries/${entry.id}`)}
        rate={rate.data?.rate ?? null}
        totals={totals.data?.month === params.month ? totals.data : undefined}
      />
    );
  }

  return (
    <View style={styles.screen} testID="cash-flow-list">
      <ScreenHeading>Dòng tiền</ScreenHeading>

      <View style={styles.periodRow}>
        <Text
          accessibilityLiveRegion="polite"
          accessibilityRole="header"
          testID="cash-flow-period"
          variant="titleLarge"
        >
          {formatMonth(params.month)}
        </Text>
        <View accessibilityLabel="Đổi kỳ" style={styles.periodActions}>
          <ActionButton
            icon="chevron-left"
            onPress={() => apply({ month: shiftMonth(params.month, -1) })}
            testID="cash-flow-period-previous"
            variant="text"
          >
            Tháng trước
          </ActionButton>
          {params.month === currentMonth ? null : (
            <ActionButton
              onPress={() => apply({ month: currentMonth })}
              testID="cash-flow-period-current"
              variant="text"
            >
              Tháng này
            </ActionButton>
          )}
          <ActionButton
            icon="chevron-right"
            onPress={() => apply({ month: shiftMonth(params.month, 1) })}
            testID="cash-flow-period-next"
            variant="text"
          >
            Tháng sau
          </ActionButton>
        </View>
      </View>

      <MonthLead
        error={totals.isError && totals.data === undefined ? totals.error : null}
        month={params.month}
        onRetry={() => void totals.refetch()}
        totals={totals.data?.month === params.month ? totals.data : undefined}
      />

      <View style={styles.reportLinks} testID="cash-flow-report-links">
        <ActionButton
          accessibilityLabel={`Báo cáo tháng ${formatMonthShort(params.month)}`}
          icon="chart-donut"
          onPress={() => router.push(MONTH_REPORT_HREF(params.month) as never)}
          testID="cash-flow-open-report"
          variant="tonal"
        >
          Báo cáo tháng
        </ActionButton>
        <ActionButton
          icon="chart-timeline-variant"
          onPress={() => router.push(FORECAST_HREF as never)}
          testID="cash-flow-open-forecast"
          variant="tonal"
        >
          Dự báo 3 tháng
        </ActionButton>
      </View>

      <View style={styles.titleRow}>
        <View style={styles.titleText}>
          <Text accessibilityRole="header" variant="titleLarge">
            Bản ghi thu chi
          </Text>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            {list.data === undefined
              ? 'Dữ liệu nhập thủ công'
              : `${list.data.length} bản ghi · Dữ liệu nhập thủ công`}
          </Text>
        </View>
        <View style={styles.createActions}>
          <ActionButton
            icon="plus"
            onPress={() => goCreate('income')}
            testID="cash-flow-create-income"
            variant="secondary"
          >
            Thêm thu nhập
          </ActionButton>
          <ActionButton
            icon="plus"
            onPress={() => goCreate('expense')}
            testID="cash-flow-create-expense"
            variant="secondary"
          >
            Thêm chi phí
          </ActionButton>
        </View>
      </View>

      <SegmentedControl
        accessibilityLabel="Loại bản ghi"
        items={TYPE_SEGMENTS}
        onChange={(next) => {
          const entryType = next === 'ALL' ? '' : (next as CashFlowListParams['entryType']);
          const keepCategory =
            params.category === '' ||
            entryType === '' ||
            (categoriesOf(entryType) as readonly string[]).includes(params.category);
          apply({ entryType, category: keepCategory ? params.category : '' });
        }}
        testID="cash-flow-type-segment"
        value={params.entryType === '' ? 'ALL' : params.entryType}
      />

      <FilterBar
        appliedFilters={appliedFilters}
        matchCount={narrowed && list.data !== undefined ? list.data.length : undefined}
        onClearFilters={() => apply({ timing: '', category: '', currency: '' })}
        onQueryChange={setQueryInput}
        onRemoveFilter={(key) => apply({ [key]: '' } as Partial<ScreenParams>)}
        query={queryInput}
        searchLabel="Tìm theo ghi chú"
        testID="cash-flow-filter-bar"
      />

      {wide ? (
        filterControls(params, (next) => apply(next), 'cash-flow-inline')
      ) : (
        <ActionButton
          icon="filter-variant"
          onPress={() => setSheetOpen(true)}
          testID="cash-flow-open-filters"
          variant="tonal"
        >
          {appliedFilters.length > 0 ? `Bộ lọc (${appliedFilters.length})` : 'Bộ lọc'}
        </ActionButton>
      )}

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
        testID="cash-flow-filter-sheet"
        title="Bộ lọc cơ bản"
        visible={sheetOpen}
      >
        {(staged, setStaged) => filterControls(staged, setStaged, 'cash-flow-sheet')}
      </FilterSheet>
    </View>
  );
}

/** The asset or liability name a row is linked to, from the owner's own lists. */
function useLinkNames(): (entry: CashFlowEntry) => string | undefined {
  const assets = useOwnedAssets();
  const liabilities = useOwnedLiabilities();

  return (entry) => {
    if (entry.linkedAssetId !== null) {
      return assets.data?.find((asset) => asset.id === entry.linkedAssetId)?.name;
    }
    if (entry.linkedLiabilityId !== null) {
      return liabilities.data?.find((liability) => liability.id === entry.linkedLiabilityId)?.name;
    }
    return undefined;
  };
}

/**
 * Income, expense and net of the month, read from the monthly report. The client adds nothing up:
 * a figure the server did not send is shown as unavailable, never as zero.
 */
function MonthLead({
  month,
  totals,
  error,
  onRetry,
}: {
  month: MonthKey;
  totals: MonthlyTotals | undefined;
  error: unknown;
  onRetry: () => void;
}) {
  const router = useRouter();
  const theme = useAppTheme();

  if (error !== null) {
    const failure = classifyApiError(error);

    return (
      <ErrorState
        message={`Không thể tải tổng thu chi ${formatMonthShort(month)}`}
        onRetry={onRetry}
        preserved={[
          failure.message,
          'Danh sách bản ghi bên dưới vẫn dùng được.',
          failure.referenceLabel,
        ]
          .filter(Boolean)
          .join(' ')}
        retryLabel="Thử lại"
        testID="cash-flow-lead-error"
        variant={failure.variant}
      />
    );
  }

  if (totals === undefined) {
    return (
      <LoadingState
        accessibilityLabel={`Đang tải tổng thu chi ${formatMonthShort(month)}`}
        lines={2}
        reservedHeight={120}
        statusLabel="Đang tải tổng tháng"
        testID="cash-flow-lead-loading"
      />
    );
  }

  const netNegative = totals.net.startsWith('-');

  return (
    <View style={styles.lead}>
      <View style={styles.kpis} testID="cash-flow-lead">
        <LeadFigure
          color={theme.colors.success}
          label="Thu nhập"
          testID="cash-flow-lead-income"
          value={`+ ${formatMoney(totals.income, 'VND')}`}
        />
        <LeadFigure
          color={theme.colors.error}
          label="Chi phí"
          testID="cash-flow-lead-expense"
          value={`− ${formatMoney(totals.expense, 'VND')}`}
        />
        <LeadFigure
          color={netNegative ? theme.colors.error : theme.colors.primary}
          label="Dòng tiền ròng"
          testID="cash-flow-lead-net"
          value={signedTotal(totals.net)}
        />
      </View>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        {`Theo báo cáo tháng ${formatMonthShort(month)}, quy đổi VND. Dòng tiền ròng là thu nhập trừ chi phí.`}
      </Text>
      {totals.complete ? null : (
        <PartialState
          available="Tổng tháng đã gồm mọi khoản VND và khoản USD quy đổi được."
          completionLabel="Khai báo tỷ giá"
          impact="Thu nhập, chi phí và dòng tiền ròng chưa tính các khoản này; không dùng số 0 thay thế."
          missing={`${totals.unconvertedCount} lần phát sinh bằng USD chưa quy đổi vì chưa có tỷ giá USD/VND.`}
          onComplete={() => router.push('/settings/exchange-rate' as never)}
          testID="cash-flow-lead-partial"
        />
      )}
    </View>
  );
}

/** One lead figure. The sign is text, so the direction never relies on colour alone. */
function LeadFigure({
  label,
  value,
  color,
  testID,
}: {
  label: string;
  value: string;
  color: string;
  testID: string;
}) {
  const theme = useAppTheme();

  return (
    <View style={styles.kpi}>
      <CardShell accessibilityLabel={`${label}: ${value}`} testID={testID}>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="labelLarge">
          {label}
        </Text>
        <Text style={[styles.figure, { color }]} testID={`${testID}-value`} variant="titleMedium">
          {/* Non-breaking, so a narrow card never splits the sign, the digits and the unit. */}
          {value.replace(/ /g, '\u00a0')}
        </Text>
      </CardShell>
    </View>
  );
}

/** A background refetch failed while the loaded list is still on screen. */
function RefreshFailure({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const theme = useAppTheme();
  const failure = classifyApiError(error);

  return (
    <StateView
      action={
        <ActionButton onPress={onRetry} testID="cash-flow-list-refresh-retry" variant="secondary">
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
      message="Không thể cập nhật danh mục dòng tiền"
      testID="cash-flow-list-refresh-error"
      tone="error"
    />
  );
}

function CatalogBody({
  entries,
  month,
  totals,
  narrowed,
  rate,
  linkName,
  onOpen,
}: {
  entries: CashFlowEntry[];
  month: MonthKey;
  totals: MonthlyTotals | undefined;
  narrowed: boolean;
  rate: ExchangeRateSnapshot | null;
  linkName: (entry: CashFlowEntry) => string | undefined;
  onOpen: (entry: CashFlowEntry) => void;
}) {
  const theme = useAppTheme();

  const row = (entry: CashFlowEntry) => {
    const conversion = entryConversion(entry, rate);
    const linked = linkName(entry);

    return (
      <RecordRow
        category={[ENTRY_TYPE_LABELS[entry.entryType], linked, entry.notes]
          .filter(Boolean)
          .join(' · ')}
        date={rowCadence(entry)}
        key={entry.id}
        onPress={() => onOpen(entry)}
        primaryValue={signedMoney(entry.amount, entry.currency, entry.entryType)}
        secondaryValue={
          conversion.status === 'converted'
            ? `≈ ${formatMoney(conversion.amount, 'VND')} theo tỷ giá đã khai báo`
            : conversion.status === 'unavailable'
              ? 'Chưa có tỷ giá USD/VND để quy đổi'
              : undefined
        }
        testID={`cash-flow-row-${entry.id}`}
        title={CATEGORY_LABELS[entry.category]}
      />
    );
  };

  /** Until the month's report arrives, the catalog is shown whole rather than held back. */
  if (totals === undefined) {
    return (
      <CardShell testID="cash-flow-records">
        <Text accessibilityRole="header" variant="titleMedium">
          {narrowed ? `${entries.length} bản ghi khớp` : 'Bản ghi'}
        </Text>
        {entries.map(row)}
      </CardShell>
    );
  }

  const inMonth = entries.filter((entry) => totals.entryIds.has(entry.id));
  const elsewhere = entries.filter((entry) => !totals.entryIds.has(entry.id));

  return (
    <View style={styles.body}>
      <CardShell testID="cash-flow-records-in-month">
        <Text accessibilityRole="header" variant="titleMedium">
          {`Phát sinh trong ${formatMonth(month).toLowerCase()} (${inMonth.length})`}
        </Text>
        {inMonth.length === 0 ? (
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            Không có bản ghi nào {narrowed ? 'khớp bộ lọc và ' : ''}phát sinh trong tháng này.
          </Text>
        ) : (
          inMonth.map(row)
        )}
      </CardShell>

      {elsewhere.length === 0 ? null : (
        <CardShell testID="cash-flow-records-elsewhere">
          <Text accessibilityRole="header" variant="titleMedium">
            {`Không phát sinh trong tháng này (${elsewhere.length})`}
          </Text>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            Khoản một lần ở tháng khác, khoản định kỳ chưa bắt đầu, đã kết thúc hoặc không đến kỳ
            trong tháng. Không được tính vào tổng tháng.
          </Text>
          {elsewhere.map(row)}
        </CardShell>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    gap: spacing.md,
    maxWidth: sizing.contentMaxWidth,
    width: '100%',
  },
  periodRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  periodActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  lead: {
    gap: spacing.md,
  },
  kpis: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  kpi: {
    flexBasis: 200,
    flexGrow: 1,
  },
  figure: {
    fontVariant: ['tabular-nums'],
  },
  reportLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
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
  createActions: {
    flexDirection: 'row',
    maxWidth: '100%',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  inlineFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  inlineFilter: {
    flexBasis: 200,
    flexGrow: 1,
  },
  sheetFilters: {
    gap: spacing.md,
  },
  body: {
    gap: spacing.md,
  },
});
