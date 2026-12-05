# Phase 2 — Build the clickable HTML artifact

## Context

The deliverable is a single self-contained review page that matches the visual language of the
existing `docs/*-review.html` artifacts so the Product Owner reviews one coherent system.

## Requirements

- Reuse the approved token block and component styling from the sibling cash-flow artifact.
- Provide the six labeled deliverable layers required by design-guidelines section 16.2.
- Build the rule editor, the schedule spine, the occurrence detail with source trace, and the
  edit-series screen inside a device stage with 360, 375, 768, 1024, and 1440 width switches.
- Derive every displayed occurrence from one deterministic in-page data source and label the
  expansion as a design-side illustration.
- Keep all CSS and JavaScript inline with no remote dependency, and keep the page readable when
  JavaScript is disabled.

## Files

- Write: `docs/recurring-cash-flow-schedule-expansion-review.html`.

## Steps

1. Build the document shell, token block, hero, and section scaffold.
2. Build the rule editor with the live recurrence summary and inline validation.
3. Build the schedule spine with horizon selection, boundary markers, and clamped markers.
4. Build the occurrence detail and the trace control back to the source entry.
5. Build the edit-series screen with scope selection and impact preview.
6. Add the boundary reconciliation table and the fixture section.

## Validation

Open the file from disk. Complete the primary happy path from rule editor through split
confirmation without a dead end, and confirm the schedule matches the reconciliation table.

## Risk and rollback

Risk: the preview reads as a production forecast. Mitigation: explicit simulated-data labeling and
no forecast metrics. Rollback: delete the artifact.
