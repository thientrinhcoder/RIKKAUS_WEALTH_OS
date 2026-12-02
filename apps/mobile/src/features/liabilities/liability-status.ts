import type { StatusTone } from '@/components/feedback';
import { daysBetween, formatDate, type IsoDate } from '@/time';

import { allowsNotApplicable } from './liability-catalog';
import type { Liability } from './liability-schema';

/**
 * The schedule cue of one liability, derived on the client from its own dates, today in
 * Asia/Ho_Chi_Minh and the system due window (`thresholds.dueWindowDays` of the insights).
 *
 * The order is what needs the user first: a maturity already past, then a payment date already
 * past, then the nearer of an approaching payment or maturity, then a missing schedule. A window
 * that is not known yet (insights loading or failed) only drops the approaching states; past dates
 * need no window.
 */
export type ScheduleState =
  | 'MATURED'
  | 'PAYMENT_OVERDUE'
  | 'PAYMENT_APPROACHING'
  | 'MATURITY_APPROACHING'
  | 'SCHEDULE_MISSING'
  | 'WINDOW_UNKNOWN'
  | 'COMPLETE';

export interface ScheduleCue {
  state: ScheduleState;
  tone: StatusTone;
  label: string;
  /** The date the cue is about, when it is about one. */
  date: IsoDate | null;
}

export const SCHEDULE_CUES: Record<ScheduleState, { tone: StatusTone; label: string }> = {
  MATURED: { tone: 'error', label: 'Đã quá ngày đáo hạn' },
  PAYMENT_OVERDUE: { tone: 'error', label: 'Ngày thanh toán đã qua' },
  PAYMENT_APPROACHING: { tone: 'warning', label: 'Sắp đến kỳ thanh toán' },
  MATURITY_APPROACHING: { tone: 'warning', label: 'Sắp đến ngày đáo hạn' },
  SCHEDULE_MISSING: { tone: 'warning', label: 'Thiếu lịch thanh toán' },
  WINDOW_UNKNOWN: { tone: 'info', label: 'Chưa kiểm tra được mốc sắp đến hạn' },
  COMPLETE: { tone: 'success', label: 'Lịch đầy đủ' },
};

function cue(state: ScheduleState, date: IsoDate | null): ScheduleCue {
  return { state, date, ...SCHEDULE_CUES[state] };
}

/**
 * A schedule is missing when a recurring payment or its next date is absent. On a credit card or a
 * guarantee an absent recurring payment reads as `Không áp dụng`, the only way the form lets the
 * user mark it, so only a missing next date counts there and only when an amount was stated.
 */
export function isScheduleMissing(liability: Liability): boolean {
  if (allowsNotApplicable(liability.category)) {
    return liability.recurringPaymentAmount !== null && liability.nextPaymentDate === null;
  }

  return liability.recurringPaymentAmount === null || liability.nextPaymentDate === null;
}

export function scheduleCue(
  liability: Liability,
  today: IsoDate,
  dueWindowDays: number | null,
): ScheduleCue {
  const { maturityDate, nextPaymentDate } = liability;

  if (maturityDate !== null && maturityDate < today) return cue('MATURED', maturityDate);
  if (nextPaymentDate !== null && nextPaymentDate < today) {
    return cue('PAYMENT_OVERDUE', nextPaymentDate);
  }

  if (dueWindowDays !== null) {
    const within = (date: IsoDate | null) =>
      date !== null && daysBetween(today, date) <= dueWindowDays;

    const payment = within(nextPaymentDate);
    const maturity = within(maturityDate);

    /** Both approach: the nearer date wins; on the same day the payment is named first. */
    if (payment && (!maturity || (nextPaymentDate as IsoDate) <= (maturityDate as IsoDate))) {
      return cue('PAYMENT_APPROACHING', nextPaymentDate);
    }
    if (maturity) return cue('MATURITY_APPROACHING', maturityDate);
  }

  if (isScheduleMissing(liability)) return cue('SCHEDULE_MISSING', null);
  /** Without the window an upcoming date cannot be cleared as "not soon", so no success chip. */
  if (dueWindowDays === null && (nextPaymentDate !== null || maturityDate !== null)) {
    return cue('WINDOW_UNKNOWN', null);
  }

  return cue('COMPLETE', null);
}

/**
 * The sentence the detail shows beside the cue: what the date is, how far, and the next step.
 * Overdue and matured copy has no accepted design yet; it is listed as a design follow-up.
 */
export function cueExplanation(cueValue: ScheduleCue, today: IsoDate): string | null {
  if (cueValue.date === null) {
    if (cueValue.state === 'SCHEDULE_MISSING') {
      return 'Chưa có khoản thanh toán định kỳ hoặc ngày thanh toán tiếp theo. Bổ sung để theo dõi mốc đến hạn.';
    }
    return cueValue.state === 'WINDOW_UNKNOWN'
      ? 'Chưa tải được ngưỡng ngày đến hạn của hệ thống. Các mốc đã qua vẫn được đánh dấu; mốc sắp tới sẽ hiển thị khi tải lại được.'
      : null;
  }

  const date = formatDate(cueValue.date);
  const days = Math.abs(daysBetween(today, cueValue.date));

  switch (cueValue.state) {
    case 'MATURED':
      return `Ngày đáo hạn ${date} đã qua ${days} ngày. Nếu khoản này đã tất toán, hãy xóa hoặc cập nhật dư nợ và ngày đáo hạn.`;
    case 'PAYMENT_OVERDUE':
      return `Ngày thanh toán ${date} đã qua ${days} ngày. Nếu đã thanh toán, hãy cập nhật ngày thanh toán tiếp theo.`;
    case 'PAYMENT_APPROACHING':
      return days === 0
        ? `Đến kỳ thanh toán hôm nay, ${date}.`
        : `Đến kỳ thanh toán sau ${days} ngày, ngày ${date}.`;
    case 'MATURITY_APPROACHING':
      return days === 0 ? `Đáo hạn hôm nay, ${date}.` : `Đáo hạn sau ${days} ngày, ngày ${date}.`;
    default:
      return null;
  }
}
