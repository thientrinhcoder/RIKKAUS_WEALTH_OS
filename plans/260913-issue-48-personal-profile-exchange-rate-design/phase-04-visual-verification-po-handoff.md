# Phase 4: Visual verification and PO approval handoff

## Overview

Priority: P1  
Status: Pending  
Estimate: 0.25d  
Dependency: Phases 1-3 complete.

Open and visually verify the static artifact at the required viewport widths, then record review evidence and the Product Owner decision in `plans/reports/design-260913-issue-48-po-review.md`. Product Owner acceptance is the final gate.

## Context Links

- `AGENTS.md:8-20` for the repository rule that UI/design work follows `docs/design-guidelines.md`.
- `AGENTS.md:22-34` for static design-only artifacts skipping source-code gates and using visual inspection plus PO acceptance.
- `docs/design-guidelines.md:706-723` for prototype review gate and approval meaning.
- `docs/design-system-responsive-shell-review.html:549-577` for local approval-control pattern and separate stateful report requirement.

## Requirements

- Open `docs/personal-profile-exchange-rate-settings-review.html` successfully.
- Visually inspect 360, 375, 768, 1024, and 1440px viewports.
- Exercise avatar to settings, settings to profile, settings to rate, profile save/error/recover, rate save/error/recover, stale/missing/offline/inaccessible, unsaved-change, and PO-control paths.
- Record evidence in `plans/reports/design-260913-issue-48-po-review.md`.
- Confirm source-code gates were intentionally skipped because the deliverable is a static design-only HTML artifact.
- Record Product Owner decision as approved, requested changes, or rejected by screen and flow.

## Data Flow

```mermaid
flowchart LR
    A[Final static HTML artifact] --> B[Manual viewport review]
    B --> C[Interaction and state checklist]
    C --> D[Design review report]
    D --> E[PO decision for UX/UI direction only]
```

## Related Files

| Path | Action | Owner |
|---|---|---|
| `docs/personal-profile-exchange-rate-settings-review.html` | Read/open only during this phase | Phases 2-3 own edits |
| `plans/reports/design-260913-issue-48-po-review.md` | Create review evidence and PO decision record | Phase 4 |

## Implementation Steps

1. Open the HTML artifact in a browser.
2. Review the artifact at 360, 375, 768, 1024, and 1440px.
3. Check keyboard traversal, focus return, dialog dismissal, visible focus, reduced-motion behavior, and readable Vietnamese text.
4. Verify fixture reconciliation and visible separation between declared exchange-rate date and saved timestamp.
5. Confirm every scope exclusion remains visible.
6. Write the design report with viewport notes, flow checklist, state checklist, accessibility notes, known limitations, and PO decision section.

## Success Criteria

- The report records whether each required viewport passed or needs changes.
- The report records whether each required flow and state passed or needs changes.
- The report states that lint, typecheck, build, automated tests, and code review were skipped under the repo's design-only artifact rule.
- The report captures the official PO outcome and the scope of that outcome: UX/UI direction only, not production architecture or implementation readiness.

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---:|---:|---|
| Review report is treated as evergreen product authority | Low | Medium | Label it as stateful issue #48 evidence and link back to design guidelines as source of truth. |
| PO local controls are mistaken for official approval | Medium | Medium | Official decision lives in the report; HTML controls remain review aids only. |
| Visual review misses a narrow-width regression | Medium | High | Record each width separately and prioritize 360/375 before tablet/desktop. |

## Rollback

If the artifact fails visual review, leave the report as requested-changes evidence and return to Phase 2 or 3. If the report itself is wrong, correct or remove only `plans/reports/design-260913-issue-48-po-review.md`; no production rollback is needed.

