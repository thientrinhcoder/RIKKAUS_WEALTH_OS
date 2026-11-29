# Manual verification — USD rate per liability, balance > 0, snapshot at the liability's rate

**Result: every scenario passed against real data**, on 2026-11-29 (Asia/Ho_Chi_Minh), against the
packaged API on port 8081 and a dedicated database `rikkaus_be_liab` in the local docker Postgres
container `rikkaus_wealth_os-postgres-1`. The shared `rikkaus` database was not touched. The database
was backed up with `pg_dump` before V16 ran. No unit test was added, by Product Owner direction;
`./mvnw verify` (50 integration tests, `OpenApiContractIT` included) passed, and the mobile
`api:check` and `tsc --noEmit` passed after regenerating the contract.

## Scenarios

| Case | What | Expected | Observed |
|---|---|---|---|
| M1 | V16 on a database that already holds USD rows | owner with a settings rate: rate copied; owner without: `null`; VND untouched | `Bảo lãnh USD cũ` got `25100.000000` / `2026-09-12`; `Khoản vay USD từ người thân` (no settings rate) stayed `null`; VND card `null` |
| M2 | Flyway | `now at version v16`, Hibernate `validate` passes | both, app started in 3,3 s |
| L1 | USD with its own rate | `201`, rate and date echoed | `201`, `usdToVndRate` 25300, `rateEffectiveDate` 2026-11-28; GET agrees |
| L2 | USD without rate | `400` naming both fields | `usdToVndRate` and `rateEffectiveDate`: `must be present for a USD liability` |
| L3 | USD rate without date | `400` naming the date | `rateEffectiveDate: must be given together with usdToVndRate` |
| L4 | VND with a rate | `400` | both fields: `must be absent for a VND liability` |
| L5 | balance `0` on create | `400` | `outstandingBalance: must be greater than zero` |
| L5b | balance `0` on `PUT` | `400` | `outstandingBalance: must be greater than zero` |
| L6 | rate date 2026-12-01 (future) | `400` | `rateEffectiveDate: must not be in the future` |
| L6b | rate `0` | `400` | `usdToVndRate: must be greater than zero` |
| L7 | `PUT` the legacy no-rate USD row without a rate | `400` | both fields: `must be present for a USD liability` |
| L7b | the same with 25.450,5 on 2026-11-29 | `200` | `200` |
| S1 | snapshot A: settings 25.100; new loan at 25.300; legacy guarantee at its copied 25.100 | each at its own rate | `10.000 × 25.300 = 253.000.000 ₫`, `10.000 × 25.100 = 251.000.000 ₫`, card 38.500.000 ₫; total 542.500.000 ₫; due 450 USD → 11.385.000 ₫ |
| S2 | snapshot B: legacy USD loan, no rate anywhere | unconverted, partial | `outstandingBalanceVnd: null`, `totalLiabilities.amountVnd: null`, `excludedRecordCount: 1`, `complete: false` |
| S3 | snapshot B after L7b, still no settings rate | converts at its own rate | `5.000 × 25.450,5 = 127.252.500 ₫`, `complete: true`, `exchangeRate: null` |
| S4 | snapshot A with a 20.000 USD asset and a 7.500.000.000 ₫ asset | asset at the settings rate, liabilities at their own | asset 502.000.000 ₫ (25.100); total assets 8.002.000.000 ₫; net worth 7.459.500.000 ₫; ratio 0,067796; `EXCHANGE_RATE` source listed |
| I1/I2 | insights evidence | liability rows carry the liability's own rate | `DEBT_TO_ASSET_RATIO` rows: 253.000.000 ₫ @ 25300, 251.000.000 ₫ @ 25100, VND row `null`; `UPCOMING_LIABILITY_DUE` row 11.385.000 ₫ @ 25300; `STALE_EXCHANGE_RATE` lists the settings rate and the USD asset only |
| D1 | SQL: VND row with a rate | check violation | `liabilities_rate_only_for_usd` |
| D2 | SQL: USD row with rate, no date | check violation | `liabilities_rate_is_complete` |

## Observations

- With no USD asset, `STALE_EXCHANGE_RATE` still judges the settings rate's age (I1: `ATTENTION` with only
  the `EXCHANGE_RATE` row). That was already so before this change; it is now more visible because
  liabilities no longer depend on that rate.
- The cash-flow forecast (`cashflow/forecast`) still converts USD liability schedules at the settings
  rate. It was out of scope here.
- The JSON below was re-printed through Python, which drops trailing zeros (`25300.0`). On the wire
  the API writes rates at column scale (`25300.000000`), as `Liability.atColumnScale` does for every
  amount.

## Raw evidence

Driver: a Python script minting local-profile tokens the way `manual-test-guide-liabilities.md` does
and calling the API with `urllib`. Its full output follows.

