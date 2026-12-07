import type { StatusTone } from '@/components/feedback';
import { CATEGORY_LABELS, isAssetCategory } from '@/features/assets/asset-catalog';
import { formatRatio } from '@/features/dashboard/snapshot-model';
import {
  LIABILITY_CATEGORY_LABELS,
  isLiabilityCategory,
} from '@/features/liabilities/liability-catalog';
import {
  DECIMAL_SEPARATOR,
  decimal,
  formatDecimal,
  formatMoney,
  formatRateValue,
  isZeroDecimal,
  multiplyDecimal,
  roundHalfUp,
  type DecimalString,
} from '@/money';
import { formatDate, type IsoDate } from '@/time';

import type {
  Band,
  FinancialHealth,
  HealthIndicator,
  HealthRule,
  HealthRuleId,
  HealthSource,
  HealthThresholds,
  HealthUnit,
  IndicatorId,
  MissingReason,
  NotEvaluatedReason,
  SourceRole,
} from './financial-health-schema';
import { HEALTH_RULE_IDS, INDICATOR_IDS } from './financial-health-schema';

/**
 * The Vietnamese copy of the five indicators and six rules. The backend publishes constants and
 * figures only; every sentence here is built from those figures, every band from the configured
 * `thresholds`, and each one is called `ngưỡng tham chiếu của hệ thống` (design guideline 3.3).
 * Nothing here computes an indicator, a band or a status.
 */

// ---------- routes ----------

export const HEALTH_HREF = '/insights/health';

export const INDICATOR_SLUGS: Record<IndicatorId, string> = {
  EMERGENCY_RESERVE_MONTHS: 'reserve',
  DEBT_PAYMENT_BURDEN: 'debt-burden',
  FORECAST_MINIMUM_CASH_BALANCE: 'min-balance',
  PASSIVE_INCOME_SHARE: 'passive-income',
  ESSENTIAL_EXPENSE_SHARE: 'essential-share',
};

export const RULE_SLUGS: Record<HealthRuleId, string> = {
  SPENDING_EXCEEDS_INCOME: 'spending',
  FORECAST_CASH_NEGATIVE: 'forecast-negative',
  RESERVE_BELOW_REFERENCE: 'reserve-below',
  HIGH_DEBT_PAYMENT_BURDEN: 'debt-burden-high',
  LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS: 'liquidity-obligations',
  INCOME_CONCENTRATION: 'income-concentration',
};

export function indicatorForSlug(slug: unknown): IndicatorId | null {
  return INDICATOR_IDS.find((id) => INDICATOR_SLUGS[id] === slug) ?? null;
}

export function ruleForSlug(slug: unknown): HealthRuleId | null {
  return HEALTH_RULE_IDS.find((id) => RULE_SLUGS[id] === slug) ?? null;
}

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

/** A `YYYY-MM` the API accepts, or `null`. */
export function isMonth(value: unknown): value is string {
  return typeof value === 'string' && MONTH_PATTERN.test(value);
}

/** `2026-12` → `12/2026`. */
export function formatMonth(month: string): string {
  const [year, mm] = month.split('-');

  return `${mm}/${year}`;
}

export type HealthView =
  | { kind: 'dashboard' }
  | { kind: 'rules' }
  | { kind: 'metric'; indicatorId: IndicatorId }
  | { kind: 'rule'; ruleId: HealthRuleId };

/** Every health view is one route, `/insights/health`, told apart by its query. */
export function healthHref(month: string | null, view: HealthView = { kind: 'dashboard' }): string {
  const params: string[] = [];

  if (month !== null) params.push(`month=${month}`);
  if (view.kind === 'rules') params.push('view=rules');
  if (view.kind === 'metric') params.push(`metric=${INDICATOR_SLUGS[view.indicatorId]}`);
  if (view.kind === 'rule') params.push(`rule=${RULE_SLUGS[view.ruleId]}`);

  return params.length === 0 ? HEALTH_HREF : `${HEALTH_HREF}?${params.join('&')}`;
}

export const MONTH_REPORT_HREF = (month: string) => `/cash-flow/reports?month=${month}`;
export const FORECAST_HREF = '/cash-flow/forecast';

export function sourceHref(row: HealthSource): string {
  switch (row.sourceType) {
    case 'CASH_FLOW_ENTRY':
      return `/cash-flow/entries/${row.sourceId}`;
    case 'ASSET':
      return `/holdings/${row.sourceId}`;
    case 'LIABILITY':
      return `/holdings/liabilities/${row.sourceId}`;
  }
}

// ---------- numbers ----------

export const vnd = (amount: DecimalString) => formatMoney(amount, 'VND');

/** A threshold as configured: `6 tháng`, `3,5 tháng`. */
const months = (value: DecimalString) =>
  formatDecimal(value, { maxFractionDigits: 1, fractionStyle: 'trim' });

/**
 * A measured month count or percentage always shows one decimal (design #81): `30,0`, `9,0`. A
 * value that rounds to zero but is not zero reads `< 0,1`, never a false `0,0`.
 */
