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
} from '@/components/feedback';
import { SelectField } from '@/components/form';
import { BottomSheet } from '@/components/overlay';
import { ScreenHeading } from '@/components/shell/screen-heading';
import { HoldingsSegment } from '@/features/holdings/holdings-segment';
import { formatMoney, formatRateLine, type ExchangeRateSnapshot } from '@/money';
import { formatDate } from '@/time';
import { useBreakpoint } from '@/ui/responsive';
import { sizing, spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import {
  ASSET_CATEGORIES,
  ASSET_SORTS,
  CATEGORY_LABELS,
  CURRENCY_OPTIONS,
  LIQUIDITIES,
  LIQUIDITY_LABELS,
  SORT_LABELS,
  isAssetCategory,
  type AssetSort,
  type Liquidity,
} from './asset-catalog';
import { rememberListHref } from './asset-list-memory';
import { useAssetListQuery, useExchangeRateQuery, type AssetListParams } from './asset-queries';
import type { Asset } from './asset-schema';
import { catalogTotals, convertAsset } from './asset-totals';

/** Section 8.1: search applies as the user types, debounced, with no submit. */
const SEARCH_DEBOUNCE_MS = 300;

type Filters = Pick<AssetListParams, 'category' | 'currency' | 'liquidity' | 'sort'>;

const NO_FILTERS: Filters = { category: '', currency: '', liquidity: '', sort: '-valuationDate' };

const CATEGORY_OPTIONS = ASSET_CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] }));
const LIQUIDITY_FILTER_OPTIONS = LIQUIDITIES.map((value) => ({
  value,
  label: LIQUIDITY_LABELS[value],
}));
const SORT_OPTIONS = ASSET_SORTS.map((value) => ({ value, label: SORT_LABELS[value] }));

/**
 * Search and filters live in the URL, so returning from a detail restores them (section 14: back
 * navigation preserves filters) and a filtered view can be linked to. Unknown values are ignored.
 */
function readParams(params: Record<string, string | string[] | undefined>): AssetListParams {
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);
  const category = one(params.category);
  const currency = one(params.currency);
  const liquidity = one(params.liquidity);
  const sort = one(params.sort);

  return {
    q: one(params.q) ?? '',
    category: isAssetCategory(category) ? category : '',
    currency: currency === 'VND' || currency === 'USD' ? currency : '',
    liquidity: (LIQUIDITIES as readonly string[]).includes(liquidity ?? '')
      ? (liquidity as Liquidity)
      : '',
    sort: (ASSET_SORTS as readonly string[]).includes(sort ?? '')
      ? (sort as AssetSort)
      : '-valuationDate',
  };
}

function toUrlParams(params: AssetListParams): Record<string, string | undefined> {
  return {
    q: params.q === '' ? undefined : params.q,
    category: params.category || undefined,
    currency: params.currency || undefined,
    liquidity: params.liquidity || undefined,
    sort: params.sort === '-valuationDate' ? undefined : params.sort,
  };
}

/**
 * The no-results description: names the query, then says what is being kept (section 8.1), so
 * the user knows clearing is a choice rather than something that already happened.
 */
function noMatchDetail(query: string, filtered: boolean): string {
  const match =
    query === ''
      ? 'Không có tài sản nào khớp với bộ lọc hiện tại.'
      : `Không có tài sản nào khớp với “${query}”${filtered ? ' và bộ lọc hiện tại' : ''}.`;
  const kept = query !== '' && filtered ? 'Từ khóa và bộ lọc' : query !== '' ? 'Từ khóa' : 'Bộ lọc';

  return `${match} ${kept} đang được giữ.`;
}

