/**
 * The Vietnamese vocabulary of the goals catalog. The API publishes the seven template constants
 * and their defaults but no label (docs/api-contract-conventions.md, "One model, seven
 * templates"), so the accepted design's copy (#84) lives here and nowhere else.
 */

export const GOAL_TYPES = [
  'EMERGENCY_FUND',
  'HOME_PURCHASE',
  'EDUCATION',
  'RETIREMENT',
  'NET_WORTH_GROWTH',
  'DEBT_REDUCTION',
  'OTHER_GOAL',
] as const;

export type GoalType = (typeof GOAL_TYPES)[number];

export const AMOUNT_PREFILLS = [
  'NONE',
  'TARGET_FROM_SIX_MONTHS_OF_EXPENSES',
  'ALLOCATED_FROM_CURRENT_NET_WORTH',
  'TARGET_FROM_TOTAL_LIABILITIES',
] as const;

export type AmountPrefill = (typeof AMOUNT_PREFILLS)[number];

export const GOAL_TYPE_LABELS: Record<GoalType, string> = {
  EMERGENCY_FUND: 'Quỹ dự phòng',
  HOME_PURCHASE: 'Mua nhà',
  EDUCATION: 'Giáo dục',
  RETIREMENT: 'Hưu trí',
  NET_WORTH_GROWTH: 'Tăng trưởng tài sản ròng',
  DEBT_REDUCTION: 'Giảm nợ',
  OTHER_GOAL: 'Mục tiêu khác',
};

/** What stays the user's decision after choosing the template, from the design's picker. */
export const GOAL_TYPE_DECISIONS: Record<GoalType, string> = {
  EMERGENCY_FUND: 'Bạn vẫn tự quyết tên, số tiền chính xác, ngày đích và mức đóng góp.',
  HOME_PURCHASE: 'Bạn nhập toàn bộ số tiền và thời hạn.',
  EDUCATION: 'Bạn nhập toàn bộ số tiền và thời hạn.',
  RETIREMENT: 'Bạn nhập toàn bộ số tiền và thời hạn.',
  NET_WORTH_GROWTH: 'Bạn nhập số tiền đích và ngày đích.',
  DEBT_REDUCTION: 'Bạn chọn số tiền cần trả và mức trả mỗi tháng.',
  OTHER_GOAL: 'Bạn nhập toàn bộ.',
};

/** The basis of the amount a template suggests, before the figure itself is known. */
export const AMOUNT_PREFILL_NOTES: Record<AmountPrefill, string> = {
  NONE: 'Không điền sẵn số tiền',
  TARGET_FROM_SIX_MONTHS_OF_EXPENSES: 'Số tiền mục tiêu gợi ý bằng sáu tháng chi phí hiện tại',
  ALLOCATED_FROM_CURRENT_NET_WORTH: 'Đã phân bổ lấy từ tài sản ròng hiện tại',
  TARGET_FROM_TOTAL_LIABILITIES: 'Số tiền mục tiêu gợi ý bằng tổng dư nợ đang theo dõi',
};

export const GOAL_TYPE_OPTIONS = GOAL_TYPES.map((value) => ({
  value,
  label: GOAL_TYPE_LABELS[value],
}));

export function isGoalType(value: unknown): value is GoalType {
  return typeof value === 'string' && (GOAL_TYPES as readonly string[]).includes(value);
}

/** The list orders `GET /api/v1/goals` accepts, nearest target date first by default. */
export const GOAL_SORTS = ['targetDate', '-targetDate', 'name', '-name'] as const;

export type GoalSort = (typeof GOAL_SORTS)[number];

export const GOAL_SORT_LABELS: Record<GoalSort, string> = {
  targetDate: 'Ngày đích gần nhất',
  '-targetDate': 'Ngày đích xa nhất',
  name: 'Tên A–Z',
  '-name': 'Tên Z–A',
};

/** How the count line describes the order the list is in. */
export const GOAL_SORT_PHRASES: Record<GoalSort, string> = {
  targetDate: 'gần ngày đích nhất ở trên',
  '-targetDate': 'xa ngày đích nhất ở trên',
  name: 'xếp theo tên A–Z',
  '-name': 'xếp theo tên Z–A',
};

export function isGoalSort(value: unknown): value is GoalSort {
  return typeof value === 'string' && (GOAL_SORTS as readonly string[]).includes(value);
}
