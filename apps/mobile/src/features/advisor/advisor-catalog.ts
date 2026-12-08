import type { StatusTone } from '@/components/feedback';
import {
  RULE_NAMES as HEALTH_RULE_NAMES,
  cashFlowCategoryLabel,
  formatFigure,
  formatMonth,
  healthHref,
  isMonth,
} from '@/features/financial-health/financial-health-catalog';
import {
  HEALTH_RULE_IDS,
  type HealthRuleId,
} from '@/features/financial-health/financial-health-schema';
import {
  RULE_NAMES as SNAPSHOT_RULE_NAMES,
  assetCategoryLabel,
  dueCountdown,
  insightHref,
} from '@/features/insights/insight-catalog';
import { RULE_IDS as SNAPSHOT_RULE_IDS, type RuleId } from '@/features/insights/insight-schema';
import { formatRatio } from '@/features/dashboard/snapshot-model';
import { formatDecimal, formatMoney, fromApiValue, type DecimalString } from '@/money';
import { formatDate, parseIsoDate } from '@/time';

import type {
  ActionFamily,
  ActionId,
  AdvisorFinding,
  AdvisorRecord,
  AdvisorReport,
  AdvisorSourceId,
  AdvisorSuggestion,
  AdvisorThreshold,
  AdvisorUnit,
  NoteId,
} from './advisor-schema';

/**
 * The Vietnamese copy of the advisor report (design #90, `docs/basic-advisor-rule-based-report-review.html`).
 * The API sends constants and figures only; every sentence here is built from them. Order, grouping,
 * merging and priority are the response's: nothing in this file sorts or judges.
 */

// ---------- routes ----------

export const ADVISOR_HREF = '/insights/advisor';

export function advisorHref(month: string | null, findingId?: string): string {
  const params: string[] = [];

  if (month !== null) params.push(`month=${month}`);
  if (findingId !== undefined) params.push(`finding=${encodeURIComponent(findingId)}`);

  return params.length === 0 ? ADVISOR_HREF : `${ADVISOR_HREF}?${params.join('&')}`;
}

export { formatMonth, isMonth };

/**
 * The app screen of an affected record. The API gives the route that reads the record
 * (`/api/v1/assets/{id}`); the client maps it to the record's detail screen. Goals use the route
 * the goals feature owns, `/goals/{goalId}`.
 */
export function recordHref(record: AdvisorRecord): string | null {
  if (record.sourceType === 'EXCHANGE_RATE') return '/settings/exchange-rate';
  if (record.sourceId === null) return null;

  switch (record.sourceType) {
    case 'ASSET':
      return `/holdings/${record.sourceId}`;
    case 'LIABILITY':
      return `/holdings/liabilities/${record.sourceId}`;
    case 'CASH_FLOW_ENTRY':
      return `/cash-flow/entries/${record.sourceId}`;
    case 'GOAL':
      return `/goals/${record.sourceId}`;
  }
}

const RECORD_KIND: Record<AdvisorRecord['sourceType'], string> = {
  ASSET: 'Tài sản',
  LIABILITY: 'Công nợ',
  CASH_FLOW_ENTRY: 'Bản ghi thu chi',
  EXCHANGE_RATE: 'Tỷ giá',
  GOAL: 'Mục tiêu',
};

export function recordKind(record: AdvisorRecord): string {
  return RECORD_KIND[record.sourceType];
}

/**
 * A record's label: the name the user entered, or, when the upstream evidence carries none
 * (financial-health rows), the kind of record, never `null` or an empty line.
 */
export function hasRecordName(record: AdvisorRecord): boolean {
  return record.sourceType !== 'EXCHANGE_RATE' && record.name !== null && record.name.trim() !== '';
}

/**
 * `ordinal` numbers the nameless records of one kind within a list (`Bản ghi thu chi 2`), so ten
 * cash-flow rows stay distinguishable while health evidence carries no names.
 */
export function recordLabel(record: AdvisorRecord, ordinal?: number): string {
  if (record.sourceType === 'EXCHANGE_RATE') return 'Tỷ giá USD/VND đã khai báo';
  if (hasRecordName(record)) return record.name as string;

  return ordinal === undefined
    ? RECORD_KIND[record.sourceType]
    : `${RECORD_KIND[record.sourceType]} ${ordinal}`;
}