function oneDecimal(value: DecimalString): string {
  const rounded = roundHalfUp(value, 1);

  if (isZeroDecimal(rounded) && !isZeroDecimal(value)) return `< 0${DECIMAL_SEPARATOR}1`;

  const text = formatDecimal(rounded, { maxFractionDigits: 1, fractionStyle: 'trim' });

  return text.includes(DECIMAL_SEPARATOR) ? text : `${text}${DECIMAL_SEPARATOR}0`;
}

/** A backend FRACTION read as a percentage, display only: `0.104167` → `10,4`. */
const percentOf = (fraction: DecimalString) =>
  oneDecimal(multiplyDecimal(fraction, decimal('100'), 8));

/** The figure split for display: `33,1` + `tháng`, `10,4` + `%`, `1.152.000.000` + `₫`. */
export function figureParts(
  value: DecimalString,
  unit: HealthUnit,
): { value: string; unit: string } {
  switch (unit) {
    case 'MONTHS':
      return { value: oneDecimal(value), unit: 'tháng' };
    case 'FRACTION':
      return { value: percentOf(value), unit: '%' };
    case 'VND':
      return {
        value: formatDecimal(value, { maxFractionDigits: 0, fractionStyle: 'trim' }),
        unit: '₫',
      };
  }
}

export function formatFigure(value: DecimalString, unit: HealthUnit): string {
  switch (unit) {
    case 'MONTHS':
      return `${oneDecimal(value)} tháng`;
    case 'FRACTION':
      return `${percentOf(value)}%`;
    case 'VND':
      return vnd(value);
  }
}

/** A configured reference value, trimmed as configured: `3 tháng`, `35%`, `18.750.000 ₫`. */
function thresholdFigure(value: DecimalString, unit: HealthUnit): string {
  switch (unit) {
    case 'MONTHS':
      return `${months(value)} tháng`;
    case 'FRACTION':
      return formatRatio(value);
    case 'VND':
      return vnd(value);
  }
}

// ---------- indicators ----------

export const INDICATOR_NAMES: Record<IndicatorId, string> = {
  EMERGENCY_RESERVE_MONTHS: 'Số tháng dự phòng',
  DEBT_PAYMENT_BURDEN: 'Gánh nặng trả nợ định kỳ',
  FORECAST_MINIMUM_CASH_BALANCE: 'Số dư tiền thấp nhất theo dự báo',
  PASSIVE_INCOME_SHARE: 'Tỷ trọng thu nhập thụ động',
  ESSENTIAL_EXPENSE_SHARE: 'Tỷ trọng chi phí thiết yếu',
};

/** What the indicator measures, as the `Cách tính` view states it. */
export const INDICATOR_DEFINITIONS: Record<IndicatorId, string> = {
  EMERGENCY_RESERVE_MONTHS:
    'Tiền mặt, tài khoản ngân hàng và tiền gửi có kỳ hạn chia cho chi phí thiết yếu định kỳ quy về một tháng (hằng quý chia 3, hằng năm chia 12; khoản chi một lần không được tính).',
  DEBT_PAYMENT_BURDEN:
    'Khoản trả gốc và trả lãi trong kỳ chia cho tổng thu nhập của kỳ. Bản ghi Nhà ở cùng liên kết khoản vay không được cộng để tránh đếm hai lần.',
  FORECAST_MINIMUM_CASH_BALANCE:
    'Số dư tiền và tài khoản ngân hàng hiện có cộng thu dự kiến, trừ chi dự kiến theo các bản ghi định kỳ và lịch công nợ, trong ba tháng sau tháng hiện tại. Giá trị là số dư thấp nhất trên đường đi đó.',
  PASSIVE_INCOME_SHARE: 'Thu nhập có liên kết với tài sản trong kỳ chia cho tổng thu nhập của kỳ.',
  ESSENTIAL_EXPENSE_SHARE: 'Chi phí thuộc nhóm thiết yếu trong kỳ chia cho tổng chi phí của kỳ.',
};

export interface Presentation {
  label: string;
  tone: StatusTone;
}

const BAND_PRESENTATION: Record<Band, Presentation> = {
  OK: { label: 'Đang ổn', tone: 'success' },
  WATCH: { label: 'Theo dõi', tone: 'warning' },
  ATTENTION: { label: 'Cần chú ý', tone: 'error' },
  HIGH: { label: 'Cao', tone: 'info' },
  MEDIUM: { label: 'Trung bình', tone: 'info' },
  LOW: { label: 'Thấp', tone: 'info' },
};

/** The card's chip: the backend's band, or why there is none. Always text plus a shape. */
export function indicatorStatus(indicator: HealthIndicator): Presentation {
  if (indicator.availability === 'UNAVAILABLE') return { label: 'Thiếu dữ liệu', tone: 'stale' };
  if (indicator.availability === 'PARTIAL') return { label: 'Một phần', tone: 'warning' };
  if (indicator.band === null) return { label: 'Chưa xếp dải', tone: 'info' };

  return BAND_PRESENTATION[indicator.band];
}

export interface RailBand {
  band: Band;
  /** The band's word, `Đang ổn`. */
  label: string;
  /** Its printed bounds, `Từ 6 tháng`. */
  range: string;
  tone: StatusTone;
}

