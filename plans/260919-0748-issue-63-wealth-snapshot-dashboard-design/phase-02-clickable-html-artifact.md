---
phase: 2
title: "Clickable HTML artifact"
status: completed
priority: P1
effort: "3h"
dependencies: [1]
---

# Phase 2: Clickable HTML artifact

## Goal

Build the complete self-contained dashboard review board in the approved Quiet Heritage visual language.

## Requirements

- Preserve the mobile information order: net worth, attention, supporting KPIs, actions, composition/liquidity, five largest assets, upcoming liabilities.
- Provide dashboard, metric/source detail, freshness overview, and upcoming-obligation detail screens.
- Provide deterministic viewport, screen, and state switchers.
- Provide tappable/focusable chart legends and segments, accessible summaries, and data-table alternatives.
- Use only inline HTML/CSS/SVG/JavaScript and no external assets or APIs.

## Files to create or modify

- Create: `docs/wealth-snapshot-dashboard-review.html`.

## Steps

1. Build the editorial review shell, scope notice, navigation, matrices, and PO review controls.
2. Build the responsive application frame for 360, 375, 768, 1024, and 1440 widths.
3. Implement the reconciled dashboard with SVG charts, source lists, legends, tooltips, and text tables.
4. Implement drill-down screens and stable back/focus behavior.
5. Implement ready, loading, empty, partial, stale, request-error, offline, and unavailable states.
6. Add reduced-motion, high-contrast focus, large-text reflow, safe-area spacing, and print-friendly behavior.

## Verification

- Open the file directly without a server or network.
- Exercise every explicit button, state, chart segment, row, close action, and back action.
- Confirm no dead ends and no hidden hover-only information.

## Risks and rollback

- Risk: dense review documentation overwhelms the product view. Mitigation: separate reviewer sections from the app prototype and use progressive disclosure.
- Risk: SVG charts become decoration. Mitigation: exact labels, tooltips, drill-downs, and text tables are mandatory.
- Rollback: remove only `docs/wealth-snapshot-dashboard-review.html`.

## Todo

- [x] Build review shell and prototype.
- [x] Add all interactions and states.
- [x] Add reconciliation and review matrices.

## Success criteria

One polished offline HTML file exposes the complete #63 design contract and is ready for visual verification.
