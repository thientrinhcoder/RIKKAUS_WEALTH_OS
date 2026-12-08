# Manual verification — positive amounts, the liquid-share rule and published nullability

Run on 29/11/2026 (Asia/Saigon) against the packaged API (`--spring.profiles.active=local`, port 8082)
backed by a dedicated database `rikkaus_be_hygiene` in the local compose container
`rikkaus_wealth_os-postgres-1`. Every record was created through the public API with the development
sign-in; the advisor accounts were seeded by the advisor's own manual-verification setup script, with its
one SQL statement pointed at `rikkaus_be_hygiene`. The shared `rikkaus` database was not touched.

**Result: every scenario passed on the final commit.** There were three runs, and before each one the
database was dumped, dropped and recreated empty.
1. The first run validated the implementation.
2. A code review of PR #184 led to four fixes, listed under "Review fixes" below, and the second run
   followed those fixes.
3. The liability USD-rate PR #183 merged into main first. The branch was rebased onto `2319566`, and the
   new liability `usdToVndRate`/`rateEffectiveDate` response members were annotated `@Nullable`. The
   contract, the FE types and the examples were regenerated from code. The third run then migrated the
   database through V16.

The third run passes 23 of 23 checks, plus three checks that #183's rules still hold (R1–R3). The
evidence below is from that third run. `./mvnw verify` (JDK 25) passes: 81 unit tests and 50
integration tests, `OpenApiContractIT` included. `apps/mobile` `npm run api:generate`, `api:check` and
`npm run typecheck` pass.

## Review fixes

| Review finding | Fix | Proven by |
|---|---|---|
| A nullable enum was published as `type: [string, "null"]` with an `enum` that lacked `null`, so a JSON Schema validator would refuse a real `null` | `NullableMemberCustomizer`, renamed from `NullableReferenceCustomizer`, also adds `null` to the `enum` of a nullable enumerated member (15 members) | Q1 and the spec excerpt |
| The FE `SessionUserSchema.displayName` was `z.string()`, but the API sends `null` for an account with no name | `z.string().nullable()`. The UI already falls back to the email for initials | D1, parsed with both schemas |
| With no record to name, the advisor's shared liquidity/reserve action spoke only of months of expenses | Neutral wording: "compare your cash and bank balances with your reserve needs and upcoming obligations" | code |
| Doc typo ("because because") | fixed | doc |
| The database still allows a zero amount | not changed. It needs a decision on legacy zero rows; see the limitations | n/a |

## Decisions confirmed before coding

- **What 1.850.000.000 is.** Design #66 (`docs/explainable-wealth-snapshot-insights-review.html`) spells
  it out: `Tiền và ngân hàng 650.000.000 VND cộng tiền gửi có kỳ hạn 1.200.000.000 VND bằng 1.850.000.000
  VND`, captioned `tài sản có thể dùng ngay`. That is the liquid (`HIGH`) share, the same figure as
  `kpis.liquidAssets`, not the `LOW` share. The rule now reads `HIGH / total` with `LESS_THAN 0.2`.
- **Nullability mechanism.** The spec is OpenAPI 3.1, which has no `nullable` keyword. swagger-core 2.2.55
  turns a declaration-level `@jakarta.annotation.Nullable` on a scalar into `type: [T, "null"]` (a
  JSpecify type-use `@Nullable` is ignored, tested). On a `$ref` member it drops the annotation (and the
  old `@Schema(nullable = true)` produced the unsatisfiable `type: "null"` beside `$ref`), so
  `NullableMemberCustomizer`, a springdoc `PropertyCustomizer`, writes `anyOf: [$ref, {type: null}]`.
  The three previous `@Schema(nullable = true)` uses were converted, leaving one mechanism.