const pct = (value: DecimalString) => formatRatio(value);

/**
 * The three reference bands of an indicator from the configured thresholds, in the order they sit
 * on the axis. A value equal to a limit is not beyond it, so `Đến 25%` includes 25%.
 */
export function railBands(
  indicatorId: IndicatorId,
  thresholds: HealthThresholds,
  referenceVnd: DecimalString | null,
): RailBand[] {
  const band = (b: Band, range: string): RailBand => ({ band: b, range, ...BAND_PRESENTATION[b] });

  switch (indicatorId) {
    case 'EMERGENCY_RESERVE_MONTHS':
      return [
        band('ATTENTION', `Dưới ${months(thresholds.minReserveMonths)} tháng`),
        band(
          'WATCH',
          `${months(thresholds.minReserveMonths)} – dưới ${months(thresholds.reserveOkMinMonths)} tháng`,
        ),
        band('OK', `Từ ${months(thresholds.reserveOkMinMonths)} tháng`),
      ];
    case 'DEBT_PAYMENT_BURDEN':
      return [
        band('OK', `Đến ${pct(thresholds.debtBurdenOkMax)}`),
        band(
          'WATCH',
          `Trên ${pct(thresholds.debtBurdenOkMax)} – ${pct(thresholds.maxDebtPaymentBurden)}`,
        ),
        band('ATTENTION', `Trên ${pct(thresholds.maxDebtPaymentBurden)}`),
      ];
    case 'FORECAST_MINIMUM_CASH_BALANCE': {
      const reference = referenceVnd === null ? 'một tháng chi phí thiết yếu' : vnd(referenceVnd);

      return [
        band('ATTENTION', 'Dưới 0 ₫'),
        band('WATCH', `0 ₫ – dưới ${reference}`),
        band('OK', `Từ ${reference}`),
      ];
    }
    case 'PASSIVE_INCOME_SHARE':
      return [
        band('LOW', `Dưới ${pct(thresholds.passiveIncomeMediumMin)}`),
        band(
          'MEDIUM',
          `${pct(thresholds.passiveIncomeMediumMin)} – dưới ${pct(thresholds.passiveIncomeHighMin)}`,
        ),
        band('HIGH', `Từ ${pct(thresholds.passiveIncomeHighMin)}`),
      ];
    case 'ESSENTIAL_EXPENSE_SHARE':
      return [
        band('OK', `Đến ${pct(thresholds.essentialShareOkMax)}`),
        band(
          'WATCH',
          `Trên ${pct(thresholds.essentialShareOkMax)} – ${pct(thresholds.essentialShareWatchMax)}`,
        ),
        band('ATTENTION', `Trên ${pct(thresholds.essentialShareWatchMax)}`),
      ];
  }
}

export interface Completion {
  label: string;
  href: string;
}

const ADD_ASSET: Completion = { label: 'Thêm tài sản', href: '/holdings/new-asset' };
const ADD_INCOME: Completion = { label: 'Thêm bản ghi thu nhập', href: '/cash-flow/new-income' };
const ADD_EXPENSE: Completion = { label: 'Thêm bản ghi chi phí', href: '/cash-flow/new-expense' };

/** Why an input is missing, in words, and the screen that adds it. */
export function missingInput(
  reason: MissingReason,
  month: string,
): { text: string; fix: Completion } {
  const period = formatMonth(month);

  switch (reason) {
    case 'NO_LIQUID_ASSETS':
      return {
        text: 'Chưa có tiền mặt, tài khoản ngân hàng hay tiền gửi có kỳ hạn nào, nên chưa có tử số.',
        fix: ADD_ASSET,
      };
    case 'NO_RECURRING_ESSENTIAL_EXPENSES':
      return {
        text: 'Chưa có chi phí thiết yếu định kỳ nào, nên chưa có mẫu số. Hệ thống không thay mẫu số còn thiếu bằng 0.',
        fix: { label: 'Thêm chi phí định kỳ', href: '/cash-flow/new-expense' },
      };
    case 'NO_INCOME':
      return {
        text: `Chưa có bản ghi thu nhập nào trong kỳ ${period}. Mẫu số chưa tồn tại nên không hiển thị 0%.`,
        fix: ADD_INCOME,
      };
    case 'NO_EXPENSES':
      return {
        text: `Chưa có bản ghi chi phí nào trong kỳ ${period}. Mẫu số chưa tồn tại nên không hiển thị 0%.`,
        fix: ADD_EXPENSE,
      };
    case 'NO_CASH_ACCOUNTS':
      return {
        text: 'Chưa có tiền mặt hoặc tài khoản ngân hàng nào làm số dư đầu dự báo.',
        fix: ADD_ASSET,
      };
    case 'NO_LIABILITIES':
      return {
        text: 'Chưa có khoản công nợ nào được nhập.',
        fix: { label: 'Thêm công nợ', href: '/holdings/new-liability' },
      };
    case 'NO_CASH_FLOW_IN_MONTH':
      return {
        text: `Chưa có bản ghi thu hay chi nào trong kỳ ${period}.`,
        fix: ADD_INCOME,
      };
    case 'MISSING_EXCHANGE_RATE':
      return {
        text: 'Có bản ghi USD chưa quy đổi được sang VND vì chưa khai báo tỷ giá USD/VND.',
        fix: { label: 'Thiết lập tỷ giá', href: '/settings/exchange-rate' },
      };
    case 'FORECAST_INCOMPLETE':
      return {
        text: 'Dự báo ba tháng còn thiếu một bản ghi có thể bổ sung.',
        fix: { label: 'Mở dự báo ba tháng', href: FORECAST_HREF },
      };
  }
}

