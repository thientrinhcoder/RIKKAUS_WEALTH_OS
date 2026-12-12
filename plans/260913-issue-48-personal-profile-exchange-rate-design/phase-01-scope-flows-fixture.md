# Phase 1: Lock scope, flows, and fixture

## Overview

Priority: P1  
Status: Pending  
Estimate: 0.5d  
Dependency: Issue #36 design system and responsive shell baseline.

Define the exact screen inventory, happy/recovery flows, fictional fixture, and state matrix before building the static HTML. This phase prevents the artifact from drifting into unsupported settings, production architecture, or unreconciled financial examples.

## Context Links

- `docs/design-guidelines.md:24-26` for manual data, VND reporting, and USD as the only additional input currency.
- `docs/design-guidelines.md:249-250` for avatar-owned profile/settings entry.
- `docs/design-guidelines.md:330-344` and `docs/design-guidelines.md:390-405` for form validation and state anatomy.
- `docs/design-guidelines.md:685-704` for the fictional financial baseline.
- `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:94-102` for basic profile, VND base currency, user-entered USD/VND rate, and update date.
- `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:520-524` for automatic exchange-rate retrieval being Phase 2.

## Requirements

- Inventory only these screens: shell/avatar entry, settings hub, Personal profile, Exchange rate/update date, state gallery or review panel, and PO approval section.
- Define complete flows for avatar to settings, settings to profile, profile edit/save/recover, settings to rate, rate edit/save/recover, inaccessible target, and safe return.
- Use Vietnamese product copy with direct professional tone.
- Use a reconciled fictional fixture:
  - Display name: "Trinh Nguyen" or equivalent fictional pilot user.
  - Email: read-only.
  - Reporting currency: VND fixed.
  - Exchange rate: 1 USD = 25,100 VND.
  - User-declared effective date: 12/09/2026.
  - Saved timestamp: visibly separate from the declared date.
  - USD asset example: 20,000 USD converted to 502,000,000 VND.
  - Totals where referenced: 12,002,000,000 VND assets, 1,532,000,000 VND liabilities, 10,470,000,000 VND net worth.
- Define state copy for dirty, validation, loading, saved, request error, offline, missing rate, stale rate, and inaccessible target.

## Data Flow

1. Requirements enter from issue #48 and design/product docs.
2. The executor converts them into a static artifact outline: screens, fixture constants, labels, states, and PO controls.
3. The outline exits as comments/sections inside `docs/personal-profile-exchange-rate-settings-review.html` during Phase 2.

No user-entered data, browser storage, backend state, or external service enters this flow.

## Related Files

| Path | Action | Owner |
|---|---|---|
| `docs/personal-profile-exchange-rate-settings-review.html` | Create outline and fixture definitions during execution | Phase 1 hands content contract to Phase 2 |

## Implementation Steps

1. Draft the artifact scope inventory and mark excluded items explicitly.
2. Draft flow map with start state, user actions, decision points, completion state, and safe return for each required flow.
3. Define fixture constants and show their reconciliation in a small review table.
4. Write state copy before styling so validation and recovery messages are not invented late.
5. Confirm the plan does not add preferences, avatar upload, rate history, live rate fetch, or additional currencies.

## Success Criteria

- The artifact has a visible screen/flow inventory before detailed UI sections.
- Every fixture amount shown in later phases can be traced to the Phase 1 constants.
- The stale-rate state uses absolute dates and review copy, with no N-day threshold.
- Profile and exchange-rate behavior stays inside the approved design-only boundary.

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---:|---:|---|
| The screen inventory silently absorbs settings preferences | Medium | High | Add an explicit "intentionally out of scope" table near the top of the artifact. |
| Fixture math drifts during visual polishing | Medium | Medium | Keep constants in one JavaScript object or one clearly named static section. |
| Email is accidentally made editable | Low | Medium | Mark as read-only in copy and HTML control semantics. |

## Rollback

Remove the Phase 1 outline from the planned HTML artifact or revert the unapproved artifact file. No production rollback is needed.

