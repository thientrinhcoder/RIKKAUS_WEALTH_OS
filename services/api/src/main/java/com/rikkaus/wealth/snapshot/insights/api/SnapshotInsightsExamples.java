package com.rikkaus.wealth.snapshot.insights.api;

/**
 * OpenAPI examples for the insights route.
 *
 * <p>Each is a body the running application returned on 29/11/2026 for a user seeded during manual
 * verification, unchanged apart from line breaks, so the published contract shows real output rather
 * than a hand-written approximation of it.
 */
final class SnapshotInsightsExamples {

    /**
     * The design guideline fixture: 12.002.000.000 ₫ of assets, 7.500.000.000 ₫ of it one apartment valued
     * 48 days ago and 1.850.000.000 ₫ of it liquid (15,4 %, below the 20 % minimum), 1.532.000.000 ₫ of
     * debt, a mortgage payment in 12 days and a rate declared on 12/09/2026.
     */
    static final String FIXTURE =
            """
            {
              "asOfDate": "2026-11-29",
              "timeZone": "Asia/Ho_Chi_Minh",
              "complete": true,
              "thresholds": {"maxCategoryShare":0.500000,"maxDebtToAssetRatio":0.400000,"minLiquidShare":0.200000,"dueWindowDays":30,"maxValuationAgeDays":30,"maxExchangeRateAgeDays":5},
              "insights": [
                {"ruleId":"CATEGORY_CONCENTRATION","status":"ATTENTION","observed":{"value":0.624896,"unit":"FRACTION","subject":"REAL_ESTATE","numeratorVnd":7500000000.00,"denominatorVnd":12002000000.00,"date":null},"threshold":{"comparison":"GREATER_THAN","value":0.500000,"unit":"FRACTION"},"evidence":[{"sourceType":"ASSET","sourceId":"bf0b8e7c-fcfb-4eae-bbca-c7104e3effef","name":"Căn hộ Thảo Điền","category":"REAL_ESTATE","liquidity":"LOW","dateKind":"VALUATION_DATE","date":"2026-10-12","ageDays":48,"daysUntilDue":null,"overdue":null,"amount":7500000000.00,"currency":"VND","amountVnd":7500000000.00,"usdToVndRate":null}],"unavailableReason":null},
                {"ruleId":"DEBT_TO_ASSET_RATIO","status":"OK","observed":{"value":0.127645,"unit":"FRACTION","subject":null,"numeratorVnd":1532000000.00,"denominatorVnd":12002000000.00,"date":null},"threshold":{"comparison":"GREATER_THAN","value":0.400000,"unit":"FRACTION"},"evidence":[{"sourceType":"LIABILITY","sourceId":"8cc5d9fd-437e-40ca-ae98-69798019350c","name":"Khoản vay mua căn hộ","category":"BANK_LOAN","liquidity":null,"dateKind":"UPDATED_ON","date":"2026-11-29","ageDays":0,"daysUntilDue":null,"overdue":null,"amount":1500000000.00,"currency":"VND","amountVnd":1500000000.00,"usdToVndRate":null},{"sourceType":"LIABILITY","sourceId":"924467c1-f58f-40c2-82a1-574d2d03775f","name":"Dư nợ thẻ tín dụng","category":"CREDIT_CARD_BALANCE","liquidity":null,"dateKind":"UPDATED_ON","date":"2026-11-29","ageDays":0,"daysUntilDue":null,"overdue":null,"amount":32000000.00,"currency":"VND","amountVnd":32000000.00,"usdToVndRate":null}],"unavailableReason":null},
                {"ruleId":"LOW_LIQUIDITY_SHARE","status":"ATTENTION","observed":{"value":0.154141,"unit":"FRACTION","subject":null,"numeratorVnd":1850000000.00,"denominatorVnd":12002000000.00,"date":null},"threshold":{"comparison":"LESS_THAN","value":0.200000,"unit":"FRACTION"},"evidence":[{"sourceType":"ASSET","sourceId":"081cb58e-1456-47f5-8162-b046427609c0","name":"Tiền gửi kỳ hạn 12 tháng","category":"TERM_DEPOSIT","liquidity":"HIGH","dateKind":"VALUATION_DATE","date":"2026-11-23","ageDays":6,"daysUntilDue":null,"overdue":null,"amount":1200000000.00,"currency":"VND","amountVnd":1200000000.00,"usdToVndRate":null},{"sourceType":"ASSET","sourceId":"42d4f350-3192-4487-b130-9b3776f69491","name":"Tài khoản thanh toán Vietcombank","category":"BANK_ACCOUNT","liquidity":"HIGH","dateKind":"VALUATION_DATE","date":"2026-11-27","ageDays":2,"daysUntilDue":null,"overdue":null,"amount":650000000.00,"currency":"VND","amountVnd":650000000.00,"usdToVndRate":null}],"unavailableReason":null},
                {"ruleId":"UPCOMING_LIABILITY_DUE","status":"ATTENTION","observed":{"value":12,"unit":"DAYS","subject":null,"numeratorVnd":null,"denominatorVnd":null,"date":"2026-12-11"},"threshold":{"comparison":"AT_MOST","value":30,"unit":"DAYS"},"evidence":[{"sourceType":"LIABILITY","sourceId":"8cc5d9fd-437e-40ca-ae98-69798019350c","name":"Khoản vay mua căn hộ","category":"BANK_LOAN","liquidity":null,"dateKind":"NEXT_PAYMENT_DATE","date":"2026-12-11","ageDays":null,"daysUntilDue":12,"overdue":false,"amount":18750000.00,"currency":"VND","amountVnd":18750000.00,"usdToVndRate":null}],"unavailableReason":null},
                {"ruleId":"STALE_VALUATION","status":"ATTENTION","observed":{"value":48,"unit":"DAYS","subject":null,"numeratorVnd":null,"denominatorVnd":null,"date":"2026-10-12"},"threshold":{"comparison":"GREATER_THAN","value":30,"unit":"DAYS"},"evidence":[{"sourceType":"ASSET","sourceId":"bf0b8e7c-fcfb-4eae-bbca-c7104e3effef","name":"Căn hộ Thảo Điền","category":"REAL_ESTATE","liquidity":"LOW","dateKind":"VALUATION_DATE","date":"2026-10-12","ageDays":48,"daysUntilDue":null,"overdue":null,"amount":7500000000.00,"currency":"VND","amountVnd":7500000000.00,"usdToVndRate":null}],"unavailableReason":null},
                {"ruleId":"STALE_EXCHANGE_RATE","status":"ATTENTION","observed":{"value":78,"unit":"DAYS","subject":null,"numeratorVnd":null,"denominatorVnd":null,"date":"2026-09-12"},"threshold":{"comparison":"GREATER_THAN","value":5,"unit":"DAYS"},"evidence":[{"sourceType":"EXCHANGE_RATE","sourceId":null,"name":null,"category":null,"liquidity":null,"dateKind":"RATE_EFFECTIVE_DATE","date":"2026-09-12","ageDays":78,"daysUntilDue":null,"overdue":null,"amount":null,"currency":null,"amountVnd":null,"usdToVndRate":25100.000000},{"sourceType":"ASSET","sourceId":"b5c86fa9-5109-4ba5-b6fe-d90556ebf54d","name":"Tiền gửi USD","category":"BANK_ACCOUNT","liquidity":"MEDIUM","dateKind":"VALUATION_DATE","date":"2026-11-24","ageDays":5,"daysUntilDue":null,"overdue":null,"amount":20000.00,"currency":"USD","amountVnd":502000000.00,"usdToVndRate":null}],"unavailableReason":null}
              ]
            }
            """;

