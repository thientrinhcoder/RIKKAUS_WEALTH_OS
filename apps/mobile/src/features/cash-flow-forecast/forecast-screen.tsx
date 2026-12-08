import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { isApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { CardShell } from '@/components/data';
import { EmptyState, PartialState, StateView } from '@/components/feedback';
import { RefreshFailedBanner } from '@/features/settings/refresh-failed-banner';
import { formatMoney } from '@/money';
import { formatDate } from '@/time';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { ForecastAssumptions } from './forecast-assumptions';
import { ForecastBalanceChart } from './forecast-balance-chart';
import {
  CASH_FLOW_HREF,
  balanceMoney,
  forecastHref,
  formatMonth,
  signedMoney,
  sourceName,
} from './forecast-catalog';
import {
  BalanceFigure,
  ForecastFrame,
  ForecastLoadError,
  ForecastLoading,
  ItemRow,
  MetaRow,
  MinimumSignal,
  MonthCard,
  SectionTitle,
  Tag,
} from './forecast-parts';
import { useCashFlowForecastQuery, useForecastSourcesQuery } from './forecast-queries';
import type { CashFlowForecast, ForecastItem, SourceDirectory } from './forecast-schema';
import { ForecastTraceDrawer } from './forecast-trace-drawer';

export type ForecastView = 'overview' | 'month' | 'assumptions';

function isValidationFailure(error: unknown): boolean {
  return (
    isApiError(error) &&
    error.failure.kind === 'problem' &&
    error.failure.problem.type === 'urn:rikkaus:problem:validation-failed'
  );
}

/**
 * `Dòng tiền · Dự báo` (design #78): the three-month projection at `/cash-flow/forecast`, its month
 * detail at `?month=YYYY-MM` and its assumptions and sources at `?view=assumptions`. One query backs
 * all three, so moving between them shows the cached projection at once instead of a skeleton while
 * it revalidates in the background. `?from=YYYY-MM` starts the horizon at another month; the API
 * validates it, and every link inside the forecast carries it along.
 */
export function ForecastScreen({
  from,
  month,
  view,
}: {
  from: string | null;
  month: string | null;
  view: ForecastView;
}) {
  const router = useRouter();
  const query = useCashFlowForecastQuery(from);
  const sources = useForecastSourcesQuery();
  const [traced, setTraced] = useState<ForecastItem | null>(null);

  const overviewHref = forecastHref(from);
  const back = () => (router.canGoBack() ? router.back() : router.navigate(overviewHref as never));
  const eyebrow = view === 'month' ? 'Dòng tiền · Dự báo · Chi tiết tháng' : 'Dòng tiền · Dự báo';
  const shownMonth = query.data?.months.find((candidate) => candidate.month === month);
  const title =
    view === 'month'
      ? shownMonth === undefined
        ? 'Chi tiết tháng'
        : `Tháng ${formatMonth(shownMonth.month)}`
      : view === 'assumptions'
        ? 'Giả định và nguồn'
        : 'Ba tháng tới';
  const backControl =
    view === 'overview'
      ? { label: 'Dòng tiền', onPress: () => router.navigate(CASH_FLOW_HREF as never) }
      : { label: 'Quay lại dự báo', onPress: back };

  if (query.data === undefined) {
    return (
      <ForecastFrame back={backControl} eyebrow={eyebrow} testID="forecast" title={title}>
        {query.isPending ? (
          <ForecastLoading />
        ) : isValidationFailure(query.error) ? (
          <InvalidStart onReset={() => router.replace(forecastHref(null) as never)} />
        ) : (
          <ForecastLoadError
            error={query.error}
            onRetry={() => void query.refetch()}
            onSafeReturn={() => router.navigate(CASH_FLOW_HREF as never)}
          />
        )}
      </ForecastFrame>
    );
  }

  const forecast = query.data;
  const refreshNotice = query.isRefetchError ? (
    <RefreshFailedBanner
      error={query.error}
      onRetry={() => void query.refetch()}
      subject="dự báo"
      testID="forecast-refresh-failed"
    />
  ) : null;
  const openItem = (item: ForecastItem) => setTraced(item);
  const drawer = (
    <ForecastTraceDrawer
      directory={sources.directory}
      forecast={forecast}
      item={traced}
      onClose={() => setTraced(null)}
    />
  );

  if (view === 'month') {
    const selected = shownMonth;
    return (
      <ForecastFrame
        back={backControl}
        eyebrow={eyebrow}
        testID="forecast-month-view"
        title={title}
      >
        {refreshNotice}
        {selected === undefined ? (
          <MonthOutsideHorizon
            forecast={forecast}
            onBack={() => router.navigate(overviewHref as never)}
          />
        ) : (
          <MonthDetail
            directory={sources.directory}
            forecast={forecast}
            month={selected.month}
            onOpenItem={openItem}
          />
        )}
        {drawer}
      </ForecastFrame>
    );
  }

  if (view === 'assumptions') {
    return (
      <ForecastFrame
        back={backControl}
        eyebrow={eyebrow}
        testID="forecast-assumptions"
        title={title}
      >
        {refreshNotice}
        <ForecastAssumptions directory={sources.directory} forecast={forecast} />
      </ForecastFrame>
    );
  }

  return (
    <ForecastFrame
      action={
        <ActionButton
          onPress={() => router.push(forecastHref(from, { view: 'assumptions' }) as never)}
          testID="forecast-open-assumptions"
          variant="text"
        >
          Giả định
        </ActionButton>
      }
      back={backControl}
      eyebrow={eyebrow}
      testID="forecast"
      title={title}
    >
      {refreshNotice}
      <Overview
        directory={sources.directory}
        forecast={forecast}
        from={from}
        onOpenItem={openItem}
      />
      {drawer}
    </ForecastFrame>
  );
}

function InvalidStart({ onReset }: { onReset: () => void }) {
  const theme = useAppTheme();

  return (
    <StateView
      action={
        <ActionButton onPress={onReset} testID="forecast-invalid-reset" variant="primary">
          Xem ba tháng tới
        </ActionButton>
      }
      detail={
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyLarge">
          Dự báo chỉ bắt đầu từ tháng sau tháng hiện tại và tối đa 12 tháng tới, theo dạng năm-tháng
          (ví dụ 2027-01).
        </Text>
      }
      icon="calendar-alert"
      live="assertive"
      message="Tháng bắt đầu không hợp lệ"
      testID="forecast-invalid"
      tone="error"
    />
  );
}

/** A `?month=` the projection does not cover: say which months it does and lead back to them. */
function MonthOutsideHorizon({
  forecast,
  onBack,
}: {
  forecast: CashFlowForecast;
  onBack: () => void;
}) {
  const theme = useAppTheme();
  const months = forecast.horizon.months.map(formatMonth);

  return (
    <StateView
      action={
        <ActionButton onPress={onBack} testID="forecast-month-unavailable-back" variant="primary">
          Về dự báo
        </ActionButton>
      }
      detail={
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyLarge">
          Dự báo hiện gồm {months.slice(0, -1).join(', ')} và {months[months.length - 1]}. Mở lại dự
          báo để chọn một trong các tháng đó.
        </Text>
      }
      icon="calendar-remove-outline"
      live="assertive"
      message="Tháng này không thuộc dự báo"
      testID="forecast-month-unavailable"
      tone="warning"
    />
  );
}

function HorizonLine({ forecast }: { forecast: CashFlowForecast }) {
  const theme = useAppTheme();
  const { horizon, assumptions } = forecast;
  const skipped =
    assumptions.notProjected === null
      ? ''
      : ` Từ ${formatDate(assumptions.notProjected.from)} đến ${formatDate(
          assumptions.notProjected.to,
        )} chưa thuộc dự báo.`;

  return (
    <Text
      style={{ color: theme.colors.onSurfaceVariant }}
      testID="forecast-horizon"
      variant="bodyMedium"
    >
      Tính đến {formatDate(assumptions.asOfDate)} · Ba tháng dương lịch đầy đủ,{' '}
      {formatMonth(horizon.months[0])} đến {formatMonth(horizon.months[horizon.months.length - 1])}.
      {skipped}
    </Text>
  );
}

function Overview({
  forecast,
  from,
  directory,
  onOpenItem,
}: {
  forecast: CashFlowForecast;
  from: string | null;
  directory: SourceDirectory;
  onOpenItem: (item: ForecastItem) => void;
}) {
  const router = useRouter();
  const theme = useAppTheme();
  const hasItems = forecast.months.some((month) => month.items.length > 0);
  const hasOpening = forecast.opening.sources.length > 0;
  const insufficient = forecast.minimum.status === 'INSUFFICIENT_DATA';

  if (!hasItems && !hasOpening && forecast.exclusions.length === 0) {
    return (
      <View style={styles.body}>
        <HorizonLine forecast={forecast} />
        <EmptyState
          actionLabel="Thêm khoản thu"
          detail="Chưa có bản ghi thu chi định kỳ, chưa có lịch trả nợ của công nợ nào và chưa có tài khoản tiền mặt hay ngân hàng. Dự báo chỉ lặp lại những gì bạn đã nhập, nên hãy thêm khoản thu, khoản chi định kỳ hoặc lịch trả nợ trước."
          message="Chưa có nguồn nào để dự báo"
          onAction={() => router.push('/cash-flow/new-income' as never)}
          testID="forecast-empty"
        />
      </View>
    );
  }

  const assumptionsHref = forecastHref(from, { view: 'assumptions' });
  const partialMonths = forecast.months
    .filter((month) => month.partial)
    .map((m) => formatMonth(m.month));
  /** What made the projection partial: obligations dropped from a month, or an opening account. */
  const openingMissing = forecast.exclusions.some(
    (exclusion) => exclusion.sourceType === 'ASSET' && exclusion.reason === 'EXCHANGE_RATE_MISSING',
  );
  const excludedNames = forecast.exclusions
    .filter(
      (exclusion) =>
        exclusion.affectedMonths.length > 0 ||
        (exclusion.sourceType === 'ASSET' && exclusion.reason === 'EXCHANGE_RATE_MISSING'),
    )
    .map((exclusion) => `“${sourceName(directory, exclusion.sourceType, exclusion.sourceId, '')}”`)
    .filter((name) => name !== '“”');

  return (
    <View style={styles.body}>
      <HorizonLine forecast={forecast} />

      <MinimumSignal
        directory={directory}
        forecast={forecast}
        onAddCash={() => router.push('/holdings/new-asset' as never)}
        onOpenItem={onOpenItem}
        onOpenMonth={(month) => router.push(forecastHref(from, { month }) as never)}
      />

      {forecast.partial ? (
        <PartialState
          available="Dữ liệu một phần: dự báo vẫn tính mọi bản ghi khác đang hiển thị"
          completionLabel="Xem bản ghi bị loại"
          impact={[
            partialMonths.length > 0
              ? `Tháng ${partialMonths.join(', ')} có nghĩa vụ chưa đưa vào được.`
              : null,
            openingMissing ? 'Số dư đầu kỳ thiếu tài khoản chưa quy đổi được.' : null,
            'Con số thực tế có thể khác; dự báo không tự suy ra số tiền.',
          ]
            .filter((part) => part !== null)
            .join(' ')}
          missing={
            excludedNames.length > 0
              ? `Chưa đưa vào ${excludedNames.join(', ')}.`
              : 'Có bản ghi chưa đưa vào dự báo.'
          }
          onComplete={() => router.push(assumptionsHref as never)}
          testID="forecast-partial"
        />
      ) : null}

      {insufficient ? null : hasItems ? (
        <ForecastBalanceChart forecast={forecast} />
      ) : (
        <CardShell testID="forecast-no-items">
          <Text variant="titleMedium">Chưa có kỳ dự kiến nào</Text>
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            Số dư đầu kỳ đã có nhưng chưa có khoản thu, khoản chi định kỳ hay lịch trả nợ nào rơi
            vào ba tháng này, nên số dư giữ nguyên {balanceMoney(forecast.opening.amount)}.
          </Text>
        </CardShell>
      )}

      <View style={styles.months} testID="forecast-months">
        {forecast.months.map((month) => (
          <MonthCard
            key={month.month}
            lowest={!insufficient && month.month === forecast.minimum.month}
            month={month}
            onPress={() => router.push(forecastHref(from, { month: month.month }) as never)}
            showBalances={!insufficient}
          />
        ))}
      </View>

      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        Dự báo chỉ dùng bản ghi đang hiển thị trong Dòng tiền, Công nợ và Tài sản; không thêm lạm
        phát, tăng lương hay giao dịch một lần nào khác.
      </Text>
      <View style={styles.actions}>
        <ActionButton
          onPress={() => router.push(assumptionsHref as never)}
          testID="forecast-assumptions-link"
          variant="secondary"
        >
          Giả định và nguồn
        </ActionButton>
      </View>
    </View>
  );
}

function MonthDetail({
  forecast,
  month: monthId,
  directory,
  onOpenItem,
}: {
  forecast: CashFlowForecast;
  month: string;
  directory: SourceDirectory;
  onOpenItem: (item: ForecastItem) => void;
}) {
  const theme = useAppTheme();
  const month = forecast.months.find((candidate) => candidate.month === monthId);
  if (month === undefined) return null;

  const insufficient = forecast.minimum.status === 'INSUFFICIENT_DATA';
  const incomes = month.items.filter((item) => item.direction === 'INCOME');
  const expenses = month.items.filter((item) => item.direction === 'EXPENSE');
  const lowest = !insufficient && forecast.minimum.month === month.month;

  return (
    <View style={styles.body}>
      <View
        style={[
          styles.summary,
          { backgroundColor: theme.colors.surfaceVariant, borderLeftColor: theme.colors.brandNavy },
        ]}
        testID="forecast-month-summary"
      >
        <Text variant="titleMedium">
          Dự kiến ròng {signedMoney(month.net)} trong tháng {formatMonth(month.month)}.
        </Text>
        <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
          Thu {formatMoney(month.income, 'VND')}, chi {formatMoney(month.expense, 'VND')}, từ{' '}
          {month.items.length} kỳ của các bản ghi đang hiển thị. Không có khoản nào được ước lượng
          thêm.
        </Text>
        <View style={styles.tags}>
          {lowest ? <Tag label="Chứa điểm thấp nhất" tone="gold" /> : null}
          {month.partial ? <Tag label="Dữ liệu một phần" tone="warning" /> : null}
        </View>
      </View>

      {insufficient ? null : (
        <CardShell testID="forecast-month-balances">
          <MetaRow label="Số dư đầu tháng" value={balanceMoney(month.openingBalance)} />
          <View style={styles.metaRow}>
            <Text
              style={[styles.metaLabel, { color: theme.colors.onSurfaceVariant }]}
              variant="bodyMedium"
            >
              Số dư cuối tháng
            </Text>
            <View style={styles.metaValue}>
              <BalanceFigure value={month.closingBalance} />
            </View>
          </View>
          <View style={styles.metaRow}>
            <Text
              style={[styles.metaLabel, { color: theme.colors.onSurfaceVariant }]}
              variant="bodyMedium"
            >
              Thấp nhất trong tháng
            </Text>
            <View style={styles.metaValue}>
              <BalanceFigure testID="forecast-month-lowest" value={month.lowestBalance} />
              <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodySmall">
                ngày {formatDate(month.lowestBalanceDate)}
              </Text>
            </View>
          </View>
        </CardShell>
      )}

      <View testID="forecast-month-income">
        <SectionTitle trailing={formatMoney(month.income, 'VND')}>Thu vào</SectionTitle>
        {incomes.length === 0 ? (
          <Text
            style={[styles.none, { color: theme.colors.onSurfaceVariant }]}
            variant="bodyMedium"
          >
            Không có khoản thu nào trong tháng này.
          </Text>
        ) : (
          incomes.map((item) => (
            <ItemRow
              directory={directory}
              item={item}
              key={item.key}
              onPress={() => onOpenItem(item)}
            />
          ))
        )}
      </View>
      <View testID="forecast-month-expense">
        <SectionTitle trailing={formatMoney(month.expense, 'VND')}>Chi ra</SectionTitle>
        {expenses.length === 0 ? (
          <Text
            style={[styles.none, { color: theme.colors.onSurfaceVariant }]}
            variant="bodyMedium"
          >
            Không có khoản chi nào trong tháng này.
          </Text>
        ) : (
          expenses.map((item) => (
            <ItemRow
              directory={directory}
              item={item}
              key={item.key}
              onPress={() => onOpenItem(item)}
            />
          ))
        )}
      </View>
      <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
        Mỗi dòng là một kỳ dự kiến sinh ra từ đúng một bản ghi nguồn. Chạm một dòng để xem vì sao nó
        có mặt và mở bản ghi gốc.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.md,
  },
  months: {
    gap: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  summary: {
    borderLeftWidth: 3,
    gap: spacing.xs,
    padding: spacing.md,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  metaRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  metaLabel: {
    flex: 1,
    minWidth: 96,
  },
  metaValue: {
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  none: {
    paddingVertical: spacing.sm,
  },
});
