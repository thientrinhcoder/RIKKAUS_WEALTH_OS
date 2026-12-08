import type { StatusTone } from '@/components/feedback';
import { CATEGORY_LABELS as ASSET_CATEGORY_LABELS } from '@/features/assets/asset-catalog';
import { LIABILITY_CATEGORY_LABELS } from '@/features/liabilities/liability-catalog';
import { formatMoney, type DecimalString } from '@/money';
import { formatDate, type IsoDate } from '@/time';

import type {
  ExclusionReason,
  ForecastItem,
  MinimumStatus,
  SourceDirectory,
  SourceType,
} from './forecast-schema';

/**
 * The Vietnamese vocabulary of the forecast (design #78): category and cadence labels, the four
 * readings of the lowest balance, the exclusion reasons and their next actions, and the routes a
 * projected amount traces back to. The API publishes constants only.
 */

export const FORECAST_HREF = '/cash-flow/forecast';
export const CASH_FLOW_HREF = '/cash-flow';

/** The cash-flow categories of design #69, in the order the entry form lists them. */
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

export function cashFlowCategoryLabel(category: string): string {
  return CASH_FLOW_CATEGORY_LABELS[category] ?? category;
}

/** The category of any source the forecast cites, in the catalog's own words. */
export function categoryLabel(sourceType: SourceType, category: string): string {
  if (sourceType === 'LIABILITY') {
    return (LIABILITY_CATEGORY_LABELS as Record<string, string>)[category] ?? category;
  }
  if (sourceType === 'ASSET') {
    return (ASSET_CATEGORY_LABELS as Record<string, string>)[category] ?? category;
  }
  return cashFlowCategoryLabel(category);
}

const CADENCE_LABELS: Record<string, string> = {
  MONTHLY: 'Hằng tháng',
  QUARTERLY: 'Hằng quý',
  SEMIANNUAL: 'Mỗi 6 tháng',
  YEARLY: 'Hằng năm',
};

export function cadenceLabel(cadence: string | null): string {
  return cadence === null ? 'Một lần' : (CADENCE_LABELS[cadence] ?? cadence);
}

export function sourceKindLabel(sourceType: SourceType): string {
  if (sourceType === 'LIABILITY') return 'Lịch trả nợ · Công nợ';
  if (sourceType === 'ASSET') return 'Tài sản';
  return 'Bản ghi Dòng tiền';
}

/** `2027-01` → `01/2027`. */
export function formatMonth(month: string): string {
  const [year, mm] = month.split('-');
  return `${mm}/${year}`;
}

/** The record a forecast line names: its own name when the catalog was read, else its category. */
export function sourceName(
  directory: SourceDirectory,
  sourceType: SourceType,
  sourceId: string,
  category: string,
): string {
  return directory.get(sourceId)?.name ?? categoryLabel(sourceType, category);
}

/** Where the record lives. Entry routes are fixed by the epic's route contract. */
export function sourceHref(sourceType: SourceType, sourceId: string): string {
  if (sourceType === 'LIABILITY') return `/holdings/liabilities/${sourceId}`;
  if (sourceType === 'ASSET') return `/holdings/${sourceId}`;
  return `/cash-flow/entries/${sourceId}`;
}

/**
 * A forecast route that keeps the horizon the reader chose: `?from=` rides along to the month
 * detail, the assumptions and back, so every view reads the same projection.
 */
export function forecastHref(
  from: string | null,
  target: { month?: string; view?: 'assumptions' } = {},
): string {
  const params = [
    ...(from === null ? [] : [`from=${encodeURIComponent(from)}`]),
    ...(target.month === undefined ? [] : [`month=${encodeURIComponent(target.month)}`]),
    ...(target.view === undefined ? [] : [`view=${target.view}`]),
  ];
  return params.length === 0 ? FORECAST_HREF : `${FORECAST_HREF}?${params.join('&')}`;
}

/** `−18.750.000 ₫` with a true minus, `+180.000.000 ₫` for a gain. */
export function signedMoney(value: DecimalString): string {
  if (value.startsWith('-')) return `−${formatMoney(value.slice(1) as DecimalString, 'VND')}`;
  return `+${formatMoney(value, 'VND')}`;
}

/** A balance: unsigned when positive, a true minus when below zero. */
export function balanceMoney(value: DecimalString): string {
  if (value.startsWith('-')) return `−${formatMoney(value.slice(1) as DecimalString, 'VND')}`;
  return formatMoney(value, 'VND');
}

export function isNegative(value: DecimalString): boolean {
  return value.startsWith('-') && /[1-9]/.test(value);
}

/** A projected amount with the sign its direction gives it. */
export function itemMoney(item: ForecastItem): string {
  return `${item.direction === 'INCOME' ? '+' : '−'}${formatMoney(item.amountVnd, 'VND')}`;
}

export interface StatusCopy {
  label: string;
  tone: StatusTone;
}