function isSnapshotRule(ruleId: string): ruleId is RuleId {
  return (SNAPSHOT_RULE_IDS as readonly string[]).includes(ruleId);
}

function isHealthRule(ruleId: string): ruleId is HealthRuleId {
  return (HEALTH_RULE_IDS as readonly string[]).includes(ruleId);
}

/** The screen that owns the calculation of a finding: the rule detail of its source, or the goal. */
export function findingSourceLink(
  finding: AdvisorFinding,
  month: string,
): { label: string; href: string } | null {
  if (finding.source === 'WEALTH_SNAPSHOT' && isSnapshotRule(finding.ruleId)) {
    return { label: 'Mở nhận định Wealth Snapshot', href: insightHref(finding.ruleId) };
  }
  if (finding.source === 'FINANCIAL_HEALTH' && isHealthRule(finding.ruleId)) {
    return {
      label: `Mở Sức khỏe tài chính ${formatMonth(month)}`,
      href: healthHref(month, { kind: 'rule', ruleId: finding.ruleId }),
    };
  }

  const goal = finding.affectedRecords.find((record) => record.sourceType === 'GOAL');
  const href = goal === undefined ? null : recordHref(goal);

  return href === null ? null : { label: 'Mở mục tiêu', href };
}

// ---------- vocabulary ----------

export const SOURCE_LABELS: Record<AdvisorSourceId, string> = {
  WEALTH_SNAPSHOT: 'Wealth Snapshot',
  FINANCIAL_HEALTH: 'Sức khỏe tài chính',
  GOAL_PROJECTION: 'Mục tiêu',
};

const GOAL_RULE_NAME = 'Mức đáp ứng đóng góp của mục tiêu';

export function ruleName(finding: AdvisorFinding): string {
  if (isSnapshotRule(finding.ruleId)) return SNAPSHOT_RULE_NAMES[finding.ruleId];
  if (isHealthRule(finding.ruleId)) return HEALTH_RULE_NAMES[finding.ruleId];
  if (finding.ruleId === 'GOAL_CONTRIBUTION_COVERAGE') return GOAL_RULE_NAME;

  return `Quy tắc ${finding.ruleId}`;
}

/** A finding's heading: the goal's name for a goal, the rule's name otherwise. */
export function findingTitle(finding: AdvisorFinding): string {
  if (finding.source === 'GOAL_PROJECTION') {
    const goal = finding.affectedRecords.find((record) => record.sourceType === 'GOAL');

    if (goal?.name != null && goal.name.trim() !== '') return goal.name;
  }

  return ruleName(finding);
}

export interface StatusPresentation {
  label: string;
  tone: StatusTone;
}

/** Text and shape carry the status; colour is never the only signal (design #90 §02). */
export function findingStatus(finding: AdvisorFinding): StatusPresentation {
  switch (finding.status) {
    case 'OK':
      return { label: 'Đang ổn', tone: 'success' };
    case 'ATTENTION':
      return { label: 'Cần chú ý', tone: 'warning' };
    case 'NOT_EVALUATED':
      return { label: 'Chưa đánh giá được', tone: 'info' };
  }
}

export const TIER_LABELS: Record<number, string> = {
  1: 'Nghĩa vụ và thanh khoản sắp tới',
  2: 'Dòng tiền trong kỳ',
  3: 'Dự phòng và cơ cấu',
  4: 'Trạng thái mục tiêu',
  5: 'Độ tươi dữ liệu',
};

export function tierLabel(tier: number): string {
  return TIER_LABELS[tier] ?? `Bậc ${tier}`;
}

export const FAMILY_TITLES: Record<ActionFamily, string> = {
  RECONCILE_CASH_WITH_OBLIGATIONS: 'Đối chiếu nguồn tiền với nghĩa vụ sắp tới',
  REVIEW_PERIOD_SPENDING: 'Xem lại chi tiêu trong kỳ',
  REVIEW_DEBT_PAYMENTS: 'Xem lại khoản trả nợ định kỳ',
  RECONCILE_CASH_WITH_RESERVE: 'Đối chiếu nguồn tiền với mức dự phòng',
  REVIEW_INCOME_SOURCES: 'Xem lại cơ cấu nguồn thu',
  REVIEW_ASSET_CONCENTRATION: 'Xem lại mức tập trung tài sản',
  REVIEW_DEBT_LEVEL: 'Xem lại mức công nợ',
  REVIEW_GOAL_PLAN: 'Xem lại kế hoạch mục tiêu',
  REFRESH_RECORD: 'Cập nhật dữ liệu đã cũ',
};

