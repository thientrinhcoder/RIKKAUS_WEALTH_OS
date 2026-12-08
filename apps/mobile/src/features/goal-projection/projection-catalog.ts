import type { StatusTone } from '@/components/feedback';
import type { Goal } from '@/features/goals/goal-schema';
import {
  formatDecimal,
  formatMoney,
  formatPercent,
  fromApiValue,
  type DecimalString,
} from '@/money';
import { formatDate, parseIsoDate } from '@/time';

import {
  assumptionValue,
  type AssumptionKey,
  type GoalProjection,
  type GoalProjectionStatus,
  type ProjectionAssumption,
  type UnavailableReason,
} from './projection-schema';

/**
 * The Vietnamese copy of the accepted design review. The API publishes constants only; every label
 * and sentence the user reads is mapped here, and every figure in it comes from the response.
 */

export const money = (value: DecimalString) => formatMoney(value, 'VND');

/** Coverage and completion are rounded down to 2 decimals by the Backend; show them as given. */
export const percent = (value: DecimalString) => formatPercent(value, 2);

const decimalFrom = (value: string | null): DecimalString | null =>
  value === null ? null : fromApiValue(value);

export function dateText(iso: string | null): string {
  const parsed = parseIsoDate(iso);

  return parsed === null ? '—' : formatDate(parsed);
}

/** `2027-01` → `01/2027`. */
export function monthText(isoMonth: string | null): string {
  if (isoMonth === null) return '—';
  const [year, month] = isoMonth.split('-');

  return `${month}/${year}`;
}

/** `4 năm 6 tháng`; `Không còn tháng nào` at zero. */
export function durationText(months: number): string {
  if (months <= 0) return 'Không còn tháng nào';
  const years = Math.floor(months / 12);
  const rest = months % 12;

  if (years > 0 && rest > 0) return `${years} năm ${rest} tháng`;
  if (years > 0) return `${years} năm`;

  return `${rest} tháng`;
}

export const STATUS_LABELS: Record<GoalProjectionStatus, string> = {
  ON_TRACK: 'Đúng kế hoạch',
  AT_RISK: 'Có rủi ro',
  BEHIND: 'Chậm kế hoạch',
};

const STATUS_TONES: Record<GoalProjectionStatus, StatusTone> = {
  ON_TRACK: 'success',
  AT_RISK: 'warning',
  BEHIND: 'error',
};

/**
 * Three plan-adequacy states, two lifecycle states for a passed target date, and the plain
 * admission that the inputs are not enough to conclude. The label always carries the meaning.
 */
export function projectionStatus(projection: GoalProjection): { label: string; tone: StatusTone } {
  if (projection.status !== null) {
    return { label: STATUS_LABELS[projection.status], tone: STATUS_TONES[projection.status] };
  }

  if (projection.timeline === 'EXPIRED') {
    return projection.targetReached
      ? { label: 'Đã đạt mục tiêu', tone: 'success' }
      : { label: 'Quá hạn', tone: 'error' };
  }

  return { label: 'Không khả dụng', tone: 'info' };
}

export const REASON_TEXT: Record<UnavailableReason, string> = {
  TARGET_DATE_PASSED: 'ngày đích đã qua, không còn tháng đóng góp nào',
  NO_CONTRIBUTION_MONTH: 'ngày đích nằm trong tháng này, không còn tháng đóng góp nào',
  PLANNED_MONTHLY_CONTRIBUTION_MISSING: 'chưa nhập đóng góp hàng tháng',
  EXPECTED_ANNUAL_RETURN_MISSING: 'chưa nhập lợi suất kỳ vọng',
};

/** Why an output is missing, in one clause: `chưa nhập lợi suất kỳ vọng`. */
export function unavailableText(projection: GoalProjection): string {
  const reasons = projection.unavailableReasons.map((reason) => REASON_TEXT[reason]);

  return reasons.length === 0 ? 'chưa đủ dữ liệu' : reasons.join('; ');
}

