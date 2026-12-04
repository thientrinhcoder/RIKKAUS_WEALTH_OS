# Manual verification: explainable Wealth Snapshot insights (#67)

Date: 04/12/2026. Branch `claude/sweet-jang-dafd15`, based on `main` at `bcb9068`.

## Result

Every scenario in [the scenario table](../261204-1858-gh-67-snapshot-insights/phase-01-test-scenarios.md)
passed against the real API and a real Postgres database, at 360px and 1440px. All static gates
pass. No new unit tests were written; the existing suite passes unchanged.

## Environment

- API: the `main` jar, run with `--spring.profiles.active=local --server.port=8670`. The database
  was `rikkaus_fe_67` on the local docker Postgres. `API_ALLOWED_ORIGINS=http://localhost:8671`.
- Web: `expo start --web --port 8671` with `EXPO_PUBLIC_API_BASE_URL=http://localhost:8670` and
  `EXPO_PUBLIC_DEV_SIGN_IN=local`. Expo was restarted after the last edit, so the bundle was fresh.
- Driver: Playwright (Chromium, `vi-VN`). It signs in through the dev sign-in screen and takes
  full-height screenshots. Screenshots are in [`fe-67-screenshots/`](fe-67-screenshots/).
- Membership now requires an invitation. Locally, the API ran with
  `RIKKAUS_BOOTSTRAP_ADMIN_EMAILS` listing the QA emails. Each account then accepted its invitation
  through `POST /api/v1/me/invitation-acceptance` with `{"supportAccessConsent":false}`.

### QA accounts (local test data only)

| Account | Data | Insight statuses |
|---|---|---|
| `an.nguyen@example.com` | Repository baseline (`load-baseline.sh`): 12.002.000.000 ₫ assets, 1.532.000.000 ₫ liabilities | Concentration 62,5% ATTENTION; debt 12,8% OK; liquidity 27,5% OK; due in 12 days ATTENTION; valuation 75 days ATTENTION; rate 83 days ATTENTION |
| `ok.fe67@example.com` | Balanced holdings, liquidity exactly 20%, rate dated today | All six OK |
| `usd.fe67@example.com` | One VND account and one USD asset, no rate | Three shares and the rate are UNAVAILABLE (`MISSING_EXCHANGE_RATE`), due is UNAVAILABLE (`NO_LIABILITIES`), valuation OK |
| `overdue.fe67@example.com` | Liability payment 3 days past, low liquidity | Five ATTENTION (due overdue by 3 days, liquidity 11,1%), rate UNAVAILABLE |
| `empty.fe67@example.com` | Nothing | All six UNAVAILABLE |

## Scenarios

| # | Scenario | Result | Evidence |
|---|---|---|---|
| S1 | The overview shows at most 3 attention items right after net worth, with `Xem tất cả` | PASS | `s01-overview-attention-*` |
| S2 | The report groups Đang ổn / Cần chú ý / Hành động có thể cân nhắc; the priority sentence lists the items in time order | PASS | `s02-report-attention-*` |
| S3 | Liquidity uses the API threshold (`minLiquidShare` 0,2); the gap ≈ 240 triệu ₫ is shown only for an ATTENTION verdict | PASS | `s03-detail-liquidity-attention-*` |
| S4 | The source page lists every record; a row opens `/holdings/{id}`; `Quay lại an toàn` returns to the detail; a metric row opens `/overview/metric/ratio` | PASS | `s04-source-*`, log |
| S5 | Each of the six details follows Quan sát → Ngưỡng tham chiếu → Dữ liệu liên quan → Hành động → Lưu ý | PASS | `s05-detail-*` |
| S6 | The rate source row opens `/settings/exchange-rate` | PASS | `s06-source-rate-*`, log |
| S7 | All OK: `Chưa có điều kiện nào cần hiển thị`; liquidity at exactly 20% reads as reached | PASS | `s07-*` |
| S8 | All OK on the overview: the strip says no rule crosses a reference threshold | PASS | `s08-overview-all-ok-*` |
| S9 | USD without a rate: the partial-state banner, `Chưa đánh giá được` and `Không khả dụng`, never `0 ₫` or `0%`; the overview notes 5 rules not yet judged | PASS | `s09-*` |
| S10 | Fresh account: `Chưa đủ dữ liệu để tạo nhận định` with `Thêm tài sản` | PASS | `s10-report-empty-*` |
| S11 | Overdue: chip `Quá hạn`, countdown `Quá hạn 3 ngày`, overdue first in priority | PASS | `s11-*` |
| S12 | Unknown rule slug on the detail and source routes: `Không thể mở mục này` with `Về Nhận định` | PASS | `s12-*` |
| S13 | Insights API 503: the report shows the error with retry; the overview keeps the snapshot and shows only an inline strip error | PASS | `s13-*` |
| S14 | Loading skeleton while the request is pending | PASS | `s14-loading-*` |
| S15 | Saving a rate dated today in settings refreshes the rate insight in-app: `DỮ LIỆU CŨ` became `ĐANG ỔN` with no reload | PASS | `s15-*`, log |
| S16 | The liability list and rate settings still work on the shared insights query | PASS | `s16-*` |
| S17 | The `Nhận định` tab is highlighted on the report, detail and source routes | PASS | bottom bar in `s05-*`, `s04-*` |

