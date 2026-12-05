import type { StatusTone } from '@/components/feedback';
import { CATEGORY_LABELS, isAssetCategory } from '@/features/assets/asset-catalog';
import { formatRatio } from '@/features/dashboard/snapshot-model';
import {
  LIABILITY_CATEGORY_LABELS,
  isLiabilityCategory,
} from '@/features/liabilities/liability-catalog';
import { formatMoney, formatRateValue, type DecimalString } from '@/money';
import { formatDate, type IsoDate } from '@/time';

import type {
  InsightEvidence,
  InsightThreshold,
  RuleId,
  SnapshotInsight,
  SnapshotInsights,
  UnavailableReason,
} from './insight-schema';
import { RULE_IDS } from './insight-schema';

/**
 * The Vietnamese copy of the six rules. The backend publishes constants and figures only; every
 * sentence here is built from those figures, and every threshold is the one the response carries,
 * called `ngưỡng tham chiếu của hệ thống` (design guideline section 3.3).
 */

/** The URL segment of each rule: `/insights/liquidity`. */
export const RULE_SLUGS: Record<RuleId, string> = {
  CATEGORY_CONCENTRATION: 'concentration',
  DEBT_TO_ASSET_RATIO: 'debt-ratio',
  LOW_LIQUIDITY_SHARE: 'liquidity',
  UPCOMING_LIABILITY_DUE: 'upcoming-due',
  STALE_VALUATION: 'stale-valuation',
  STALE_EXCHANGE_RATE: 'stale-rate',
};

export function ruleIdForSlug(slug: unknown): RuleId | null {
  return RULE_IDS.find((ruleId) => RULE_SLUGS[ruleId] === slug) ?? null;
}

export const INSIGHTS_HREF = '/insights';

export function insightHref(ruleId: RuleId): string {
  return `${INSIGHTS_HREF}/${RULE_SLUGS[ruleId]}`;
}

export function insightSourceHref(ruleId: RuleId): string {
  return `${insightHref(ruleId)}/source`;
}

/**
 * The order attention items are offered in: what is due first, then the data that has gone
 * stale, then the structural shares (design #66: `kiểm tra khoản trả …, sau đó cập nhật định giá và
 * tỷ giá đã cũ`). The backend sets no priority; this order is the client's, per the contract.
 */
export const ATTENTION_PRIORITY: readonly RuleId[] = [
  'UPCOMING_LIABILITY_DUE',
  'STALE_VALUATION',
  'LOW_LIQUIDITY_SHARE',
  'DEBT_TO_ASSET_RATIO',
  'CATEGORY_CONCENTRATION',
  'STALE_EXCHANGE_RATE',
];

/** The `ATTENTION` insights in priority order. */
export function attentionInsights(data: SnapshotInsights): SnapshotInsight[] {
  return ATTENTION_PRIORITY.map((ruleId) =>
    data.insights.find((insight) => insight.ruleId === ruleId),
  ).filter((insight): insight is SnapshotInsight => insight?.status === 'ATTENTION');
}

export const RULE_NAMES: Record<RuleId, string> = {
  CATEGORY_CONCENTRATION: 'Tập trung theo nhóm tài sản',
  DEBT_TO_ASSET_RATIO: 'Công nợ trên tổng tài sản',
  LOW_LIQUIDITY_SHARE: 'Thanh khoản thấp',
  UPCOMING_LIABILITY_DUE: 'Khoản trả hoặc đáo hạn sắp tới',
  STALE_VALUATION: 'Định giá cũ',
  STALE_EXCHANGE_RATE: 'Tỷ giá USD/VND cũ',
};

const SOURCES: Record<RuleId, { name: string; kind: string }> = {
  CATEGORY_CONCENTRATION: { name: 'Danh mục tài sản và KPI Tổng tài sản', kind: 'Nguồn tài sản' },
  DEBT_TO_ASSET_RATIO: { name: 'KPI Tổng công nợ và Tổng tài sản', kind: 'Nguồn chỉ số' },
  LOW_LIQUIDITY_SHARE: {
    name: 'Nhóm thanh khoản trong danh mục tài sản',
    kind: 'Nguồn tài sản',
  },
  UPCOMING_LIABILITY_DUE: { name: 'Lịch thanh toán của công nợ', kind: 'Nguồn công nợ' },
  STALE_VALUATION: { name: 'Lịch sử định giá tài sản', kind: 'Nguồn định giá' },
  STALE_EXCHANGE_RATE: { name: 'Hồ sơ và cài đặt tỷ giá', kind: 'Nguồn tỷ giá' },
};

