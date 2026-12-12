# Phase 2 — Construct the clickable HTML artifact

Status: Complete · Depends on: Phase 1 · Owns: `docs/three-month-cash-flow-forecast-review.html`

## Context

The deliverable is one self-contained file that a Product Owner opens from disk. It carries both
the review apparatus (scope, tokens, reconciliation tables, decision controls) and a clickable
prototype inside a device frame, matching the sibling review artifacts so the set reads as one
system.

## Requirements

- Six numbered review sections: UX structure and scope, design system and forecast language,
  clickable prototype, reconciliation rules and tables, state and responsive matrix, accessibility
  and Product Owner decision.
- Prototype views: forecast overview, month detail, occurrence detail, assumptions and sources,
  state gallery.
- The forecast overview leads with the minimum-balance signal, then the continuous balance line,
  then the three months, in that order, per the section 7.3 Dòng tiền hierarchy.
- The balance line is a chart with a text alternative: a table of the same dates and balances is
  available, and each point exposes its exact value on tap or focus.
- Every aggregate offers a path down to a source record, and the occurrence detail carries an
  explicit trace action naming the record it opens.
- All computation runs from the frozen fixture at load time. No figure is written into the markup.
- Inline CSS and JavaScript only, no remote dependencies, and the page remains readable with
  JavaScript disabled.

## Steps

1. Reuse the sibling token block and component styles so the visual language is identical.
2. Lay out the page shell, hero, and the six section frames.
3. Implement the fixture, the expansion, the de-duplication, and the running-balance computation.
4. Compose the five prototype views inside the five-destination app shell.
5. Wire navigation, the month and source drill-downs, the trace action, and the viewport switcher.
6. Render the reconciliation tables and the assumption list from the same computation.

## Validation

Open the file from disk with no network. Confirm each view renders, each drill-down returns, the
tables match the narrative, and the page still communicates its content with scripting disabled.

## Risk and rollback

Risk is the prototype reading as production frontend. Mitigation is the labeled design-artifact
banner and the explicit statement that Backend issue #80 owns the calculation. Rollback is
deleting the file.