- **Which members.** Every response member whose description says it can be null, plus 19 an independent
  read-only audit found null in code but undocumented (exchange-rate `effectiveDate`/`updatedAt`, profile
  and session `displayName`, advisor `actionFamily`/`reason`/`property`/suggestion `dueDate` and
  `relativeDeviation`, health `unavailableReason`/`partialReason`/`notEvaluatedReason`/`observedOn`,
  insight evidence `overdue`/`usdToVndRate`, snapshot liability `nextPaymentDate`/`maturityDate`/
  `recurringPaymentAmount`/`recurringPaymentFrequency`). 131 members in all after the rebase (121 scalars, 10 objects), with the four rate members #183 added.

## Scenarios

| ID | Scenario | Expected | Actual | |
|---|---|---|---|---|
| A1 | `POST /assets` `currentValue: 0` | 400 `validation-failed`, `currentValue` / `must be greater than zero` | as expected | PASS |
| A2 | `currentValue: "0.00"` | same 400 | as expected | PASS |
| A3 | `currentValue: -1` | same 400 | as expected | PASS |
| A4 | `currentValue: 0.01` | 201 | 201, `0.01` | PASS |
| A5 | `currentValue: 650000000` | 201 | 201 | PASS |
| V1 | `POST /assets/{id}/valuations` `value: 0` | 400, `value` / `must be greater than zero` | as expected | PASS |
| V2 | `value: -500000` | same 400 | as expected | PASS |
| V3 | `value: 652500000` | 201, `current: true` | as expected | PASS |
| L1 | Design fixture: snapshot | `liquidAssets` 1.850.000.000 of 12.002.000.000 | as expected | PASS |
| L2 | Design fixture: insights | `LOW_LIQUIDITY_SHARE` `ATTENTION`, `0.154141` (15,4 %), `LESS_THAN 0.200000`, evidence the two `HIGH` assets | as expected | PASS |
| L3 | Design fixture: advisor | finding `ATTENTION`, property `min-liquid-share`, deviation `0.229295`; action names a liquid asset | as expected | PASS |
| O1 | Liquid 1.700.000.000 of 6.000.000.000 | `OK`, `0.283333` | as expected | PASS |
| E1 | Liquid exactly 250.000.000 of 1.250.000.000 | `OK`, `0.200000` (equal is not below) | as expected | PASS |
| Z1 | No `HIGH` asset | `ATTENTION`, real `0.000000`, empty evidence | as expected | PASS |
| H1 | USD without a rate | three shares `UNAVAILABLE` `MISSING_EXCHANGE_RATE` | as expected | PASS |
| X1 | No record | six `UNAVAILABLE` | as expected | PASS |
| ADV | Advisor baseline / stress / empty | baseline liquid 25,0 % `OK`; stress 0,97 % `ATTENTION`, merged with `RESERVE_BELOW_REFERENCE` into one suggestion on the same cash accounts, as design #90 describes; empty `NOT_EVALUATED` | as expected | PASS |
| N1 | `GET /settings/exchange-rate` before any rate | `usdToVndRate`, `effectiveDate`, `updatedAt` all `null`, and published nullable | as expected | PASS |
| N2 | Snapshot with a USD asset and no rate | `exchangeRate`, `netWorth`, `debtToAssetRatio`, `totalAssets.amountVnd`, `valueVnd` all `null`, and published nullable | as expected | PASS |
| Q1 | A liability with no recurring payment, live | `recurringPaymentFrequency: null`, and the spec's `enum` contains `null` | as expected | PASS |
| D1 | Dev sign-in without a name, live | `user.displayName: null`; the FE schema now accepts it and the old one rejects it | as expected | PASS |
| R1 | #183 rule: liability `outstandingBalance: 0` | 400, `outstandingBalance` / `must be greater than zero` | as expected | PASS |
| R2 | #183 rule: USD liability 5.000 USD with its own rate 25.100, settings rate 25.300 | 201 | as expected | PASS |
| R3 | #183 rule: the snapshot converts at the liability's own rate | `outstandingBalanceVnd` 125.500.000 (5.000 × 25.100, not × 25.300) | as expected | PASS |
| SPEC | `openapi.json` | nullable scalars as `[T, "null"]`, objects as `anyOf`, no `$ref` beside a `type`; request amounts `exclusiveMinimum: 0` | as expected | PASS |