```text
### M1 backfill after V16
            name             | currency | outstanding_balance | usd_to_vnd_rate | rate_effective_date 
-----------------------------+----------+---------------------+-----------------+---------------------
 Bảo lãnh USD cũ             | USD      |            10000.00 |    25100.000000 | 2026-09-12
 Khoản vay USD từ người thân | USD      |             5000.00 |                 | 
 Thẻ tín dụng Techcombank    | VND      |         38500000.00 |                 | 
(3 rows)



### L1 USD liability with its own rate -> 201
POST /liabilities
{"name": "Vay USD mua xe", "category": "BANK_LOAN", "outstandingBalance": 10000.0, "currency": "USD", "usdToVndRate": 25300, "rateEffectiveDate": "2026-11-28", "recurringPaymentAmount": 450.0, "recurringPaymentFrequency": "MONTHLY", "nextPaymentDate": "2026-12-10"}
-> HTTP 201
{
 "id": "279cafa4-dddf-4b86-9c6c-3bdfdccb6e5e",
 "name": "Vay USD mua xe",
 "category": "BANK_LOAN",
 "outstandingBalance": 10000.0,
 "currency": "USD",
 "usdToVndRate": 25300.0,
 "rateEffectiveDate": "2026-11-28",
 "interestRate": null,
 "startDate": null,
 "maturityDate": null,
 "recurringPaymentAmount": 450.0,
 "recurringPaymentFrequency": "MONTHLY",
 "nextPaymentDate": "2026-12-10",
 "collateralAssetId": null,
 "notes": null,
 "createdAt": "2026-11-29T09:18:16.070645Z",
 "updatedAt": "2026-11-29T09:18:16.070645Z"
}

### L1b read back
GET /liabilities/279cafa4-dddf-4b86-9c6c-3bdfdccb6e5e
-> HTTP 200
{
 "id": "279cafa4-dddf-4b86-9c6c-3bdfdccb6e5e",
 "name": "Vay USD mua xe",
 "category": "BANK_LOAN",
 "outstandingBalance": 10000.0,
 "currency": "USD",
 "usdToVndRate": 25300.0,
 "rateEffectiveDate": "2026-11-28",
 "interestRate": null,
 "startDate": null,
 "maturityDate": null,
 "recurringPaymentAmount": 450.0,
 "recurringPaymentFrequency": "MONTHLY",
 "nextPaymentDate": "2026-12-10",
 "collateralAssetId": null,
 "notes": null,
 "createdAt": "2026-11-29T09:18:16.070645Z",
 "updatedAt": "2026-11-29T09:18:16.070645Z"
}

### L2 USD without rate -> 400 naming both fields
POST /liabilities
{"name": "Vay USD mua xe", "category": "BANK_LOAN", "outstandingBalance": 10000.0, "currency": "USD", "recurringPaymentAmount": 450.0, "recurringPaymentFrequency": "MONTHLY", "nextPaymentDate": "2026-12-10"}
-> HTTP 400
{
 "detail": "Request validation failed.",
 "instance": "/api/v1/liabilities",
 "status": 400,
 "title": "Request validation failed",
 "type": "urn:rikkaus:problem:validation-failed",
 "errors": [
  {
   "message": "must be present for a USD liability",
   "field": "usdToVndRate"
  },
  {
   "message": "must be present for a USD liability",
   "field": "rateEffectiveDate"
  }
 ],
 "correlationId": "adbe6d9c-42a8-497f-94f6-b15cd40cb216"
}

### L3 USD rate without date -> 400 rateEffectiveDate
POST /liabilities
{"name": "Vay USD mua xe", "category": "BANK_LOAN", "outstandingBalance": 10000.0, "currency": "USD", "recurringPaymentAmount": 450.0, "recurringPaymentFrequency": "MONTHLY", "nextPaymentDate": "2026-12-10", "usdToVndRate": 25300}
-> HTTP 400
{
 "detail": "Request validation failed.",
 "instance": "/api/v1/liabilities",
 "status": 400,
 "title": "Request validation failed",
 "type": "urn:rikkaus:problem:validation-failed",
 "errors": [
  {
   "message": "must be given together with usdToVndRate",
   "field": "rateEffectiveDate"
  }
 ],
 "correlationId": "f7b9e210-cbf7-455a-9bb6-5aac7a2817d8"
}

### L4 VND with rate -> 400
POST /liabilities
{"name": "Vay mua nhà Vietcombank", "category": "BANK_LOAN", "outstandingBalance": 2400000000.0, "currency": "VND", "usdToVndRate": 25100, "rateEffectiveDate": "2026-09-12"}
-> HTTP 400
{
 "detail": "Request validation failed.",
 "instance": "/api/v1/liabilities",
 "status": 400,
 "title": "Request validation failed",
 "type": "urn:rikkaus:problem:validation-failed",
 "errors": [
  {
   "message": "must be absent for a VND liability",
   "field": "usdToVndRate"
  },
  {
   "message": "must be absent for a VND liability",
   "field": "rateEffectiveDate"
  }
 ],
 "correlationId": "b5a712de-0e75-479f-8c04-dcc84ee3779e"
}

### L5 balance 0 -> 400
POST /liabilities
{"name": "Thẻ đã trả hết", "category": "CREDIT_CARD_BALANCE", "outstandingBalance": 0, "currency": "VND"}
-> HTTP 400
{
 "detail": "Invalid request content.",
 "instance": "/api/v1/liabilities",
 "status": 400,
 "title": "Request validation failed",
 "type": "urn:rikkaus:problem:validation-failed",
 "errors": [
  {
   "message": "must be greater than zero",
   "field": "outstandingBalance"
  }
 ],
 "correlationId": "11c056a4-f4bc-46d3-8f34-178121b0c101"
}

### L5b balance 0 on update -> 400
PUT /liabilities/279cafa4-dddf-4b86-9c6c-3bdfdccb6e5e
{"name": "Vay USD mua xe", "outstandingBalance": 0, "currency": "USD", "usdToVndRate": 25300, "rateEffectiveDate": "2026-11-28", "recurringPaymentAmount": 450.0, "recurringPaymentFrequency": "MONTHLY", "nextPaymentDate": "2026-12-10"}
-> HTTP 400
{
 "detail": "Invalid request content.",
 "instance": "/api/v1/liabilities/279cafa4-dddf-4b86-9c6c-3bdfdccb6e5e",
 "status": 400,
 "title": "Request validation failed",
 "type": "urn:rikkaus:problem:validation-failed",
 "errors": [
  {
   "message": "must be greater than zero",
   "field": "outstandingBalance"
  }
 ],
 "correlationId": "ce24add5-e98b-43a0-85f5-b1b2cd18db71"
}

### L6 rate date in the future -> 400
POST /liabilities
{"name": "Vay USD mua xe", "category": "BANK_LOAN", "outstandingBalance": 10000.0, "currency": "USD", "usdToVndRate": 25300, "rateEffectiveDate": "2026-12-01", "recurringPaymentAmount": 450.0, "recurringPaymentFrequency": "MONTHLY", "nextPaymentDate": "2026-12-10"}
-> HTTP 400
{
 "detail": "Request validation failed.",
 "instance": "/api/v1/liabilities",
 "status": 400,
 "title": "Request validation failed",
 "type": "urn:rikkaus:problem:validation-failed",
 "errors": [
  {
   "message": "must not be in the future",
   "field": "rateEffectiveDate"
  }
 ],
 "correlationId": "8903d985-8468-411c-b739-d55c29b321f2"
}

### L6b rate 0 -> 400
POST /liabilities
{"name": "Vay USD mua xe", "category": "BANK_LOAN", "outstandingBalance": 10000.0, "currency": "USD", "usdToVndRate": 0, "rateEffectiveDate": "2026-11-28", "recurringPaymentAmount": 450.0, "recurringPaymentFrequency": "MONTHLY", "nextPaymentDate": "2026-12-10"}
-> HTTP 400
{
 "detail": "Invalid request content.",
 "instance": "/api/v1/liabilities",
 "status": 400,
 "title": "Request validation failed",
 "type": "urn:rikkaus:problem:validation-failed",
 "errors": [
  {
   "message": "must be greater than zero",
   "field": "usdToVndRate"
  }
 ],
 "correlationId": "a3f51c51-c660-448f-9cd9-7468d89f1370"
}

### S1 snapshot for A: own rate 25.300 for the new loan, backfilled 25.100 for the legacy guarantee
GET /wealth-snapshot
-> HTTP 200
{
 "asOfDate": "2026-11-29",
 "timeZone": "Asia/Ho_Chi_Minh",
 "currency": "VND",
 "exchangeRate": {
  "usdToVndRate": 25100.0,
  "effectiveDate": "2026-09-12"
 },
 "complete": true,
 "kpis": {
  "totalAssets": {
   "amountVnd": 0.0,
   "knownAmountVnd": 0.0,
   "recordCount": 0,
   "excludedRecordCount": 0
  },
  "totalLiabilities": {
   "amountVnd": 542500000.0,
   "knownAmountVnd": 542500000.0,
   "recordCount": 3,
   "excludedRecordCount": 0
  },
  "netWorth": -542500000.0,
  "debtToAssetRatio": null,
  "liquidAssets": {
   "amountVnd": 0.0,
   "knownAmountVnd": 0.0,
   "recordCount": 0,
   "excludedRecordCount": 0
  },
  "lastDataUpdate": "2026-11-29"
 },
 "assetsByCategory": [],
 "assetsByLiquidity": [],
 "largestAssets": {
  "items": [],
  "excludedRecordCount": 0
 },
 "upcomingLiabilityDues": {
  "windowDays": 30,
  "windowEnd": "2026-12-29",
  "items": [
   {
    "liabilityId": "279cafa4-dddf-4b86-9c6c-3bdfdccb6e5e",
    "name": "Vay USD mua xe",
    "category": "BANK_LOAN",
    "dueKind": "PAYMENT",
    "dueDate": "2026-12-10",
    "overdue": false,
    "amount": 450.0,
    "currency": "USD",
    "amountVnd": 11385000.0
   }
  ]
 },
 "sourceDates": [
  {
   "sourceType": "LIABILITY",
   "sourceId": "a0000000-0000-4000-8000-00000000000a",
   "name": "Bảo lãnh USD cũ",
   "date": "2026-11-29"
  },
  {
   "sourceType": "LIABILITY",
   "sourceId": "a0000000-0000-4000-8000-00000000000b",
   "name": "Thẻ tín dụng Techcombank",
   "date": "2026-11-29"
  },
  {
   "sourceType": "LIABILITY",
   "sourceId": "279cafa4-dddf-4b86-9c6c-3bdfdccb6e5e",
   "name": "Vay USD mua xe",
   "date": "2026-11-29"
  }
 ],
 "assets": [],
 "liabilities": [
  {
   "id": "279cafa4-dddf-4b86-9c6c-3bdfdccb6e5e",
   "name": "Vay USD mua xe",
   "category": "BANK_LOAN",
   "outstandingBalance": 10000.0,
   "currency": "USD",
   "usdToVndRate": 25300.0,
   "rateEffectiveDate": "2026-11-28",
   "outstandingBalanceVnd": 253000000.0,
   "nextPaymentDate": "2026-12-10",
   "maturityDate": null,
   "recurringPaymentAmount": 450.0,
   "recurringPaymentFrequency": "MONTHLY",
   "updatedOn": "2026-11-29"
  },
  {
   "id": "a0000000-0000-4000-8000-00000000000a",
   "name": "Bảo lãnh USD cũ",
   "category": "GUARANTEE_OBLIGATION",
   "outstandingBalance": 10000.0,
   "currency": "USD",
   "usdToVndRate": 25100.0,
   "rateEffectiveDate": "2026-09-12",
   "outstandingBalanceVnd": 251000000.0,
   "nextPaymentDate": null,
   "maturityDate": null,
   "recurringPaymentAmount": null,
   "recurringPaymentFrequency": null,
   "updatedOn": "2026-11-29"
  },
  {
   "id": "a0000000-0000-4000-8000-00000000000b",
   "name": "Thẻ tín dụng Techcombank",
   "category": "CREDIT_CARD_BALANCE",
   "outstandingBalance": 38500000.0,
   "currency": "VND",
   "usdToVndRate": null,
   "rateEffectiveDate": null,
   "outstandingBalanceVnd": 38500000.0,
   "nextPaymentDate": null,
   "maturityDate": null,
   "recurringPaymentAmount": null,
   "recurringPaymentFrequency": null,
   "updatedOn": "2026-11-29"
  }
 ]
}

### S2 snapshot for B: legacy USD loan with no rate stays unconverted
GET /wealth-snapshot
-> HTTP 200
{
 "asOfDate": "2026-11-29",
 "timeZone": "Asia/Ho_Chi_Minh",
 "currency": "VND",
 "exchangeRate": null,
 "complete": false,
 "kpis": {
  "totalAssets": {
   "amountVnd": 0.0,
   "knownAmountVnd": 0.0,
   "recordCount": 0,
   "excludedRecordCount": 0
  },
  "totalLiabilities": {
   "amountVnd": null,
   "knownAmountVnd": 0.0,
   "recordCount": 1,
   "excludedRecordCount": 1
  },
  "netWorth": null,
  "debtToAssetRatio": null,
  "liquidAssets": {
   "amountVnd": 0.0,
   "knownAmountVnd": 0.0,
   "recordCount": 0,
   "excludedRecordCount": 0
  },
  "lastDataUpdate": "2026-11-29"
 },
 "assetsByCategory": [],
 "assetsByLiquidity": [],
 "largestAssets": {
  "items": [],
  "excludedRecordCount": 0
 },
 "upcomingLiabilityDues": {
  "windowDays": 30,
  "windowEnd": "2026-12-29",
  "items": []
 },
 "sourceDates": [
  {
   "sourceType": "LIABILITY",
   "sourceId": "b0000000-0000-4000-8000-00000000000b",
   "name": "Khoản vay USD từ người thân",
   "date": "2026-11-29"
  }
 ],
 "assets": [],
 "liabilities": [
  {
   "id": "b0000000-0000-4000-8000-00000000000b",
   "name": "Khoản vay USD từ người thân",
   "category": "PERSONAL_LOAN",
   "outstandingBalance": 5000.0,
   "currency": "USD",
   "usdToVndRate": null,
   "rateEffectiveDate": null,
   "outstandingBalanceVnd": null,
   "nextPaymentDate": null,
   "maturityDate": null,
   "recurringPaymentAmount": null,
   "recurringPaymentFrequency": null,
   "updatedOn": "2026-11-29"
  }
 ]
}

### L7 edit B's legacy USD loan without a rate -> 400
PUT /liabilities/b0000000-0000-4000-8000-00000000000b
{"name": "Khoản vay USD từ người thân", "outstandingBalance": 5000.0, "currency": "USD"}
-> HTTP 400
{
 "detail": "Request validation failed.",
 "instance": "/api/v1/liabilities/b0000000-0000-4000-8000-00000000000b",
 "status": 400,
 "title": "Request validation failed",
 "type": "urn:rikkaus:problem:validation-failed",
 "errors": [
  {
   "message": "must be present for a USD liability",
   "field": "usdToVndRate"
  },
  {
   "message": "must be present for a USD liability",
   "field": "rateEffectiveDate"
  }
 ],
 "correlationId": "a0abf85b-d226-4af7-8e93-eb0b85cd1f66"
}

### L7b edit it with a rate -> 200
PUT /liabilities/b0000000-0000-4000-8000-00000000000b
{"name": "Khoản vay USD từ người thân", "outstandingBalance": 5000.0, "currency": "USD", "usdToVndRate": 25450.5, "rateEffectiveDate": "2026-11-29"}
-> HTTP 200
{
 "id": "b0000000-0000-4000-8000-00000000000b",
 "name": "Khoản vay USD từ người thân",
 "category": "PERSONAL_LOAN",
 "outstandingBalance": 5000.0,
 "currency": "USD",
 "usdToVndRate": 25450.5,
 "rateEffectiveDate": "2026-11-29",
 "interestRate": null,
 "startDate": null,
 "maturityDate": null,
 "recurringPaymentAmount": null,
 "recurringPaymentFrequency": null,
 "nextPaymentDate": null,
 "collateralAssetId": null,
 "notes": null,
 "createdAt": "2026-11-29T09:17:24.017845Z",
 "updatedAt": "2026-11-29T09:18:16.250854Z"
}

### S3 snapshot for B now converts at 25.450,5
GET /wealth-snapshot
-> HTTP 200
{
 "asOfDate": "2026-11-29",
 "timeZone": "Asia/Ho_Chi_Minh",
 "currency": "VND",
 "exchangeRate": null,
 "complete": true,
 "kpis": {
  "totalAssets": {
   "amountVnd": 0.0,
   "knownAmountVnd": 0.0,
   "recordCount": 0,
   "excludedRecordCount": 0
  },
  "totalLiabilities": {
   "amountVnd": 127252500.0,
   "knownAmountVnd": 127252500.0,
   "recordCount": 1,
   "excludedRecordCount": 0
  },
  "netWorth": -127252500.0,
  "debtToAssetRatio": null,
  "liquidAssets": {
   "amountVnd": 0.0,
   "knownAmountVnd": 0.0,
   "recordCount": 0,
   "excludedRecordCount": 0
  },
  "lastDataUpdate": "2026-11-29"
 },
 "assetsByCategory": [],
 "assetsByLiquidity": [],
 "largestAssets": {
  "items": [],
  "excludedRecordCount": 0
 },
 "upcomingLiabilityDues": {
  "windowDays": 30,
  "windowEnd": "2026-12-29",
  "items": []
 },
 "sourceDates": [
  {
   "sourceType": "LIABILITY",
   "sourceId": "b0000000-0000-4000-8000-00000000000b",
   "name": "Khoản vay USD từ người thân",
   "date": "2026-11-29"
  }
 ],
 "assets": [],
 "liabilities": [
  {
   "id": "b0000000-0000-4000-8000-00000000000b",
   "name": "Khoản vay USD từ người thân",
   "category": "PERSONAL_LOAN",
   "outstandingBalance": 5000.0,
   "currency": "USD",
   "usdToVndRate": 25450.5,
   "rateEffectiveDate": "2026-11-29",
   "outstandingBalanceVnd": 127252500.0,
   "nextPaymentDate": null,
   "maturityDate": null,
   "recurringPaymentAmount": null,
   "recurringPaymentFrequency": null,
   "updatedOn": "2026-11-29"
  }
 ]
}

### I1 insights for A: liability evidence carries its own rate
GET /wealth-snapshot/insights
-> HTTP 200
{
 "asOfDate": "2026-11-29",
 "timeZone": "Asia/Ho_Chi_Minh",
 "complete": true,
 "thresholds": {
  "maxCategoryShare": 0.5,
  "maxDebtToAssetRatio": 0.4,
  "maxLowLiquidityShare": 0.6,
  "dueWindowDays": 30,
  "maxValuationAgeDays": 30,
  "maxExchangeRateAgeDays": 5
 },
 "insights": [
  {
   "ruleId": "CATEGORY_CONCENTRATION",
   "status": "UNAVAILABLE",
   "observed": null,
   "threshold": {
    "comparison": "GREATER_THAN",
    "value": 0.5,
    "unit": "FRACTION"
   },
   "evidence": [],
   "unavailableReason": "NO_ASSETS"
  },
  {
   "ruleId": "DEBT_TO_ASSET_RATIO",
   "status": "UNAVAILABLE",
   "observed": null,
   "threshold": {
    "comparison": "GREATER_THAN",
    "value": 0.4,
    "unit": "FRACTION"
   },
   "evidence": [],
   "unavailableReason": "NO_ASSETS"
  },
  {
   "ruleId": "LOW_LIQUIDITY_SHARE",
   "status": "UNAVAILABLE",
   "observed": null,
   "threshold": {
    "comparison": "GREATER_THAN",
    "value": 0.6,
    "unit": "FRACTION"
   },
   "evidence": [],
   "unavailableReason": "NO_ASSETS"
  },
  {
   "ruleId": "UPCOMING_LIABILITY_DUE",
   "status": "ATTENTION",
   "observed": {
    "value": 11,
    "unit": "DAYS",
    "subject": null,
    "numeratorVnd": null,
    "denominatorVnd": null,
    "date": "2026-12-10"
   },
   "threshold": {
    "comparison": "AT_MOST",
    "value": 30,
    "unit": "DAYS"
   },
   "evidence": [
    {
     "sourceType": "LIABILITY",
     "sourceId": "279cafa4-dddf-4b86-9c6c-3bdfdccb6e5e",
     "name": "Vay USD mua xe",
     "category": "BANK_LOAN",
     "liquidity": null,
     "dateKind": "NEXT_PAYMENT_DATE",
     "date": "2026-12-10",
     "ageDays": null,
     "daysUntilDue": 11,
     "overdue": false,
     "amount": 450.0,
     "currency": "USD",
     "amountVnd": 11385000.0,
     "usdToVndRate": 25300.0
    }
   ],
   "unavailableReason": null
  },
  {
   "ruleId": "STALE_VALUATION",
   "status": "UNAVAILABLE",
   "observed": null,
   "threshold": {
    "comparison": "GREATER_THAN",
    "value": 30,
    "unit": "DAYS"
   },
   "evidence": [],
   "unavailableReason": "NO_ASSETS"
  },
  {
   "ruleId": "STALE_EXCHANGE_RATE",
   "status": "ATTENTION",
   "observed": {
    "value": 78,
    "unit": "DAYS",
    "subject": null,
    "numeratorVnd": null,
    "denominatorVnd": null,
    "date": "2026-09-12"
   },
   "threshold": {
    "comparison": "GREATER_THAN",
    "value": 5,
    "unit": "DAYS"
   },
   "evidence": [
    {
     "sourceType": "EXCHANGE_RATE",
     "sourceId": null,
     "name": null,
     "category": null,
     "liquidity": null,
     "dateKind": "RATE_EFFECTIVE_DATE",
     "date": "2026-09-12",
     "ageDays": 78,
     "daysUntilDue": null,
     "overdue": null,
     "amount": null,
     "currency": null,
     "amountVnd": null,
     "usdToVndRate": 25100.0
    }
   ],
   "unavailableReason": null
  }
 ]
}
### D1 database refuses a VND row with a rate
ERROR:  new row for relation "liabilities" violates check constraint "liabilities_rate_only_for_usd"
DETAIL:  Failing row contains (a0000000-0000-4000-8000-00000000000b, 0f2c8d14-6b3a-4c7e-9f51-8ad2e6b40c93, Thẻ tín dụng Techcombank, CREDIT_CARD_BALANCE, 38500000.00, VND, null, null, null, null, null, null, null, null, 2026-11-29 09:17:24.017845+00, 2026-11-29 09:17:24.017845+00, 25100.000000, 2026-09-12).

### D2 database refuses a half rate
ERROR:  new row for relation "liabilities" violates check constraint "liabilities_rate_is_complete"
DETAIL:  Failing row contains (a0000000-0000-4000-8000-00000000000a, 0f2c8d14-6b3a-4c7e-9f51-8ad2e6b40c93, Bảo lãnh USD cũ, GUARANTEE_OBLIGATION, 10000.00, USD, null, null, null, null, null, null, null, null, 2026-11-29 09:17:24.017845+00, 2026-11-29 09:17:24.017845+00, 25100.000000, null).


### A1 USD asset for A (converted at the settings rate)
POST /assets
{"name": "Tài khoản USD", "category": "BANK_ACCOUNT", "currentValue": 20000.0, "currency": "USD", "valuationDate": "2026-11-27", "liquidity": "HIGH"}
-> HTTP 201
{
 "id": "a025f5e8-aad9-458a-b969-6c883829c1fe",
 "name": "Tài khoản USD",
 "category": "BANK_ACCOUNT",
 "currentValue": 20000.0,
 "currency": "USD",
 "valuationDate": "2026-11-27",
 "liquidity": "HIGH",
 "purchaseValue": null,
 "purchaseDate": null,
 "quantity": null,
 "institution": null,
 "notes": null,
 "symbol": null,
 "costPerUnit": null,
 "currentPricePerUnit": null,
 "interestRate": null,
 "createdAt": "2026-11-29T09:18:36.607077Z",
 "updatedAt": "2026-11-29T09:18:36.607077Z"
}

### A2 VND asset for A
POST /assets
{"name": "Căn hộ Thảo Điền", "category": "REAL_ESTATE", "currentValue": 7500000000.0, "currency": "VND", "valuationDate": "2026-11-20", "liquidity": "LOW"}
-> HTTP 201
{
 "id": "1be1f481-00ac-4545-82e5-a15b1234fadf",
 "name": "Căn hộ Thảo Điền",
 "category": "REAL_ESTATE",
 "currentValue": 7500000000.0,
 "currency": "VND",
 "valuationDate": "2026-11-20",
 "liquidity": "LOW",
 "purchaseValue": null,
 "purchaseDate": null,
 "quantity": null,
 "institution": null,
 "notes": null,
 "symbol": null,
 "costPerUnit": null,
 "currentPricePerUnit": null,
 "interestRate": null,
 "createdAt": "2026-11-29T09:18:36.629216Z",
 "updatedAt": "2026-11-29T09:18:36.629216Z"
}

### S4 snapshot for A with assets
GET /wealth-snapshot
-> HTTP 200
{
 "asOfDate": "2026-11-29",
 "timeZone": "Asia/Ho_Chi_Minh",
 "currency": "VND",
 "exchangeRate": {
  "usdToVndRate": 25100.0,
  "effectiveDate": "2026-09-12"
 },
 "complete": true,
 "kpis": {
  "totalAssets": {
   "amountVnd": 8002000000.0,
   "knownAmountVnd": 8002000000.0,
   "recordCount": 2,
   "excludedRecordCount": 0
  },
  "totalLiabilities": {
   "amountVnd": 542500000.0,
   "knownAmountVnd": 542500000.0,
   "recordCount": 3,
   "excludedRecordCount": 0
  },
  "netWorth": 7459500000.0,
  "debtToAssetRatio": 0.067796,
  "liquidAssets": {
   "amountVnd": 502000000.0,
   "knownAmountVnd": 502000000.0,
   "recordCount": 1,
   "excludedRecordCount": 0
  },
  "lastDataUpdate": "2026-11-29"
 },
 "assetsByCategory": [
  {
   "category": "REAL_ESTATE",
   "amountVnd": 7500000000.0,
   "knownAmountVnd": 7500000000.0,
   "recordCount": 1,
   "excludedRecordCount": 0
  },
  {
   "category": "BANK_ACCOUNT",
   "amountVnd": 502000000.0,
   "knownAmountVnd": 502000000.0,
   "recordCount": 1,
   "excludedRecordCount": 0
  }
 ],
 "assetsByLiquidity": [
  {
   "liquidity": "HIGH",
   "amountVnd": 502000000.0,
   "knownAmountVnd": 502000000.0,
   "recordCount": 1,
   "excludedRecordCount": 0
  },
  {
   "liquidity": "LOW",
   "amountVnd": 7500000000.0,
   "knownAmountVnd": 7500000000.0,
   "recordCount": 1,
   "excludedRecordCount": 0
  }
 ],
 "largestAssets": {
  "items": [
   {
    "assetId": "1be1f481-00ac-4545-82e5-a15b1234fadf",
    "name": "Căn hộ Thảo Điền",
    "category": "REAL_ESTATE",
    "liquidity": "LOW",
    "valueVnd": 7500000000.0,
    "valuationDate": "2026-11-20"
   },
   {
    "assetId": "a025f5e8-aad9-458a-b969-6c883829c1fe",
    "name": "Tài khoản USD",
    "category": "BANK_ACCOUNT",
    "liquidity": "HIGH",
    "valueVnd": 502000000.0,
    "valuationDate": "2026-11-27"
   }
  ],
  "excludedRecordCount": 0
 },
 "upcomingLiabilityDues": {
  "windowDays": 30,
  "windowEnd": "2026-12-29",
  "items": [
   {
    "liabilityId": "279cafa4-dddf-4b86-9c6c-3bdfdccb6e5e",
    "name": "Vay USD mua xe",
    "category": "BANK_LOAN",
    "dueKind": "PAYMENT",
    "dueDate": "2026-12-10",
    "overdue": false,
    "amount": 450.0,
    "currency": "USD",
    "amountVnd": 11385000.0
   }
  ]
 },
 "sourceDates": [
  {
   "sourceType": "LIABILITY",
   "sourceId": "a0000000-0000-4000-8000-00000000000a",
   "name": "Bảo lãnh USD cũ",
   "date": "2026-11-29"
  },
  {
   "sourceType": "LIABILITY",
   "sourceId": "a0000000-0000-4000-8000-00000000000b",
   "name": "Thẻ tín dụng Techcombank",
   "date": "2026-11-29"
  },
  {
   "sourceType": "LIABILITY",
   "sourceId": "279cafa4-dddf-4b86-9c6c-3bdfdccb6e5e",
   "name": "Vay USD mua xe",
   "date": "2026-11-29"
  },
  {
   "sourceType": "ASSET",
   "sourceId": "a025f5e8-aad9-458a-b969-6c883829c1fe",
   "name": "Tài khoản USD",
   "date": "2026-11-27"
  },
  {
   "sourceType": "ASSET",
   "sourceId": "1be1f481-00ac-4545-82e5-a15b1234fadf",
   "name": "Căn hộ Thảo Điền",
   "date": "2026-11-20"
  },
  {
   "sourceType": "EXCHANGE_RATE",
   "sourceId": null,
   "name": null,
   "date": "2026-09-12"
  }
 ],
 "assets": [
  {
   "id": "1be1f481-00ac-4545-82e5-a15b1234fadf",
   "name": "Căn hộ Thảo Điền",
   "category": "REAL_ESTATE",
   "liquidity": "LOW",
   "value": 7500000000.0,
   "currency": "VND",
   "valueVnd": 7500000000.0,
   "valuationDate": "2026-11-20"
  },
  {
   "id": "a025f5e8-aad9-458a-b969-6c883829c1fe",
   "name": "Tài khoản USD",
   "category": "BANK_ACCOUNT",
   "liquidity": "HIGH",
   "value": 20000.0,
   "currency": "USD",
   "valueVnd": 502000000.0,
   "valuationDate": "2026-11-27"
  }
 ],
 "liabilities": [
  {
   "id": "279cafa4-dddf-4b86-9c6c-3bdfdccb6e5e",
   "name": "Vay USD mua xe",
   "category": "BANK_LOAN",
   "outstandingBalance": 10000.0,
   "currency": "USD",
   "usdToVndRate": 25300.0,
   "rateEffectiveDate": "2026-11-28",
   "outstandingBalanceVnd": 253000000.0,
   "nextPaymentDate": "2026-12-10",
   "maturityDate": null,
   "recurringPaymentAmount": 450.0,
   "recurringPaymentFrequency": "MONTHLY",
   "updatedOn": "2026-11-29"
  },
  {
   "id": "a0000000-0000-4000-8000-00000000000a",
   "name": "Bảo lãnh USD cũ",
   "category": "GUARANTEE_OBLIGATION",
   "outstandingBalance": 10000.0,
   "currency": "USD",
   "usdToVndRate": 25100.0,
   "rateEffectiveDate": "2026-09-12",
   "outstandingBalanceVnd": 251000000.0,
   "nextPaymentDate": null,
   "maturityDate": null,
   "recurringPaymentAmount": null,
   "recurringPaymentFrequency": null,
   "updatedOn": "2026-11-29"
  },
  {
   "id": "a0000000-0000-4000-8000-00000000000b",
   "name": "Thẻ tín dụng Techcombank",
   "category": "CREDIT_CARD_BALANCE",
   "outstandingBalance": 38500000.0,
   "currency": "VND",
   "usdToVndRate": null,
   "rateEffectiveDate": null,
   "outstandingBalanceVnd": 38500000.0,
   "nextPaymentDate": null,
   "maturityDate": null,
   "recurringPaymentAmount": null,
   "recurringPaymentFrequency": null,
   "updatedOn": "2026-11-29"
  }
 ]
}

### I2 insights for A with assets
GET /wealth-snapshot/insights
-> HTTP 200
{
 "asOfDate": "2026-11-29",
 "timeZone": "Asia/Ho_Chi_Minh",
 "complete": true,
 "thresholds": {
  "maxCategoryShare": 0.5,
  "maxDebtToAssetRatio": 0.4,
  "maxLowLiquidityShare": 0.6,
  "dueWindowDays": 30,
  "maxValuationAgeDays": 30,
  "maxExchangeRateAgeDays": 5
 },
 "insights": [
  {
   "ruleId": "CATEGORY_CONCENTRATION",
   "status": "ATTENTION",
   "observed": {
    "value": 0.937266,
    "unit": "FRACTION",
    "subject": "REAL_ESTATE",
    "numeratorVnd": 7500000000.0,
    "denominatorVnd": 8002000000.0,
    "date": null
   },
   "threshold": {
    "comparison": "GREATER_THAN",
    "value": 0.5,
    "unit": "FRACTION"
   },
   "evidence": [
    {
     "sourceType": "ASSET",
     "sourceId": "1be1f481-00ac-4545-82e5-a15b1234fadf",
     "name": "Căn hộ Thảo Điền",
     "category": "REAL_ESTATE",
     "liquidity": "LOW",
     "dateKind": "VALUATION_DATE",
     "date": "2026-11-20",
     "ageDays": 9,
     "daysUntilDue": null,
     "overdue": null,
     "amount": 7500000000.0,
     "currency": "VND",
     "amountVnd": 7500000000.0,
     "usdToVndRate": null
    }
   ],
   "unavailableReason": null
  },
  {
   "ruleId": "DEBT_TO_ASSET_RATIO",
   "status": "OK",
   "observed": {
    "value": 0.067796,
    "unit": "FRACTION",
    "subject": null,
    "numeratorVnd": 542500000.0,
    "denominatorVnd": 8002000000.0,
    "date": null
   },
   "threshold": {
    "comparison": "GREATER_THAN",
    "value": 0.4,
    "unit": "FRACTION"
   },
   "evidence": [
    {
     "sourceType": "LIABILITY",
     "sourceId": "279cafa4-dddf-4b86-9c6c-3bdfdccb6e5e",
     "name": "Vay USD mua xe",
     "category": "BANK_LOAN",
     "liquidity": null,
     "dateKind": "UPDATED_ON",
     "date": "2026-11-29",
     "ageDays": 0,
     "daysUntilDue": null,
     "overdue": null,
     "amount": 10000.0,
     "currency": "USD",
     "amountVnd": 253000000.0,
     "usdToVndRate": 25300.0
    },
    {
     "sourceType": "LIABILITY",
     "sourceId": "a0000000-0000-4000-8000-00000000000a",
     "name": "Bảo lãnh USD cũ",
     "category": "GUARANTEE_OBLIGATION",
     "liquidity": null,
     "dateKind": "UPDATED_ON",
     "date": "2026-11-29",
     "ageDays": 0,
     "daysUntilDue": null,
     "overdue": null,
     "amount": 10000.0,
     "currency": "USD",
     "amountVnd": 251000000.0,
     "usdToVndRate": 25100.0
    },
    {
     "sourceType": "LIABILITY",
     "sourceId": "a0000000-0000-4000-8000-00000000000b",
     "name": "Thẻ tín dụng Techcombank",
     "category": "CREDIT_CARD_BALANCE",
     "liquidity": null,
     "dateKind": "UPDATED_ON",
     "date": "2026-11-29",
     "ageDays": 0,
     "daysUntilDue": null,
     "overdue": null,
     "amount": 38500000.0,
     "currency": "VND",
     "amountVnd": 38500000.0,
     "usdToVndRate": null
    }
   ],
   "unavailableReason": null
  },
  {
   "ruleId": "LOW_LIQUIDITY_SHARE",
   "status": "ATTENTION",
   "observed": {
    "value": 0.937266,
    "unit": "FRACTION",
    "subject": null,
    "numeratorVnd": 7500000000.0,
    "denominatorVnd": 8002000000.0,
    "date": null
   },
   "threshold": {
    "comparison": "GREATER_THAN",
    "value": 0.6,
    "unit": "FRACTION"
   },
   "evidence": [
    {
     "sourceType": "ASSET",
     "sourceId": "1be1f481-00ac-4545-82e5-a15b1234fadf",
     "name": "Căn hộ Thảo Điền",
     "category": "REAL_ESTATE",
     "liquidity": "LOW",
     "dateKind": "VALUATION_DATE",
     "date": "2026-11-20",
     "ageDays": 9,
     "daysUntilDue": null,
     "overdue": null,
     "amount": 7500000000.0,
     "currency": "VND",
     "amountVnd": 7500000000.0,
     "usdToVndRate": null
    }
   ],
   "unavailableReason": null
  },
  {
   "ruleId": "UPCOMING_LIABILITY_DUE",
   "status": "ATTENTION",
   "observed": {
    "value": 11,
    "unit": "DAYS",
    "subject": null,
    "numeratorVnd": null,
    "denominatorVnd": null,
    "date": "2026-12-10"
   },
   "threshold": {
    "comparison": "AT_MOST",
    "value": 30,
    "unit": "DAYS"
   },
   "evidence": [
    {
     "sourceType": "LIABILITY",
     "sourceId": "279cafa4-dddf-4b86-9c6c-3bdfdccb6e5e",
     "name": "Vay USD mua xe",
     "category": "BANK_LOAN",
     "liquidity": null,
     "dateKind": "NEXT_PAYMENT_DATE",
     "date": "2026-12-10",
     "ageDays": null,
     "daysUntilDue": 11,
     "overdue": false,
     "amount": 450.0,
     "currency": "USD",
     "amountVnd": 11385000.0,
     "usdToVndRate": 25300.0
    }
   ],
   "unavailableReason": null
  },
  {
   "ruleId": "STALE_VALUATION",
   "status": "OK",
   "observed": {
    "value": 9,
    "unit": "DAYS",
    "subject": null,
    "numeratorVnd": null,
    "denominatorVnd": null,
    "date": "2026-11-20"
   },
   "threshold": {
    "comparison": "GREATER_THAN",
    "value": 30,
    "unit": "DAYS"
   },
   "evidence": [
    {
     "sourceType": "ASSET",
     "sourceId": "1be1f481-00ac-4545-82e5-a15b1234fadf",
     "name": "Căn hộ Thảo Điền",
     "category": "REAL_ESTATE",
     "liquidity": "LOW",
     "dateKind": "VALUATION_DATE",
     "date": "2026-11-20",
     "ageDays": 9,
     "daysUntilDue": null,
     "overdue": null,
     "amount": 7500000000.0,
     "currency": "VND",
     "amountVnd": 7500000000.0,
     "usdToVndRate": null
    }
   ],
   "unavailableReason": null
  },
  {
   "ruleId": "STALE_EXCHANGE_RATE",
   "status": "ATTENTION",
   "observed": {
    "value": 78,
    "unit": "DAYS",
    "subject": null,
    "numeratorVnd": null,
    "denominatorVnd": null,
    "date": "2026-09-12"
   },
   "threshold": {
    "comparison": "GREATER_THAN",
    "value": 5,
    "unit": "DAYS"
   },
   "evidence": [
    {
     "sourceType": "EXCHANGE_RATE",
     "sourceId": null,
     "name": null,
     "category": null,
     "liquidity": null,
     "dateKind": "RATE_EFFECTIVE_DATE",
     "date": "2026-09-12",
     "ageDays": 78,
     "daysUntilDue": null,
     "overdue": null,
     "amount": null,
     "currency": null,
     "amountVnd": null,
     "usdToVndRate": 25100.0
    },
    {
     "sourceType": "ASSET",
     "sourceId": "a025f5e8-aad9-458a-b969-6c883829c1fe",
     "name": "Tài khoản USD",
     "category": "BANK_ACCOUNT",
     "liquidity": "HIGH",
     "dateKind": "VALUATION_DATE",
     "date": "2026-11-27",
     "ageDays": 2,
     "daysUntilDue": null,
     "overdue": null,
     "amount": 20000.0,
     "currency": "USD",
     "amountVnd": 502000000.0,
     "usdToVndRate": null
    }
   ],
   "unavailableReason": null
  }
 ]
}
```
