---
title: "Issue #43 money, currency, exchange-rate and time design"
description: "Create a high-fidelity offline review board for PO approval of the shared money, currency, exchange-rate, time, freshness and unavailable-value display contract."
status: in-progress
priority: P1
effort: "1d"
issue: 43
branch: main
tags: [design, money, currency, time, accessibility]
blockedBy: [6, 8]
blocks: [44, 45, 48, 51, 63, 69, 84]
created: 2026-09-13
---

# Issue #43 money, currency, exchange-rate and time design

## Outcome

Deliver one polished, self-contained, clickable HTML review artifact that lets the Product Owner approve how Rikkaus Wealth OS presents VND and USD amounts, conversion traceability, dates and timezones, unavailable ratios, stale data, estimated values, and their recovery paths. The artifact is Design-owned review evidence, not production frontend implementation.

## Constraints

- Follow `docs/design-guidelines.md` and the approved Quiet Heritage direction.
- Use Vietnamese product copy, mobile-first layouts, progressive disclosure, explainability, and WCAG 2.2 AA behavior.
- Preserve exact-decimal semantics in all annotations and examples; never imply binary floating-point storage or calculation.
- Every USD conversion exposes original amount, VND result, rate, and effective date.
- UTC storage and the user's configured timezone must be distinguishable wherever time is audit-relevant.
- Use realistic, internally consistent design specimens only; label them as review data rather than production data.
- Keep the artifact offline and self-contained. Do not require an API, application server, external font, or production state layer.

## Non-goals

- No edits under `apps/mobile/**`, `services/api/**`, runtime configuration, database migrations, OpenAPI, or production contracts.
- No implementation of frontend issue #44, backend issue #45, personal settings issue #48, or later domain CRUD/dashboard flows.
- No additional currencies beyond VND reporting and USD input.
- No Phase 2 functionality, live exchange-rate provider, real persistence, or backend calculations.
- No full-MVP prototype; this board reviews only the shared primitives owned by issue #43.

## Deliverable

- `docs/money-currency-time-primitives-review.html`: offline, annotated, clickable PO review board.

## Proposed review-board structure

1. **Decision overview** — scope boundary, decisions awaiting approval, and a compact navigation map.
2. **Money display lab** — VND and USD formatting, large/negative/zero values, masking, and accessible semantic output.
3. **Conversion trace** — expandable original amount → exact rate → VND result → effective date chain with a “Cách tính” path.
4. **Time and date lab** — valuation date versus update timestamp, UTC source versus Asia/Ho_Chi_Minh display, and absolute-date audit rules.
5. **State explorer** — interactive specimens for ready, loading, empty, partial, stale, estimated, unavailable, error, and success.
6. **Ratio and edge cases** — zero denominator, missing inputs, negative values only where permitted, and no false zero fallback.
7. **Responsive review** — switchable 360, 375, 768, 1024, and 1440 representations with the same information hierarchy.
8. **Contract handoff matrix** — display rule, UI example, expected data fields, accessibility behavior, and sibling owner.
9. **PO approval checklist** — visible acceptance checklist and review notes guidance.

## Interaction contract

- Clickable tab/segmented navigation between money, conversion, time, and state specimens.
- “Cách tính” disclosure for the conversion example.
- Fixed reconciliation specimen: `20.000 USD × 25.100 VND/USD = 502.000.000 ₫`; the artifact displays a precomputed fixture and does not implement financial arithmetic.
- “Xem thời gian nguồn” progressively reveals `2026-09-13T02:30:00Z`, `09:30, 13/09/2026 (GMT+7)`, and `Asia/Ho_Chi_Minh` so date-only facts and timestamps remain distinct.
- State selector that updates a representative financial card without losing layout stability.
- State changes are deterministic and announced through `aria-live`; retry demonstrates error → loading → success.
- Responsive viewport selector that demonstrates wrapping, content priority, and bounded reading width.
- Keyboard-operable controls with visible focus, correct accessible names/states, and reduced-motion support.
- Dialogs and sheets support explicit close, cancel, Escape, backdrop dismissal, and focus return to their trigger.
- No interaction mutates real data; all outcomes are explicitly marked as design simulation.

