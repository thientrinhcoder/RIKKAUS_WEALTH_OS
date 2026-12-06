# Issue #36 Product Owner review and frontend handoff

## Decision status

- **Decision:** Approved for issue #36 design direction
- **Approver:** `thientrinhcoder`
- **Role:** Product Owner and repository owner
- **Decision date:** 2026-09-13
- **Artifact:** `docs/design-system-responsive-shell-review.html`
- **Artifact SHA-256:** `54b48fb90abd52afde197fd075a15709a77b174611ba7fe774cb8e890339e63d`
- **Guideline authority:** `docs/design-guidelines.md`, updated with the approved durable mappings
- **Publication status:** Pending explicit approval of the outbound GitHub comments below

The Product Owner opened the local review artifact, accepted its visual direction, and asked to
continue Phase 3. A visible mobile defect placed the **Thêm** action outside the shell border; the
artifact was corrected so the action is anchored inside the shell above bottom navigation.

## Approved areas

- Quiet Heritage visual direction and light-only MVP baseline.
- Semantic tokens, intended foreground/background use, and documented contrast results.
- React Native Paper MD3 direct mappings and typed project-theme extensions.
- Paper typography-role mapping with IBM Plex Sans and restricted Noto Serif Display intent.
- Flat, raised-card, and modal elevation recipes.
- Bottom navigation below 768px, rail from 768px through 1023px, and sidebar from 1024px.
- Five primary destinations with unchanged Vietnamese labels, order, and hierarchy.
- Avatar/settings path, lower-thumb **Thêm** sheet boundary, modal boundaries, system back paths,
  focus return, and safe return behavior.
- Global component/state anatomy and the non-enumerating unavailable message.
- The issue #36 ownership boundary and the explicit section-16 exclusions.

## Requested changes and rejected areas

- **Requested and resolved:** Keep **Thêm** fully inside the responsive shell border.
- **Rejected areas:** None.
- **Unresolved design decisions:** None for issue #36.

## Visual evidence

Per the repository rule for design-only HTML artifacts, no code-reviewer, tester, lint, typecheck,
or build gate was run. Product Owner visual acceptance is the completion gate.

| Viewport | Navigation mode | Review reference | Visual result | Reviewer | Date |
|---:|---|---|---|---|---|
| 360px | Bottom navigation | Review-board `360 phone` selector | Accepted; **Thêm** containment correction applied | `thientrinhcoder` | 2026-09-13 |
| 375px | Bottom navigation | Review-board `375 phone` selector | Accepted; labels retain order and may wrap | `thientrinhcoder` | 2026-09-13 |
| 768px | Navigation rail | Review-board `768 tablet` selector | Approved handoff composition | `thientrinhcoder` | 2026-09-13 |
| 1024px | Left sidebar | Review-board `1024 desktop` selector | Approved handoff composition | `thientrinhcoder` | 2026-09-13 |
| 1440px | Left sidebar | Review-board `1440 desktop` selector | Approved bounded-content composition | `thientrinhcoder` | 2026-09-13 |

The Product Owner opened the artifact directly from a local `file://` URL. The artifact contains
no required remote asset or runtime-service dependency. Keyboard, focus-return, text-scale,
reduced-motion, and safe-area behavior remain explicit design requirements for #37; they were not
mechanically re-tested in this design-only phase.

## Contract reconciliation

The approved durable decisions are now recorded in `docs/design-guidelines.md`:

- the MD3 color-role adapter and project-theme extensions;
- Paper typography-role mappings;
- observable elevation recipes;
- the 768px and 1024px shell thresholds;
- shared state anatomy, non-enumerating unavailable copy, and ownership boundaries; and
- the non-authoritative review-board reference.

The HTML board was updated from “proposed” to “approved” for those decisions. It remains
non-normative and does not approve the complete MVP clickable prototype in guideline section 16.

## Scope and parent-feature ownership

Issue #36 satisfies the Design-owned portion of parent feature #7 only:

| Owner | Remaining responsibility |
|---|---|
| #36 Design | Design contract, review artifact, approved mappings, and handoff |
| #37 Frontend | Production Paper theme, reusable primitives, Expo Router shell, platform behavior, and automated tests |
| #40 Identity | Identity, session, ownership, and access behavior |
| Feature-level integration | API, calculation, ownership, and end-to-end reconciliation gates for #7 |

All section-16 domain screens and eight end-to-end flows remain intentionally outside issue #36.
No production frontend, backend, API, authentication, calculation, migration, or Phase 2 behavior
was added.

## Frontend issue #37 handoff

Frontend implementation must consume `docs/design-guidelines.md` and use the review board only as
visual evidence. Current known gaps that #37 must resolve are:

1. `apps/mobile/src/ui/theme.ts` still spreads the default MD3 light theme and does not implement
   the approved semantic adapter or extensions.
2. `apps/mobile/src/ui/responsive.ts` has only the existing 768px padding breakpoint and does not
   implement the approved bottom-navigation, rail, and sidebar shell modes.
3. `apps/mobile/app.json` uses automatic appearance even though the approved MVP baseline is
   light-only.
4. Android predictive back is disabled even though the approved contract requires compliant
   platform back behavior.

These are blocking #37 conformance items, not changes made by #36.

## GitHub evidence

- Authentication verified for `thientrinhcoder` with repository access.
- Issue #36 was already closed as `completed` by `thientrinhcoder` at
  `2026-09-13T10:06:27Z`; it had no comments when checked.
- Issue #37 remains open.
- No GitHub write was performed by this execution before explicit publication approval.

## Proposed comment for issue #36

```text
Product Owner design approval recorded for issue #36 on 2026-09-13.

Approved:
- Quiet Heritage semantic tokens and WCAG-oriented color pair usage
- React Native Paper MD3 mappings and project-theme extensions
- Paper typography roles and restrained elevation recipes
- responsive shell thresholds: bottom navigation below 768px, rail at 768-1023px, sidebar at 1024px and above
- five-destination hierarchy, avatar/settings path, Thêm sheet boundary, state anatomy, accessibility expectations, and safe return paths

Evidence:
- docs/design-system-responsive-shell-review.html
- docs/design-guidelines.md

The review artifact is a design-contract board, not production frontend and not the complete section-16 MVP clickable prototype. Domain screens, eight end-to-end flows, APIs, calculations, authentication, ownership behavior, and production implementation remain with their owning tasks.

Artifact SHA-256: 54b48fb90abd52afde197fd075a15709a77b174611ba7fe774cb8e890339e63d
```

## Proposed comment for issue #37

```text
Issue #36 design handoff was approved on 2026-09-13.

Implement against docs/design-guidelines.md. The review board at docs/design-system-responsive-shell-review.html is visual evidence only.

Approved implementation contract:
- semantic token to Paper MD3 mapping with typed project-theme extensions
- Paper typography-role mapping and platform font verification responsibility
- bottom navigation below 768px, rail at 768-1023px, sidebar at 1024px and above
- five destinations retain their Vietnamese labels, order, selected state, and hierarchy
- avatar/settings path, Thêm selection sheet, safe areas, system back, focus return, and shared state anatomy

Blocking conformance gaps currently owned by #37:
- replace the default MD3 theme with the approved semantic adapter
- expand the one-breakpoint responsive helper into the approved shell modes
- force the approved light-only MVP appearance or obtain a separate exception
- enable compliant Android predictive-back behavior or obtain a separate exception

Issue #36 did not modify apps/mobile/**.
```