    /**
     * 148.000.000 ₫ in cash, a 20.000 USD account and a 5.000 USD loan entered at 25.100 ₫, before any
     * settings rate is declared: the account cannot be converted, the loan converts at its own rate.
     */
    static final String MISSING_RATE =
            """
            {
              "asOfDate": "2026-11-29",
              "timeZone": "Asia/Ho_Chi_Minh",
              "complete": false,
              "thresholds": {"maxCategoryShare":0.500000,"maxDebtToAssetRatio":0.400000,"minLiquidShare":0.200000,"dueWindowDays":30,"maxValuationAgeDays":30,"maxExchangeRateAgeDays":5},
              "insights": [
                {"ruleId":"CATEGORY_CONCENTRATION","status":"UNAVAILABLE","observed":null,"threshold":{"comparison":"GREATER_THAN","value":0.500000,"unit":"FRACTION"},"evidence":[{"sourceType":"ASSET","sourceId":"d8c8cdb5-bb39-4121-a3bb-065f640064f1","name":"Tiền gửi USD","category":"BANK_ACCOUNT","liquidity":"HIGH","dateKind":"VALUATION_DATE","date":"2026-11-27","ageDays":2,"daysUntilDue":null,"overdue":null,"amount":20000.00,"currency":"USD","amountVnd":null,"usdToVndRate":null}],"unavailableReason":"MISSING_EXCHANGE_RATE"},
                {"ruleId":"DEBT_TO_ASSET_RATIO","status":"UNAVAILABLE","observed":null,"threshold":{"comparison":"GREATER_THAN","value":0.400000,"unit":"FRACTION"},"evidence":[{"sourceType":"ASSET","sourceId":"d8c8cdb5-bb39-4121-a3bb-065f640064f1","name":"Tiền gửi USD","category":"BANK_ACCOUNT","liquidity":"HIGH","dateKind":"VALUATION_DATE","date":"2026-11-27","ageDays":2,"daysUntilDue":null,"overdue":null,"amount":20000.00,"currency":"USD","amountVnd":null,"usdToVndRate":null},{"sourceType":"LIABILITY","sourceId":"51b511fb-99cd-432d-96a9-cd8b098cd4fb","name":"Khoản vay USD","category":"PERSONAL_LOAN","liquidity":null,"dateKind":"UPDATED_ON","date":"2026-11-29","ageDays":0,"daysUntilDue":null,"overdue":null,"amount":5000.00,"currency":"USD","amountVnd":null,"usdToVndRate":null}],"unavailableReason":"MISSING_EXCHANGE_RATE"},
                {"ruleId":"LOW_LIQUIDITY_SHARE","status":"UNAVAILABLE","observed":null,"threshold":{"comparison":"LESS_THAN","value":0.200000,"unit":"FRACTION"},"evidence":[{"sourceType":"ASSET","sourceId":"d8c8cdb5-bb39-4121-a3bb-065f640064f1","name":"Tiền gửi USD","category":"BANK_ACCOUNT","liquidity":"HIGH","dateKind":"VALUATION_DATE","date":"2026-11-27","ageDays":2,"daysUntilDue":null,"overdue":null,"amount":20000.00,"currency":"USD","amountVnd":null,"usdToVndRate":null}],"unavailableReason":"MISSING_EXCHANGE_RATE"},
                {"ruleId":"UPCOMING_LIABILITY_DUE","status":"ATTENTION","observed":{"value":20,"unit":"DAYS","subject":null,"numeratorVnd":null,"denominatorVnd":null,"date":"2026-12-19"},"threshold":{"comparison":"AT_MOST","value":30,"unit":"DAYS"},"evidence":[{"sourceType":"LIABILITY","sourceId":"51b511fb-99cd-432d-96a9-cd8b098cd4fb","name":"Khoản vay USD","category":"PERSONAL_LOAN","liquidity":null,"dateKind":"NEXT_PAYMENT_DATE","date":"2026-12-19","ageDays":null,"daysUntilDue":20,"overdue":false,"amount":500.00,"currency":"USD","amountVnd":null,"usdToVndRate":null}],"unavailableReason":null},
                {"ruleId":"STALE_VALUATION","status":"OK","observed":{"value":2,"unit":"DAYS","subject":null,"numeratorVnd":null,"denominatorVnd":null,"date":"2026-11-27"},"threshold":{"comparison":"GREATER_THAN","value":30,"unit":"DAYS"},"evidence":[{"sourceType":"ASSET","sourceId":"d8c8cdb5-bb39-4121-a3bb-065f640064f1","name":"Tiền gửi USD","category":"BANK_ACCOUNT","liquidity":"HIGH","dateKind":"VALUATION_DATE","date":"2026-11-27","ageDays":2,"daysUntilDue":null,"overdue":null,"amount":20000.00,"currency":"USD","amountVnd":null,"usdToVndRate":null}],"unavailableReason":null},
                {"ruleId":"STALE_EXCHANGE_RATE","status":"UNAVAILABLE","observed":null,"threshold":{"comparison":"GREATER_THAN","value":5,"unit":"DAYS"},"evidence":[{"sourceType":"ASSET","sourceId":"d8c8cdb5-bb39-4121-a3bb-065f640064f1","name":"Tiền gửi USD","category":"BANK_ACCOUNT","liquidity":"HIGH","dateKind":"VALUATION_DATE","date":"2026-11-27","ageDays":2,"daysUntilDue":null,"overdue":null,"amount":20000.00,"currency":"USD","amountVnd":null,"usdToVndRate":null},{"sourceType":"LIABILITY","sourceId":"51b511fb-99cd-432d-96a9-cd8b098cd4fb","name":"Khoản vay USD","category":"PERSONAL_LOAN","liquidity":null,"dateKind":"UPDATED_ON","date":"2026-11-29","ageDays":0,"daysUntilDue":null,"overdue":null,"amount":5000.00,"currency":"USD","amountVnd":null,"usdToVndRate":null}],"unavailableReason":"MISSING_EXCHANGE_RATE"}
              ]
            }
            """;

