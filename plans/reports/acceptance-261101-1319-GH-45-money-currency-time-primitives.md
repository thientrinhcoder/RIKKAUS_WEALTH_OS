# Issue #45 acceptance — money, currency, exchange-rate and time primitives

Date: 2026-11-01
Branch: `thientrinhcoder/feat/issue-45-money-currency-time-primitives`
Worktree: `.claude/worktrees/issue-45-money-currency-time-primitives`, cut fresh from `origin/main` at
`9c22956` (the merge of PR #127, the issue-47 CI/CD work).

## Outcome

The backend now has the exact-decimal primitives every later slice needs: an amount bound to its
currency, a positive rate carrying the date it takes effect, the conversion trail between them, and
the UTC-storage plus display-zone conventions. Six new files, all under `shared/`, all free of
Spring, JPA and Jackson. Nothing is on the wire: no route, no schema change, no `openapi.json` diff.

## What was built

| File | What it settles |
|---|---|
| `shared/money/Currency.java` | `VND` (scale 0) and `USD` (scale 2) as a closed enum, with `REPORTING` naming VND once. |
| `shared/money/Money.java` | `BigDecimal` amount normalized to the currency's scale with `HALF_UP`; `add`, `subtract`, `negate`, sign predicates and `compareTo`, all refusing a currency mismatch. |
| `shared/money/ExchangeRate.java` | `from`, `to`, rate and `effectiveDate` as one value. Rejects a non-positive rate and a currency converted to itself. Rate held to `RATE_SCALE = 6`. |
| `shared/money/ConversionTrace.java` | `convert(Money, ExchangeRate)` returning original, rate and result together, rounding exactly once. |
| `shared/time/TimeConventions.java` | `STORAGE_ZONE = UTC`, `DEFAULT_DISPLAY_ZONE = Asia/Ho_Chi_Minh`, and `now` / `today` / `inZone`, each taking a `Clock` and an explicit zone. |
| `shared/money/package-info.java`, `shared/time/package-info.java` | Why each package exists and what it deliberately leaves to a consumer. |

## Product Owner decisions this session recorded

- **Currency is a project enum**, not `java.util.Currency`. A JPY amount cannot be constructed, which
  matches issue #43's non-goal, and an exhaustive `switch` needs no default branch.
- **Scale normalizes on construction** — VND 0, USD 2, `HALF_UP` — so `Money` equality is total and
  usable as a map key. The consequence is that a conversion rounds once, at the end, which
  `ConversionTrace.convert` enforces by multiplying exact values before constructing the result.
- **JPA mapping deferred.** No embeddable, no converter, no migration. The first slice to store money
  (#48/#50) picks the column shape.
- **No unit tests and no test execution**, at the Product Owner's instruction.
- **Behavioural evidence deferred to #48/#50**, because #45 adds no HTTP route to exercise.

## Verification performed

| Check | Command | Result |
|---|---|---|
| Formatting gate | `spotless:check`, bound to `validate` | Passed. |
| Main source compilation | `JAVA_HOME=/opt/homebrew/opt/openjdk@25/libexec/openjdk.jdk/Contents/Home ./services/api/mvnw -f services/api/pom.xml compile` | `BUILD SUCCESS`, 51 source files compiled with `release 25`. |

A note for whoever builds this next: the machine's default JDK is 21, and the project requires 25, so
a bare `./mvnw compile` fails with `release version 25 not supported`. The `JAVA_HOME` above is what
makes it work locally. Maven also needs network access on first run in a fresh worktree, because the
Jackson BOM overrides pinned by the issue-47 work are not yet in the local repository.

## Arithmetic verified by reading, against the frozen #43 specimen

The design artifact's fixed reconciliation is `20.000 USD × 25.100 VND/USD = 502.000.000 ₫`, effective
`12/09/2026`. Through these types: `Money.of("20000", USD)` normalizes to `20000.00`;
`ExchangeRate.of(USD, VND, "25100", 2026-09-12)` normalizes to `25100.000000`; their product is
`502000000.00000000`, exact at scale 8; constructing the result as VND rounds that once to
`502000000`. No value is lost, because the product is exact before the single rounding step.

## Gaps, stated plainly

1. **No tests were written and none were run.** This is a deliberate Product Owner decision, and it
   is a gap against issue #45's own acceptance criterion "Unit/integration/Testcontainers tests
   pass" and against the repository development rules. The arithmetic above is verified by reading,
   not by execution. In particular, nothing has mechanically confirmed that a currency mismatch
   throws, that a zero rate is rejected, or that `today` derives the user's day rather than the
   server's.
2. **The ArchUnit rule was not strengthened.** `ArchitectureRulesTest.monetaryFieldsUseExactDecimalTypes`
   carries a note asking that, once the money primitives land, its name heuristic be replaced by a
   rule requiring these types. A new ArchUnit rule is itself a test, and this session could not run
   the suite, so shipping an unexecuted rule would risk turning CI red on something nobody has seen
   pass. The existing rule still bans `double` and `float` on money-named fields and still passes.
   The replacement belongs with the first slice that is verified normally.
3. **The issue's generic criteria about OpenAPI examples and ownership checks do not apply here.**
   There is no route, so there is no contract to update and no owner-scoped query to guard. They
   become live for #48/#50.
4. **Nothing is committed or pushed.** The work sits in the worktree's working tree.

## Two CI fixes carried on the same branch

Neither belongs to issue #45. Both were made because the pipeline failed on this branch for reasons
unrelated to the primitives, and the second was found while verifying the first.

`bd9e197` — the secret scan read `POSTGRES_PASSWORD = aws_ssm_parameter.database_password.arn` in
`infra/aws/apprunner.tf` as a password literal. It is a reference to where the password lives, and
`postgres-password-literal` captures whatever follows the name, which in HCL is an unquoted
expression. The line is on the unmerged issue-47 branch; the scan reaches it because `gitleaks git`
runs with no `--log-opts` and walks every ref the runner fetched.

`b3f8c67` — the "Sample session payloads quoted in Markdown" allowlist paired a `\.md$` path entry
with `condition = "AND"`. `paths` is not the second half of an AND; gitleaks applies it as a file
skip, so **every Markdown file in the repository was exempt from every rule in `.gitleaks.toml`**. A
canary carrying a bare `POSTGRES_PASSWORD`, a full-length `RIKKAUS_JWT_SECRET` and an
inline-credential JDBC URL scanned clean before the fix and fires after it. Scanning Markdown for
real then surfaced one true false positive, the `jdbc:postgresql://user:password@host` row in the
issue #47 phase-05 plan's table of planted canaries, now exempted by value rather than by file.

Both were verified with canaries rather than by assumption, and `b3f8c67` was checked against all 84
historical versions of the repository's Markdown files, because the scan walks git history rather
than the working tree. I made the same `paths`-with-AND mistake myself in the first attempt at
`bd9e197`; the canary is what caught it, and both entries now carry a comment saying so.

One thing deliberately left alone: the `docs/api-contract-conventions.md` allowlist is a whole-file
skip of the same kind, but a documented, intentional one rather than a misunderstanding. Testing
showed it is now redundant — every historical version of that file scans clean without it, because
the example-line allowlists already cover its payloads — so it could be removed, but that is its
author's decision and not a defect to fix unasked.

## Unresolved questions

- Who strengthens the ArchUnit money rule, and when: the next backend slice, or a follow-up on this
  issue once tests are back in scope?
- `Currency.REPORTING` is a compile-time constant today. If the reporting currency is ever to become
  a per-user setting, that is a product decision #48/#50 will meet first.