const NOTES: Record<RuleId, string> = {
  CATEGORY_CONCENTRATION:
    'Nhận định dựa trên dữ liệu nhập thủ công và ngưỡng tham chiếu của hệ thống. Đây không phải tư vấn đầu tư.',
  DEBT_TO_ASSET_RATIO:
    'Trạng thái hiện tại không bảo đảm mức công nợ luôn phù hợp. Ngưỡng chỉ là tham chiếu của hệ thống.',
  LOW_LIQUIDITY_SHARE:
    'Cách nhóm thanh khoản và ngưỡng là quy tắc hệ thống, không phải tiêu chuẩn phổ quát.',
  UPCOMING_LIABILITY_DUE:
    'Ngày và số tiền do người dùng nhập thủ công. Hệ thống không xác nhận giao dịch đã được thực hiện.',
  STALE_VALUATION:
    'Giá trị cũ vẫn được hiển thị kèm ngày. Cập nhật tạo bản ghi mới, không ghi đè lịch sử.',
  STALE_EXCHANGE_RATE:
    'Tỷ giá là dữ liệu người dùng nhập, không phải dữ liệu thị trường trực tiếp.',
};

const OK_ACTIONS: Record<RuleId, string> = {
  CATEGORY_CONCENTRATION: 'Tiếp tục kiểm tra khi giá trị tài sản hoặc phân bổ thay đổi.',
  DEBT_TO_ASSET_RATIO: 'Tiếp tục kiểm tra khi số dư công nợ hoặc tổng tài sản thay đổi.',
  LOW_LIQUIDITY_SHARE: 'Tiếp tục kiểm tra khi có nghĩa vụ lớn sắp đến hạn.',
  UPCOMING_LIABILITY_DUE: 'Không cần thao tác. Kiểm tra lại khi lịch thanh toán thay đổi.',
  STALE_VALUATION: 'Thêm định giá mới khi giá trị tài sản thay đổi.',
  STALE_EXCHANGE_RATE: 'Cập nhật tỷ giá khi tỷ giá thực tế thay đổi.',
};

const ATTENTION_ACTIONS: Record<RuleId, string> = {
  CATEGORY_CONCENTRATION:
    'Có thể xem lại mức tập trung và các nhu cầu thanh khoản dự kiến trước khi thay đổi phân bổ.',
  DEBT_TO_ASSET_RATIO:
    'Có thể xem lại lịch trả nợ và nguồn tiền dùng để trả trước khi phát sinh khoản vay mới.',
  LOW_LIQUIDITY_SHARE:
    'Có thể đối chiếu nguồn tiền sẵn có với nghĩa vụ sắp tới và nhu cầu dự phòng.',
  UPCOMING_LIABILITY_DUE: 'Có thể kiểm tra số dư thanh khoản và xác nhận lịch thanh toán đã nhập.',
  STALE_VALUATION: 'Có thể thêm một định giá mới để giữ nguyên lịch sử và làm mới Wealth Snapshot.',
  STALE_EXCHANGE_RATE:
    'Có thể kiểm tra và cập nhật tỷ giá trước khi dùng giá trị quy đổi cho quyết định.',
};

const OVERDUE_ACTION =
  'Có thể xác nhận khoản này đã được trả, rồi cập nhật ngày thanh toán tiếp theo hoặc ngày đáo hạn trong công nợ.';

export interface StatusPresentation {
  label: string;
  tone: StatusTone;
}

export function statusPresentation(insight: SnapshotInsight): StatusPresentation {
  switch (insight.status) {
    case 'OK':
      return { label: 'Đang ổn', tone: 'success' };
    case 'UNAVAILABLE':
      return { label: 'Chưa đánh giá được', tone: 'info' };
    case 'ATTENTION':
      if (nearestDue(insight)?.overdue === true) return { label: 'Quá hạn', tone: 'error' };

      return insight.ruleId === 'STALE_VALUATION' || insight.ruleId === 'STALE_EXCHANGE_RATE'
        ? { label: 'Dữ liệu cũ', tone: 'stale' }
        : { label: 'Cần chú ý', tone: 'warning' };
  }
}