/** The user's own inputs as the projection read them. */
export function projectionInputs(projection: GoalProjection) {
  return {
    target: decimalFrom(assumptionValue(projection, 'TARGET_AMOUNT')),
    allocated: decimalFrom(assumptionValue(projection, 'CURRENT_ALLOCATED_AMOUNT')),
    targetDate: assumptionValue(projection, 'TARGET_DATE'),
    planned: decimalFrom(assumptionValue(projection, 'PLANNED_MONTHLY_CONTRIBUTION')),
    annualReturn: decimalFrom(assumptionValue(projection, 'EXPECTED_ANNUAL_RETURN_PERCENT')),
  };
}

const sameDecimal = (a: string | null, b: string | null) =>
  a === null || b === null ? a === b : Number(a) === Number(b);

/**
 * Whether a projection was computed from the goal as it is stored now. Right after a save the
 * cached projection still reflects the previous inputs until the refetch lands.
 */
export function projectionMatchesGoal(projection: GoalProjection, goal: Goal): boolean {
  const inputs = projectionInputs(projection);

  return (
    inputs.targetDate === goal.targetDate &&
    sameDecimal(inputs.target, goal.targetAmount) &&
    sameDecimal(inputs.allocated, goal.currentAllocatedAmount) &&
    sameDecimal(inputs.planned, goal.plannedMonthlyContribution) &&
    sameDecimal(inputs.annualReturn, goal.expectedAnnualReturnPercent)
  );
}

export const returnText = (value: DecimalString | null) =>
  value === null
    ? 'Chưa nhập'
    : `${formatDecimal(value, { maxFractionDigits: 2, fractionStyle: 'trim' })}%/năm`;

/** The single line under a list card's progress bar, as the design's list shows it. */
export function rowLine(projection: GoalProjection): string {
  const { target, targetDate, planned } = projectionInputs(projection);
  const date = dateText(targetDate);
  const required = projection.requiredMonthlyContribution;

  if (projection.timeline === 'EXPIRED') {
    const days = projection.daysPastTargetDate ?? 0;

    return projection.targetReached
      ? `Đã đạt ${target === null ? 'số tiền mục tiêu' : money(target)}. Ngày đích ${date} đã qua ${days} ngày.`
      : `Còn thiếu ${money(projection.remainingAmount)} khi tới ngày đích ${date}, đã quá ${days} ngày.`;
  }

  if (projection.timeline === 'DUE_THIS_MONTH') {
    return `Ngày đích ${date} nằm trong tháng này nên không còn tháng đóng góp nào. Mức cần thiết mỗi tháng không khả dụng.`;
  }

  const remaining = `${durationText(projection.remainingMonths)} còn lại`;

  if (required === null) {
    return `Chưa nhập lợi suất kỳ vọng nên chưa tính được mức cần thiết mỗi tháng · ${remaining}`;
  }

  if (planned === null) {
    return `Cần ${money(required)} mỗi tháng. Chưa nhập đóng góp hàng tháng nên chưa kết luận được kế hoạch có đủ hay không.`;
  }

  if (Number(required) === 0) {
    return `Không cần đóng góp thêm để về đích · ${remaining}`;
  }

  return `Kế hoạch ${money(planned)} trên mức cần ${money(required)} mỗi tháng · ${remaining}`;
}

/** Spoken summary appended to a list card's accessible name. */
export function rowSummary(projection: GoalProjection): string {
  return `${projectionStatus(projection).label}. Hoàn thành ${percent(projection.completionPercent)}. ${rowLine(projection)}`;
}

/** The reference thresholds as the response states them, never a client constant. */
export function thresholds(projection: GoalProjection) {
  return {
    onTrack: assumptionValue(projection, 'ON_TRACK_MIN_COVERAGE_PERCENT') ?? '—',
    atRisk: assumptionValue(projection, 'AT_RISK_MIN_COVERAGE_PERCENT') ?? '—',
  };
}

export function thresholdSentence(projection: GoalProjection): string {
  const { onTrack, atRisk } = thresholds(projection);

  return `Ngưỡng tham chiếu của hệ thống xếp từ ${onTrack}% trở lên là Đúng kế hoạch, từ ${atRisk}% đến dưới ${onTrack}% là Có rủi ro, dưới ${atRisk}% là Chậm kế hoạch.`;
}

export const SOURCE_LABELS: Record<ProjectionAssumption['source'], string> = {
  USER_ENTERED: 'Bạn nhập',
  SYSTEM: 'Hệ thống',
  NOT_MODELLED: 'Chưa xét',
};

