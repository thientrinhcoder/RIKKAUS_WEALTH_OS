# Epic #2 (Wealth Snapshot) — Frontend backlog, ordering and BE↔FE contract audit

Seven Frontend tasks of Epic #2 are still open. They are #49, #52, #55, #58, #61, #64 and #67. All
seven Design siblings and all seven Backend siblings are closed. Every MVP 0 blocker is closed
too: #7, #8, #9 and #10, with all of their tasks. Every endpoint the seven screens need exists,
and the spot checks found `services/api/openapi/openapi.json` in sync with the Java records. The
generated-vs-committed drift test (`OpenApiContractIT`) was not run.

One more prerequisite sits outside the epic. The Epic 1 design refresh
(`plans/261128-1034-epic-1-design-refresh-alignment/`) is in progress on branch
`design-refresh-alignment` and has not been committed yet. It changes the tokens, fonts, shell,
cards, money and rate primitives, and shared copy, and every Epic #2 screen builds on all of
these. Epic #2 FE work should branch from `main` only after that refresh merges.

Today the Frontend has only placeholders for these screens: `app/(app)/holdings.tsx`,
`app/(app)/settings/exchange-rate.tsx`, `app/(app)/index.tsx` and `app/(app)/insights.tsx`. The
exception is a read-only `holdings/[assetId].tsx`. No Zod schemas exist yet for profile,
settings, assets, valuations, liabilities, snapshot or insights.

## Dependency order (from the issue bodies' feature-level blockers)

| Wave | Ticket | Feature | Blocked by (feature) | Parallel with |
|---|---|---|---|---|
| 0 | Epic 1 design refresh | — | in progress | BE contract fixes |
| 1 | #49 Profile & exchange-rate settings | #12 | #7 #9 #10 (closed) | #52 |
| 1 | #52 Asset catalog & CRUD | #13 | #7 #9 #10 (closed) | #49 |
| 2 | #55 Type-specific asset details | #14 | #13 | #58, #61 (merge #55 before #58) |
| 2 | #58 Valuation history | #15 | #13, #10 | #55, #61 |
| 2 | #61 Liabilities & collateral | #16 | #9 #10 #13 | #55, #58 |
| 3 | #64 Wealth snapshot dashboard | #17 | #12 #13 #15 #16 #7 | — |
| 4 | #67 Snapshot insights | #18 | #17, #8 | — |

`/issues/{n}/dependencies/blocked_by` returns nothing for these tasks. The dependencies above
come from the "Feature-level blocker" lines in the issue bodies.

## Contract audit verdicts

| Ticket | Endpoints | Verdict |
|---|---|---|
| #49 | `GET/PUT /api/v1/profile`, `GET/PUT /api/v1/settings/exchange-rate` | Ready |
| #52 | `/api/v1/assets` (list filters, CRUD, deletion-impact) | Ready with gaps |
| #55 | same, with category gating in `AssetCategory` | Ready with gaps |
| #58 | `/api/v1/assets/{id}/valuations` (append-only, PUT/DELETE 405) | Ready with gaps |
| #61 | `/api/v1/liabilities` (CRUD, deletion-impact, collateral) | Ready with gaps; one blocking decision |
| #64 | `GET /api/v1/wealth-snapshot` | Ready with gaps |
| #67 | `GET /api/v1/wealth-snapshot/insights` | Ready with gaps; one blocking decision |

### Mismatches that need a Product Owner decision

1. **USD rate on liabilities (#61, blocking for USD).** The design shows a per-liability rate the
   user enters (`Quy đổi USD 10.000 × 25.100 … Tỷ giá ngày 12/09/2026`). `LiabilityResponse` has
   no rate fields. The snapshot converts liabilities at the settings rate.
2. **LOW-liquidity rule (#67, blocking).** The design reads `15,4% · Dưới 20%`. The API flags
   `GREATER_THAN 0.6` (`application.yml:151`, `SnapshotInsightService.java:152`). That is the
   opposite direction, and 15,4% comes out as `OK`.
3. **Zero amounts (#52, #61).** The design's copy says `lớn hơn 0`. The API allows 0
   (`CreateAssetRequest.java:67`, the liability balance rule is `≥0`).

### Mismatches the backend should fix (no product decision needed)

- `openapi.json` publishes no `nullable` flags (0 occurrences), but the backend returns `null`
  for `netWorth`, `debtToAssetRatio`, `amountVnd`, `valueVnd`, `nextPaymentDate` and the rate
  fields. The generated FE types are therefore wrong. The fix is to publish `nullable: true` and
  regenerate `apps/mobile/src/api/generated/openapi.ts`.

### Mismatches the Frontend resolves inside the existing contract

- Asset and liability `PUT` replaces the full record. Edit forms must round-trip every stored
  field, including `liquidity`, or the edit wipes data silently.
- The asset detail rate trace (`Tỷ giá`, `Ngày tỷ giá`) comes from the `current: true` entry of
  `/valuations`, because `AssetResponse` has no rate fields.
- Valuation currency is locked to the asset currency, which is the API rule. For USD, the FE
  requires the rate pair, as the design marks with `*`.
- Quantity follows the #54 category matrix in the UI. The API keeps accepting it as an optional
  field.
- Liability upcoming states (approaching, overdue, matured) are derived client-side in
  Asia/Ho_Chi_Minh time, using `thresholds.dueWindowDays` from insights.
- Dashboard header date uses `kpis.lastDataUpdate`, not `asOfDate`. Top-4 plus `Khác` grouping
  and the `Nguồn` column come from `assets[]`. Collateral is fetched from
  `GET /liabilities/{id}` on drill-down.
- Insights empty state means no `ATTENTION` items, because the API always returns six.

### Design follow-ups (copy only, flagged to Design)

- The credit-card due card shows the balance (`32.000.000 ₫`). The API returns the recurring
  payment, or `null` when none is stated.
- The 60% marker on the safe-zone scale has no threshold in the API.
- The dashboard design and the insights design use different real-estate fixtures (6,1 tỷ vs
  7,5 tỷ).
- Overdue and `UNAVAILABLE` insight states have no designed copy.

## Unresolved questions

1. Decisions 1-3 above.
2. Has the Epic 1 design refresh merged to `main` before Wave 1 starts?