    /** A user who has recorded nothing yet. */
    static final String EMPTY =
            """
            {
              "asOfDate": "2026-11-29",
              "timeZone": "Asia/Ho_Chi_Minh",
              "complete": true,
              "thresholds": {"maxCategoryShare":0.500000,"maxDebtToAssetRatio":0.400000,"minLiquidShare":0.200000,"dueWindowDays":30,"maxValuationAgeDays":30,"maxExchangeRateAgeDays":5},
              "insights": [
                {"ruleId":"CATEGORY_CONCENTRATION","status":"UNAVAILABLE","observed":null,"threshold":{"comparison":"GREATER_THAN","value":0.500000,"unit":"FRACTION"},"evidence":[],"unavailableReason":"NO_ASSETS"},
                {"ruleId":"DEBT_TO_ASSET_RATIO","status":"UNAVAILABLE","observed":null,"threshold":{"comparison":"GREATER_THAN","value":0.400000,"unit":"FRACTION"},"evidence":[],"unavailableReason":"NO_ASSETS"},
                {"ruleId":"LOW_LIQUIDITY_SHARE","status":"UNAVAILABLE","observed":null,"threshold":{"comparison":"LESS_THAN","value":0.200000,"unit":"FRACTION"},"evidence":[],"unavailableReason":"NO_ASSETS"},
                {"ruleId":"UPCOMING_LIABILITY_DUE","status":"UNAVAILABLE","observed":null,"threshold":{"comparison":"AT_MOST","value":30,"unit":"DAYS"},"evidence":[],"unavailableReason":"NO_LIABILITIES"},
                {"ruleId":"STALE_VALUATION","status":"UNAVAILABLE","observed":null,"threshold":{"comparison":"GREATER_THAN","value":30,"unit":"DAYS"},"evidence":[],"unavailableReason":"NO_ASSETS"},
                {"ruleId":"STALE_EXCHANGE_RATE","status":"UNAVAILABLE","observed":null,"threshold":{"comparison":"GREATER_THAN","value":5,"unit":"DAYS"},"evidence":[],"unavailableReason":"MISSING_EXCHANGE_RATE"}
              ]
            }
            """;

    private SnapshotInsightsExamples() {}
}