/** A complete figure the backend could not place in a band, and what would let it. */
export function bandGap(
  indicator: HealthIndicator,
  month: string,
): { text: string; fix: Completion } | null {
  if (indicator.availability !== 'COMPLETE' || indicator.band !== null) return null;
  if (indicator.bandNotDeterminedReason !== 'NO_RECURRING_ESSENTIAL_EXPENSES') return null;

  return {
    text: 'Chưa có chi phí thiết yếu định kỳ nào làm mốc một tháng chi phí, nên con số này chưa được xếp vào dải ngưỡng tham chiếu.',
    fix: missingInput('NO_RECURRING_ESSENTIAL_EXPENSES', month).fix,
  };
}

export const PARTIAL_IMPACT =
  'Giá trị chỉ gồm phần quy đổi được nên chưa được xếp vào dải ngưỡng, và quy tắc phụ thuộc không được đánh giá để tránh kết luận sai.';

/** The one-line reading under the value, from the backend's numerator and denominator. */
export function indicatorReading(indicator: HealthIndicator, data: FinancialHealth): string | null {
  const { numeratorVnd: num, denominatorVnd: den } = indicator;
  const period = formatMonth(data.month);

  switch (indicator.indicatorId) {
    case 'EMERGENCY_RESERVE_MONTHS':
      return num === null || den === null
        ? null
        : `Tài sản thanh khoản ${vnd(num)} trên chi phí thiết yếu định kỳ ${vnd(den)} mỗi tháng.`;
    case 'DEBT_PAYMENT_BURDEN':
      return num === null || den === null
        ? null
        : `Trả nợ định kỳ ${vnd(num)} trên tổng thu ${vnd(den)} kỳ ${period}.`;
    case 'FORECAST_MINIMUM_CASH_BALANCE':
      return indicator.observedOn === null
        ? null
        : `Thấp nhất ngày ${formatDate(indicator.observedOn)} trong ba tháng dự báo.`;
    case 'PASSIVE_INCOME_SHARE':
      return num === null || den === null
        ? null
        : `Thu nhập có liên kết tài sản ${vnd(num)} trên tổng thu ${vnd(den)} kỳ ${period}.`;
    case 'ESSENTIAL_EXPENSE_SHARE':
      return num === null || den === null
        ? null
        : `Chi phí thiết yếu ${vnd(num)} trên tổng chi ${vnd(den)} kỳ ${period}.`;
  }
}

/** `2.352.000.000 ₫ ÷ 71.000.000 ₫ = 33,1 tháng`, from the backend's own figures. */
export function formulaLine(indicator: HealthIndicator): string | null {
  if (indicator.value === null) return null;

  const result = formatFigure(indicator.value, indicator.unit);

  if (indicator.indicatorId === 'FORECAST_MINIMUM_CASH_BALANCE') {
    return indicator.observedOn === null
      ? `Số dư thấp nhất = ${result}`
      : `Số dư đầu dự báo + thu dự kiến − chi dự kiến tới ${formatDate(indicator.observedOn)} = ${result}`;
  }

  if (indicator.numeratorVnd === null || indicator.denominatorVnd === null) return null;

  return `${vnd(indicator.numeratorVnd)} ÷ ${vnd(indicator.denominatorVnd)} = ${result}`;
}

/** The screen an indicator's inputs are reported on, besides its own source records. */
export function indicatorReport(indicatorId: IndicatorId, month: string): Completion | null {
  switch (indicatorId) {
    case 'FORECAST_MINIMUM_CASH_BALANCE':
      return { label: 'Mở dự báo ba tháng', href: FORECAST_HREF };
    case 'DEBT_PAYMENT_BURDEN':
    case 'PASSIVE_INCOME_SHARE':
    case 'ESSENTIAL_EXPENSE_SHARE':
      return { label: `Mở báo cáo tháng ${formatMonth(month)}`, href: MONTH_REPORT_HREF(month) };
    case 'EMERGENCY_RESERVE_MONTHS':
      return null;
  }
}

// ---------- source records ----------

/** Cash-flow category codes in the words of the cash-flow screens. */
const CASH_FLOW_CATEGORY_LABELS: Record<string, string> = {
  SALARY: 'Lương',
  BUSINESS_INCOME: 'Thu nhập kinh doanh',
  RENTAL_INCOME: 'Thu nhập cho thuê',
  DIVIDEND: 'Cổ tức',
  DEPOSIT_INTEREST: 'Lãi tiền gửi',
  BOND_OR_FUND_INCOME: 'Thu nhập trái phiếu hoặc quỹ',
  OTHER_INCOME: 'Thu nhập khác',
  LIVING_COSTS: 'Chi phí sinh hoạt',
  HOUSING: 'Nhà ở',
  EDUCATION: 'Giáo dục',
  HEALTHCARE: 'Y tế',
  INSURANCE: 'Bảo hiểm',
  TAX_AND_FEES: 'Thuế và phí',
  DEBT_PRINCIPAL_PAYMENT: 'Thanh toán gốc công nợ',
  INTEREST_PAYMENT: 'Thanh toán lãi',
  OTHER_EXPENSE: 'Chi phí khác',
};