/** The report-level note: always shown, never dismissible (design #90 §04). */
export const REPORT_DISCLAIMER =
  'Báo cáo mang tính thông tin, dựa trên dữ liệu bạn nhập thủ công và ngưỡng tham chiếu của hệ thống. Đây không phải tư vấn tài chính và không bảo đảm bất kỳ kết quả nào.';

export const NOTE_TEXT: Record<NoteId, string> = {
  MANUAL_ENTRY_NOT_RECONCILED:
    'Dựa trên dữ liệu bạn nhập thủ công. Hệ thống không xác nhận giao dịch hay số dư với ngân hàng.',
  USER_DECLARED_EXCHANGE_RATE:
    'Tỷ giá USD/VND là giá trị bạn khai báo, không phải dữ liệu thị trường trực tiếp.',
  USER_ASSUMED_RETURN:
    'Lợi suất kỳ vọng là giá trị bạn nhập, không phải dự báo của hệ thống và không được bảo đảm.',
  FORECAST_FROM_ENTERED_SCHEDULES:
    'Dự báo chỉ dùng bản ghi định kỳ và lịch công nợ đã nhập. Đây là ước tính, không phải cam kết.',
};

// ---------- actions ----------

/**
 * `Hành động đề xuất`, one sentence per `actionId`, in the allowed frames of design #90 §04
 * (`Có thể xem lại / đối chiếu / kiểm tra / cập nhật / cân nhắc …`). Like the API's reference
 * wording, it names the suggestion's first affected record when that record has a name.
 */
export function actionText(suggestion: AdvisorSuggestion): string {
  const first = suggestion.affectedRecords[0];
  const named =
    first !== undefined &&
    first.sourceType !== 'EXCHANGE_RATE' &&
    first.name !== null &&
    first.name.trim() !== ''
      ? first.name
      : null;

  return ACTION_COPY[suggestion.actionId](named, first);
}

const ACTION_COPY: Record<
  ActionId,
  (name: string | null, first: AdvisorRecord | undefined) => string
> = {
  COMPARE_CASH_WITH_UPCOMING_OBLIGATIONS: (name) =>
    `Có thể đối chiếu tiền và tài khoản ngân hàng hiện có với các khoản thanh toán sắp tới đã nhập${name === null ? '' : ` cho ${name}`}, rồi xem lại kết quả.`,
  REVIEW_LARGEST_PERIOD_EXPENSES: () =>
    'Có thể xem lại các khoản chi lớn nhất trong kỳ và xác nhận các bản ghi định kỳ còn đúng với thực tế, rồi xem lại kết quả.',
  CHECK_DEBT_PAYMENTS_AGAINST_INCOME: () =>
    'Có thể kiểm tra các khoản trả nợ đã nhập so với thu nhập trong kỳ, rồi xem lại kết quả.',
  COMPARE_LIQUID_ASSETS_WITH_RESERVE: (name) =>
    `Có thể đối chiếu khoản tiền có thể dùng khi cần${name === null ? '' : `, như ${name},`} với mức dự phòng và các nhu cầu sắp tới, rồi xem lại kết quả.`,
  REVIEW_INCOME_SOURCE_MIX: () =>
    'Có thể xem lại cách thu nhập trong kỳ phân bổ giữa các nguồn, rồi xem lại kết quả.',
  REVIEW_ASSET_CATEGORY_SHARE: (name) =>
    `Có thể xem lại tỷ trọng của nhóm tài sản lớn nhất${name === null ? '' : `, gồm ${name},`} cùng nhu cầu thanh khoản dự kiến, rồi xem lại kết quả.`,
  REVIEW_LIABILITIES_AGAINST_ASSETS: (name) =>
    `Có thể xem lại tổng công nợ${name === null ? '' : `, gồm ${name},`} so với tổng tài sản, rồi xem lại kết quả.`,
  CONSIDER_GOAL_PLAN_OPTIONS: (name) =>
    `Có thể cân nhắc tăng mức đóng góp hằng tháng, lùi ngày đích, hoặc điều chỉnh số tiền đích${name === null ? '' : ` của ${name}`}, rồi xem lại dự phóng.`,
  UPDATE_STALE_RECORD: (name, first) =>
    first?.sourceType === 'EXCHANGE_RATE'
      ? 'Có thể cập nhật tỷ giá USD/VND đã khai báo để báo cáo đọc giá trị hiện tại, rồi xem lại kết quả.'
      : `Có thể cập nhật ${name ?? 'bản ghi đã cũ'} để báo cáo đọc giá trị hiện tại, rồi xem lại kết quả.`,
};

