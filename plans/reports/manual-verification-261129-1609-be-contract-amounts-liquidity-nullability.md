# Manual verification — positive amounts, the liquid-share rule and published nullability

Run on 29/11/2026 (Asia/Saigon) against the packaged API (`--spring.profiles.active=local`, port 8082)
backed by a dedicated database `rikkaus_be_hygiene` in the local compose container
`rikkaus_wealth_os-postgres-1`. Every record was created through the public API with the development
sign-in; the advisor accounts were seeded by the advisor's own manual-verification setup script, with its
one SQL statement pointed at `rikkaus_be_hygiene`. The shared `rikkaus` database was not touched.

**Result: every scenario passed.** `./mvnw verify` (JDK 25): 81 unit tests and 50 integration tests green,
`OpenApiContractIT` included. `apps/mobile`: `npm run api:generate` then `npm run typecheck` pass with no
source change.

## Decisions confirmed before coding

- **What 1.850.000.000 is.** Design #66 (`docs/explainable-wealth-snapshot-insights-review.html`) spells
  it out: `Tiền và ngân hàng 650.000.000 VND cộng tiền gửi có kỳ hạn 1.200.000.000 VND bằng 1.850.000.000
  VND`, captioned `tài sản có thể dùng ngay`. That is the liquid (`HIGH`) share, the same figure as
  `kpis.liquidAssets`, not the `LOW` share. The rule now reads `HIGH / total` with `LESS_THAN 0.2`.
- **Nullability mechanism.** The spec is OpenAPI 3.1, which has no `nullable` keyword. swagger-core 2.2.55
  turns a declaration-level `@jakarta.annotation.Nullable` on a scalar into `type: [T, "null"]` (a
  JSpecify type-use `@Nullable` is ignored, tested). On a `$ref` member it drops the annotation (and the
  old `@Schema(nullable = true)` produced the unsatisfiable `type: "null"` beside `$ref`), so
  `NullableReferenceCustomizer`, a springdoc `PropertyCustomizer`, writes `anyOf: [$ref, {type: null}]`.
  The three previous `@Schema(nullable = true)` uses were converted, leaving one mechanism.
- **Which members.** Every response member whose description says it can be null, plus 19 an independent
  read-only audit found null in code but undocumented (exchange-rate `effectiveDate`/`updatedAt`, profile
  and session `displayName`, advisor `actionFamily`/`reason`/`property`/suggestion `dueDate` and
  `relativeDeviation`, health `unavailableReason`/`partialReason`/`notEvaluatedReason`/`observedOn`,
  insight evidence `overdue`/`usdToVndRate`, snapshot liability `nextPaymentDate`/`maturityDate`/
  `recurringPaymentAmount`/`recurringPaymentFrequency`). 127 members in all: 117 scalars, 10 objects.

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
| SPEC | `openapi.json` | nullable scalars as `[T, "null"]`, objects as `anyOf`, no `$ref` beside a `type`; request amounts `exclusiveMinimum: 0` | as expected | PASS |

The insights and advisor examples in the contract (`SnapshotInsightsExamples`, `AdvisorReportExamples`)
were replaced by the L2, H1, X1 and ADV bodies of this run, so the published examples are real output.

## Evidence