export function cashFlowCategoryLabel(code: string | null): string {
  return code === null ? 'Nguồn thu' : (CASH_FLOW_CATEGORY_LABELS[code] ?? code);
}

export const ROLE_LABELS: Record<SourceRole, string> = {
  NUMERATOR: 'Tử số',
  DENOMINATOR: 'Mẫu số',
  SHARE_PART: 'Phần được tính',
  SHARE_REST: 'Phần còn lại của mẫu số',
  OPENING_BALANCE: 'Số dư đầu dự báo',
  PROJECTED_INCOME: 'Thu dự kiến',
  PROJECTED_EXPENSE: 'Chi dự kiến',
  INCOME: 'Thu trong kỳ',
  EXPENSE: 'Chi trong kỳ',
  CASH_ACCOUNT: 'Tiền và tài khoản ngân hàng',
  PAYMENT_DUE: 'Kỳ thanh toán đến hạn',
  MATURITY_DUE: 'Đáo hạn',
};

const CADENCE_LABELS: Record<string, string> = {
  MONTHLY: 'Hằng tháng',
  QUARTERLY: 'Hằng quý',
  YEARLY: 'Hằng năm',
};

function sourceCategory(row: HealthSource): string {
  switch (row.sourceType) {
    case 'CASH_FLOW_ENTRY':
      return cashFlowCategoryLabel(row.category);
    case 'ASSET':
      return isAssetCategory(row.category) ? CATEGORY_LABELS[row.category] : 'Tài sản';
    case 'LIABILITY':
      return isLiabilityCategory(row.category)
        ? LIABILITY_CATEGORY_LABELS[row.category]
        : 'Công nợ';
  }
}

const KIND_LABELS: Record<HealthSource['sourceType'], string> = {
  CASH_FLOW_ENTRY: 'Dòng tiền',
  ASSET: 'Tài sản',
  LIABILITY: 'Công nợ',
};

/** A row's amount: VND as is, USD with its conversion, or why it is not converted. */
export function sourceAmount(row: HealthSource, rate: DecimalString | null): string | undefined {
  if (row.amount === null) return undefined;
  if (row.currency === 'VND') return vnd(row.amount);

  const usd = formatMoney(row.amount, 'USD');

  if (row.amountVnd === null) return `${usd} · chưa quy đổi được sang VND`;

  return rate === null
    ? `${usd} = ${vnd(row.amountVnd)}`
    : `${usd} × ${formatRateValue(rate)} = ${vnd(row.amountVnd)}`;
}

export interface SourceLine {
  title: string;
  category: string;
  value?: string;
  secondary?: string;
  date: string;
}

/** One source record as a row: what it is, which part of the figure it is, its date and amount. */
export function sourceLine(
  row: HealthSource,
  rate: DecimalString | null,
  withRole = true,
): SourceLine {
  const cadence = row.cadence === null ? null : (CADENCE_LABELS[row.cadence] ?? null);
  const date = row.date === null ? 'Chưa có ngày' : formatDate(row.date);

  return {
    title: sourceCategory(row),
    category: [withRole ? ROLE_LABELS[row.role] : null, KIND_LABELS[row.sourceType], cadence]
      .filter((part): part is string => part !== null)
      .join(' · '),
    value: sourceAmount(row, rate),
    secondary:
      row.monthlyEquivalentVnd === null || row.cadence === 'MONTHLY'
        ? undefined
        : `Quy về tháng ${vnd(row.monthlyEquivalentVnd)}`,
    date,
  };
}

// ---------- rules ----------

export const RULE_NAMES: Record<HealthRuleId, string> = {
  SPENDING_EXCEEDS_INCOME: 'Chi vượt thu',
  FORECAST_CASH_NEGATIVE: 'Dự báo dòng tiền chuyển âm',
  RESERVE_BELOW_REFERENCE: 'Dự phòng dưới ngưỡng tham chiếu',
  HIGH_DEBT_PAYMENT_BURDEN: 'Trả nợ định kỳ chiếm tỷ trọng cao',
  LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS: 'Thanh khoản có thể không đủ cho nghĩa vụ sắp tới',
  INCOME_CONCENTRATION: 'Thu nhập phụ thuộc một nguồn',
};