/** The `Đang ổn` line: the only allowed frame for a finding that produces no action. */
export const OK_ACTION = 'Chưa cần hành động. Có thể xem lại khi bản ghi hoặc kỳ báo cáo thay đổi.';

// ---------- figures ----------

const dec = (value: number): DecimalString => fromApiValue(value) ?? ('0' as DecimalString);

const vnd = (value: number) => formatMoney(dec(value), 'VND');

function dateText(value: string | null): string | null {
  const date = parseIsoDate(value);

  return date === null ? null : formatDate(date);
}

/** A value in its unit: `62,5%`, `0,7 tháng`, `88.000.000 ₫`, `49 ngày`, `89,49%`. */
export function formatValue(value: number, unit: AdvisorUnit): string {
  switch (unit) {
    case 'FRACTION':
    case 'MONTHS':
    case 'VND':
      return formatFigure(dec(value), unit);
    case 'DAYS':
      return `${formatDecimal(dec(value), { maxFractionDigits: 0, fractionStyle: 'trim' })} ngày`;
    case 'PERCENT':
      return `${formatDecimal(dec(value), { maxFractionDigits: 2, fractionStyle: 'trim' })}%`;
  }
}

/**
 * A configured reference value, trimmed as the health and insight screens show it: `50%`,
 * `3 tháng`, rather than a measured value's fixed decimal (`50,0%`).
 */
function formatThreshold(value: number, unit: AdvisorUnit): string {
  switch (unit) {
    case 'FRACTION':
      return formatRatio(dec(value));
    case 'MONTHS':
      return `${formatDecimal(dec(value), { maxFractionDigits: 1, fractionStyle: 'trim' })} tháng`;
    default:
      return formatValue(value, unit);
  }
}

/** `Quan sát`: what the upstream rule measured, as one sentence with its parts and period. */
export function observationText(finding: AdvisorFinding, month: string): string {
  const observed = finding.observed;

  if (observed === null) return reasonText(finding);

  const value = formatValue(observed.value, observed.unit);
  const parts =
    observed.numeratorVnd === null || observed.denominatorVnd === null
      ? ''
      : ` (${vnd(observed.numeratorVnd)} trên ${vnd(observed.denominatorVnd)})`;
  const date = dateText(observed.date);
  const period = formatMonth(month);

  switch (finding.ruleId) {
    case 'CATEGORY_CONCENTRATION':
      return `${assetCategoryLabel(observed.subject)} chiếm ${value} tổng tài sản${parts}.`;
    case 'DEBT_TO_ASSET_RATIO':
      return `Tổng công nợ bằng ${value} tổng tài sản${parts}.`;
    case 'LOW_LIQUIDITY_SHARE':
      return `Tài sản thanh khoản cao chiếm ${value} tổng tài sản${parts}.`;
    case 'UPCOMING_LIABILITY_DUE':
      return `Khoản thanh toán hoặc đáo hạn gần nhất vào ${date ?? 'ngày đã nhập'}, ${dueCountdown(observed.value).toLowerCase()}.`;
    case 'STALE_VALUATION':
      return `Định giá cũ nhất ghi ngày ${date ?? '—'}, đã ${value}.`;
    case 'STALE_EXCHANGE_RATE':
      return `Tỷ giá USD/VND khai báo ngày ${date ?? '—'}, đã ${value}.`;
    case 'SPENDING_EXCEEDS_INCOME':
      return `Dòng tiền ròng kỳ ${period} là ${value}.`;
    case 'FORECAST_CASH_NEGATIVE':
      return `Số dư tiền dự báo thấp nhất trong ba tháng tới là ${value}${date === null ? '' : ` vào ${date}`}.`;
    case 'RESERVE_BELOW_REFERENCE':
      return `Tiền dự phòng đủ cho ${value} chi phí thiết yếu${parts === '' ? '' : ` (${vnd(observed.numeratorVnd ?? 0)} trên ${vnd(observed.denominatorVnd ?? 0)} mỗi tháng)`}.`;
    case 'HIGH_DEBT_PAYMENT_BURDEN':
      return `Khoản trả nợ định kỳ bằng ${value} thu nhập kỳ ${period}${parts}.`;
    case 'LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS':
      return `Tiền và tài khoản ngân hàng hiện có ${value}.`;
    case 'INCOME_CONCENTRATION':
      return `${cashFlowCategoryLabel(observed.subject)} chiếm ${value} tổng thu nhập kỳ ${period}.`;
    case 'GOAL_CONTRIBUTION_COVERAGE':
      return observed.numeratorVnd === null || observed.denominatorVnd === null
        ? `Mức đóng góp dự kiến đáp ứng ${value} mức cần mỗi tháng.`
        : `Mức đóng góp dự kiến ${vnd(observed.numeratorVnd)} mỗi tháng, đáp ứng ${value} mức cần ${vnd(observed.denominatorVnd)} mỗi tháng.`;
    default:
      return `Giá trị quan sát ${value}${parts}.`;
  }
}

