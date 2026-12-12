---
phase: 3
title: "Visual verification and PO handoff"
status: in-progress
priority: P1
effort: "0.5d"
dependencies: [2]
---

# Phase 3: Visual Verification and PO Handoff

## Objective

Verify the static review artifact visually under the repository design-only rule, capture the PO decision, and hand approved identity decisions to #41 and #42 without publishing or changing public contracts unless separately approved.

## Requirements

- Apply the design-only HTML review rule: no code-reviewer, tester, lint, typecheck, build, backend, API, or security gate while production code/config remains untouched (`AGENTS.md:14-24`).
- Verify the artifact at 360, 375, 768, 1024, and 1440px. Confirm no horizontal scroll, clipped labels, covered actions, broken hierarchy, or hidden recovery path.
- Verify every required state and transition: OIDC entry, first-login account creation, returning-user success, cancel, deny, callback failure, processing, sign-out, expired session, revoked session, cross-user read denial, and cross-user write denial.
- Verify accessibility basics: keyboard path, focus visibility, Escape/close behavior, focus return, browser zoom/text scaling, reduced motion, semantic headings, and color-plus-text state labels.
- Verify privacy and safety: no real personal data, no password action, no token/claim samples, no local absolute path in the artifact, no provider page imitation, and no copy that enumerates another user's record or permissions.
- Record PO outcome as approved, changes requested, or rejected by state group and viewport. Product Owner visual acceptance is the completion gate.
- Do not publish externally, comment on GitHub, or change docs/architecture/public contracts without explicit approval and redacted outbound text review.

## Verification Matrix

| Gate | Evidence | Pass condition |
|---|---|---|
| Offline render | Direct file open | The artifact loads without a server and core content is visible. |
| Network independence | Browser/network inspection or source inspection | No required remote URL, CDN, iframe, analytics, or external asset. |
| Responsive | Visual review at 360/375/768/1024/1440 | Navigation and state content remain usable without horizontal scroll. |
| Identity state coverage | State matrix and clicked specimens | Every required scenario is visible and deterministic. |
| Accessibility | Keyboard and visual inspection | Focus, close, focus return, labels, and text scaling are acceptable for PO review. |
| Privacy | Copy/source review | No credentials, tokens, real personal data, provider UI imitation, or enumeration leak. |
| Scope | Git inventory | Only `docs/identity-session-ownership-review.html` and optional issue-scoped report were created. |

## File Ownership

| Action | Absolute path | Phase owner |
|---|---|---|
| Verify | `/Volumes/MacMini_Data 3/Projects/PetProjects/RIKKAUS_WEALTH_OS/docs/identity-session-ownership-review.html` | Phase 3 |
| Optional create | `/Volumes/MacMini_Data 3/Projects/PetProjects/RIKKAUS_WEALTH_OS/plans/260913-issue-40-google-oidc-identity-design/reports/po-review-handoff.md` | Phase 3 |
| Do not modify without separate approval | `/Volumes/MacMini_Data 3/Projects/PetProjects/RIKKAUS_WEALTH_OS/RIKKAUS_WEALTH_OS_MVP_BACKBONE.md` | Not this plan |
| Do not modify without separate approval | `/Volumes/MacMini_Data 3/Projects/PetProjects/RIKKAUS_WEALTH_OS/ARCHITECTURE_TECHNOLOGY_DECISIONS.md` | Not this plan |

## Implementation Steps

1. Open `docs/identity-session-ownership-review.html` directly from disk.
2. Review all target widths and record pass/fail notes for layout, interaction, and state visibility.
3. Traverse all deterministic controls and dialogs with keyboard only, including Escape close and focus return.
4. Inspect visible copy for prohibited password flows, credential storage implications, real data, provider UI imitation, and authorization enumeration.
5. Run a scope inventory with `git diff --name-only`, `git diff --cached --name-only`, and `git ls-files --others --exclude-standard`; confirm no production code/config or durable docs changed.
6. Write the optional handoff report only if the PO decision or evidence needs a durable record.
7. Prepare redacted handoff text for #41 and #42, but do not publish it without explicit user/PO approval.

## Handoff Content

The #41 frontend handoff must say:

- Google Account is the only visible entry path for MVP identity UX.
- The app must not display app-managed credential forms.
- Approved copy, states, breakpoints, and accessibility notes are in the PO-reviewed artifact.
- Real OAuth/OIDC browser flow and frontend token/session storage decisions require backend/API contract alignment.

The #42 backend handoff must say:

- The PO decision conflicts with current password-hashing language in product and architecture baselines.
- Backend implementation should design Google OIDC identity linking, first-login account creation, session renewal, revocation/expiry, and server-side ownership checks in #42 scope.
- The design artifact does not approve token shape, refresh-token persistence, JWT claims, database schema, or OpenAPI contract.

## Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---:|---:|---|
| PO approval is inferred without evidence. | Medium | High | Record explicit outcome, date, artifact path/revision, and approved/rejected areas. |
| GitHub/public handoff leaks local or private details. | Low | High | Require redaction and explicit publication approval before any outbound write. |
| Visual-only review is mistaken for security approval. | Medium | High | State that approval covers UX direction only, matching design guideline limits (`docs/design-guidelines.md:721-723`). |
| #42 implements password behavior from stale docs. | Medium | High | Include the conflict note prominently in the artifact and handoff report. |

## Backwards Compatibility

Existing baseline docs remain unchanged until an approved documentation or architecture task updates them. The PO-approved artifact can guide #41/#42, but it does not itself migrate auth behavior or create a public contract.

## Rollback

If the PO requests changes, keep the report as “changes requested” and return to Phase 2. If the artifact is rejected, remove or replace `docs/identity-session-ownership-review.html` before any downstream handoff.

## Success Criteria

- [x] Every required viewport, state, and accessibility path is visually checked.
- [ ] PO decision is recorded with approved areas and requested changes.
- [ ] #41/#42 handoff is prepared, redacted, and unpublished unless approval is granted.
- [x] The design artifact remains the only workspace change outside this plan directory.
