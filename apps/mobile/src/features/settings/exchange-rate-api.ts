import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

import { useApiClient } from '@/api';
import {
  fromApiValue,
  parseVietnameseDecimal,
  RATE_LIMITS,
  readExchangeRateSettings,
  type DecimalString,
  type ExchangeRateSettings,
} from '@/money';
import { todayInProductZone, type IsoDate } from '@/time';

/**
 * `GET/PUT /api/v1/settings/exchange-rate`, and the server's one stale-rate judgement.
 *
 * All three rate fields are `null` until the user declares a rate, and the GET still answers
 * 200. The schema states that `null` explicitly; a missing member is still a mismatch.
 */
export const EXCHANGE_RATE_QUERY_KEY = ['settings', 'exchange-rate'] as const;
/** The insights resource; invalidating this prefix also refreshes any query nested under it. */
export const SNAPSHOT_INSIGHTS_QUERY_KEY = ['wealth-snapshot', 'insights'] as const;
/**
 * The rate screen parses only part of the insights response, so it caches that partial shape
 * under its own key rather than the resource's, where a full insights query would find it.
 */
const RATE_STALENESS_QUERY_KEY = [...SNAPSHOT_INSIGHTS_QUERY_KEY, 'rate-staleness'] as const;

const ExchangeRateSchema = z.object({
  baseCurrency: z.literal('VND'),
  usdToVndRate: z.number().nullable(),
  effectiveDate: z.string().nullable(),
  updatedAt: z.string().nullable(),
});

type ExchangeRatePayload = z.infer<typeof ExchangeRateSchema>;

export interface ExchangeRateView extends ExchangeRateSettings {
  baseCurrency: 'VND';
}

function toView(payload: ExchangeRatePayload): ExchangeRateView {
  return {
    baseCurrency: payload.baseCurrency,
    ...readExchangeRateSettings({
      baseCurrency: payload.baseCurrency,
      usdToVndRate: payload.usdToVndRate,
      effectiveDate: payload.effectiveDate,
      updatedAt: payload.updatedAt,
    }),
  };
}

export function useExchangeRateQuery() {
  const client = useApiClient();

  return useQuery({
    queryKey: EXCHANGE_RATE_QUERY_KEY,
    queryFn: async ({ signal }) =>
      toView(
        (
          await client.request('get', '/api/v1/settings/exchange-rate', {
            schema: ExchangeRateSchema,
            signal,
          })
        ).data,
      ),
  });
}

export interface ExchangeRateDeclaration {
  usdToVndRate: DecimalString;
  effectiveDate: IsoDate;
}

export function useUpdateExchangeRateMutation() {
  const client = useApiClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ usdToVndRate, effectiveDate }: ExchangeRateDeclaration) =>
      toView(
        (
          await client.request('put', '/api/v1/settings/exchange-rate', {
            /**
             * The contract takes the rate as a JSON number. `validateRate` admits only values a
             * double carries exactly, so this conversion loses no decimal.
             */
            body: { usdToVndRate: Number(usdToVndRate), effectiveDate },
            schema: ExchangeRateSchema,
          })
        ).data,
      ),
    onSuccess: (view) => {
      queryClient.setQueryData(EXCHANGE_RATE_QUERY_KEY, view);
      /**
       * The snapshot converts every USD asset at this rate, and the stale judgement is about the
       * rate that was just replaced: the whole `['wealth-snapshot']` prefix, insights included.
       */
      void queryClient.invalidateQueries({ queryKey: [SNAPSHOT_INSIGHTS_QUERY_KEY[0]] });
    },
  });
}

const RULE_IDS = [
  'CATEGORY_CONCENTRATION',
  'DEBT_TO_ASSET_RATIO',
  'LOW_LIQUIDITY_SHARE',
  'UPCOMING_LIABILITY_DUE',
  'STALE_VALUATION',
  'STALE_EXCHANGE_RATE',
] as const;

/** Only what the rate screen reads from the insights; the rest of the response is not parsed. */
const RateInsightsSchema = z.object({
  thresholds: z.object({ maxExchangeRateAgeDays: z.number() }),
  insights: z.array(
    z.object({
      ruleId: z.enum(RULE_IDS),
      status: z.enum(['ATTENTION', 'OK', 'UNAVAILABLE']),
    }),
  ),
});

