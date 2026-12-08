import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { classifyApiError } from '@/api';
import { ActionButton } from '@/components/action';
import { Banner, StateView } from '@/components/feedback';
import { spacing } from '@/ui/tokens';
import { useAppTheme } from '@/ui/theme';

import { CategoryView } from './category-view';
import { CompositionView } from './composition-view';
import { PassiveView } from './passive-view';
import {
  cashFlowHubHref,
  comparisonWindow,
  currentMonth,
  monthLabel,
  parseMonth,
  typeOfCategory,
} from './report-catalog';
import { ReportOverview, type ReportNavigation } from './report-overview';
import { PeriodBar, ReportFrame, ReportLoadError, ReportLoading } from './report-parts';
import { useComparisonQueries, useMonthlyReportQuery } from './report-queries';
import {
  CASH_FLOW_CATEGORIES,
  ENTRY_TYPES,
  type CashFlowCategory,
  type EntryType,
} from './report-schema';

type ReportView =
  | { kind: 'report' }
  | { kind: 'composition'; type: EntryType }
  | { kind: 'category'; type: EntryType; category: CashFlowCategory }
  | { kind: 'passive' }
  | { kind: 'unavailable' };

interface ReportParams {
  month?: string;
  view?: string;
  type?: string;
  category?: string;
  [key: string]: string | string[] | undefined;
}

function asEntryType(value: unknown): EntryType | null {
  return typeof value === 'string' && (ENTRY_TYPES as readonly string[]).includes(value)
    ? (value as EntryType)
    : null;
}

function asCategory(value: unknown): CashFlowCategory | null {
  return typeof value === 'string' && (CASH_FLOW_CATEGORIES as readonly string[]).includes(value)
    ? (value as CashFlowCategory)
    : null;
}

/**
 * Reads the view from the address, so a report, a composition and a group are each a link that
 * survives a reload. A view, type or group the address cannot name opens the non-enumerating
 * `Không thể mở mục này` state rather than guessing.
 */
function viewOf(params: ReportParams): ReportView {
  if (params.view === undefined) return { kind: 'report' };
  if (params.view === 'passive') return { kind: 'passive' };

  const type = asEntryType(params.type);

  if (params.view === 'composition') {
    return type === null ? { kind: 'unavailable' } : { kind: 'composition', type };
  }

  if (params.view === 'category') {
    const category = asCategory(params.category);

    return type === null || category === null || typeOfCategory(category) !== type
      ? { kind: 'unavailable' }
      : { kind: 'category', type, category };
  }

  return { kind: 'unavailable' };
}

