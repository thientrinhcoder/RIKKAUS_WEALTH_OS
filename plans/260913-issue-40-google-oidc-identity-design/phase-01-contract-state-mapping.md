---
phase: 1
title: "Contract and state mapping"
status: completed
priority: P1
effort: "0.5d"
dependencies: []
---

# Phase 1: Contract and State Mapping

## Objective

Translate the PO decision into a precise review contract for Google Account OIDC-only identity UX, including state coverage, data boundaries, contract conflicts, and ownership handoff.

## Context Links

- The product backbone requires account creation, sign-in, sign-out, and account-scoped records (`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:94-103`).
- The MVP excludes household/shared roles and requires each user to see only their own data (`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:54-55`, `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:69`).
- Architecture assigns identity to backend feature boundaries and requires server-side ownership checks (`ARCHITECTURE_TECHNOLOGY_DECISIONS.md:123-145`).
- Existing safety baselines mention passwords and must be reconciled by #42 or architecture-doc follow-up (`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:488`, `ARCHITECTURE_TECHNOLOGY_DECISIONS.md:233`).
- Shared state anatomy and non-enumerating unavailable copy are already defined (`docs/design-guidelines.md:390-412`).

## Requirements

- Define the artifact as design simulation only, not a real identity provider, OIDC implementation, API contract, or production auth route.
- Map all identity states required for review: signed-out entry, Google handoff initiated, Google cancel, Google deny, app callback failure, app processing, first-login account creation success, returning-user success, signed-in shell, sign-out confirmation/success, expired session, revoked session, and cross-user read/write denial.
- Make Google Account the only entry method. Do not include app password fields, app-managed account credentials, password reset, magic links, phone OTP, passkeys, or secondary provider choices.
- Represent the Google handoff as an outbound boundary only. Use plain labels such as “Tiếp tục với Google” and “Rời Rikkaus để xác thực với Google”; do not recreate Google-owned account chooser, consent, password, or error UI.
- Establish data-flow boundaries for review:
  1. User selects the Google entry action in the app.
  2. App enters an outbound handoff/processing state.
  3. Google outcome is represented only by deterministic simulated return states.
  4. App shows account/session outcome without exposing tokens, raw claims, or provider internals.
  5. App denies unsafe cross-user read/write attempts with non-enumerating copy and safe return.
- Mark the contract conflict: the supplied PO decision supersedes password UX for issue #40, while current durable docs still require password hashing. The implementer must hand this to #42 and architecture-doc owners instead of editing those docs here.
- Keep all mock data fictional and non-sensitive. Do not include real names, real emails, account IDs, tokens, claims, or financial payloads.

## State Matrix

| State | User-visible intent | Safe copy rule | Deterministic transition |
|---|---|---|---|
| Signed out | User can begin via Google only. | No password or email field. | Continue with Google starts handoff. |
| Handoff processing | App is waiting for a simulated provider result. | State what is happening and safe cancel route. | Reviewer chooses success, cancel, deny, or callback failure. |
| First login success | App creates an account after approved Google return. | Say account was prepared for Rikkaus; do not ask for password. | Continue to profile/exchange-rate next step. |
| Returning user success | Existing account resumes. | Show user-facing session restored, no provider internals. | Continue to last safe app destination. |
| Google cancel | User cancelled at provider boundary. | Preserve privacy and offer retry/return. | Retry or return to signed out. |
| Google deny | Permission not granted. | Explain access was not completed, no blame. | Retry or return to signed out. |
| Callback failure | App cannot complete return. | State failure and recovery, no token details. | Retry Google or return safely. |
| Sign out | User confirms ending local session. | Explain local access ends on this device. | Confirm returns to signed out. |
| Expired session | Session is no longer valid. | Ask user to continue with Google again. | Continue with Google or safe signed-out view. |
| Revoked session | Access cannot continue. | Explain reconnection is needed, no account details. | Continue with Google or contact/support placeholder if approved. |
| Cross-user read denial | A protected record cannot be opened. | Non-enumerating message; no owner, permission, or existence leak. | Return to previous safe screen or overview. |
| Cross-user write denial | A protected change cannot be saved. | State the change was not saved and provide safe return. | Return to allowed state; preserve only current user's safe draft if applicable. |

## File Ownership

| Action | Absolute path | Phase owner |
|---|---|---|
| Read only | `/Volumes/MacMini_Data 3/Projects/PetProjects/RIKKAUS_WEALTH_OS/docs/design-guidelines.md` | Phase 1 |
| Read only | `/Volumes/MacMini_Data 3/Projects/PetProjects/RIKKAUS_WEALTH_OS/RIKKAUS_WEALTH_OS_MVP_BACKBONE.md` | Phase 1 |
| Read only | `/Volumes/MacMini_Data 3/Projects/PetProjects/RIKKAUS_WEALTH_OS/ARCHITECTURE_TECHNOLOGY_DECISIONS.md` | Phase 1 |
| Read only | `/Volumes/MacMini_Data 3/Projects/PetProjects/RIKKAUS_WEALTH_OS/RIKKAUS_WEALTH_OS_MVP_DELIVERY_BACKLOG.md` | Phase 1 |

## Implementation Steps

1. Build a traceability table from issue #40 acceptance to product, design, architecture, and backlog sources.
2. Write the identity state matrix above into implementation notes or directly into the HTML artifact content model.
3. Draft user-visible Vietnamese copy for every state and reject copy that exposes provider internals, record existence, account identity, or permissions.
4. Define the simulated data model for the artifact: `authState`, `providerOutcome`, `sessionHealth`, `ownershipScenario`, and `viewport`. Keep it in browser memory only.
5. Document the #42 handoff conflict and the architecture-doc/password-hashing conflict as a visible annotation and PO checklist item.

## Verification

- All required states have copy, action, recovery path, and privacy boundary.
- The state matrix contains no password UX, no credential collection, no token values, and no Google-hosted UI imitation.
- The data-flow notes distinguish app-owned UI from provider-owned authentication and backend-owned implementation.

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---:|---:|---|
| Review artifact accidentally approves password UX. | Medium | High | Block any password field, password reset, or app-managed signup copy in Phase 2. |
| Cross-user denial leaks existence or ownership. | Medium | High | Use only non-enumerating denial copy and safe return paths. |
| Design plan oversteps backend auth design. | Medium | High | Label OIDC/token/session mechanics as #42-owned and out of this artifact. |
| Architecture conflict is hidden. | Medium | Medium | Put the password-hashing conflict in visible annotations and the PO checklist. |

## Backwards Compatibility

No existing runtime user is affected because this phase creates no product code or persistent data. Existing baseline docs remain unchanged until a separate approved contract update.

## Rollback

Discard the Phase 1 notes or regenerate the HTML content model before Phase 2. No repository runtime behavior changes.

## Success Criteria

- [x] The implementer can build the artifact without asking what identity states or privacy boundaries to show.
- [x] #41 and #42 receive clear boundaries after PO approval.
- [x] The password-contract conflict is explicit and not resolved silently inside design work.
