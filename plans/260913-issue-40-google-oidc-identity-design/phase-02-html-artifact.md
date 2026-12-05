---
phase: 2
title: "HTML review artifact"
status: completed
priority: P1
effort: "1d"
dependencies: [1]
---

# Phase 2: HTML Review Artifact

## Objective

Create `docs/identity-session-ownership-review.html` as a self-contained, deterministic, clickable PO-review artifact for Google OIDC-only identity UX.

## Requirements

- Build one standalone HTML file with inline CSS and JavaScript. Use no CDN, external assets, remote fonts, iframe, analytics, storage, service worker, build step, package install, or dev server.
- Follow Quiet Heritage: warm canvas, white surfaces, deep ink, restrained teal interactions, rare gold rules, sans-serif functional UI, tabular figures where values appear, moderate radius, quiet borders, and no luxury clichés (`docs/design-guidelines.md:84-110`, `docs/design-guidelines.md:118-217`).
- Use the same review-board posture as the existing shell artifact: simulated, non-normative, offline evidence that does not represent API, persistence, authentication, authorization, or calculations (`docs/design-system-responsive-shell-review.html:248-257`).
- Include six clearly labeled layers from the clickable-mockup contract: UX structure, design system, reusable components, screens, user flows, and mock interactions (`docs/design-guidelines.md:533-683`). Mark domain screens and non-identity flows as intentionally out of scope when not represented.
- Required sections:
  - Entry and boundary map.
  - Google OIDC-only state machine.
  - First-login account creation and returning-user success.
  - Failure and recovery specimens: cancel, deny, callback failure, expired session, revoked session.
  - Sign-out confirmation and signed-out state.
  - Cross-user read/write denial specimens.
  - Responsive previews at 360, 375, 768, 1024, and 1440.
  - Accessibility annotations.
  - State matrix.
  - PO review checklist.
  - #41/#42 handoff and contract conflict note.
- Interactions must be deterministic. Buttons may toggle predefined states, dialogs, sheets, viewport specimens, and checklist controls. Random outcomes are not allowed.
- Do not simulate Google-owned pages. The provider boundary can be shown as a neutral outbound step and return outcome selector inside the app review board.
- Do not collect or persist entered data. Prefer buttons and segmented controls over text inputs unless an input state is needed for accessibility demonstration.

## Architecture and Data Flow

The artifact has three layers:

1. Static semantic HTML holds all reviewable content, source citations, state tables, and PO checklist content.
2. Inline CSS implements Quiet Heritage tokens and responsive specimens.
3. Inline JavaScript toggles predefined view states only in memory.

The displayed identity flow is conceptual:

`Signed-out app screen -> outbound Google boundary -> simulated return outcome -> app-owned session/account state -> safe app destination or safe denial`.

No token, credential, API response, profile payload, or database record enters or exits the artifact.

## File Ownership

| Action | Absolute path | Phase owner |
|---|---|---|
| Create | `/Volumes/MacMini_Data 3/Projects/PetProjects/RIKKAUS_WEALTH_OS/docs/identity-session-ownership-review.html` | Phase 2 only |
| Read only | `/Volumes/MacMini_Data 3/Projects/PetProjects/RIKKAUS_WEALTH_OS/docs/design-guidelines.md` | Phase 2 |
| Read only | `/Volumes/MacMini_Data 3/Projects/PetProjects/RIKKAUS_WEALTH_OS/docs/design-system-responsive-shell-review.html` | Phase 2 |

## Implementation Steps

1. Start from an empty self-contained HTML file and define semantic tokens in `:root`; keep the palette aligned with `docs/design-guidelines.md`.
2. Add a persistent notice that the file is a design-review simulation, uses no real auth, and does not certify production readiness.
3. Build the OIDC-only entry specimen with a single “Tiếp tục với Google” action, provider-boundary annotation, and no password alternatives.
4. Implement deterministic state controls for each required identity, session, and ownership scenario.
5. Add responsive specimen controls for 360, 375, 768, 1024, and 1440, matching the approved shell breakpoints and hierarchy.
6. Add dialogs or panels for sign-out, expired/revoked session recovery, and safe denial. Ensure Escape closes dialogs and focus returns to the invoking control.
7. Add the state matrix, issue ownership matrix, PO checklist, and #42 contract-conflict/handoff block.
8. Review all visible copy for privacy leakage, real personal data, and password terminology. “Password” may appear only inside the conflict/handoff warning, not as a user action.

## Accessibility Requirements

- Use semantic landmarks, headings in order, and native buttons.
- Provide visible focus and keyboard operation for every interactive control.
- Keep touch targets at least 44px and adjacent gaps at least 8px (`docs/design-guidelines.md:201-203`).
- Preserve browser zoom, support wrapping at large text sizes, and avoid horizontal scrolling.
- Use text plus shape/icon labels for warning, error, success, and stale/expired states.
- Ensure modal close/cancel routes and focus return (`docs/design-guidelines.md:414-427`).

## Verification

Phase 2 does not run source-code gates. Before handoff to Phase 3, the implementer must open the file directly and check:

- It renders with JavaScript enabled and still exposes core content with JavaScript disabled.
- It makes no network requests required for fonts, icons, images, scripts, or styles.
- It contains no `password`, `signup with email`, `reset password`, token sample, real email, real name, CDN URL, or local absolute path in user-facing content, except the explicit conflict note.
- It has no horizontal scroll at the target review widths.

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---:|---:|---|
| The artifact looks like a production auth client. | Medium | High | Keep simulation labels persistent and avoid provider UI imitation. |
| The review misses a critical session failure state. | Medium | Medium | Drive sections from the Phase 1 state matrix. |
| CSS/JS complexity creates hidden bugs. | Low | Medium | Use simple in-memory state toggles and native elements. |
| External assets break offline review. | Low | Medium | Inline all CSS/JS and use text or CSS-only icons/shapes. |

## Backwards Compatibility

The new file is additive and non-normative. It does not change the existing shell review board, app routes, backend contracts, or durable docs.

## Rollback

Delete `docs/identity-session-ownership-review.html`. No build, deployment, database, or user data rollback is needed.

## Success Criteria

- [x] One offline file lets the PO review the identity/session/ownership UX at all required states and breakpoints.
- [x] The artifact cannot be mistaken for Google-hosted UI or production auth.
- [x] The artifact is ready for Phase 3 visual verification and PO decision capture.