The insights and advisor examples in the contract (`SnapshotInsightsExamples`, `AdvisorReportExamples`)
were replaced by the L2, H1, X1 and ADV bodies of this run, so the published examples are real output.

## Evidence (final run)

#### A1-asset-zero
```http
POST /api/v1/assets
{"name":"Tài khoản thanh toán Vietcombank","category":"BANK_ACCOUNT","currentValue":0,"currency":"VND","valuationDate":"2026-11-29","liquidity":"HIGH"}
HTTP 400
```
```json
{"type":"urn:rikkaus:problem:validation-failed","status":400,"errors":[{"field":"currentValue","message":"must be greater than zero"}],"correlationId":"6620f653-6dbf-4552-ae5b-dcfe5f9dcde1"}
```
#### A2-asset-zero-decimal
```http
POST /api/v1/assets
{"name":"Tài khoản thanh toán Vietcombank","category":"BANK_ACCOUNT","currentValue":"0.00","currency":"VND","valuationDate":"2026-11-29","liquidity":"HIGH"}
HTTP 400
```
```json
{"type":"urn:rikkaus:problem:validation-failed","status":400,"errors":[{"field":"currentValue","message":"must be greater than zero"}],"correlationId":"3d832fa7-5a11-42ec-81e8-04424f93694a"}
```
#### A3-asset-negative
```http
POST /api/v1/assets
{"name":"Tài khoản thanh toán Vietcombank","category":"BANK_ACCOUNT","currentValue":-1,"currency":"VND","valuationDate":"2026-11-29","liquidity":"HIGH"}
HTTP 400
```
```json
{"type":"urn:rikkaus:problem:validation-failed","status":400,"errors":[{"field":"currentValue","message":"must be greater than zero"}],"correlationId":"57412a70-2e04-4cee-8221-e5037e3d8e13"}
```
#### V1-valuation-zero
```http
POST /api/v1/assets/33e1eccc-c3d7-433a-b196-ad1740da8fed/valuations
{"value":0,"currency":"VND","effectiveDate":"2026-11-29"}
HTTP 400
```
```json
{"type":"urn:rikkaus:problem:validation-failed","status":400,"errors":[{"field":"value","message":"must be greater than zero"}],"correlationId":"a3218528-40f2-45f1-8440-3ecf2abecc97"}
```
#### V2-valuation-negative
```http
POST /api/v1/assets/33e1eccc-c3d7-433a-b196-ad1740da8fed/valuations
{"value":-500000,"currency":"VND","effectiveDate":"2026-11-29"}
HTTP 400
```
```json
{"type":"urn:rikkaus:problem:validation-failed","status":400,"errors":[{"field":"value","message":"must be greater than zero"}],"correlationId":"60acd7a9-4541-444a-b879-0e06e67bb587"}
```
#### R1-liability-zero
```http
POST /api/v1/liabilities
{"name":"Khoản vay đã tất toán","category":"PERSONAL_LOAN","outstandingBalance":0,"currency":"VND"}
HTTP 400
```
```json
{"type":"urn:rikkaus:problem:validation-failed","status":400,"errors":[{"field":"outstandingBalance","message":"must be greater than zero"}],"correlationId":"45778590-e08f-47b6-b97a-bb1311d14572"}
```
#### A4-asset-smallest-positive
```http
POST /api/v1/assets
{"name":"Ví tiền mặt","category":"CASH","currentValue":0.01,"currency":"VND","valuationDate":"2026-11-29","liquidity":"HIGH"}
HTTP 201
```
```json
{"id":"98caa463-46e7-4794-9808-b16d142d63c2","name":"Ví tiền mặt","currentValue":0.01,"currency":"VND","valuationDate":"2026-11-29","liquidity":"HIGH"}
```
#### A5-asset-positive
```http
POST /api/v1/assets
{"name":"Tài khoản thanh toán Vietcombank","category":"BANK_ACCOUNT","currentValue":650000000,"currency":"VND","valuationDate":"2026-11-27","liquidity":"HIGH"}
HTTP 201
```
```json
{"id":"33e1eccc-c3d7-433a-b196-ad1740da8fed","name":"Tài khoản thanh toán Vietcombank","currentValue":650000000,"currency":"VND","valuationDate":"2026-11-27","liquidity":"HIGH"}
```
#### V3-valuation-positive
```http
POST /api/v1/assets/33e1eccc-c3d7-433a-b196-ad1740da8fed/valuations
{"value":652500000,"currency":"VND","effectiveDate":"2026-11-29","note":"Cập nhật số dư sau khi đối chiếu sao kê."}
HTTP 201
```
```json
{"id":"7be246d3-ffb5-41e8-a650-e6c297e8c470","value":652500000,"currency":"VND","effectiveDate":"2026-11-29","note":"Cập nhật số dư sau khi đối chiếu sao kê.","current":true}
```
#### R2/R3: USD liability at its own rate
```http
POST /api/v1/liabilities
{"name":"Khoản vay USD Vietcombank","category":"PERSONAL_LOAN","outstandingBalance":5000,"currency":"USD","usdToVndRate":25100,"rateEffectiveDate":"2026-09-12"}
HTTP 201
```
```json
{"settingsRate":25300.000000,"liabilities":[{"name":"Khoản vay USD Vietcombank","outstandingBalance":5000.00,"usdToVndRate":25100.000000,"rateEffectiveDate":"2026-09-12","outstandingBalanceVnd":125500000.00}]}
```
#### L2-insights
```json
{
  "asOfDate": "2026-11-29",
  "minLiquidShare": 0.200000,
  "insight": {
    "ruleId": "LOW_LIQUIDITY_SHARE",
    "status": "ATTENTION",
    "observed": {
      "value": 0.154141,
      "unit": "FRACTION",
      "subject": null,
      "numeratorVnd": 1850000000.00,
      "denominatorVnd": 12002000000.00,
      "date": null
    },
    "threshold": {
      "comparison": "LESS_THAN",
      "value": 0.200000,
      "unit": "FRACTION"
    },
    "evidence": [
      {
        "name": "Tiền gửi kỳ hạn 12 tháng",
        "liquidity": "HIGH",
        "amountVnd": 1200000000.00
      },
      {
        "name": "Tài khoản thanh toán Vietcombank",
        "liquidity": "HIGH",
        "amountVnd": 650000000.00
      }
    ],
    "unavailableReason": null
  }
}
```
#### O1-insights
```json
{
  "asOfDate": "2026-11-29",
  "minLiquidShare": 0.200000,
  "insight": {
    "ruleId": "LOW_LIQUIDITY_SHARE",
    "status": "OK",
    "observed": {
      "value": 0.283333,
      "unit": "FRACTION",
      "subject": null,
      "numeratorVnd": 1700000000.00,
      "denominatorVnd": 6000000000.00,
      "date": null
    },
    "threshold": {
      "comparison": "LESS_THAN",
      "value": 0.200000,
      "unit": "FRACTION"
    },
    "evidence": [
      {
        "name": "Tài khoản thanh toán BIDV",
        "liquidity": "HIGH",
        "amountVnd": 900000000.00
      },
      {
        "name": "Tiền gửi BIDV 6 tháng",
        "liquidity": "HIGH",
        "amountVnd": 800000000.00
      }
    ],
    "unavailableReason": null
  }
}
```
#### E1-insights
```json
{
  "asOfDate": "2026-11-29",
  "minLiquidShare": 0.200000,
  "insight": {
    "ruleId": "LOW_LIQUIDITY_SHARE",
    "status": "OK",
    "observed": {
      "value": 0.200000,
      "unit": "FRACTION",
      "subject": null,
      "numeratorVnd": 250000000.00,
      "denominatorVnd": 1250000000.00,
      "date": null
    },
    "threshold": {
      "comparison": "LESS_THAN",
      "value": 0.200000,
      "unit": "FRACTION"
    },
    "evidence": [
      {
        "name": "Tài khoản thanh toán ACB",
        "liquidity": "HIGH",
        "amountVnd": 250000000.00
      }
    ],
    "unavailableReason": null
  }
}
```
#### Z1-insights
```json
{
  "asOfDate": "2026-11-29",
  "minLiquidShare": 0.200000,
  "insight": {
    "ruleId": "LOW_LIQUIDITY_SHARE",
    "status": "ATTENTION",
    "observed": {
      "value": 0.000000,
      "unit": "FRACTION",
      "subject": null,
      "numeratorVnd": 0.00,
      "denominatorVnd": 2400000000.00,
      "date": null
    },
    "threshold": {
      "comparison": "LESS_THAN",
      "value": 0.200000,
      "unit": "FRACTION"
    },
    "evidence": [],
    "unavailableReason": null
  }
}
```
#### H1-insights-missing-rate
```json
{
  "asOfDate": "2026-11-29",
  "minLiquidShare": 0.200000,
  "insight": {
    "ruleId": "LOW_LIQUIDITY_SHARE",
    "status": "UNAVAILABLE",
    "observed": null,
    "threshold": {
      "comparison": "LESS_THAN",
      "value": 0.200000,
      "unit": "FRACTION"
    },
    "evidence": [
      {
        "name": "Tiền gửi USD",
        "liquidity": "HIGH",
        "amountVnd": null
      }
    ],
    "unavailableReason": "MISSING_EXCHANGE_RATE"
  }
}
```
#### L1-snapshot (kpis)
```json
{"liquidAssets":1850000000.00,"totalAssets":12002000000.00}
```
#### L3-advisor
```json
{
  "findingId": "WEALTH_SNAPSHOT:LOW_LIQUIDITY_SHARE",
  "status": "ATTENTION",
  "observed": {
    "value": 0.154141,
    "unit": "FRACTION",
    "subject": null,
    "date": null,
    "numeratorVnd": 1850000000.00,
    "denominatorVnd": 12002000000.00
  },
  "threshold": {
    "comparison": "LESS_THAN",
    "value": 0.200000,
    "unit": "FRACTION",
    "property": "rikkaus.snapshot.insights.min-liquid-share"
  },
  "relativeDeviation": 0.229295,
  "affected": [
    "Tiền gửi kỳ hạn 12 tháng",
    "Tài khoản thanh toán Vietcombank"
  ]
}
{"actionId":"COMPARE_LIQUID_ASSETS_WITH_RESERVE","action":"You may compare the cash you can use at once, such as Tiền gửi kỳ hạn 12 tháng, with your reserve and upcoming needs, then review the result."}
```
#### ADV-stress (merged suggestion)
```json
{"rank":5,"tier":3,"findingIds":["WEALTH_SNAPSHOT:LOW_LIQUIDITY_SHARE","FINANCIAL_HEALTH:RESERVE_BELOW_REFERENCE"],"actionId":"COMPARE_LIQUID_ASSETS_WITH_RESERVE","affected":["Tài khoản thanh toán","Tiền mặt",null,null,null,null,null,null]}
```
#### N1-rate-before-declared
```json
{"baseCurrency":"VND","usdToVndRate":null,"effectiveDate":null,"updatedAt":null}
```
#### N2-snapshot-missing-rate
```json
{"exchangeRate":null,"netWorth":null,"debtToAssetRatio":null,"totalAssets":{"amountVnd":null,"knownAmountVnd":0.00,"recordCount":1,"excludedRecordCount":1},"assetValueVnd":null}
```
#### Q1-liability-no-recurring (nullable enum, live)
```json
[{"name":"Khoản vay mua căn hộ","recurringPaymentFrequency":"MONTHLY","recurringPaymentAmount":18750000.00,"usdToVndRate":null},{"name":"Dư nợ thẻ tín dụng","recurringPaymentFrequency":null,"recurringPaymentAmount":null,"usdToVndRate":null}]
```
#### D1-dev-sign-in-no-name (nullable displayName, live)
```json
{"user":{"displayName":null}}
```
Parsed with the FE schema: `z.string().nullable()` accepts it, the previous `z.string()` rejects it.
#### Spec excerpt
```json
{
  "WealthSnapshotKpis_netWorth": [
    "number",
    "null"
  ],
  "WealthSnapshotKpis_debtToAssetRatio": [
    "number",
    "null"
  ],
  "WealthSnapshotAsset_valueVnd": [
    "number",
    "null"
  ],
  "WealthSnapshotDue_amountVnd": [
    "number",
    "null"
  ],
  "WealthSnapshotLiability_nextPaymentDate": [
    "string",
    "null"
  ],
  "WealthSnapshotLiability_usdToVndRate": [
    "number",
    "null"
  ],
  "LiabilityResponse_usdToVndRate": [
    "number",
    "null"
  ],
  "LiabilityResponse_rateEffectiveDate": [
    "string",
    "null"
  ],
  "ExchangeRateResponse": {
    "baseCurrency": "string",
    "usdToVndRate": [
      "number",
      "null"
    ],
    "effectiveDate": [
      "string",
      "null"
    ],
    "updatedAt": [
      "string",
      "null"
    ]
  },
  "AssetValuationResponse_usdToVndRate": [
    "number",
    "null"
  ],
  "LiabilityResponse_recurringPaymentFrequency": {
    "type": [
      "string",
      "null"
    ],
    "enum": [
      "MONTHLY",
      "QUARTERLY",
      "SEMIANNUAL",
      "YEARLY",
      null
    ]
  },
  "WealthSnapshotResponse_exchangeRate": {
    "anyOf": [
      {
        "$ref": "#/components/schemas/WealthSnapshotExchangeRate"
      },
      {
        "type": "null"
      }
    ],
    "description": "The USD/VND rate declared in settings, which every USD asset is converted with; null when none is declared. USD liabilities are converted at their own usdToVndRate instead."
  },
  "CreateAssetRequest_currentValue": {
    "type": "number",
    "exclusiveMinimum": 0
  },
  "RecordValuationRequest_value": {
    "type": "number",
    "exclusiveMinimum": 0
  },
  "SnapshotInsightThresholds_minLiquidShare": {
    "type": "number",
    "description": "LOW_LIQUIDITY_SHARE is ATTENTION when the liquid (HIGH) share is below this.",
    "example": 0.2
  }
}
```
```ts
2017:            netWorth?: number | null;
2022:            debtToAssetRatio?: number | null;
2171:            exchangeRate?: components["schemas"]["WealthSnapshotExchangeRate"] | null;
```

## Limitations and follow-ups

- The database still accepts `current_value = 0` and a zero valuation: the rule is enforced at the API.
  A `CHECK (current_value > 0)` migration was not added because existing rows of zero would make it fail
  on deploy; it needs a data decision first.
- `services/api/fixtures/load-baseline.sh` marks the term deposit `MEDIUM` and the stocks and USD deposit
  `HIGH`, so the local baseline now reads a liquid share of 27,5 % (`OK`), not the design's 15,4 %. The
  design figure needs the term deposit `HIGH` and the stocks and USD deposit not `HIGH`.
- Response members are still all optional (`?:`) in the generated types: springdoc marks no response
  member `required`. Nullability is now exact; presence is not yet published.