The baseline was reloaded after S15, because S15 changes `an.nguyen`'s rate.

## Gates

| Gate | Result |
|---|---|
| `npm run format:check` | Pass |
| `npm run lint` | Pass, no warnings |
| `npx tsc --noEmit` | Pass |
| `npx jest` | 46 suites, 513 tests pass |
| `npm run build:web` | Pass; exports `/insights`, `/insights/[ruleId]`, `/insights/[ruleId]/source` |
| `npm run web:routes:check` | Not run locally: Docker Desktop cannot mount files from this external volume (`read-only file system`). CI runs it on the PR. |

## Code review

A reviewer agent read the full diff. It found that the shared-query refactor is sound: one cache
entry and stable selectors, and the rate and record writes invalidate the `['wealth-snapshot']`
prefix. These findings were fixed:

- The liquidity card judged "reached" from its own arithmetic, so a missing figure or a rounding
  edge could contradict the backend status. It now follows `insight.status`, and shows the gap only
  for ATTENTION.
- The fresh-account empty state also caught a user who has liabilities but no assets. It now also
  requires the due rule to report `NO_LIABILITIES`.
- The partial-state banner now appears whenever `complete` is false, falling back to
  `Thiết lập tỷ giá`.
- The overview strip now says how many rules could not be judged, rather than only "nothing
  crosses a threshold".
- An OK due countdown is no longer drawn in the warning colour.
- Calendar tiles show the year (`THG 10/2026`).
- Detail evidence rows link to their records.
- The duplicate `Không khả dụng` on metric rows was removed.

Not changed: when a share rounds to the same one-decimal figure as its threshold (for example
50,0% against 50%), the backend verdict stands next to an equal-looking number. This is listed below
as a design follow-up.

## Observations

- Every sign-in logs one `400` from `POST /api/v1/auth/refresh` on the first page load: the app
  tries to restore a session that has no refresh token yet. This existed before this change.
- The real-estate fixture differs from the design: the baseline has 6,1 tỷ in real estate where the
  design shows 7,5 tỷ, so the baseline's liquidity is 27,5% (OK) and not the design's 15,4%. The
  liquidity ATTENTION case was checked on `overdue.fe67` (11,1%).
- `infra/lightsail/Caddyfile` gains two rewrites for the new dynamic routes. The coordinator branch
  `fix/caddy-overview-routes` edits the same block, so expect a textual merge.

## Design follow-ups

- Vietnamese copy for UNAVAILABLE reasons (`Chưa đánh giá được`, completion paths) and the overdue
  state (`Quá hạn N ngày`) was written for this change and needs design sign-off.
- Priority order on the report: due, then stale valuation, then liquidity, debt, concentration and
  rate. Confirm with design.
- The liquidity gap figure (`Còn thiếu ≈ …`) is computed from the response's own totals and
  threshold. Confirm it belongs on the card.
- A share that rounds to its threshold could show two decimals.