/** `0.2` → `20%`; whole days stay whole. */
export function thresholdFigure(threshold: InsightThreshold): string {
  return threshold.unit === 'FRACTION'
    ? formatRatio(threshold.value)
    : `${Number(threshold.value)} ngày`;
}

/** The threshold as the design words it: `Dưới 20% tổng tài sản`, `Quá 30 ngày`. */
export function thresholdText(threshold: InsightThreshold): string {
  const figure = thresholdFigure(threshold);

  if (threshold.unit === 'FRACTION') {
    return threshold.comparison === 'LESS_THAN'
      ? `Dưới ${figure} tổng tài sản`
      : `Trên ${figure} tổng tài sản`;
  }

  return threshold.comparison === 'AT_MOST'
    ? `Trong ${figure} tới, kể cả mốc đã qua`
    : `Quá ${figure}`;
}

export function vnd(amount: DecimalString): string {
  return formatMoney(amount, 'VND');
}

export function assetCategoryLabel(code: string | null): string {
  return code !== null && isAssetCategory(code) ? CATEGORY_LABELS[code] : 'Tài sản';
}

function liabilityCategoryLabel(code: string | null): string {
  return code !== null && isLiabilityCategory(code) ? LIABILITY_CATEGORY_LABELS[code] : 'Công nợ';
}

/** The due row with the fewest days left, overdue rows first. */
export function nearestDue(insight: SnapshotInsight): InsightEvidence | null {
  if (insight.ruleId !== 'UPCOMING_LIABILITY_DUE') return null;

  return (
    insight.evidence
      .filter((row) => row.daysUntilDue !== null)
      .sort((a, b) => (a.daysUntilDue ?? 0) - (b.daysUntilDue ?? 0))[0] ?? null
  );
}

/** `Còn 12 ngày`, `Đến hạn hôm nay`, `Quá hạn 3 ngày`. */
export function dueCountdown(days: number): string {
  if (days === 0) return 'Đến hạn hôm nay';

  return days > 0 ? `Còn ${days} ngày` : `Quá hạn ${-days} ngày`;
}

export function dueKindLabel(row: InsightEvidence): string {
  return row.dateKind === 'MATURITY_DATE' ? 'Đáo hạn' : 'Kỳ thanh toán';
}

/**
 * A row's amount as the report reads it: VND as is, USD with its conversion, or why it is not
 * converted. `null` when the record states no amount.
 */
export function evidenceAmount(row: InsightEvidence): string | null {
  if (row.amount === null || row.currency === null) return null;
  if (row.currency === 'VND') return vnd(row.amount);

  const usd = formatMoney(row.amount, 'USD');

  if (row.amountVnd === null) return `${usd} · chưa quy đổi được sang VND`;

  return row.usdToVndRate === null
    ? `${usd} = ${vnd(row.amountVnd)}`
    : `${usd} × ${formatRateValue(row.usdToVndRate)} = ${vnd(row.amountVnd)}`;
}

function dateOf(row: InsightEvidence): string {
  return row.date === null ? 'chưa có ngày' : formatDate(row.date);
}

export interface EvidenceLine {
  title: string;
  category: string;
  value?: string;
  date: string;
}

