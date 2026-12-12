# Phase 2 — Build the clickable HTML artifact

Status: Complete

## Context

The Product Owner reviews this issue by operating a prototype, not by reading a specification.
Phase 2 builds the reviewable surface inside the approved five-destination shell and the visual
language already used by the sibling artifacts in `docs/`.

## Requirements

- Self-contained single file: inline CSS and JavaScript, no remote fonts, scripts, images or
  network calls, and readable with JavaScript disabled.
- Six review sections: UX structure and scope, design system and components, the clickable
  prototype, the projection and threshold rules, the state and responsive matrix, and
  accessibility plus PO approval.
- Prototype screens: goal list, template picker, generic goal form, goal detail with the
  explanation panel, and a state gallery.
- The gap line is the shared visual device: planned contribution against required contribution,
  drawn the same way on the card, in the form preview and in the detail.
- Every projected figure carries a "Cách tính" path naming inputs, reference date and rule.
- Expected return is labeled as user-entered and carries the informational disclaimer on every
  projection surface.

## Files

- `docs/generic-financial-goals-templates-review.html`: create.

## Steps

1. Copy the shared token block, shell, navigation and component styles from the sibling artifact
   so the two read as one system; add only the goal-specific devices.
2. Build the review page frame: hero, issue boundary, UX map, screen inventory, token reference.
3. Build the goal list with six fixture cards, the contribution summary and the segmented filter.
4. Build the template picker with all seven templates and the "same form for every template" note.
5. Build the generic form with live projection, progressive disclosure of the assumption block and
   inline validation.
6. Build the goal detail: completion, remaining amount, remaining time, required contribution, the
   gap line, status reasoning and the "Cách tính" dialog.
7. Add the dialogs and sheets: unsaved changes, safe delete, request error, success toast.

## Validation

- Open the file from disk with no network and confirm every screen renders and navigates.
- Confirm the list, form preview and detail show the same numbers for the same goal.
- Confirm each of the seven templates opens the identical field set.

## Risk and rollback

Risk: page-specific styling drifts from the shared tokens. Mitigation: consume the semantic token
variables only. Rollback is deleting the artifact file.