const TITLES: Record<HealthRuleId, { ATTENTION: string; OK: string }> = {
  SPENDING_EXCEEDS_INCOME: {
    ATTENTION: 'Chi trong kỳ đang vượt thu',
    OK: 'Thu trong kỳ không thấp hơn chi',
  },
  FORECAST_CASH_NEGATIVE: {
    ATTENTION: 'Dự báo cho thấy số dư tiền sẽ âm',
    OK: 'Dự báo ba tháng không có ngày âm',
  },
  RESERVE_BELOW_REFERENCE: {
    ATTENTION: 'Dự phòng đang dưới ngưỡng tham chiếu',
    OK: 'Dự phòng không dưới ngưỡng tham chiếu',
  },
  HIGH_DEBT_PAYMENT_BURDEN: {
    ATTENTION: 'Khoản trả nợ định kỳ đang chiếm tỷ trọng cao',
    OK: 'Khoản trả nợ định kỳ trong ngưỡng tham chiếu',
  },
  LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS: {
    ATTENTION: 'Tiền hiện có thấp hơn nghĩa vụ sắp đến hạn',
    OK: 'Tiền hiện có bao phủ nghĩa vụ sắp đến hạn',
  },
  INCOME_CONCENTRATION: {
    ATTENTION: 'Thu nhập đang phụ thuộc vào một nguồn',
    OK: 'Cơ cấu nguồn thu trong ngưỡng tham chiếu',
  },
};

export function ruleTitle(rule: HealthRule): string {
  return rule.status === 'NOT_EVALUATED'
    ? RULE_NAMES[rule.ruleId]
    : TITLES[rule.ruleId][rule.status];
}

export function ruleStatus(rule: HealthRule): Presentation {
  switch (rule.status) {
    case 'ATTENTION':
      return { label: 'Cần chú ý', tone: 'warning' };
    case 'OK':
      return { label: 'Đang ổn', tone: 'success' };
    case 'NOT_EVALUATED':
      return { label: 'Chưa đánh giá được', tone: 'info' };
  }
}

/** The short measured figure a rule tile leads with. */
export function ruleFigure(rule: HealthRule): string {
  const observed = rule.observed;

  if (observed === null) return 'Chưa đánh giá được';

  const value = formatFigure(observed.value, observed.unit);

  switch (rule.ruleId) {
    case 'SPENDING_EXCEEDS_INCOME':
      return `Dòng tiền ròng ${value}`;
    case 'FORECAST_CASH_NEGATIVE':
      return observed.date === null ? value : `${value} · ${formatDate(observed.date)}`;
    case 'HIGH_DEBT_PAYMENT_BURDEN':
      return `${value} thu nhập kỳ`;
    case 'LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS':
      return rule.threshold.value === null
        ? `Tiền hiện có ${value}`
        : `Tiền hiện có ${value} · nghĩa vụ ${vnd(rule.threshold.value)}`;
    case 'INCOME_CONCENTRATION':
      return `${cashFlowCategoryLabel(observed.subject)} · ${value}`;
    case 'RESERVE_BELOW_REFERENCE':
      return value;
  }
}

const SYSTEM_REFERENCE = 'Đây là ngưỡng tham chiếu của hệ thống, không phải tiêu chuẩn phổ quát.';

/** The rule's reference, in words, from the threshold the response carries. */
export function ruleThreshold(rule: HealthRule, data: FinancialHealth): string {
  const t = rule.threshold.value;
  const figure = t === null ? null : thresholdFigure(t, rule.threshold.unit);
  let text: string;

  switch (rule.ruleId) {
    case 'SPENDING_EXCEEDS_INCOME':
      text = 'Kích hoạt khi tổng chi trong kỳ lớn hơn tổng thu, tức dòng tiền ròng dưới 0 ₫.';
      break;
    case 'FORECAST_CASH_NEGATIVE':
      text = 'Kích hoạt khi số dư tiền dự báo ở bất kỳ ngày nào trong ba tháng tới dưới 0 ₫.';
      break;
    case 'RESERVE_BELOW_REFERENCE':
      text = `Kích hoạt khi số tháng dự phòng dưới ${figure ?? '—'}. Dải tham chiếu đầy đủ là ${months(data.thresholds.minReserveMonths)} đến ${months(data.thresholds.reserveOkMinMonths)} tháng.`;
      break;
    case 'HIGH_DEBT_PAYMENT_BURDEN':
      text = `Kích hoạt khi khoản trả nợ định kỳ vượt ${figure ?? '—'} tổng thu nhập trong kỳ.`;
      break;
    case 'LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS':
      text = `Kích hoạt khi tiền và tài khoản ngân hàng thấp hơn tổng nghĩa vụ đến hạn trong ${data.thresholds.dueWindowDays} ngày tới${figure === null ? ' (chưa tính được tổng vì có khoản USD chưa quy đổi)' : ` (${figure})`}.`;
      break;
    case 'INCOME_CONCENTRATION':
      text = `Kích hoạt khi nguồn thu lớn nhất chiếm trên ${figure ?? '—'} tổng thu nhập trong kỳ.`;
      break;
  }

  return `${text} ${SYSTEM_REFERENCE}`;
}

