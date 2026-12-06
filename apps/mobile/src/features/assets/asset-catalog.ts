/**
 * The Vietnamese vocabulary of the asset catalog: the eleven stored categories, the five display
 * groups the accepted design (#51) arranges them in, and the liquidity and currency choices.
 *
 * The API publishes constants only and leaves the copy to the client, so this is the one place the
 * labels live. Groups are presentation: every category belongs to exactly one group, so the group
 * subtotals add up to the catalog total.
 */

export const ASSET_CATEGORIES = [
  'CASH',
  'BANK_ACCOUNT',
  'TERM_DEPOSIT',
  'LISTED_SECURITIES',
  'BOND',
  'INVESTMENT_FUND',
  'REAL_ESTATE',
  'PRIVATE_BUSINESS_EQUITY',
  'VEHICLE_OR_VALUABLE_ASSET',
  'COLLECTIBLE',
  'OTHER_ASSET',
] as const;

export type AssetCategory = (typeof ASSET_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<AssetCategory, string> = {
  CASH: 'Tiền mặt',
  BANK_ACCOUNT: 'Tài khoản ngân hàng',
  TERM_DEPOSIT: 'Tiền gửi có kỳ hạn',
  LISTED_SECURITIES: 'Chứng khoán niêm yết',
  BOND: 'Trái phiếu',
  INVESTMENT_FUND: 'Quỹ đầu tư',
  REAL_ESTATE: 'Bất động sản',
  PRIVATE_BUSINESS_EQUITY: 'Vốn góp doanh nghiệp tư nhân',
  VEHICLE_OR_VALUABLE_ASSET: 'Phương tiện hoặc tài sản có giá trị',
  COLLECTIBLE: 'Đồ sưu tầm',
  OTHER_ASSET: 'Tài sản khác',
};

/** One example per category, shown under the choice in the category picker. */
export const CATEGORY_EXAMPLES: Record<AssetCategory, string> = {
  CASH: 'Ví dụ: tiền mặt dự phòng tại nhà',
  BANK_ACCOUNT: 'Ví dụ: tài khoản thanh toán, tài khoản USD',
  TERM_DEPOSIT: 'Ví dụ: tiền gửi 12 tháng',
  LISTED_SECURITIES: 'Ví dụ: danh mục cổ phiếu HOSE',
  BOND: 'Ví dụ: trái phiếu Chính phủ Việt Nam',
  INVESTMENT_FUND: 'Ví dụ: quỹ mở cổ phiếu',
  REAL_ESTATE: 'Ví dụ: căn hộ, đất nền',
  PRIVATE_BUSINESS_EQUITY: 'Ví dụ: vốn góp công ty gia đình',
  VEHICLE_OR_VALUABLE_ASSET: 'Ví dụ: ô tô, vàng miếng',
  COLLECTIBLE: 'Ví dụ: đồng hồ cơ, tranh',
  OTHER_ASSET: 'Ví dụ: khoản đặt cọc mặt bằng',
};

export interface AssetGroup {
  key: string;
  label: string;
  categories: readonly AssetCategory[];
}

export const ASSET_GROUPS: readonly AssetGroup[] = [
  {
    key: 'cash-equivalents',
    label: 'Tiền và tương đương tiền',
    categories: ['CASH', 'BANK_ACCOUNT', 'TERM_DEPOSIT'],
  },
  {
    key: 'financial-investments',
    label: 'Đầu tư tài chính',
    categories: ['LISTED_SECURITIES', 'BOND', 'INVESTMENT_FUND'],
  },
  { key: 'real-estate', label: 'Bất động sản', categories: ['REAL_ESTATE'] },
  { key: 'private-investments', label: 'Đầu tư tư nhân', categories: ['PRIVATE_BUSINESS_EQUITY'] },
  {
    key: 'personal-other',
    label: 'Tài sản cá nhân và khác',
    categories: ['VEHICLE_OR_VALUABLE_ASSET', 'COLLECTIBLE', 'OTHER_ASSET'],
  },
];

export function groupOf(category: AssetCategory): AssetGroup {
  const group = ASSET_GROUPS.find((candidate) => candidate.categories.includes(category));

  if (group === undefined) {
    throw new Error(`Category ${category} has no display group`);
  }

  return group;
}

export function isAssetCategory(value: unknown): value is AssetCategory {
  return typeof value === 'string' && (ASSET_CATEGORIES as readonly string[]).includes(value);
}

export const LIQUIDITIES = ['HIGH', 'MEDIUM', 'LOW'] as const;

export type Liquidity = (typeof LIQUIDITIES)[number];

export const LIQUIDITY_LABELS: Record<Liquidity, string> = {
  HIGH: 'Cao',
  MEDIUM: 'Trung bình',
  LOW: 'Thấp',
};

export const LIQUIDITY_DESCRIPTIONS: Record<Liquidity, string> = {
  HIGH: 'Dễ tiếp cận hoặc chuyển đổi.',
  MEDIUM: 'Cần thêm điều kiện hoặc quy trình.',
  LOW: 'Không phù hợp cho nhu cầu tiền gần.',
};

export const LIQUIDITY_OPTIONS = LIQUIDITIES.map((value) => ({
  value,
  label: `${LIQUIDITY_LABELS[value]} — ${LIQUIDITY_DESCRIPTIONS[value]}`,
}));

export const CURRENCY_OPTIONS = [
  { value: 'VND', label: 'VND' },
  { value: 'USD', label: 'USD' },
] as const;

export const ASSET_SORTS = ['-valuationDate', 'valuationDate', 'name', '-name'] as const;

export type AssetSort = (typeof ASSET_SORTS)[number];

export const SORT_LABELS: Record<AssetSort, string> = {
  '-valuationDate': 'Ngày định giá mới nhất',
  valuationDate: 'Ngày định giá cũ nhất',
  name: 'Tên A–Z',
  '-name': 'Tên Z–A',
};

/** Labels for the record kinds a deletion can touch, as the deletion-impact body names them. */
export const LINKED_RECORD_LABELS = {
  ASSET_VALUATION: 'bản ghi định giá',
  LIABILITY: 'khoản nợ',
  CASH_FLOW_ENTRY: 'khoản dòng tiền',
} as const;

/**
 * The optional, category-specific details of the accepted design (#54). Every one is entered by
 * hand and none is used to compute the current value, a yield, interest or a gain.
 */
export const DETAIL_FIELDS = [
  'symbol',
  'quantity',
  'costPerUnit',
  'currentPricePerUnit',
  'interestRate',
  'termMonths',
  'maturityDate',
] as const;

export type DetailField = (typeof DETAIL_FIELDS)[number];

/**
 * Which details each category offers. A field appears only where it is useful; it is optional
 * wherever it appears. The API accepts a superset (it also takes instrument details on
 * `OTHER_ASSET`, and a quantity on any category), so an off-matrix value stored earlier is still
 * shown and kept rather than hidden: see `visibleDetailFields`.
 */
export const CATEGORY_DETAIL_FIELDS: Record<AssetCategory, readonly DetailField[]> = {
  CASH: [],
  BANK_ACCOUNT: [],
  /** The term and maturity answer "thời gian gửi"; the API accepts them on a term deposit only. */
  TERM_DEPOSIT: ['interestRate', 'termMonths', 'maturityDate'],
  LISTED_SECURITIES: ['symbol', 'quantity', 'costPerUnit', 'currentPricePerUnit'],
  BOND: ['symbol', 'quantity', 'costPerUnit', 'currentPricePerUnit', 'interestRate'],
  /** A fund's expected return belongs in the notes; the API refuses a rate on a fund. */
  INVESTMENT_FUND: ['symbol', 'quantity', 'costPerUnit', 'currentPricePerUnit'],
  REAL_ESTATE: [],
  PRIVATE_BUSINESS_EQUITY: [],
  VEHICLE_OR_VALUABLE_ASSET: [],
  COLLECTIBLE: [],
  OTHER_ASSET: [],
};

/** Why a category shows no detail fields, in the design's words. */
export const CATEGORY_DETAIL_OMISSION: Partial<Record<AssetCategory, string>> = {
  CASH: 'Thông tin chung đã đủ cho tiền mặt.',
  BANK_ACCOUNT: 'Thông tin chung đã đủ cho tài khoản ngân hàng trong MVP 1A.',
  REAL_ESTATE: 'Không dùng đơn giá công cụ cho ước tính bất động sản.',
  PRIVATE_BUSINESS_EQUITY: 'Không ngụ ý vốn góp tư nhân được định giá như chứng khoán.',
  VEHICLE_OR_VALUABLE_ASSET: 'Thông tin chung đã đủ cho phương tiện hoặc tài sản có giá trị.',
  COLLECTIBLE: 'Không ngụ ý có nguồn giá thị trường cho đồ sưu tầm.',
  OTHER_ASSET: 'Loại chung mặc định giữ biểu mẫu ngắn gọn.',
};

/** The optional common fields of the asset form, under "Thông tin tùy chọn". */
export const OPTIONAL_FIELDS = ['purchaseValue', 'purchaseDate', 'institution', 'notes'] as const;

export type OptionalField = (typeof OPTIONAL_FIELDS)[number];

const OWNED_WITH_PROVIDER: readonly OptionalField[] = OPTIONAL_FIELDS;
const OWNED_DIRECTLY: readonly OptionalField[] = ['purchaseValue', 'purchaseDate', 'notes'];

/**
 * Which optional common fields each category offers. The API accepts all of them on every category,
 * so, as with the details, a value stored off the matrix is still shown: see `visibleOptionalFields`.
 * A purchase price means nothing for cash, and a bank account's balance has no purchase; an asset
 * held directly (a flat, a car, a company stake) has no institution keeping it.
 */
export const CATEGORY_OPTIONAL_FIELDS: Record<AssetCategory, readonly OptionalField[]> = {
  CASH: ['notes'],
  BANK_ACCOUNT: ['institution', 'notes'],
  TERM_DEPOSIT: OWNED_WITH_PROVIDER,
  LISTED_SECURITIES: OWNED_WITH_PROVIDER,
  BOND: OWNED_WITH_PROVIDER,
  INVESTMENT_FUND: OWNED_WITH_PROVIDER,
  REAL_ESTATE: OWNED_DIRECTLY,
  PRIVATE_BUSINESS_EQUITY: OWNED_DIRECTLY,
  VEHICLE_OR_VALUABLE_ASSET: OWNED_DIRECTLY,
  COLLECTIBLE: OWNED_WITH_PROVIDER,
  OTHER_ASSET: OWNED_WITH_PROVIDER,
};

/** The optional common fields to show: the category's matrix plus any field holding a value. */
export function visibleOptionalFields(
  category: AssetCategory,
  hasValue: (field: OptionalField) => boolean,
): OptionalField[] {
  const offered = CATEGORY_OPTIONAL_FIELDS[category];

  return OPTIONAL_FIELDS.filter((field) => offered.includes(field) || hasValue(field));
}

/**
 * The details to show for a category: its matrix fields, plus any other field that already holds a
 * value, so a stored value is never invisible on screen while a `PUT` keeps sending it.
 */
export function visibleDetailFields(
  category: AssetCategory,
  hasValue: (field: DetailField) => boolean,
): DetailField[] {
  const offered = CATEGORY_DETAIL_FIELDS[category];

  return DETAIL_FIELDS.filter((field) => offered.includes(field) || hasValue(field));
}
