import { useState, type ReactNode } from 'react';

import { LoadingState } from '@/components/feedback';
import { currentMonth, monthInSentence } from '@/features/cash-flow-reports/report-catalog';
import { useMonthlyReportQuery } from '@/features/cash-flow-reports/report-queries';
import { useWealthSnapshotQuery } from '@/features/dashboard/snapshot-queries';
import { decimal, formatMoney, isZeroDecimal, multiplyDecimal, type DecimalString } from '@/money';
import { addMonths, formatDate, todayInProductZone, type IsoDate } from '@/time';

import { GOAL_TYPE_LABELS } from './goal-catalog';
import { decimalToFormValue, emptyGoalForm, type GoalFormValues } from './goal-form-model';
import type { GoalTemplate } from './goal-schema';

/** The starting values of a new goal and the sentence that says where they came from. */
export interface TemplatePrefill {
  values: GoalFormValues;
  /** What the template filled in and from which figure, or why it filled no amount. */
  basis: string;
}

/** The last day of the month `months` after today, as the design turns a horizon into a date. */
function targetDateFor(today: IsoDate, months: number): IsoDate {
  const shifted = addMonths(today, months);
  const [year, month] = shifted.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();

  return `${shifted.slice(0, 8)}${String(lastDay).padStart(2, '0')}` as IsoDate;
}

/** The values every template fills: its type, its suggested return and its suggested horizon. */
function baseValues(template: GoalTemplate, today: IsoDate): GoalFormValues {
  return {
    ...emptyGoalForm(template.type),
    targetDate: targetDateFor(today, template.defaultHorizonMonths),
    expectedAnnualReturnPercent: decimalToFormValue(template.defaultExpectedAnnualReturnPercent),
  };
}

const usable = (amount: DecimalString | null): amount is DecimalString =>
  amount !== null && !amount.startsWith('-') && !isZeroDecimal(amount);

/**
 * The first settled suggestion, kept for the life of the form. The form reads its starting values
 * once, so a later refetch must not rewrite the sentence that explains them, and a refetch that
 * goes back to loading must not unmount a draft.
 */
function useSettledPrefill(settled: TemplatePrefill | null): TemplatePrefill | null {
  const [kept, setKept] = useState<TemplatePrefill | null>(null);

  if (kept === null && settled !== null) {
    setKept(settled);
    return settled;
  }

  return kept;
}

function withoutFigure(template: GoalTemplate, today: IsoDate): TemplatePrefill {
  return {
    values: baseValues(template, today),
    basis: `Mẫu ${GOAL_TYPE_LABELS[template.type]} không điền sẵn số tiền. Lợi suất và ngày đích là giá trị gợi ý, bạn sửa được.`,
  };
}

/** Six times this month's expenses, from the monthly report the client already reads. */
function ExpensesPrefill({
  template,
  today,
  children,
}: {
  template: GoalTemplate;
  today: IsoDate;
  children: (prefill: TemplatePrefill) => ReactNode;
}) {
  const month = currentMonth(today);
  const report = useMonthlyReportQuery(month);
  const prefill = useSettledPrefill(report.isPending ? null : expensesPrefill());

  function expensesPrefill(): TemplatePrefill {
    const base = baseValues(template, today);
    const expense = report.data?.totals.expense ?? null;

    if (!usable(expense)) {
      return {
        values: base,
        basis: report.isError
          ? 'Chưa điền sẵn số tiền mục tiêu: không tải được chi phí tháng này. Hãy tự nhập số tiền.'
          : `Chưa điền sẵn số tiền mục tiêu: chưa có chi phí nào trong ${monthInSentence(month)}. Hãy tự nhập số tiền.`,
      };
    }

    const target = multiplyDecimal(expense, decimal('6'), 0);

    return {
      values: { ...base, targetAmount: decimalToFormValue(target) },
      basis: `Số tiền mục tiêu gợi ý ${formatMoney(target, 'VND')} = 6 × chi phí ${monthInSentence(month)} (${formatMoney(expense, 'VND')}). Bạn sửa được mọi giá trị.`,
    };
  }

  return prefill === null ? <PrefillLoading /> : children(prefill);
}