/** One evidence row in the words of the source view. */
export function evidenceLine(row: InsightEvidence): EvidenceLine {
  const amount = evidenceAmount(row) ?? undefined;

  switch (row.sourceType) {
    case 'EXCHANGE_RATE':
      return {
        title: 'Tỷ giá USD/VND',
        category: 'Hồ sơ và cài đặt tỷ giá',
        value:
          row.usdToVndRate === null
            ? undefined
            : `1 USD = ${formatRateValue(row.usdToVndRate)} VND`,
        date: `Áp dụng từ ${dateOf(row)}${row.ageDays === null ? '' : ` · ${row.ageDays} ngày trước`}`,
      };
    case 'ASSET':
      return {
        title: row.name ?? 'Tài sản',
        category: `Tài sản · ${assetCategoryLabel(row.category)}`,
        value: amount,
        date: `Định giá ${dateOf(row)}${row.ageDays === null ? '' : ` · ${row.ageDays} ngày trước`}`,
      };
    case 'LIABILITY':
      if (row.dateKind === 'UPDATED_ON') {
        return {
          title: row.name ?? 'Công nợ',
          category: `Công nợ · ${liabilityCategoryLabel(row.category)}`,
          value: amount === undefined ? undefined : `Dư nợ ${amount}`,
          date: `Cập nhật ${dateOf(row)}`,
        };
      }

      return {
        title: row.name ?? 'Công nợ',
        category: `Công nợ · ${liabilityCategoryLabel(row.category)}`,
        value:
          amount ??
          (row.dateKind === 'NEXT_PAYMENT_DATE' ? 'Chưa nhập khoản thanh toán định kỳ' : undefined),
        date: `${dueKindLabel(row)} ${dateOf(row)}${
          row.daysUntilDue === null ? '' : ` · ${dueCountdown(row.daysUntilDue)}`
        }`,
      };
  }
}

/** Where a source row opens: the record itself, or the rate settings. */
export function evidenceHref(row: InsightEvidence): string | null {
  if (row.sourceType === 'EXCHANGE_RATE') return '/settings/exchange-rate';
  if (row.sourceId === null) return null;

  return row.sourceType === 'ASSET'
    ? `/holdings/${row.sourceId}`
    : `/holdings/liabilities/${row.sourceId}`;
}

export interface MetricSource {
  label: string;
  href: string;
  /** Which observed figure the KPI supplies. */
  part: 'numerator' | 'denominator' | 'value';
}

/** The dashboard KPIs a fraction rule divides, opened as their own calculation. */
export function metricSources(ruleId: RuleId): MetricSource[] {
  const assets: MetricSource = {
    label: 'Tổng tài sản',
    href: '/overview/metric/assets',
    part: 'denominator',
  };

  switch (ruleId) {
    case 'CATEGORY_CONCENTRATION':
      return [assets];
    case 'DEBT_TO_ASSET_RATIO':
      return [
        { label: 'Tổng công nợ', href: '/overview/metric/liabilities', part: 'numerator' },
        assets,
        { label: 'Nợ trên tài sản', href: '/overview/metric/ratio', part: 'value' },
      ];
    case 'LOW_LIQUIDITY_SHARE':
      return [
        { label: 'Tài sản thanh khoản cao', href: '/overview/metric/liquid', part: 'numerator' },
        assets,
      ];
    default:
      return [];
  }
}

function missingRateCount(insight: SnapshotInsight): number {
  return insight.evidence.filter((row) => row.sourceType !== 'EXCHANGE_RATE').length;
}

/** Why a rule could not be judged, in plain words. */
export function unavailableText(insight: SnapshotInsight): string {
  const reason: UnavailableReason = insight.unavailableReason ?? 'NO_ASSETS';

  switch (reason) {
    case 'NO_ASSETS':
      return 'Chưa có tài sản nào nên chưa tính được.';
    case 'NO_LIABILITIES':
      return 'Chưa có công nợ nào nên không có lịch trả để kiểm tra.';
    case 'NO_DUE_DATES':
      return 'Chưa công nợ nào có ngày thanh toán tiếp theo hoặc ngày đáo hạn.';
    case 'ZERO_TOTAL_ASSETS':
      return 'Tổng tài sản bằng 0 nên không chia được.';
    case 'MISSING_EXCHANGE_RATE':
      if (insight.ruleId === 'STALE_EXCHANGE_RATE') {
        return 'Chưa khai báo tỷ giá USD/VND nên chưa kiểm tra được độ mới.';
      }

      return `${missingRateCount(insight)} bản ghi USD chưa có tỷ giá nên chưa quy đổi được sang VND.`;
  }
}