const NOT_EVALUATED_TEXT: Record<NotEvaluatedReason, string> = {
  INDICATOR_PARTIAL:
    'Chỉ số phụ thuộc chỉ tính được một phần. Một chỉ số ở trạng thái Một phần không kích hoạt quy tắc, để tránh kết luận sai từ dữ liệu chưa đủ.',
  INDICATOR_UNAVAILABLE: 'Chỉ số phụ thuộc chưa tính được vì thiếu dữ liệu đầu vào.',
  NO_CASH_FLOW_IN_MONTH: 'Chưa có bản ghi thu hay chi nào trong kỳ, nên chưa so sánh được.',
  NO_INCOME:
    'Chưa có bản ghi thu nhập nào trong kỳ, nên chưa xác định được cơ cấu nguồn thu. Hệ thống không coi thu nhập chưa nhập là 0 ₫.',
  NO_CASH_ACCOUNTS: 'Chưa có tiền mặt hoặc tài khoản ngân hàng nào để so với nghĩa vụ sắp tới.',
  NO_LIABILITIES: 'Chưa có khoản công nợ nào, nên chưa có nghĩa vụ đến hạn để so sánh.',
  MISSING_EXCHANGE_RATE:
    'Có bản ghi USD chưa quy đổi được sang VND vì chưa khai báo tỷ giá USD/VND.',
};

/** Quan sát: what was measured, or why nothing could be. */
export function ruleObservation(rule: HealthRule, data: FinancialHealth): string {
  const period = formatMonth(data.month);
  const observed = rule.observed;

  if (rule.status === 'NOT_EVALUATED' || observed === null) {
    return rule.notEvaluatedReason === null
      ? 'Chưa đánh giá được.'
      : NOT_EVALUATED_TEXT[rule.notEvaluatedReason];
  }

  const value = formatFigure(observed.value, observed.unit);
  const above = rule.status === 'ATTENTION';

  switch (rule.ruleId) {
    case 'SPENDING_EXCEEDS_INCOME':
      return above
        ? `Tổng chi lớn hơn tổng thu trong kỳ ${period}, dòng tiền ròng ${value}.`
        : `Tổng thu không thấp hơn tổng chi trong kỳ ${period}, dòng tiền ròng ${value}.`;
    case 'FORECAST_CASH_NEGATIVE': {
      const on = observed.date === null ? '' : ` vào ngày ${formatDate(observed.date)}`;

      return above
        ? `Theo dự báo ba tháng, số dư tiền thấp nhất là ${value}${on}, dưới 0 ₫.`
        : `Số dư tiền thấp nhất trong ba tháng dự báo là ${value}${on}, không dưới 0 ₫.`;
    }
    case 'RESERVE_BELOW_REFERENCE':
      return above
        ? `Tài sản thanh khoản tương đương ${value} chi phí thiết yếu định kỳ, dưới ngưỡng tham chiếu.`
        : `Tài sản thanh khoản tương đương ${value} chi phí thiết yếu định kỳ, không dưới ngưỡng tham chiếu.`;
    case 'HIGH_DEBT_PAYMENT_BURDEN':
      return above
        ? `Khoản trả nợ định kỳ chiếm ${value} tổng thu nhập kỳ ${period}, trên ngưỡng tham chiếu.`
        : `Khoản trả nợ định kỳ chiếm ${value} tổng thu nhập kỳ ${period}, trong ngưỡng tham chiếu.`;
    case 'LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS': {
      const due = rule.threshold.value === null ? '' : ` ${vnd(rule.threshold.value)}`;

      return above
        ? `Tiền và tài khoản ngân hàng ${value} thấp hơn tổng nghĩa vụ đến hạn trong ${data.thresholds.dueWindowDays} ngày tới${due}.`
        : `Tiền và tài khoản ngân hàng ${value} không thấp hơn tổng nghĩa vụ đến hạn trong ${data.thresholds.dueWindowDays} ngày tới${due}.`;
    }
    case 'INCOME_CONCENTRATION': {
      const source = cashFlowCategoryLabel(observed.subject);

      return above
        ? `Nguồn thu lớn nhất là ${source}, chiếm ${value} tổng thu nhập kỳ ${period}, trên ngưỡng tham chiếu.`
        : `Nguồn thu lớn nhất là ${source}, chiếm ${value} tổng thu nhập kỳ ${period}, trong ngưỡng tham chiếu.`;
    }
  }
}

const ATTENTION_ACTIONS: Record<HealthRuleId, string> = {
  SPENDING_EXCEEDS_INCOME:
    'Có thể xem lại các khoản chi lớn nhất trong kỳ và xác nhận các bản ghi định kỳ còn đúng với thực tế.',
  FORECAST_CASH_NEGATIVE:
    'Có thể kiểm tra các kỳ chi lớn trong ba tháng tới và cân nhắc nguồn tiền sẵn có trước ngày số dư xuống thấp nhất.',
  RESERVE_BELOW_REFERENCE:
    'Có thể xem lại mức tiền mặt giữ lại và các nghĩa vụ đến hạn gần nhất trước khi phân bổ thêm vào tài sản kém thanh khoản.',
  HIGH_DEBT_PAYMENT_BURDEN:
    'Có thể đối chiếu lịch trả nợ với thu nhập dự kiến của các kỳ tới và xem lại thứ tự ưu tiên thanh toán.',
  LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS:
    'Có thể kiểm tra nguồn tiền có thể chuyển sang trước ngày đến hạn gần nhất và xác nhận lịch thanh toán đã nhập.',
  INCOME_CONCENTRATION:
    'Có thể xem lại mức phụ thuộc vào nguồn thu này và đối chiếu với tỷ trọng thu nhập thụ động hiện tại.',
};

