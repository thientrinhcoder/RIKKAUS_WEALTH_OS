---
title: "Epic 1 frontend alignment with the private-banking design refresh"
status: in-progress
priority: P1
effort: large
epic: 1
tickets: [37, 38, 41, 44]
branch: design-refresh-alignment
tags: [frontend, design-system, identity, money]
created: 2026-11-28
---

# Epic 1 frontend alignment with the private-banking design refresh

## Outcome

The shipped Epic #1 frontend (`apps/mobile`) matches the latest review HTML in `docs/` (commit
`134b23f`, 2026-11-27): navy/ivory/bronze palette, Inter + Source Serif 4, square radii, navy top
bar, and the copy and states listed in the mismatch report. `docs/design-guidelines.md` is
updated first, so the guideline and the code agree again.

Source of findings: `plans/reports/pm-261128-1034-epic-1-frontend-design-mismatch.md` (ids
G1-G16 and section 1).

## Product Owner decisions (2026-11-28)

1. **Adopt the private-banking proposal in full.** Every `Đề xuất cập nhật §5.1` token, the fonts,
   radii, shadows, card, dialog and top-bar styles become the guideline. Where the HTML contradicts
   a guideline rule, the HTML wins. Desktop content width becomes 720. The bottom-nav label becomes
   `Tài sản & Nợ`. The active nav item becomes an inset line: on top for phone, on the left plus
   `primaryContainer` fill for rail and sidebar.
2. **One-tap sign-out.** The avatar `RT` opens the sign-out confirm dialog directly. The
   `/profile` page is removed.
3. **Canonical rate string** is `Tỷ giá 25.100 VND/USD · hiệu lực 12/09/2026` on one line.

## Constraints

- No unit tests (PO direction). Each phase records manual evidence, and the frontend evidence
  includes real-UI screenshots at 360 and 1440 px.
- Keep `__tests__/ui/contrast.test.ts` and the conformance gates green. Re-run them after the
  token change rather than weakening them.
- Inter and Source Serif 4 must render every Vietnamese diacritic (`ạ ằ ẵ ữ ỵ Đ`). If a bundled
  weight fails, stop and report. Do not fall back silently.
- Money stays decimal-safe (no binary floating point on amounts).

## Non-goals

The ratio gauge with 40%/60% bands, the `≈ Ước tính` primitive, the write-denied panel, ledger
tables, the debt gauge and the KPI strip on Overview, value masking, and design copy for the
code-only states (restore-unreachable, sign-in offline, sign-out failure). These have no owner,
threshold or screen in Epic #1 and are listed as follow-ups in the report.

## Phases

| # | Phase | Depends on | Files (main) |
|---|---|---|---|
| 1 | [Guideline update](phase-01-guideline-update.md) | — | `docs/design-guidelines.md`, `docs/component-usage.md` |
| 2 | [Tokens, fonts, elevation](phase-02-tokens-fonts-elevation.md) | 1 | `apps/mobile/src/ui/**`, `app/_layout.tsx`, `package.json` |
| 3 | [Shell and shared components](phase-03-shell-shared-components.md) | 2 | `components/shell/**`, `action/**`, `feedback/**`, `overlay/**` (except confirm-dialog), `data/**`, `form/form-shell.tsx`, `api/classify-api-error.ts` |
| 4 | [Identity screens](phase-04-identity-screens.md) | 3 | `features/identity/**`, `app/(app)/_layout.tsx`, `app/(app)/profile.tsx`, `overlay/confirm-dialog.tsx`, `holdings/[assetId].tsx` |
| 5 | [Money and time primitives](phase-05-money-time-primitives.md) | 2 | `money/**`, `time/**`, `components/value/**`, `form/fields/currency-field.tsx`, `form/formatters.ts`, `catalog/**` |
| 6 | [Manual verification](phase-06-manual-verification.md) | 3, 4, 5 | `docs/manual-test-guide-auth.md`, plan evidence |

Phases 4 and 5 touch different files and can run in parallel after phase 3. Phase 5 only needs
phase 2, but it should land after phase 3 so its screenshots show the final shell.

## Acceptance criteria

1. Every colour, font, radius and shadow in `ui/tokens.ts`, `ui/elevation.ts`, `ui/fonts.ts` and
   `ui/typography.ts` equals the value in `docs/design-guidelines.md`, which equals the HTML.
2. G1-G16 from the report are each fixed or explicitly marked as a PO-accepted deviation in
   phase 6 evidence.
3. Typing `1.250,50` in a USD money field displays and submits `1250.50`.
4. Tapping the avatar opens `Đăng xuất?` with a destructive `Đăng xuất` button. No `/profile`
   route remains.
5. Rate text reads `Tỷ giá 25.100 VND/USD · hiệu lực 12/09/2026` everywhere it is shown.
6. Contrast test, typecheck, lint and the web build pass.
7. Screenshots at 360 and 1440 px of the shell, sign-in states, sign-out dialog, read-denied state,
   money catalog and states catalog are attached to phase 6.

## Risks

| Risk | Mitigation |
|---|---|
| `controlBorder #8C909A` is 3.20:1 on white, which may fail a 3:1-plus margin in the contrast test | Run the test in phase 2 first. If it fails, report it to the PO with the measured ratio and do not alter the test. |
| 720px desktop width cramps tables later in MVP 1 | This is a recorded PO decision. Note it in the guideline as the current value. |
| Uppercase 12px button labels hurt legibility of long Vietnamese labels | Verify with the longest label in the catalog at 360 px. |
| Removing `/profile` breaks deep links or the first-run flow | Search for `/profile` references and redirect them in phase 4. |