export interface RateStaleness {
  stale: boolean;
  /** The server's configured threshold, quoted so the warning explains itself. */
  maxAgeDays: number;
}

/**
 * Whether the declared rate is out of date. The client makes no freshness judgement of its own:
 * the contract's only stale-rate rule is the `STALE_EXCHANGE_RATE` insight, judged by the server
 * against its configured threshold. Enabled only once a rate exists.
 */
export function useRateStalenessQuery(enabled: boolean) {
  const client = useApiClient();

  return useQuery({
    queryKey: RATE_STALENESS_QUERY_KEY,
    enabled,
    queryFn: async ({ signal }) =>
      (
        await client.request('get', '/api/v1/wealth-snapshot/insights', {
          schema: RateInsightsSchema,
          signal,
        })
      ).data,
    select: (data): RateStaleness => ({
      stale: data.insights.some(
        (insight) => insight.ruleId === 'STALE_EXCHANGE_RATE' && insight.status === 'ATTENTION',
      ),
      maxAgeDays: data.thresholds.maxExchangeRateAgeDays,
    }),
  });
}

export const RATE_FIELD_MESSAGES = {
  empty: 'Nhập tỷ giá để tiếp tục.',
  notPositive: 'Nhập tỷ giá hợp lệ lớn hơn 0.',
  invalid: 'Tỷ giá không hợp lệ. Ví dụ: 25.100 hoặc 25.100,5.',
  tooManyDecimals: 'Tỷ giá có tối đa 6 chữ số thập phân.',
  tooLarge: 'Tỷ giá có tối đa 13 chữ số phần nguyên.',
  tooPrecise: 'Tỷ giá có quá nhiều chữ số. Nhập tối đa 15 chữ số có nghĩa.',
  server: 'Máy chủ không nhận tỷ giá này. Nhập số lớn hơn 0, tối đa 6 chữ số thập phân.',
} as const;

export const DATE_FIELD_MESSAGES = {
  empty: 'Chọn ngày áp dụng để tiếp tục.',
  future: 'Ngày áp dụng không được sau hôm nay.',
  server: 'Máy chủ không nhận ngày này. Chọn một ngày không sau hôm nay.',
} as const;

/** Strips trailing fraction zeros so `25100,50` and `25100.5` compare as the same rate. */
function canonicalRate(value: DecimalString): string {
  return value.includes('.') ? value.replace(/0+$/, '').replace(/\.$/, '') : value;
}

/**
 * Reads the rate field (the form kit's normalized `25100,5`) into the decimal the API takes, or
 * the reason it cannot. A value whose digits a double cannot carry exactly is refused rather than
 * sent rounded.
 */
export function validateRate(
  formValue: string,
): { value: DecimalString; error?: undefined } | { error: string; value?: undefined } {
  if (formValue.trim() === '') return { error: RATE_FIELD_MESSAGES.empty };

  /** A trailing `,` is an unfinished fraction, not a malformed number. */
  const parsed = parseVietnameseDecimal(formValue.replace(/,$/, ''), RATE_LIMITS);

  if (parsed.error !== undefined) {
    switch (parsed.error) {
      case 'empty':
        return { error: RATE_FIELD_MESSAGES.empty };
      case 'too-many-decimals':
        return { error: RATE_FIELD_MESSAGES.tooManyDecimals };
      case 'too-large':
        return { error: RATE_FIELD_MESSAGES.tooLarge };
      default:
        return { error: RATE_FIELD_MESSAGES.invalid };
    }
  }

  const value = parsed.value;
  const canonical = canonicalRate(value);

  if (/^0+(\.0+)?$/.test(value)) return { error: RATE_FIELD_MESSAGES.notPositive };
  if (fromApiValue(Number(canonical)) !== canonical) {
    return { error: RATE_FIELD_MESSAGES.tooPrecise };
  }

  return { value: canonical as DecimalString };
}

export function validateEffectiveDate(
  value: string,
  today: IsoDate = todayInProductZone(),
): string | undefined {
  if (value === '') return DATE_FIELD_MESSAGES.empty;
  /** ISO dates compare correctly as strings. */
  if (value > today) return DATE_FIELD_MESSAGES.future;

  return undefined;
}