const COMPARISON: Record<AdvisorThreshold['comparison'], string> = {
  GREATER_THAN: 'lớn hơn',
  LESS_THAN: 'nhỏ hơn',
  AT_MOST: 'không quá',
};

/** `Ngưỡng tham chiếu`: when the rule asks for attention, from the threshold the response carries. */
export function thresholdText(finding: AdvisorFinding): string {
  const t = finding.threshold;
  const figure = t.value === null ? null : formatThreshold(t.value, t.unit);
  let rule: string;

  switch (finding.ruleId) {
    case 'UPCOMING_LIABILITY_DUE':
      rule = `Cần chú ý khi có khoản thanh toán hoặc đáo hạn trong ${figure ?? '—'} tới.`;
      break;
    case 'STALE_VALUATION':
    case 'STALE_EXCHANGE_RATE':
      rule = `Cần chú ý khi dữ liệu đã quá ${figure ?? '—'} chưa cập nhật.`;
      break;
    case 'LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS':
      rule = `Cần chú ý khi tiền hiện có nhỏ hơn tổng nghĩa vụ đến hạn sắp tới${figure === null ? '' : ` (${figure})`}.`;
      break;
    case 'GOAL_CONTRIBUTION_COVERAGE':
      rule = `Cần chú ý khi mức đóng góp dự kiến đáp ứng dưới ${figure ?? '—'} mức cần mỗi tháng.`;
      break;
    default:
      rule = `Cần chú ý khi giá trị quan sát ${COMPARISON[t.comparison]} ${figure ?? '—'}.`;
  }

  return `${rule} Đây là ngưỡng tham chiếu của hệ thống, không phải tiêu chuẩn tài chính phổ quát.`;
}

// ---------- not evaluated ----------

const REASON_TEXT: Record<string, string> = {
  NO_ASSETS: 'Chưa có tài sản nào nên chưa tính được.',
  NO_LIABILITIES: 'Chưa có công nợ nào nên chưa có nghĩa vụ để kiểm tra.',
  NO_DUE_DATES: 'Chưa công nợ nào có ngày thanh toán tiếp theo hoặc ngày đáo hạn.',
  MISSING_EXCHANGE_RATE:
    'Có bản ghi USD chưa quy đổi được sang VND vì chưa khai báo tỷ giá USD/VND.',
  ZERO_TOTAL_ASSETS: 'Tổng tài sản bằng 0 ₫ nên không chia được.',
  INDICATOR_PARTIAL:
    'Chỉ số phụ thuộc chỉ tính được một phần, nên quy tắc không kích hoạt để tránh kết luận từ dữ liệu chưa đủ.',
  INDICATOR_UNAVAILABLE: 'Chỉ số phụ thuộc chưa tính được vì thiếu dữ liệu đầu vào.',
  NO_CASH_FLOW_IN_MONTH: 'Chưa có bản ghi thu hay chi nào trong kỳ.',
  NO_INCOME: 'Chưa có bản ghi thu nhập nào trong kỳ. Hệ thống không coi thu nhập chưa nhập là 0 ₫.',
  NO_CASH_ACCOUNTS: 'Chưa có tiền mặt hoặc tài khoản ngân hàng nào để so với nghĩa vụ sắp tới.',
  TARGET_DATE_PASSED: 'Ngày đích đã qua nên mục tiêu không còn được dự phóng.',
  NO_CONTRIBUTION_MONTH: 'Không còn tháng đóng góp nào trước ngày đích.',
  PLANNED_MONTHLY_CONTRIBUTION_MISSING: 'Chưa nhập mức đóng góp hằng tháng dự kiến.',
  EXPECTED_ANNUAL_RETURN_MISSING: 'Chưa nhập lợi suất kỳ vọng hằng năm.',
  TIMELINE_EXPIRED: 'Ngày đích đã qua nên mục tiêu không còn được dự phóng.',
  TIMELINE_DUE_THIS_MONTH:
    'Mục tiêu đến hạn trong tháng này nên không còn kỳ đóng góp để dự phóng.',
};