#### A1-asset-zero
```http
POST /api/v1/assets
{"name":"Tài khoản thanh toán Vietcombank","category":"BANK_ACCOUNT","currentValue":0,"currency":"VND","valuationDate":"2026-11-29","liquidity":"HIGH"}
HTTP 400
```
```json
{"type":"urn:rikkaus:problem:validation-failed","status":400,"errors":[{"field":"currentValue","message":"must be greater than zero"}],"correlationId":"fd933d35-230f-4759-8582-75ef304fe5d0"}
```
#### A2-asset-zero-decimal
```http
POST /api/v1/assets
{"name":"Tài khoản thanh toán Vietcombank","category":"BANK_ACCOUNT","currentValue":"0.00","currency":"VND","valuationDate":"2026-11-29","liquidity":"HIGH"}
HTTP 400
```
```json
{"type":"urn:rikkaus:problem:validation-failed","status":400,"errors":[{"field":"currentValue","message":"must be greater than zero"}],"correlationId":"aa60a9b8-c51c-46b6-b54a-d663179dea2f"}
```
#### A3-asset-negative
```http
POST /api/v1/assets
{"name":"Tài khoản thanh toán Vietcombank","category":"BANK_ACCOUNT","currentValue":-1,"currency":"VND","valuationDate":"2026-11-29","liquidity":"HIGH"}
HTTP 400
```
```json
{"type":"urn:rikkaus:problem:validation-failed","status":400,"errors":[{"field":"currentValue","message":"must be greater than zero"}],"correlationId":"5cfda7c6-19e5-4421-ba99-22237404e20d"}
```
#### V1-valuation-zero
```http
POST /api/v1/assets/eab0cc9e-31b4-4b96-85dc-1bca55570fab/valuations
{"value":0,"currency":"VND","effectiveDate":"2026-11-29"}
HTTP 400
```
```json
{"type":"urn:rikkaus:problem:validation-failed","status":400,"errors":[{"field":"value","message":"must be greater than zero"}],"correlationId":"bfc250a9-5375-4f7e-920e-c186fc9b6648"}
```
#### V2-valuation-negative
```http
POST /api/v1/assets/eab0cc9e-31b4-4b96-85dc-1bca55570fab/valuations
{"value":-500000,"currency":"VND","effectiveDate":"2026-11-29"}
HTTP 400
```
```json
{"type":"urn:rikkaus:problem:validation-failed","status":400,"errors":[{"field":"value","message":"must be greater than zero"}],"correlationId":"b9616a0c-fe87-4a04-a020-a9e27d59a546"}
```
#### A4-asset-smallest-positive
```http
POST /api/v1/assets
{"name":"Ví tiền mặt","category":"CASH","currentValue":0.01,"currency":"VND","valuationDate":"2026-11-29","liquidity":"HIGH"}
HTTP 201
```
```json
{"id":"428a86b3-09c3-44ac-a013-7707dbb5193d","name":"Ví tiền mặt","currentValue":0.01,"currency":"VND","valuationDate":"2026-11-29","liquidity":"HIGH"}
```
#### A5-asset-positive
```http
POST /api/v1/assets
{"name":"Tài khoản thanh toán Vietcombank","category":"BANK_ACCOUNT","currentValue":650000000,"currency":"VND","valuationDate":"2026-11-27","liquidity":"HIGH"}
HTTP 201
```
```json
{"id":"eab0cc9e-31b4-4b96-85dc-1bca55570fab","name":"Tài khoản thanh toán Vietcombank","currentValue":650000000,"currency":"VND","valuationDate":"2026-11-27","liquidity":"HIGH"}
```
#### V3-valuation-positive
```http
POST /api/v1/assets/eab0cc9e-31b4-4b96-85dc-1bca55570fab/valuations
{"value":652500000,"currency":"VND","effectiveDate":"2026-11-29","note":"Cập nhật số dư sau khi đối chiếu sao kê."}
HTTP 201
```
```json
{"id":"dbf8b245-deaf-42c8-8bcb-cd098dbe85b8","value":652500000,"currency":"VND","effectiveDate":"2026-11-29","note":"Cập nhật số dư sau khi đối chiếu sao kê.","current":true}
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
#### N1-rate-before-declared
```json
{"baseCurrency":"VND","usdToVndRate":null,"effectiveDate":null,"updatedAt":null}
```
#### N2-snapshot-missing-rate
```json
{"exchangeRate":null,"netWorth":null,"debtToAssetRatio":null,"totalAssets":{"amountVnd":null,"knownAmountVnd":0.00,"recordCount":1,"excludedRecordCount":1},"assetValueVnd":null}
```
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
  "AssetValuationResponse_rateEffectiveDate": [
    "string",
    "null"
  ],
  "WealthSnapshotResponse_exchangeRate": {
    "anyOf": [
      {
        "$ref": "#/components/schemas/WealthSnapshotExchangeRate"
      },
      {
        "type": "null"
      }
    ],
    "description": "The declared USD/VND rate every USD line is converted with; null when none is declared."
  },
  "CreateAssetRequest_currentValue": {
    "type": "number",
    "exclusiveMinimum": 0,
    "minimum": null
  },
  "RecordValuationRequest_value": {
    "type": "number",
    "exclusiveMinimum": 0,
    "minimum": null
  },
  "SnapshotInsightThresholds_minLiquidShare": {
    "type": "number",
    "description": "LOW_LIQUIDITY_SHARE is ATTENTION when the liquid (HIGH) share is below this.",
    "example": 0.2
  }
}
```
```ts
1984:            netWorth?: number | null;
1989:            debtToAssetRatio?: number | null;
2127:            exchangeRate?: components["schemas"]["WealthSnapshotExchangeRate"] | null;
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
