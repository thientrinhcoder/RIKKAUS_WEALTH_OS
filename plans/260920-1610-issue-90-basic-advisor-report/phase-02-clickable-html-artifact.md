# Phase 2 — Build the clickable HTML artifact

Status: Complete

## Context

The Product Owner reviews this issue by operating a prototype, not by reading a specification.
Phase 2 builds the reviewable surface inside the approved five-destination shell and the visual
language already used by the sibling artifacts in `docs/`.

## Requirements

- Self-contained single file: inline CSS and JavaScript, no remote fonts, scripts, images or
  network calls, and readable with JavaScript disabled.
- Six review sections: UX structure and scope, design system and the evidence-block component, the
  clickable prototype, the composition and language rules, the state and responsive matrix, and
  accessibility plus Product Owner approval.
- Prototype screens: the grouped report, a suggestion detail carrying the full five-row evidence
  block, the source-record screen with a simulated update, the composition explanation, and a state
  gallery.
- The evidence block is one component used without variation on every item; the artifact shows its
  anatomy once and then repeats it.
- Group headings carry their count, and every status uses an icon and a word, never colour alone.
- The scenario switch visibly recomposes all three groups from the same fixture.

## Files

- `docs/basic-advisor-rule-based-report-review.html`: create.

## Steps

1. Copy the shared token block, shell, navigation and component styles from the sibling artifact so
   the two read as one system; add only the advisor-specific devices.
2. Build the review page frame: hero, issue boundary, UX map, screen inventory, token reference.
3. Build the report screen: disclaimer banner, completion block, three grouped sections, priority
   markers.
4. Build the suggestion detail with the five-row evidence block, the source badge and the link to
   the affected record.
5. Build the source-record screen with the simulated update and the resolved return path.
6. Build the composition explanation screen: inputs, grouping, merge and priority, shown against
   the live fixture.
7. Add the dialogs and sheets: threshold reference, unavailable target, request error, success
   toast.

## Validation

- Open the file from disk with no network and confirm every screen renders and navigates.
- Disable JavaScript and confirm the evidence summary still reads.
- Every card, row and control reachable by keyboard with a visible focus ring.

## Risk and rollback

Low. Single new file; revert by deleting it.