/** Why a finding could not be judged, in plain words; a neutral sentence for a new reason. */
export function reasonText(finding: AdvisorFinding): string {
  /** The rate rule has no USD record to blame: the rate itself is what is missing. */
  if (finding.ruleId === 'STALE_EXCHANGE_RATE' && finding.reason === 'MISSING_EXCHANGE_RATE') {
    return 'Chưa khai báo tỷ giá USD/VND nên chưa kiểm tra được độ mới.';
  }

  return (
    (finding.reason === null ? undefined : REASON_TEXT[finding.reason]) ??
    'Thiếu dữ liệu đầu vào nên chưa so được với ngưỡng tham chiếu.'
  );
}

export interface Completion {
  label: string;
  href: string;
}

/** Where the missing input of an unevaluated finding is entered. */
export function completionFor(finding: AdvisorFinding, month: string): Completion | null {
  if (finding.source === 'GOAL_PROJECTION') {
    const goal = finding.affectedRecords.find((record) => record.sourceType === 'GOAL');
    const href = goal === undefined ? null : recordHref(goal);

    return href === null ? null : { label: 'Mở mục tiêu', href };
  }

  switch (finding.reason) {
    case 'NO_ASSETS':
    case 'NO_CASH_ACCOUNTS':
      return { label: 'Thêm tài sản', href: '/holdings/new-asset' };
    case 'ZERO_TOTAL_ASSETS':
      return { label: 'Mở danh sách tài sản', href: '/holdings' };
    case 'NO_LIABILITIES':
      return { label: 'Thêm công nợ', href: '/holdings/new-liability' };
    case 'NO_DUE_DATES':
      return { label: 'Mở danh sách công nợ', href: '/holdings/liabilities' };
    case 'MISSING_EXCHANGE_RATE':
      return { label: 'Thiết lập tỷ giá', href: '/settings/exchange-rate' };
    case 'NO_INCOME':
    case 'NO_CASH_FLOW_IN_MONTH':
      return { label: 'Thêm bản ghi thu nhập', href: '/cash-flow/new-income' };
    default:
      return findingSourceLink(finding, month);
  }
}

// ---------- report ----------

/** Every finding of the report, for the detail view's lookup by id. */
export function allFindings(report: AdvisorReport): AdvisorFinding[] {
  return [...report.unevaluated.findings, ...report.attention, ...report.positive];
}

/** A suggestion's findings, in the order the suggestion lists them. */
export function suggestionFindings(
  report: AdvisorReport,
  suggestion: AdvisorSuggestion,
): AdvisorFinding[] {
  return suggestion.findingIds
    .map((id) => report.attention.find((finding) => finding.findingId === id))
    .filter((finding): finding is AdvisorFinding => finding !== undefined);
}

/** A fresh account: nothing was judged at all, so the report has no group to show. */
export function hasNothingJudged(report: AdvisorReport): boolean {
  return report.positive.length === 0 && report.attention.length === 0;
}

/** Whether the month asked is the month of `asOfDate`; only health findings follow the month. */
export function isCurrentMonth(report: AdvisorReport): boolean {
  return report.asOfDate.startsWith(report.month);
}

export function asOfText(report: AdvisorReport): string {
  return dateText(report.asOfDate) ?? '—';
}
