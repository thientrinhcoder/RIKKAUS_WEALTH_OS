# Phase 2: Build clickable review artifact

## Overview

Priority: P1  
Status: Pending  
Estimate: 0.75d  
Dependency: Phase 1 scope, flow, fixture, and state contract.

Create `docs/personal-profile-exchange-rate-settings-review.html` as a self-contained, high-fidelity clickable artifact using inline CSS and JavaScript. The artifact should feel like a realistic Product Owner review surface while staying visibly separate from production frontend code.

## Context Links

- `docs/design-guidelines.md:84-111` for Quiet Heritage visual direction and prohibited styling.
- `docs/design-guidelines.md:118-139`, `docs/design-guidelines.md:167-194`, and `docs/design-guidelines.md:196-209` for color, typography, spacing, and layout tokens.
- `docs/design-guidelines.md:500-531` for clickable mockup objectives and production boundary.
- `docs/design-system-responsive-shell-review.html:248-268` for existing simulated-review notice and traceability-table pattern.
- `docs/design-system-responsive-shell-review.html:381-434` for responsive shell selector behavior.

## Requirements

- Build a single offline HTML file with no external asset, API, package, or dev-server dependency.
- Include a persistent notice that all behavior and financial data are simulated for design review.
- Reuse issue #36 shell vocabulary: top app bar avatar, settings as secondary destination, five primary destination labels for context, and stable return/focus behavior.
- Provide clickable controls for:
  - Avatar opens settings hub.
  - Settings hub opens Personal profile and Exchange rate.
  - Back/close returns to the correct prior surface.
  - Profile edit changes dirty state and enables save.
  - Exchange-rate edit changes dirty state and enables save.
  - Save buttons show loading then saved state deterministically.
  - State controls expose error, offline, missing, stale, inaccessible, and reset paths.
  - PO review controls allow approve, request changes, or reject locally for review only.
- Apply Quiet Heritage: warm canvas, white surfaces, deep ink, deep teal primary, heritage navy anchors, restrained borders/elevation, tabular financial figures, no crypto gradients, no gold body text, no emoji structural icons.

## Data Flow

```mermaid
flowchart LR
    A[Static fixture object] --> B[Initial render]
    B --> C[Navigation state: settings hub, profile, rate]
    C --> D[Local form state: dirty, invalid, loading, saved]
    D --> E[Visible review state panels]
    E --> F[No persistence; reload resets]
```

## Related Files

| Path | Action | Owner |
|---|---|---|
| `docs/personal-profile-exchange-rate-settings-review.html` | Create and fully own HTML/CSS/JS for this design artifact | Phase 2 and Phase 3 |

## Implementation Steps

1. Create the HTML skeleton with skip link, artifact header, scope notice, traceability table, and main review shell.
2. Add responsive shell context and avatar-triggered settings entry.
3. Add Personal profile view with display name field, read-only email, helper text, validation region, and state summary.
4. Add Exchange rate view with fixed reporting currency, USD/VND rate field, user-declared date field, separate saved timestamp, and conversion impact preview.
5. Add deterministic JavaScript for navigation, dirty state, validation, loading, saved confirmation, state switching, dialogs, and local PO controls.
6. Keep all generated state local to memory. Do not use `localStorage`, cookies, network calls, or hidden persistence.

## Success Criteria

- The artifact opens directly from disk in a browser.
- Every required path is clickable by pointer and keyboard.
- The save simulation is deterministic and returns to the correct screen.
- Reviewers can inspect scope, flows, fixture reconciliation, and PO controls without reading source code.

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---:|---:|---|
| Static HTML becomes difficult to maintain | Medium | Medium | Keep CSS variables, fixture constants, and state handlers compact and named by screen. |
| Interactions imply real persistence | Medium | High | Add "simulated; resets on reload" copy near saved states and PO controls. |
| Design style drifts from issue #36 | Low | Medium | Reuse the same semantic token names and visible review-board patterns. |

## Rollback

Delete `docs/personal-profile-exchange-rate-settings-review.html` or revert it to the prior issue-specific artifact state. No code, API, or data rollback is needed.

