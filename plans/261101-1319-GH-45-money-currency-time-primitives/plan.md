---
title: "Issue #45 money, currency, exchange-rate and time primitives"
description: "Exact-decimal value objects and conversion traceability for the backend, plus the UTC storage and display-zone conventions every later slice reads time through."
status: complete
priority: P1
effort: "0.5d"
issue: 45
branch: thientrinhcoder/feat/issue-45-money-currency-time-primitives
tags: [backend, money, currency, time]
blockedBy: [6, 8]
blocks: [48, 50, 51, 57, 63, 69, 84]
created: 2026-11-01
---

# Issue #45 money, currency, exchange-rate and time primitives

## Outcome

Later backend slices can represent an amount of money, convert a USD amount into the VND reporting
currency while keeping the rate and its effective date, and read the current time, without any of
them choosing a numeric type, a rounding rule or a timezone for themselves. The primitives are
exact-decimal throughout and framework-free.

## Constraints

- Exact decimal only. No `double`, `float`, `Double` or `Float` anywhere in a monetary path
  (`ARCHITECTURE_TECHNOLOGY_DECISIONS.md:141`).
- A conversion retains the rate and the effective date used
  (`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:399-405`).
- Timestamps are stored in UTC and displayed in the user's configured timezone
  (`ARCHITECTURE_TECHNOLOGY_DECISIONS.md:154`).
- The wire shape and display rules are already frozen by the accepted design for issue #43
  (`docs/money-currency-time-primitives-review.html`, section 07 handoff matrix). The reconciliation
  specimen is `20.000 USD x 25.100 VND/USD = 502.000.000 VND`, effective `12/09/2026`.
- `shared/` is the only sanctioned cross-cutting package, so these types live there rather than in a
  feature slice.
- Keep the primitives free of Spring, JPA and Jackson annotations, so no consumer inherits a
  persistence or serialization decision this issue did not make.

## Product Owner decisions recorded in this session

| Decision | Chosen | Consequence |
|---|---|---|
| Currency representation | Project enum `Currency { VND, USD }` | A JPY amount cannot be constructed at all, which matches issue #43's non-goal. Adding a currency later turns every exhaustive `switch` into a compile error instead of a silent fallthrough. |
| Scale and rounding | Normalize on construction: VND scale 0, USD scale 2, `HALF_UP` | `Money` equality is total, so it is safe as a map key and in assertions. A conversion must therefore round exactly once, at the end. |
| JPA mapping | Deferred | No `@Embeddable`, no `AttributeConverter`, no migration. The first slice that stores money (#48/#50) chooses the column shape. |
| Verification | No unit tests, no test execution | Deliberate, at the Product Owner's instruction. See "Verification policy". |
| Behavioural evidence | Deferred to #48/#50 | This issue adds no HTTP route, so there is nothing to exercise manually until the exchange-rate settings endpoint lands. |

## Non-goals

- No HTTP route, no OpenAPI change, no `openapi.json` regeneration. Issue #45 adds no public surface.
- No persistence: no entity, no embeddable, no converter, no Flyway migration.
- No currency beyond VND and USD, and no live exchange-rate provider.
- No display formatting. Grouping separators, the currency symbol and relative time are frontend
  work owned by issue #44.
- No ratio or financial-health arithmetic. The zero-denominator rule belongs to the insight work.
- No replacement of the name-heuristic ArchUnit rule. See "Deliberate omission".

## Deliverables

| Path | Role |
|---|---|
| `services/api/src/main/java/com/rikkaus/wealth/shared/money/Currency.java` | The closed set of currencies, each carrying its decimal scale. Names VND as the reporting currency. |
| `services/api/src/main/java/com/rikkaus/wealth/shared/money/Money.java` | An amount bound to a currency, normalized to that currency's scale, with same-currency arithmetic. |
| `services/api/src/main/java/com/rikkaus/wealth/shared/money/ExchangeRate.java` | A positive exact-decimal rate between two different currencies, with the date it takes effect. |
| `services/api/src/main/java/com/rikkaus/wealth/shared/money/ConversionTrace.java` | The audit record: original amount, the rate and effective date applied, and the converted result. |
| `services/api/src/main/java/com/rikkaus/wealth/shared/money/package-info.java` | Why the package exists and what it deliberately does not do. |
| `services/api/src/main/java/com/rikkaus/wealth/shared/time/TimeConventions.java` | UTC as the storage zone, `Asia/Ho_Chi_Minh` as the default display zone, and the clock-driven accessors. |
| `services/api/src/main/java/com/rikkaus/wealth/shared/time/package-info.java` | The date-only versus instant distinction. |

## Phases

| Phase | Work | Validation |
|---|---|---|
| 1. Money and currency | `Currency`, `Money`. | Compiles; scale normalization and the same-currency guard are stated in Javadoc. |
| 2. Rate and conversion trace | `ExchangeRate`, `ConversionTrace`. | Compiles; the #43 specimen reconciles by hand through the single rounding step. |
| 3. Time conventions | `TimeConventions`. | Compiles; UTC storage and display-zone derivation are separated. |
| 4. Build gate | Compile main sources and run the Spotless formatting check. | `spotless:check` and `compile` both pass. |

## Acceptance criteria

- [x] No monetary or rate value is represented by a binary floating-point type.
- [x] A conversion result carries the original amount, the exact rate and the effective date.
- [x] Adding or subtracting across currencies is rejected rather than silently coerced.
- [x] A rate of zero or less, and a rate from a currency to itself, are rejected.
- [x] The business date is derived in an explicit zone, never from the server's default zone.
- [x] `./mvnw -f services/api/pom.xml compile` succeeds and the Spotless gate passes.
- [x] No Phase 2 behaviour and no placeholder data.

## Verification policy

The Product Owner instructed that this issue ships without unit tests and without running the test
suite. Compilation and the Spotless formatting gate are the only executed checks. This is a stated
gap against issue #45's own acceptance criterion "Unit/integration/Testcontainers tests pass", and
against the repository development rules, which call for focused tests on touched behaviour. The
arithmetic is therefore verified by reading, against the frozen #43 specimen, and not by execution.
The first behavioural evidence will come from #48/#50, which consumes these types over HTTP.

## Deliberate omission

`ArchitectureRulesTest.monetaryFieldsUseExactDecimalTypes` carries a note asking that, once the
money primitives land, the name heuristic be replaced by a rule requiring these types. That
replacement is not made here. A new ArchUnit rule is itself a test, and this session is not
permitted to run the suite, so strengthening the rule without executing it once would risk turning
CI red on a rule nobody has seen pass. The existing rule still bans `double` and `float` on fields
named like money and continues to pass. The replacement belongs with the first slice that is
verified normally.

## Sources

- [Issue #45](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/45)
- [Parent feature #10](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/10)
- Accepted design: `plans/260913-1721-issue-43-money-currency-time-design/plan.md`,
  `docs/money-currency-time-primitives-review.html`
- `ARCHITECTURE_TECHNOLOGY_DECISIONS.md:140-156`
- `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:394-405`

## Documentation impact

None. `docs/api-contract-conventions.md` describes what a client can build against, and this issue
puts nothing on the wire. The reasoning behind each decision is carried in the Javadoc of the types
themselves, as the existing `shared/` sources do. When #48/#50 exposes a rate over HTTP, the wire
shape is documented there.