/** The completion path for an unavailable rule: where the missing input is entered. */
export function unavailableFix(insight: SnapshotInsight): { label: string; href: string } {
  switch (insight.unavailableReason) {
    case 'NO_LIABILITIES':
      return { label: 'Thêm công nợ', href: '/holdings/new-liability' };
    case 'NO_DUE_DATES':
      return { label: 'Mở danh sách công nợ', href: '/holdings/liabilities' };
    case 'ZERO_TOTAL_ASSETS':
      return { label: 'Mở danh sách tài sản', href: '/holdings' };
    case 'MISSING_EXCHANGE_RATE': {
      const liability = insight.evidence.find(
        (row) => row.sourceType === 'LIABILITY' && row.sourceId !== null,
      );
      const assetNeedsRate = insight.evidence.some((row) => row.sourceType === 'ASSET');

      return liability !== undefined && !assetNeedsRate
        ? {
            label: 'Bổ sung tỷ giá công nợ',
            href: `/holdings/liabilities/${liability.sourceId}/edit`,
          }
        : { label: 'Thiết lập tỷ giá', href: '/settings/exchange-rate' };
    }
    default:
      return { label: 'Thêm tài sản', href: '/holdings/new-asset' };
  }
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

export interface InsightCopy {
  title: string;
  rule: string;
  /** The threshold in words, from the response. */
  threshold: string;
  observation: string;
  source: string;
  sourceKind: string;
  action: string;
  note: string;
}

function title(insight: SnapshotInsight): string {
  const { ruleId, status, observed } = insight;

  if (status === 'UNAVAILABLE') {
    return {
      CATEGORY_CONCENTRATION: 'Chưa đánh giá được mức tập trung tài sản',
      DEBT_TO_ASSET_RATIO: 'Chưa đánh giá được tỷ lệ công nợ',
      LOW_LIQUIDITY_SHARE: 'Chưa đánh giá được tỷ trọng thanh khoản',
      UPCOMING_LIABILITY_DUE: 'Chưa có lịch trả để kiểm tra',
      STALE_VALUATION: 'Chưa có định giá để kiểm tra',
      STALE_EXCHANGE_RATE: 'Chưa có tỷ giá USD/VND để kiểm tra',
    }[ruleId];
  }

  const attention = status === 'ATTENTION';

  switch (ruleId) {
    case 'CATEGORY_CONCENTRATION':
      return attention
        ? `Tỷ trọng ${lowerFirst(assetCategoryLabel(observed?.subject ?? null))} cần được xem lại`
        : 'Không nhóm tài sản nào vượt ngưỡng tham chiếu';
    case 'DEBT_TO_ASSET_RATIO':
      return attention
        ? 'Tỷ lệ công nợ đang vượt ngưỡng tham chiếu'
        : 'Tỷ lệ công nợ đang dưới ngưỡng tham chiếu';
    case 'LOW_LIQUIDITY_SHARE':
      return attention
        ? 'Tỷ trọng tài sản thanh khoản đang thấp'
        : 'Tỷ trọng tài sản thanh khoản đạt mức tối thiểu';
    case 'UPCOMING_LIABILITY_DUE': {
      if (!attention) return 'Chưa có khoản trả nào trong cửa sổ tham chiếu';
      const due = nearestDue(insight);
      const maturity = due?.dateKind === 'MATURITY_DATE';

      if (due?.overdue === true) {
        return maturity ? 'Một khoản vay đã qua ngày đáo hạn' : 'Một khoản thanh toán đã quá hạn';
      }
      const count = insight.evidence.length;

      if (count > 1) return `${count} khoản thanh toán hoặc đáo hạn sắp đến ngày`;

      return maturity ? 'Một khoản vay sắp đáo hạn' : 'Một khoản thanh toán sắp đến ngày';
    }
    case 'STALE_VALUATION': {
      if (!attention) return 'Định giá tài sản vẫn còn mới';
      const count = insight.evidence.length;

      return count === 1
        ? `Định giá ${insight.evidence[0].name ?? 'tài sản'} cần được cập nhật`
        : `${count} định giá cần được cập nhật`;
    }
    case 'STALE_EXCHANGE_RATE':
      return attention ? 'Tỷ giá USD/VND cần được kiểm tra' : 'Tỷ giá USD/VND vẫn còn mới';
  }
}

function fractionSentence(insight: SnapshotInsight, lead: string): string {
  const { observed } = insight;

  if (observed === null) return unavailableText(insight);
  const share = formatRatio(observed.value);

  return observed.numeratorVnd === null || observed.denominatorVnd === null
    ? `${lead} bằng ${share}.`
    : `${lead} ${vnd(observed.numeratorVnd)} trên tổng tài sản ${vnd(observed.denominatorVnd)}, tương đương ${share}.`;
}

function asOfText(asOfDate: IsoDate | null): string {
  return asOfDate === null ? 'ngày đánh giá' : `ngày đánh giá ${formatDate(asOfDate)}`;
}

function observation(insight: SnapshotInsight, asOfDate: IsoDate | null): string {
  const { observed } = insight;

  if (insight.status === 'UNAVAILABLE' || observed === null) return unavailableText(insight);

  switch (insight.ruleId) {
    case 'CATEGORY_CONCENTRATION':
      return fractionSentence(
        insight,
        `Nhóm lớn nhất, ${assetCategoryLabel(observed.subject)}, có giá trị`,
      );
    case 'DEBT_TO_ASSET_RATIO':
      return observed.numeratorVnd === null || observed.denominatorVnd === null
        ? `Công nợ trên tổng tài sản bằng ${formatRatio(observed.value)}.`
        : `Tổng công nợ ${vnd(observed.numeratorVnd)} chia cho tổng tài sản ${vnd(observed.denominatorVnd)} bằng ${formatRatio(observed.value)}.`;
    case 'LOW_LIQUIDITY_SHARE':
      return fractionSentence(insight, 'Tài sản thanh khoản cao có giá trị');
    case 'UPCOMING_LIABILITY_DUE': {
      const due = nearestDue(insight);

      if (due === null) return `Mốc gần nhất cách ${asOfText(asOfDate)} ${observed.value} ngày.`;
      const amount = evidenceAmount(due);

      return `${due.name ?? 'Công nợ'} có ${lowerFirst(dueKindLabel(due))}${
        amount === null ? '' : ` ${amount}`
      } vào ${dateOf(due)}, ${lowerFirst(dueCountdown(due.daysUntilDue ?? 0))} so với ${asOfText(asOfDate)}.`;
    }
    case 'STALE_VALUATION': {
      const oldest = insight.evidence[0];
      const date = observed.date === null ? 'chưa có ngày' : formatDate(observed.date);

      return `${oldest?.name ?? 'Tài sản cũ nhất'} có định giá gần nhất ngày ${date}, cách ${asOfText(
        asOfDate,
      )} ${observed.value} ngày.${
        insight.evidence.length > 1
          ? ` ${insight.evidence.length} tài sản có định giá cũ hơn ngưỡng.`
          : ''
      }`;
    }
    case 'STALE_EXCHANGE_RATE': {
      const rate = insight.evidence.find((row) => row.sourceType === 'EXCHANGE_RATE');
      const usdAssets = insight.evidence.filter((row) => row.sourceType === 'ASSET').length;
      const date = observed.date === null ? 'chưa có ngày' : formatDate(observed.date);

      return `Tỷ giá${
        rate?.usdToVndRate == null ? '' : ` 1 USD = ${formatRateValue(rate.usdToVndRate)} VND`
      } áp dụng từ ngày ${date}, cách ${asOfText(asOfDate)} ${observed.value} ngày${
        usdAssets > 0 ? `, đang quy đổi ${usdAssets} tài sản USD` : ''
      }.`;
    }
  }
}

function action(insight: SnapshotInsight): string {
  if (insight.status === 'UNAVAILABLE') {
    const fix = unavailableFix(insight);

    return `${fix.label} để hệ thống có dữ liệu kiểm tra quy tắc này.`;
  }
  if (insight.status === 'OK') return OK_ACTIONS[insight.ruleId];
  if (nearestDue(insight)?.overdue === true) return OVERDUE_ACTION;

  return ATTENTION_ACTIONS[insight.ruleId];
}

export function explainInsight(insight: SnapshotInsight, asOfDate: IsoDate | null): InsightCopy {
  return {
    title: title(insight),
    rule: RULE_NAMES[insight.ruleId],
    threshold: thresholdText(insight.threshold),
    observation: observation(insight, asOfDate),
    source: SOURCES[insight.ruleId].name,
    sourceKind: SOURCES[insight.ruleId].kind,
    action: action(insight),
    note: NOTES[insight.ruleId],
  };
}