/** `Báo cáo dòng tiền`: `/cash-flow/reports?month=YYYY-MM` and its drill-downs. */
export function CashFlowReportScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const params = useLocalSearchParams() as ReportParams;
  const requested = typeof params.month === 'string' ? params.month : undefined;
  const parsed = parseMonth(requested);
  const month = parsed ?? currentMonth();
  const invalidMonth = requested !== undefined && parsed === null;
  const view = viewOf(params);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [lastLoaded, setLastLoaded] = useState<string | null>(null);

  const query = useMonthlyReportQuery(month);
  const months = comparisonWindow(month);
  const comparison = useComparisonQueries(months);
  const report = query.data;

  /** The last month read successfully: the safe return when another month fails to load. */
  if (query.isSuccess && lastLoaded !== month) setLastLoaded(month);

  /** Every move inside the report replaces the address, so it always names what is on screen. */
  const go = (next: Partial<Record<'month' | 'view' | 'type' | 'category', string | undefined>>) =>
    router.setParams({ month, ...next } as never);
  const toReport = () => go({ view: undefined, type: undefined, category: undefined });
  const toComposition = (type: EntryType) => go({ view: 'composition', type, category: undefined });

  const nav: ReportNavigation = {
    selectMonth: (next) => go({ month: next }),
    openComposition: toComposition,
    openCategory: (type, category) => go({ view: 'category', type, category }),
    openPassive: () => go({ view: 'passive', type: undefined, category: undefined }),
  };

  const refreshFailure =
    report !== undefined && query.isError ? (
      <StateView
        action={
          <ActionButton
            onPress={() => void query.refetch()}
            testID="report-refresh-retry"
            variant="secondary"
          >
            Thử lại
          </ActionButton>
        }
        detail={
          <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
            {[
              classifyApiError(query.error).message,
              'Số liệu bên dưới là kết quả đã tải trước đó và có thể chưa phản ánh bản ghi mới nhất.',
            ].join(' ')}
          </Text>
        }
        icon="alert-circle-outline"
        live="assertive"
        message="Không thể cập nhật báo cáo"
        testID="report-refresh-error"
        tone="error"
      />
    ) : null;

  const period = (
    <View style={styles.period}>
      {invalidMonth ? (
        <Banner
          dismissLabel="Đóng"
          message={`Tháng trong đường dẫn không hợp lệ. Đang hiển thị ${monthLabel(month).toLowerCase()}.`}
          onDismiss={() => go({ month })}
          testID="report-invalid-month"
          tone="info"
        />
      ) : null}
      <PeriodBar
        month={month}
        onChange={(next) => go({ month: next })}
        onOpenChange={setPickerOpen}
        open={pickerOpen}
        testID="report-period"
      />
      {refreshFailure}
    </View>
  );

  if (view.kind === 'unavailable') {
    return (
      <ReportFrame
        eyebrow="Dòng tiền · Báo cáo tháng"
        testID="report-unavailable"
        title="Báo cáo dòng tiền"
      >
        {invalidMonth ? period : null}
        <StateView
          action={
            <ActionButton onPress={toReport} testID="report-unavailable-back" variant="primary">
              Quay lại báo cáo
            </ActionButton>
          }
          detail={
            <Text style={{ color: theme.colors.onSurfaceVariant }} variant="bodyMedium">
              {`Kỳ báo cáo ${monthLabel(month)} được giữ nguyên.`}
            </Text>
          }
          icon="alert-circle-outline"
          message="Không thể mở mục này"
          testID="report-unavailable-state"
          tone="info"
        />
      </ReportFrame>
    );
  }

  let body: React.ReactNode = null;

  if (report === undefined) {
    body = query.isError ? (
      <ReportLoadError
        error={query.error}
        month={month}
        onRetry={() => void query.refetch()}
        safeReturn={
          lastLoaded !== null && lastLoaded !== month
            ? {
                label: `Quay về ${monthLabel(lastLoaded).toLowerCase()}`,
                onPress: () => go({ month: lastLoaded }),
              }
            : {
                label: 'Về Dòng tiền',
                onPress: () => router.navigate(cashFlowHubHref(month) as never),
              }
        }
        testID="report-error"
      />
    ) : (
      <ReportLoading testID="report-loading" />
    );
  }

  if (report !== undefined && view.kind === 'composition') {
    return (
      <CompositionView
        onBack={toReport}
        onCategory={(category) => nav.openCategory(view.type, category)}
        onChangePeriod={() => setPickerOpen(true)}
        onType={toComposition}
        period={period}
        report={report}
        type={view.type}
      />
    );
  }

  if (report !== undefined && view.kind === 'category') {
    return (
      <CategoryView
        category={view.category}
        onBack={() => toComposition(view.type)}
        onChangePeriod={() => setPickerOpen(true)}
        period={period}
        report={report}
        type={view.type}
      />
    );
  }

  if (report !== undefined && view.kind === 'passive') {
    return (
      <PassiveView
        onBack={toReport}
        onOpenIncome={() => toComposition('INCOME')}
        period={period}
        report={report}
      />
    );
  }

  return (
    <ReportFrame
      back={{ label: 'Dòng tiền', onPress: () => router.navigate(cashFlowHubHref(month) as never) }}
      eyebrow="Dòng tiền · Báo cáo tháng"
      period={period}
      testID="report"
      title="Báo cáo dòng tiền"
    >
      {report === undefined ? (
        body
      ) : (
        <ReportOverview comparison={{ months, queries: comparison }} nav={nav} report={report} />
      )}
    </ReportFrame>
  );
}

const styles = StyleSheet.create({
  period: {
    gap: spacing.sm,
  },
});