/** The lowest-balance reading the backend judged; the client never re-judges it. */
export function minimumStatusCopy(status: MinimumStatus): StatusCopy {
  switch (status) {
    case 'ADEQUATE':
      return { label: 'Đủ đệm so với ngưỡng tham chiếu', tone: 'success' };
    case 'THIN':
      return { label: 'Đệm mỏng', tone: 'warning' };
    case 'NEGATIVE':
      return { label: 'Số dư âm', tone: 'error' };
    case 'INSUFFICIENT_DATA':
      return { label: 'Thiếu dữ liệu', tone: 'stale' };
  }
}

/** The sentence under the lowest balance. */
export function minimumExplanation(
  status: MinimumStatus,
  date: IsoDate,
  threshold: string,
): string {
  const when = formatDate(date);
  switch (status) {
    case 'ADEQUATE':
      return `Vào ${when}, số dư dự kiến vẫn từ ngưỡng tham chiếu ${threshold} trở lên.`;
    case 'THIN':
      return `Vào ${when}, số dư dự kiến xuống dưới ngưỡng tham chiếu ${threshold}. Mở tháng đó để xem các khoản chi lớn.`;
    case 'NEGATIVE':
      return `Vào ${when}, số dư dự kiến xuống dưới 0. Các kỳ rơi vào ngày này được liệt kê bên dưới.`;
    case 'INSUFFICIENT_DATA':
      return 'Chưa có tài khoản tiền mặt hoặc tài khoản ngân hàng nào, nên dự báo không có số dư đầu kỳ và chỉ đọc được dòng tiền ròng.';
  }
}

export interface ExclusionCopy {
  reason: string;
  action: { label: string; href: string } | null;
}

export function exclusionCopy(
  reason: ExclusionReason,
  sourceType: SourceType,
  sourceId: string,
): ExclusionCopy {
  const open = { label: 'Mở bản ghi', href: sourceHref(sourceType, sourceId) };
  switch (reason) {
    case 'NO_OCCURRENCE_IN_HORIZON':
      return { reason: 'Không có kỳ nào rơi vào ba tháng dự báo.', action: open };
    case 'NO_PAYMENT_SCHEDULE':
      return {
        reason:
          'Chưa có lịch thanh toán định kỳ. Dự báo không tự suy ra số tiền, nên con số thực tế có thể thấp hơn.',
        action: { label: 'Mở công nợ để nhập lịch', href: open.href },
      };
    case 'NO_NEXT_PAYMENT_DATE':
      return {
        reason: 'Chưa có ngày thanh toán tiếp theo, nên không xác định được ngày của từng kỳ.',
        action: { label: 'Mở công nợ để nhập ngày', href: open.href },
      };
    case 'NO_PAYMENT_IN_HORIZON':
      return { reason: 'Không có kỳ thanh toán nào rơi vào ba tháng dự báo.', action: open };
    case 'COVERED_BY_LINKED_ENTRIES':
      return {
        reason:
          'Đã được tính qua bản ghi định kỳ liên kết, nên lịch trả nợ không cộng thêm để nghĩa vụ chỉ đếm một lần.',
        action: open,
      };
    case 'EXCHANGE_RATE_MISSING':
      return {
        reason: 'Bản ghi bằng USD nhưng chưa khai tỷ giá USD/VND, nên chưa quy đổi được.',
        action: { label: 'Khai tỷ giá', href: '/settings/exchange-rate' },
      };
  }
}

/** Why one projected amount is there, in one sentence (design #78, `Vì sao có số này`). */
export function itemReason(item: ForecastItem, name: string, directory: SourceDirectory): string {
  const record = directory.get(item.sourceId);
  const when = formatDate(item.date);
  const shifted = item.shiftedToMonthEnd
    ? ' Ngày neo không có trong tháng này nên kỳ được dời về ngày cuối tháng.'
    : '';

  if (item.sourceType === 'LIABILITY') {
    return `Công nợ “${name}” có lịch thanh toán ${cadenceLabel(item.cadence).toLowerCase()}. Kỳ thứ ${item.sequence} tính từ ngày thanh toán tiếp theo rơi vào ${when}, trong tháng ${formatMonth(item.month)}.${shifted}`;
  }
  if (item.cadence === null) {
    return `Bản ghi một lần “${name}” áp dụng ngày ${when}, trong tháng ${formatMonth(item.month)}.`;
  }

  const start = record?.effectiveDate ? `, bắt đầu từ ${formatDate(record.effectiveDate)}` : '';
  const end =
    record === undefined
      ? ''
      : record.endDate
        ? ` và kết thúc ${formatDate(record.endDate)}`
        : ' và chưa có ngày kết thúc';

  return `Bản ghi định kỳ “${name}” lặp ${cadenceLabel(item.cadence).toLowerCase()}${start}${end}. Kỳ thứ ${item.sequence} rơi vào ${when}, trong tháng ${formatMonth(item.month)}.${shifted}`;
}