/** Hành động đề xuất. */
export function ruleAction(rule: HealthRule): string {
  switch (rule.status) {
    case 'ATTENTION':
      return ATTENTION_ACTIONS[rule.ruleId];
    case 'OK':
      return 'Chưa cần hành động. Có thể xem lại khi bản ghi hoặc kỳ báo cáo thay đổi.';
    case 'NOT_EVALUATED':
      return 'Bổ sung dữ liệu còn thiếu rồi mở lại nhận định.';
  }
}

const NOTE_MANUAL =
  'Dựa trên dữ liệu người dùng nhập thủ công và ngưỡng tham chiếu của hệ thống. Đây không phải tư vấn đầu tư.';

const NOTES: Record<HealthRuleId, string> = {
  SPENDING_EXCEEDS_INCOME: `${NOTE_MANUAL} Hệ thống không xác nhận giao dịch đã được thực hiện.`,
  FORECAST_CASH_NEGATIVE: `Dự báo chỉ dùng bản ghi định kỳ và lịch công nợ đang có. Đây là ước tính, không phải cam kết. ${NOTE_MANUAL}`,
  RESERVE_BELOW_REFERENCE: NOTE_MANUAL,
  HIGH_DEBT_PAYMENT_BURDEN: `Chỉ hai danh mục thanh toán gốc và thanh toán lãi được cộng vào. ${NOTE_MANUAL}`,
  LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS: `Ngày và số tiền do người dùng nhập thủ công. Hệ thống không xác nhận khoản nào đã được thanh toán. ${NOTE_MANUAL}`,
  INCOME_CONCENTRATION: NOTE_MANUAL,
};

export function ruleNote(rule: HealthRule): string {
  return NOTES[rule.ruleId];
}

/** The screen a rule's records are reported on, besides the records themselves. */
export function ruleReport(rule: HealthRule, month: string): Completion | null {
  switch (rule.ruleId) {
    case 'SPENDING_EXCEEDS_INCOME':
    case 'INCOME_CONCENTRATION':
      return { label: `Mở báo cáo tháng ${formatMonth(month)}`, href: MONTH_REPORT_HREF(month) };
    case 'FORECAST_CASH_NEGATIVE':
      return { label: 'Mở dự báo ba tháng', href: FORECAST_HREF };
    default:
      return null;
  }
}

/** What fixes a rule that could not be judged: the dependent indicator's own completion path. */
export function ruleFix(rule: HealthRule, data: FinancialHealth): Completion | null {
  if (rule.status !== 'NOT_EVALUATED') return null;

  const indicator =
    rule.dependsOn === null
      ? undefined
      : data.indicators.find((item) => item.indicatorId === rule.dependsOn);
  const reason =
    indicator?.unavailableReason ??
    indicator?.partialReason ??
    (rule.notEvaluatedReason === 'INDICATOR_PARTIAL' ||
    rule.notEvaluatedReason === 'INDICATOR_UNAVAILABLE' ||
    rule.notEvaluatedReason === null
      ? null
      : rule.notEvaluatedReason);

  return reason === null ? null : missingInput(reason, data.month).fix;
}

/** The order attention items are offered in: cash first, then structure. */
export const ATTENTION_PRIORITY: readonly HealthRuleId[] = [
  'LIQUIDITY_SHORT_FOR_UPCOMING_OBLIGATIONS',
  'FORECAST_CASH_NEGATIVE',
  'SPENDING_EXCEEDS_INCOME',
  'RESERVE_BELOW_REFERENCE',
  'HIGH_DEBT_PAYMENT_BURDEN',
  'INCOME_CONCENTRATION',
];

export function byPriority(rules: readonly HealthRule[]): HealthRule[] {
  return [...rules].sort(
    (a, b) => ATTENTION_PRIORITY.indexOf(a.ruleId) - ATTENTION_PRIORITY.indexOf(b.ruleId),
  );
}

export function asOfText(asOfDate: IsoDate | null): string {
  return asOfDate === null ? '' : `Dữ liệu tới ${formatDate(asOfDate)}`;
}

/** `01/01/2027 – 31/03/2027`, or `null` when either end is missing. */
export function dateRangeText(from: IsoDate | null, to: IsoDate | null): string | null {
  return from === null || to === null ? null : `${formatDate(from)} – ${formatDate(to)}`;
}

/** Whether the asked month is the month of `asOfDate`, the only month the windows line up with. */
export function isCurrentMonth(data: FinancialHealth): boolean {
  return data.asOfDate === null || data.asOfDate.startsWith(data.month);
}

/**
 * The windows that do not follow the asked month: dự phòng, the forecast and upcoming obligations
 * always count from today, so a past or future month says so instead of implying they belong to it.
 */
export function periodNote(data: FinancialHealth): string | null {
  if (isCurrentMonth(data)) return null;

  return `Thu, chi và các tỷ lệ đọc theo kỳ ${formatMonth(data.month)}. Quỹ dự phòng, dự báo ba tháng và nghĩa vụ sắp đến hạn luôn tính từ hôm nay.`;
}