export const ASSUMPTION_LABELS: Record<AssumptionKey, string> = {
  TARGET_AMOUNT: 'Số tiền mục tiêu',
  CURRENT_ALLOCATED_AMOUNT: 'Số đã phân bổ',
  TARGET_DATE: 'Ngày đích',
  PLANNED_MONTHLY_CONTRIBUTION: 'Đóng góp hàng tháng',
  EXPECTED_ANNUAL_RETURN_PERCENT: 'Lợi suất kỳ vọng hằng năm',
  AS_OF_DATE: 'Ngày tham chiếu',
  TIME_ZONE: 'Múi giờ',
  FIRST_CONTRIBUTION_MONTH: 'Tháng đóng góp đầu tiên',
  COMPOUNDING: 'Ghép lãi',
  CONTRIBUTION_TIMING: 'Thời điểm đóng góp',
  REQUIRED_CONTRIBUTION_ROUNDING: 'Làm tròn mức cần thiết',
  ON_TRACK_MIN_COVERAGE_PERCENT: 'Ngưỡng Đúng kế hoạch',
  AT_RISK_MIN_COVERAGE_PERCENT: 'Ngưỡng Có rủi ro',
  INFLATION: 'Lạm phát',
  TAXES_AND_FEES: 'Thuế và phí giao dịch',
  RETURN_VARIABILITY: 'Biến động của lợi suất theo năm',
  CASH_FLOW_LINK: 'Liên kết đóng góp với dòng tiền',
};

const NOT_MODELLED_TEXT: Partial<Record<AssumptionKey, string>> = {
  INFLATION:
    'Không mô hình hóa. Con số dự phóng là giá trị danh nghĩa tại ngày đích, không phải sức mua tương đương hôm nay.',
  TAXES_AND_FEES: 'Không mô hình hóa. Lợi suất bạn nhập được coi là lợi suất ròng.',
  RETURN_VARIABILITY:
    'Không mô hình hóa. Hệ thống dùng đúng một mức lợi suất đều cho mọi tháng, không có dải kịch bản.',
  CASH_FLOW_LINK:
    'Không mô hình hóa. Khoản đóng góp dự kiến không tự động tạo bản ghi chi phí trong Dòng tiền.',
};

const SYSTEM_VALUE_TEXT: Record<string, string> = {
  'Asia/Ho_Chi_Minh': 'Giờ Việt Nam (Asia/Ho_Chi_Minh)',
  MONTHLY: 'Theo tháng: lãi tháng bằng lợi suất năm chia 12',
  END_OF_MONTH: 'Cuối mỗi tháng: khoản góp bắt đầu sinh lợi từ tháng kế tiếp',
  UP_TO_1000_VND: 'Làm tròn lên nghìn đồng',
};

/** One ledger line's value, formatted for its key. */
export function assumptionText(row: ProjectionAssumption): string {
  if (row.source === 'NOT_MODELLED') return NOT_MODELLED_TEXT[row.key] ?? 'Không mô hình hóa.';

  if (row.value === null) {
    return row.key === 'FIRST_CONTRIBUTION_MONTH' ? 'Không còn tháng đóng góp nào' : 'Chưa nhập';
  }

  switch (row.key) {
    case 'TARGET_AMOUNT':
    case 'CURRENT_ALLOCATED_AMOUNT':
      return money(fromApiValue(row.value) ?? (row.value as DecimalString));
    case 'PLANNED_MONTHLY_CONTRIBUTION':
      return `${money(fromApiValue(row.value) ?? (row.value as DecimalString))} mỗi tháng`;
    case 'EXPECTED_ANNUAL_RETURN_PERCENT':
      return returnText(fromApiValue(row.value));
    case 'TARGET_DATE':
    case 'AS_OF_DATE':
      return dateText(row.value);
    case 'FIRST_CONTRIBUTION_MONTH':
      return monthText(row.value);
    case 'ON_TRACK_MIN_COVERAGE_PERCENT':
    case 'AT_RISK_MIN_COVERAGE_PERCENT':
      return `${row.value}% mức cần thiết`;
    default:
      return SYSTEM_VALUE_TEXT[row.value] ?? row.value;
  }
}
