# Phase 3: Design states, accessibility, and responsive polish

## Overview

Priority: P1  
Status: Pending  
Estimate: 0.5d  
Dependency: Phase 2 clickable artifact.

Complete the artifact's required state coverage, accessibility behavior, and responsive presentation at the approved review widths. This phase is visual and behavioral polish for the design artifact, not automated source-code verification.

## Context Links

- `docs/design-guidelines.md:266-278` for 360, 375, 768, 1024, and 1440 responsive behavior.
- `docs/design-guidelines.md:374-408` for required component states and state anatomy.
- `docs/design-guidelines.md:414-428` for accessibility baseline.
- `docs/design-guidelines.md:440-483` for design review checklist.
- `docs/design-system-responsive-shell-review.html:459-501` for existing state-panel and state-anatomy patterns.
- `docs/design-system-responsive-shell-review.html:549-577` for accessibility and Product Owner review controls.

## Requirements

- Cover all required states:
  - Profile: default, dirty, validation error, loading, saved, request error, offline, inaccessible, unsaved changes.
  - Exchange rate: default, dirty, invalid rate, invalid/missing date, loading, saved, request error, offline, missing rate, stale rate, inaccessible.
- Use text plus icon/shape or label for warning/error/success/stale states; do not rely on color alone.
- Use semantic HTML controls, visible focus, skip link, dialog close route, Escape behavior where applicable, and focus return to invokers.
- Preserve browser zoom and avoid fixed layouts that clip text at 360/375.
- Ensure primary actions remain reachable and safe-area aware on mobile.
- Show tablet and desktop adaptations without changing screen hierarchy or making the settings flow a separate primary destination.

## Data Flow

1. Phase 2 artifact supplies local navigation and form state.
2. Phase 3 adds state toggles, accessibility annotations, responsive CSS, focus management, and reduced-motion behavior.
3. The artifact exits with complete design states ready for visual verification in Phase 4.

## Related Files

| Path | Action | Owner |
|---|---|---|
| `docs/personal-profile-exchange-rate-settings-review.html` | Modify only for state coverage, accessibility, and responsive polish | Phase 3 |

## Implementation Steps

1. Add or complete state panels for each required profile and exchange-rate condition.
2. Add an unsaved-change dialog and inaccessible-target dialog with non-enumerating copy.
3. Verify form labels, helper text, inline errors, error summary, `aria-live` saved/error updates, and focus order.
4. Add responsive CSS for 360/375 phone, 768 tablet rail-style composition, and 1024/1440 desktop bounded content.
5. Confirm typography and currency/date strings wrap cleanly in Vietnamese without truncating critical values.
6. Respect `prefers-reduced-motion` and keep loading states spatially stable.

## Success Criteria

- At 360 and 375px, there is no horizontal scrolling, clipped button text, hidden save action, or overlapping fixed navigation.
- At 768px, the artifact demonstrates tablet adaptation while preserving hierarchy.
- At 1024 and 1440px, content width remains bounded and form text does not stretch into unreadable lines.
- Keyboard users can complete the same review paths as pointer users.
- State labels explain what happened, what was preserved, and what the reviewer can do next.

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---:|---:|---|
| Mobile width exposes hidden overflow from tables or long VND values | Medium | High | Use stacked tables/cards on narrow widths and tabular figures with wrapping. |
| Dialog focus trap or return behavior is incomplete | Medium | Medium | Use native `dialog` where possible and test Escape/cancel/return manually. |
| Accessibility annotations replace actual accessible behavior | Low | High | Make controls operable and labeled first; annotations are supplemental review evidence. |

## Rollback

Revert the artifact to the Phase 2 version if responsive or accessibility polishing introduces visible regressions. No production rollback is needed.

