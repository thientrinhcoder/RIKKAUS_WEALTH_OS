# Phase 6 — Manual verification and handover

## Steps

- [x] Run typecheck, lint, the contrast test, the conformance gates and the Expo web build.
- [x] Walk through every G1-G16 row of
      `plans/reports/pm-261128-1034-epic-1-frontend-design-mismatch.md` and mark it fixed, with
      a screenshot path, or as a PO-accepted deviation.
- [x] Take 360 and 1440 px screenshots of the shell (overview placeholder, nav, `Thêm` sheet),
      the catalog (buttons, cards, dialogs, states), the sign-in states, the sign-out dialog,
      read-denied, and the money catalog. Put each beside the matching HTML section.
- [x] Add a UI section to `docs/manual-test-guide-auth.md`: avatar sign-out (cancel keeps the
      session, confirm signs out), and the expired, revoked and read-denied screens.
- [x] Update `docs/component-usage.md` where component props changed (`confirmVariant`,
      `CurrencyField currency`, `UnavailableValue dash`).
- [ ] Sync this plan's checkboxes and set `status: completed`. Checkboxes are synced and the
      evidence is in [`evidence/verification-report.md`](evidence/verification-report.md); the status stays
      `in-progress` until the PO accepts the screenshots.

## Validation

The PO accepts the screenshots visually. That acceptance is the completion gate.