export function AssetListScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const breakpoint = useBreakpoint();
  const wide = breakpoint !== 'phone';
  const params = readParams(useLocalSearchParams());
  const [queryInput, setQueryInput] = useState(params.q);
  /** The `q` the field last showed or wrote, so its own write is not taken as navigation. */
  const [shownQuery, setShownQuery] = useState(params.q);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set());

  const apply = (next: Partial<AssetListParams>) =>
    router.setParams(toUrlParams({ ...params, ...next }) as never);

  useEffect(() => {
    if (queryInput === params.q) return undefined;

    /**
     * Only `q` is written: setParams merges, so a filter changed while the timer runs is kept
     * instead of being overwritten by the filters this render saw.
     */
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

    rememberListHref(query === '' ? '/holdings' : `/holdings?${query}`);
  });

  const list = useAssetListQuery(params);
  const settings = useExchangeRateQuery();
  const rate = settings.data?.rate ?? null;

  const appliedFilters: AppliedFilter[] = [
    params.category === ''
      ? null
      : { key: 'category', label: `Danh mục: ${CATEGORY_LABELS[params.category]}` },
    params.currency === '' ? null : { key: 'currency', label: `Tiền tệ: ${params.currency}` },
    params.liquidity === ''
      ? null
      : { key: 'liquidity', label: `Thanh khoản: ${LIQUIDITY_LABELS[params.liquidity]}` },
  ].filter((filter): filter is AppliedFilter => filter !== null);

  const narrowed = params.q.trim() !== '' || appliedFilters.length > 0;
  const goCreate = () => router.push('/holdings/new-asset');
  const clearAll = () => {
    setQueryInput('');
    router.setParams(toUrlParams({ ...NO_FILTERS, q: '', sort: params.sort }) as never);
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
          emptyLabel="Mọi mức thanh khoản"
          label="Thanh khoản"
          onChangeValue={(next) => onChange({ ...value, liquidity: next as Filters['liquidity'] })}
          options={LIQUIDITY_FILTER_OPTIONS}
          testID={`${prefix}-liquidity`}
          value={value.liquidity}
        />
      </View>
      <View style={wide ? styles.inlineFilter : undefined}>
        <SelectField
          label="Sắp xếp"
          onChangeValue={(next) => onChange({ ...value, sort: next as AssetSort })}
          options={SORT_OPTIONS}
          testID={`${prefix}-sort`}
          value={value.sort}
        />
      </View>
    </View>
  );

  const header = (
    <>
      <ScreenHeading>Tài sản & Nợ</ScreenHeading>
      <HoldingsSegment value="assets" />
      <View style={styles.titleRow}>
        <View style={styles.titleText}>
          <Text accessibilityRole="header" variant="titleLarge">
            Tài sản
          </Text>
          {list.data === undefined ? null : (
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              {list.data.length} bản ghi
            </Text>
          )}
        </View>
        <ActionButton icon="plus" onPress={goCreate} testID="asset-list-create" variant="secondary">
          Thêm tài sản
        </ActionButton>
      </View>

      <FilterBar
        appliedFilters={appliedFilters}
        matchCount={narrowed && list.data !== undefined ? list.data.length : undefined}
        onClearFilters={() => apply({ category: '', currency: '', liquidity: '' })}
        onQueryChange={setQueryInput}
        onRemoveFilter={(key) => apply({ [key]: '' } as Partial<AssetListParams>)}
        query={queryInput}
        searchLabel="Tìm theo tên, mã, tổ chức hoặc ghi chú"
        testID="asset-list-filter-bar"
      />

      {wide ? (
        filterControls(params, (next) => apply(next), 'asset-list-inline')
      ) : (
        <ActionButton
          icon="filter-variant"
          onPress={() => setSheetOpen(true)}
          testID="asset-list-open-filters"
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
        accessibilityLabel="Đang tải danh mục tài sản"
        lines={6}
        reservedHeight={360}
        statusLabel="Đang tải"
        testID="asset-list-loading"
      />
    );
  } else if (list.isError && list.data === undefined) {
    const failure = classifyApiError(list.error);

    body = (
      <ErrorState
        message="Không thể tải danh mục tài sản"
        onRetry={() => void list.refetch()}
        onSafeReturn={() => router.replace('/')}
        preserved={[
          failure.message,
          'Từ khóa và bộ lọc hiện tại được giữ nguyên.',
          failure.referenceLabel,
        ]
          .filter(Boolean)
          .join(' ')}
        retryLabel="Thử lại"
        safeReturnLabel="Quay lại Tổng quan"
        testID="asset-list-error"
        variant={failure.variant}
      />
    );
  } else if (list.data.length === 0) {
    body = narrowed ? (
      <EmptyState
        actionLabel="Xóa từ khóa và bộ lọc"
        detail={noMatchDetail(params.q.trim(), appliedFilters.length > 0)}
        message="Không tìm thấy tài sản"
        onAction={clearAll}
        testID="asset-list-no-match"
      />
    ) : (
      <EmptyState
        actionLabel="Thêm tài sản"
        detail="Chưa có tài sản. Dùng Thêm để bắt đầu với danh mục phù hợp; giá trị và ngày định giá là do bạn nhập."
        message="Chưa có tài sản"
        onAction={goCreate}
        testID="asset-list-empty"
      />
    );
  } else {
    body = (
      <CatalogBody
        assets={list.data}
        collapsed={collapsed}
        narrowed={narrowed}
        searched={
          params.q.trim() === '' ? 'filter' : appliedFilters.length === 0 ? 'search' : 'both'
        }
        onOpen={(asset) => router.push(`/holdings/${asset.id}`)}
        onSetupRate={() => router.push('/settings/exchange-rate')}
        onToggle={(key) =>
          setCollapsed((current) => {
            const next = new Set(current);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
          })
        }
        rate={rate}
        rateFailed={settings.isError && settings.data === undefined}
        rateLoading={settings.isPending}
        onRetryRate={() => void settings.refetch()}
      />
    );
  }

  return (
    <View style={styles.screen} testID="asset-list">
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
        testID="asset-list-filter-sheet"
        title="Bộ lọc và sắp xếp"
        visible={sheetOpen}
      >
        {(staged, setStaged) => filterControls(staged, setStaged, 'asset-list-sheet')}
      </FilterSheet>
    </View>
  );
}

