# Manual test guide — wealth snapshot insights

`GET /api/v1/wealth-snapshot/insights` ships without automated tests, by Product Owner direction. This
guide covers the liquidity rule as changed on 29/11/2026 (`LOW_LIQUIDITY_SHARE` now reads the liquid
share against a 20 % minimum, design #66). The other five rules are unchanged; their full scenario run
is recorded in
[`plans/reports/manual-verification-261124-1010-GH-68-snapshot-insights.md`](../plans/reports/manual-verification-261124-1010-GH-68-snapshot-insights.md).
The rule table is in [`api-contract-conventions.md`](./api-contract-conventions.md#wealth-snapshot-insights--implemented).

## Set up the run

Use a database of your own, never the shared `rikkaus` one. With the compose Postgres on 5432:

```bash
docker exec rikkaus_wealth_os-postgres-1 psql -U rikkaus -d postgres -c "create database rikkaus_insights_check"
```

```bash
JAVA_HOME=/opt/homebrew/opt/openjdk@25/libexec/openjdk.jdk/Contents/Home ./services/api/mvnw -q -f services/api/pom.xml clean package -DskipTests
```

```bash
DB_URL=jdbc:postgresql://localhost:5432/rikkaus_insights_check /opt/homebrew/opt/openjdk@25/libexec/openjdk.jdk/Contents/Home/bin/java -jar services/api/target/rikkaus-wealth-api-0.0.1-SNAPSHOT.jar --spring.profiles.active=local --server.port=8082
```

Helpers, with `B=http://127.0.0.1:8082/api/v1` and dates in `Asia/Ho_Chi_Minh`:

```bash
tok() { curl -sf -X POST $B/auth/dev-sign-in -H 'Content-Type: application/json' -d "{\"email\":\"$1\",\"displayName\":\"$2\"}" | jq -r .accessToken; }
asset() { curl -sf -X POST $B/assets -H "Authorization: Bearer $1" -H 'Content-Type: application/json' -d "{\"name\":\"$2\",\"category\":\"$3\",\"currentValue\":$4,\"currency\":\"$5\",\"valuationDate\":\"$(TZ=Asia/Ho_Chi_Minh date +%F)\",\"liquidity\":\"$6\"}" | jq -r .id; }
liq() { curl -s -H "Authorization: Bearer $1" $B/wealth-snapshot/insights | jq -c '.insights[]|select(.ruleId=="LOW_LIQUIDITY_SHARE")|{status,value:.observed.value,num:.observed.numeratorVnd,den:.observed.denominatorVnd,threshold,evidence:[.evidence[].name]}'; }
```

`asset` uses `-f`, so a refused record prints nothing: check each returns an id.

## The cases

| Case | Records (liquidity) | Expect |
|---|---|---|
| Design fixture | `Tài khoản thanh toán Vietcombank` 650.000.000 ₫ `HIGH`, `Tiền gửi kỳ hạn 12 tháng` 1.200.000.000 ₫ `HIGH`, `Danh mục cổ phiếu HOSE` 2.150.000.000 ₫ `MEDIUM`, `Căn hộ Thảo Điền` 7.500.000.000 ₫ `LOW`, `Tiền gửi USD` 20.000 USD `MEDIUM` at 25.100 | `ATTENTION`, `value 0.154141` = `1850000000.00 / 12002000000.00`, `threshold {LESS_THAN, 0.200000, FRACTION}`, evidence the two `HIGH` assets; `kpis.liquidAssets.amountVnd` of `GET /wealth-snapshot` is the same `1850000000.00` |
| Above the minimum | 900.000.000 ₫ `HIGH`, 800.000.000 ₫ `HIGH`, 4.300.000.000 ₫ `LOW` | `OK`, `0.283333` |
| Exactly 20 % | 250.000.000 ₫ `HIGH`, 1.000.000.000 ₫ `MEDIUM` | `OK`, `0.200000`: equal is not below |
| No liquid asset | 2.400.000.000 ₫ `LOW` | `ATTENTION`, a real `0.000000`, `num 0.00`, evidence `[]` |
| USD without a rate | 148.000.000 ₫ `HIGH`, 20.000 USD `HIGH`, no rate declared | `UNAVAILABLE`, `MISSING_EXCHANGE_RATE`, evidence the USD asset |
| No record | a fresh account | `UNAVAILABLE`, `NO_ASSETS` |
| Thresholds block | any account | `thresholds.minLiquidShare` is `0.200000`; there is no `maxLowLiquidityShare` |
| Advisor | the design fixture account, `GET /advisor-report` | finding `WEALTH_SNAPSHOT:LOW_LIQUIDITY_SHARE` `ATTENTION`, `threshold.property` `rikkaus.snapshot.insights.min-liquid-share`, `relativeDeviation 0.229295`, affected records the two `HIGH` assets |

## Tear down

Stop the API (`Ctrl-C`), then drop the database:

```bash
docker exec rikkaus_wealth_os-postgres-1 psql -U rikkaus -d postgres -c "drop database rikkaus_insights_check"
```