/** The net worth or the total liabilities, from the wealth snapshot the client already reads. */
function SnapshotPrefill({
  template,
  today,
  children,
}: {
  template: GoalTemplate;
  today: IsoDate;
  children: (prefill: TemplatePrefill) => ReactNode;
}) {
  const snapshot = useWealthSnapshotQuery();
  const prefill = useSettledPrefill(snapshot.isPending ? null : snapshotPrefill());

  function snapshotPrefill(): TemplatePrefill {
    const base = baseValues(template, today);
    const netWorthTemplate = template.amountPrefill === 'ALLOCATED_FROM_CURRENT_NET_WORTH';
    const figure = netWorthTemplate
      ? (snapshot.data?.netWorth ?? null)
      : (snapshot.data?.totalLiabilities.amount ?? null);
    const what = netWorthTemplate ? 'tài sản ròng hiện tại' : 'tổng dư nợ đang theo dõi';
    const field = netWorthTemplate ? 'đã phân bổ' : 'số tiền mục tiêu';

    if (snapshot.isError) {
      return {
        values: base,
        basis: `Chưa điền sẵn ${field}: không tải được ${what}. Hãy tự nhập số tiền.`,
      };
    }

    /** No total at all, e.g. a foreign-currency record without a rate, is not the same as zero. */
    if (figure === null) {
      return {
        values: base,
        basis: `Chưa điền sẵn ${field}: chưa tính được ${what}. Hãy tự nhập số tiền.`,
      };
    }

    if (!usable(figure)) {
      return {
        values: base,
        basis: `Chưa điền sẵn ${field}: ${what} chưa lớn hơn 0 để làm cơ sở. Hãy tự nhập số tiền.`,
      };
    }

    const amount = decimalToFormValue(figure);
    const asOf =
      snapshot.data?.lastDataUpdate == null
        ? ''
        : `, cập nhật ${formatDate(snapshot.data.lastDataUpdate)}`;

    return {
      values: netWorthTemplate
        ? { ...base, currentAllocatedAmount: amount }
        : { ...base, targetAmount: amount },
      basis: `${netWorthTemplate ? 'Đã phân bổ' : 'Số tiền mục tiêu'} gợi ý bằng ${what} ${formatMoney(figure, 'VND')}${asOf}. Bạn sửa được mọi giá trị.`,
    };
  }

  return prefill === null ? <PrefillLoading /> : children(prefill);
}

function PrefillLoading() {
  return (
    <LoadingState
      accessibilityLabel="Đang chuẩn bị giá trị gợi ý của mẫu"
      lines={6}
      reservedHeight={480}
      statusLabel="Đang tải"
      testID="goal-prefill-loading"
    />
  );
}

/**
 * Turns a template into starting values. The API names which figure to suggest
 * (`amountPrefill`) but never carries it; the figure comes from a view the client already reads,
 * and the basis sentence says which one so the user can judge it.
 */
export function TemplatePrefiller({
  template,
  children,
}: {
  template: GoalTemplate;
  children: (prefill: TemplatePrefill) => ReactNode;
}) {
  /** Fixed for the life of the form, so a month rollover never swaps the report under a draft. */
  const [today] = useState(todayInProductZone);

  switch (template.amountPrefill) {
    case 'TARGET_FROM_SIX_MONTHS_OF_EXPENSES':
      return (
        <ExpensesPrefill template={template} today={today}>
          {children}
        </ExpensesPrefill>
      );
    case 'ALLOCATED_FROM_CURRENT_NET_WORTH':
    case 'TARGET_FROM_TOTAL_LIABILITIES':
      return (
        <SnapshotPrefill template={template} today={today}>
          {children}
        </SnapshotPrefill>
      );
    case 'NONE':
      return children(withoutFigure(template, today));
  }
}