const NARROWING_LABELS = {
  search: 'tìm kiếm',
  filter: 'bộ lọc',
  both: 'tìm kiếm và bộ lọc',
} as const;

/**
 * A background refetch that failed while the loaded list is still on screen, for example on
 * returning to the catalog with the connection down. The list stays visible, labelled as possibly
 * out of date rather than passed off as current.
 */
function RefreshFailure({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const theme = useAppTheme();
  const failure = classifyApiError(error);

  return (
    <StateView
      action={
        <ActionButton onPress={onRetry} testID="asset-list-refresh-retry" variant="secondary">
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
      message="Không thể cập nhật danh mục tài sản"
      testID="asset-list-refresh-error"
      tone="error"
    />
  );
}

function rowValues(asset: Asset, rate: ExchangeRateSnapshot | null) {
  const conversion = convertAsset(asset, rate);

  if (conversion.status === 'reporting') {
    return { primary: formatMoney(conversion.amount, 'VND'), secondary: undefined };
  }

  const original = `Giá trị gốc ${formatMoney(asset.currentValue, asset.currency)}`;

  return conversion.status === 'converted'
    ? { primary: formatMoney(conversion.amount, 'VND'), secondary: original }
    : { primary: undefined, secondary: `${original} · Chưa có tỷ giá USD/VND để quy đổi` };
}

function CatalogBody({
  assets,
  rate,
  rateLoading,
  rateFailed,
  onRetryRate,
  narrowed,
  searched,
  collapsed,
  onToggle,
  onOpen,
  onSetupRate,
}: {
  assets: Asset[];
  rate: ExchangeRateSnapshot | null;
  rateLoading: boolean;
  /** The settings read failed: not the same as no rate declared. */
  rateFailed: boolean;
  onRetryRate: () => void;
  narrowed: boolean;
  /** Which narrowing is active, so the caption names it. */
  searched: 'search' | 'filter' | 'both';
  collapsed: ReadonlySet<string>;
  onToggle: (key: string) => void;
  onOpen: (asset: Asset) => void;
  onSetupRate: () => void;
}) {
  const theme = useAppTheme();
  const totals = catalogTotals(assets, rate);
  const usdCount = assets.filter((asset) => asset.currency === 'USD').length;

  const caption = [
    narrowed ? `${assets.length} tài sản khớp ${NARROWING_LABELS[searched]}` : `${assets.length} tài sản`,
    usdCount > 0 && rate !== null ? formatRateLine(rate) : undefined,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <View style={styles.body}>
      {(() => {
        /** USD needs the rate: while it loads or after it failed, the total is not yet known. */
        const rateUnknown = usdCount > 0 && (rateLoading || rateFailed);
        const value =
          rateUnknown || totals.total.amount === null
            ? undefined
            : formatMoney(totals.total.amount, 'VND');
        const reason = rateLoading
          ? 'Đang tải tỷ giá'
          : rateFailed
            ? 'Không tải được tỷ giá'
            : 'Chưa đủ tỷ giá để tính';

        return (
          <KpiCard
            caption={value === undefined ? `${caption} · ${reason}` : caption}
            label="Tổng giá trị báo cáo"
            testID="asset-list-total"
            value={value}
          />
        );
      })()}

      {usdCount > 0 && rateFailed ? (
        <StateView
          action={
            <ActionButton onPress={onRetryRate} testID="asset-list-rate-retry" variant="secondary">
              Thử lại
            </ActionButton>
          }
          detail={
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              Giá trị gốc của tài sản USD vẫn hiển thị. Tổng và tỷ trọng chờ tỷ giá được tải lại.
            </Text>
          }
          icon="alert-circle-outline"
          live="assertive"
          message="Không tải được tỷ giá USD/VND"
          testID="asset-list-rate-error"
          tone="error"
        />
      ) : null}

      {totals.unconverted > 0 && !rateLoading && !rateFailed ? (
        <PartialState
          available={`Đã có ${usdCount} tài sản bằng USD với giá trị gốc.`}
          completionLabel="Thiết lập tỷ giá"
          impact="Tổng giá trị báo cáo và tỷ trọng chưa hiển thị, không dùng số 0 thay thế."
          missing="Thiếu tỷ giá USD/VND và ngày hiệu lực."
          onComplete={onSetupRate}
          testID="asset-list-rate-missing"
        />
      ) : null}

      <CardShell testID="asset-list-liquidity">
        <Text accessibilityRole="header" variant="titleMedium">
          Theo thanh khoản
        </Text>
        {totals.liquidity.map(({ liquidity, subtotal }) => (
          <View key={liquidity} style={styles.splitRow} testID={`asset-list-liquidity-${liquidity}`}>
            <Text variant="bodyLarge">{LIQUIDITY_LABELS[liquidity]}</Text>
            <Text style={styles.figure} variant="labelLarge">
              {subtotal.share ?? '—'}
              {'  '}
              {subtotal.amount === null ? 'Không khả dụng' : formatMoney(subtotal.amount, 'VND')}
            </Text>
          </View>
        ))}
      </CardShell>

      {totals.groups.map(({ group, assets: members, subtotal }) => {
        const isCollapsed = collapsed.has(group.key);

        return (
          <CardShell key={group.key} testID={`asset-group-${group.key}`}>
            <View style={styles.groupHead}>
              <View style={styles.groupTitle}>
                <Text accessibilityRole="header" variant="titleMedium">
                  {group.label}
                </Text>
                <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                  {group.categories.length} danh mục · {members.length} bản ghi
                </Text>
              </View>
              <View style={styles.groupTotal}>
                <Text style={styles.figure} variant="labelLarge">
                  {subtotal.amount === null ? 'Không khả dụng' : formatMoney(subtotal.amount, 'VND')}
                </Text>
                <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
                  {subtotal.share === null ? 'Chưa tính tỷ trọng' : `${subtotal.share} tổng tài sản`}
                </Text>
              </View>
              <ActionButton
                accessibilityLabel={`${isCollapsed ? 'Mở rộng' : 'Thu gọn'} nhóm ${group.label}`}
                icon={isCollapsed ? 'chevron-down' : 'chevron-up'}
                onPress={() => onToggle(group.key)}
                testID={`asset-group-${group.key}-toggle`}
                variant="text"
              />
            </View>

            {isCollapsed
              ? null
              : members.map((asset) => {
                  const values = rowValues(asset, rate);

                  return (
                    <RecordRow
                      category={`${CATEGORY_LABELS[asset.category]} · Thanh khoản ${LIQUIDITY_LABELS[asset.liquidity]}`}
                      date={
                        asset.valuationDate === null
                          ? undefined
                          : `Ngày định giá ${formatDate(asset.valuationDate)}`
                      }
                      key={asset.id}
                      onPress={() => onOpen(asset)}
                      primaryValue={values.primary}
                      secondaryValue={values.secondary}
                      testID={`asset-row-${asset.id}`}
                      title={asset.name}
                    />
                  );
                })}
          </CardShell>
        );
      })}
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
  /** Two per row inside the 720px column, so option lists are wide enough to read. */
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
  groupHead: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  groupTitle: {
    flexBasis: 180,
    flexGrow: 1,
    gap: spacing.xs,
  },
  groupTotal: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
});