## State matrix

| State | Required evidence |
|---|---|
| Ready | Primary VND amount, optional original USD, source/effective date, and clear semantic label |
| Loading | Stable skeleton with reserved space and no animated financial value |
| Empty | What is absent plus the relevant next action; never substitute zero |
| Partial | Available amount, missing input, affected interpretation, and completion path |
| Stale | Text + icon + absolute date + affected value + update path |
| Estimated | Explicit “Ước tính” label, source assumption, and non-guarantee language where relevant |
| Unavailable | En dash or “Không khả dụng,” reason, and recovery path; zero denominator never divides |
| Error | What failed, what remains preserved, and retry/safe-return action |
| Success | What changed, reporting-currency result, effective date, and logical next action |

## Phases

| Phase | Status | Work | Validation |
|---|---|---|---|
| 1. Freeze content contract | Complete | Map issue #43 and parent feature #10 criteria into annotations, examples, edge cases, and state ownership. | Every acceptance criterion has a visible board location; no production or Phase 2 scope. |
| 2. Build review artifact | Complete | Create the self-contained HTML with Quiet Heritage styling, responsive specimens, interactions, annotations, matrix, and PO checklist. | Structural checks confirm no external dependencies, valid JavaScript, unique IDs, and complete interaction targets. |
| 3. Visual verification and handoff | In progress | Open the artifact and visually check phone, tablet, and desktop representations plus key states/interactions. | Artifact is review-ready; Product Owner visual acceptance remains outstanding. |

## Acceptance criteria

- [x] The board visibly covers VND/USD formatting, conversion rate and effective date, timezone-aware dates, unavailable ratios, stale data, and estimated values.
- [x] Examples reconcile: original USD × exact displayed rate = displayed VND result without suggesting floating-point calculation.
- [x] Zero denominator and missing-data cases display “Không khả dụng” rather than `0` or a broken calculation.
- [x] Ready, loading, empty, partial, stale, estimated, unavailable, error, and success states are represented with recovery or next actions where applicable.
- [ ] Mobile-first review at 360/375px works without horizontal scrolling, with representative 768/1024/1440 behavior. Awaiting PO visual confirmation.
- [x] Status is never communicated by color alone; keyboard focus, touch sizing, text wrapping, and reduced motion are addressed.
- [x] The board includes annotations and a design-to-frontend/backend handoff matrix without changing any public contract.
- [x] The artifact clearly states that it is a design simulation and remains within Issue #43.

## Verification policy

This is a design-only HTML artifact. Per repository instructions, code-reviewer, tester, lint, typecheck, and build gates do not apply. Completion requires successful opening and visual inspection of requested layouts, states, interactions, and Quiet Heritage direction at the target viewport sizes. Product Owner visual acceptance remains the final gate.

## Sources

- [Issue #43](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/43)
- [Parent feature #10](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/10)
- `docs/design-guidelines.md`
- `ARCHITECTURE_TECHNOLOGY_DECISIONS.md:61-156`
- `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:394-443`
- `docs/design-system-responsive-shell-review.html`

## Open questions

None. The issue, parent feature, MVP backbone, architecture decisions, and approved design guideline resolve the material design decisions needed to build the review artifact.

## Validation log

- JavaScript parsed successfully.
- 32 element IDs are unique; all 17 internal references resolve.
- The artifact has no external URL, font, image, script, or stylesheet dependency.
- Required money trace, UTC/timezone trace, unavailable behavior, eight state selectors, five viewport selectors, `aria-live`, and reduced-motion behavior are present.
- Direct `file://` rendering in the in-app browser was blocked by browser security policy. No alternate browser workaround was attempted. Product Owner visual inspection is therefore the remaining completion gate.

## Documentation impact

No evergreen documentation update is required. This work adds Design-owned review evidence without changing user-visible production behavior, setup, commands, architecture, or public contracts.
