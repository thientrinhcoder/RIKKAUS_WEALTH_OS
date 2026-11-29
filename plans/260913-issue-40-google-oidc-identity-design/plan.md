---
title: "Issue #40 Google OIDC identity design"
description: "Create a PO-review HTML design artifact for Google Account OIDC-only identity, session, and ownership boundaries without implementing authentication."
status: in-progress
priority: P1
effort: "2d"
issue: 40
branch: main
tags: [feature, design, auth, frontend, accessibility]
blockedBy: []
blocks: [project:issue-41-identity-session-ownership-boundary, project:issue-42-identity-session-ownership-boundary]
created: 2026-09-13
---

# Issue #40 Google OIDC identity design

## Outcome

Create `docs/identity-session-ownership-review.html`, a self-contained, offline, Product Owner review artifact that shows the approved identity and ownership UX for Google Account OIDC only. The artifact must make first-login account creation, session states, failure paths, sign-out, and safe cross-user denial reviewable without adding app-managed email/password login, credential storage, APIs, token logic, production routes, or public contract changes.

## Scope Contract

- Product scope still requires account creation, sign-in, sign-out, per-account record access, and independent users (`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:53`, `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:69`, `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:94-103`).
- PO decision for this plan narrows the design direction to Google Account OIDC only. The review artifact must not include password fields, app-managed signup/login, password reset, credential storage, or Google-hosted credential UI imitation.
- Current architecture and product documents still mention password hashing and Spring Security password handling (`RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:488`, `ARCHITECTURE_TECHNOLOGY_DECISIONS.md:233`). This is a contract conflict for issue #42 and architecture-doc update, not something this design artifact silently resolves.
- Repository rules allow visual-only verification for static HTML review artifacts and explicitly skip code-reviewer, lint, typecheck, build, and source-code gates when production code/config is untouched (`AGENTS.md:14-24`).
- Design must follow Quiet Heritage tokens, responsive shell, accessibility, and clickable-mockup separation (`docs/design-guidelines.md:84-110`, `docs/design-guidelines.md:118-217`, `docs/design-guidelines.md:512-576`).

## Non-Goals

- No app-managed email/password signup, sign-in, password reset, or credential form.
- No OAuth/OIDC implementation, token exchange, JWT, refresh-token, PKCE, nonce, backend session, API, migration, or storage design.
- No imitation of Google-hosted consent, account chooser, password, or credential pages.
- No Phase 2 capabilities, external providers beyond Google, household roles, advisor access, or shared ownership.
- No real personal data, remote assets, CDN, analytics, publication, GitHub write, production code, docs update, or public contract change.

## Deliverables

| Path | Action | Owner | Notes |
|---|---|---|---|
| `docs/identity-session-ownership-review.html` | Create during implementation | Phase 2 | Self-contained PO-review artifact only. |
| `plans/260913-issue-40-google-oidc-identity-design/phase-01-contract-state-mapping.md` | Plan detail | Phase 1 | Contract, state, and ownership mapping. |
| `plans/260913-issue-40-google-oidc-identity-design/phase-02-html-artifact.md` | Plan detail | Phase 2 | HTML artifact construction instructions. |
| `plans/260913-issue-40-google-oidc-identity-design/phase-03-visual-verification-po-handoff.md` | Plan detail | Phase 3 | Visual verification and PO handoff. |

## Phases

| Phase | Name | Status | Dependency | File ownership |
|---|---|---|---|---|
| 1 | [Contract and State Mapping](./phase-01-contract-state-mapping.md) | Completed | None | No workspace writes beyond notes inside the phase deliverable. |
| 2 | [HTML Review Artifact](./phase-02-html-artifact.md) | Completed | Phase 1 | Create only `docs/identity-session-ownership-review.html`. |
| 3 | [Visual Verification and PO Handoff](./phase-03-visual-verification-po-handoff.md) | In progress | Phase 2 | Create only `reports/po-review-handoff.md` if evidence is recorded. |

## Observable Acceptance Criteria

- [x] The artifact shows Google Account as the only entry option and contains no password field, email/password signup form, reset-password path, stored credential wording, or fake Google-hosted credential UI.
- [x] First-login account creation is shown as an app-side result after Google returns an approved identity claim, with no manual password setup.
- [x] Reviewable states include OIDC-first entry, Google cancel/deny, callback failure, processing/success, sign-out, expired session, revoked session, and safe cross-user read/write denial.
- [x] Cross-user denial uses non-enumerating copy consistent with “Không thể mở mục này” and does not reveal another account, record existence, permission details, token status, or owner identity (`docs/design-guidelines.md:406-410`).
- [x] Responsive review covers 360, 375, 768, 1024, and 1440px with the approved navigation transformations (`docs/design-guidelines.md:268-277`).
- [x] Keyboard, focus, screen-reader order, touch targets, text scaling, reduced motion, modal close/focus return, and color-plus-text state signaling are annotated and visually verified (`docs/design-guidelines.md:414-427`).
- [x] Interactions are deterministic, resettable on reload, and visibly labeled as simulated design-review behavior only.
- [x] The artifact includes annotations, a state matrix, issue ownership matrix, PO checklist, and explicit handoff notes for #41 frontend and #42 backend.
- [x] No production source, runtime configuration, API contract, architecture doc, product backbone, external publication, or real authentication behavior changes in this step.

## Dependency Graph

`#36 Design system direction` must stay stable before execution. Phase 1 resolves issue #40 state language and conflict notes. Phase 2 depends on Phase 1 and creates the review HTML. Phase 3 depends on the completed artifact and records visual evidence plus the PO decision. #41 and #42 may consume the approved decision only after Phase 3 PO approval.

## Backwards Compatibility and Contract Strategy

This plan does not alter existing documents that still refer to generic signup/signin or password hashing. The design artifact must surface the PO decision and list the conflict so #42 and architecture/documentation owners can update backend and durable contract language in their own scope. Existing users and integrations are not migrated by this plan because no production authentication exists in this design-only step.

## Validation Strategy

Use the repository's design-only HTML rule: open the artifact directly and visually check target layouts, states, interactions, and Quiet Heritage direction. Do not run code reviewer, lint, typecheck, build, backend tests, source tests, API checks, or security scans unless implementation later changes production code or configuration.

## Rollback

Delete `docs/identity-session-ownership-review.html` and any issue-scoped report created by Phase 3. Because no runtime code, data, schema, credentials, or public contract changes are allowed, rollback has no cascading application effect.

## Sources

- `AGENTS.md:14-24`
- `docs/design-guidelines.md:84-110`
- `docs/design-guidelines.md:118-217`
- `docs/design-guidelines.md:268-277`
- `docs/design-guidelines.md:390-427`
- `docs/design-guidelines.md:512-576`
- `docs/design-guidelines.md:721-723`
- `docs/design-system-responsive-shell-review.html:248-257`
- `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:53-57`
- `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:69-76`
- `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:94-103`
- `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:488-491`
- `ARCHITECTURE_TECHNOLOGY_DECISIONS.md:103-105`
- `ARCHITECTURE_TECHNOLOGY_DECISIONS.md:139-145`
- `ARCHITECTURE_TECHNOLOGY_DECISIONS.md:232-236`
- `RIKKAUS_WEALTH_OS_MVP_DELIVERY_BACKLOG.md:46-56`
- `RIKKAUS_WEALTH_OS_MVP_DELIVERY_BACKLOG.md:150-153`

## Open Questions

None for planning. The PO decision supplied with this task is treated as accepted design direction for issue #40; implementation owners must still reconcile backend and durable architecture wording before #42 can claim API Ready.
