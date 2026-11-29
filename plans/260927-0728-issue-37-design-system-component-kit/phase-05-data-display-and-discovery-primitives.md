---
phase: 5
title: "Data display and discovery primitives"
status: completed
priority: P1
effort: "14h"
issue: 117
dependencies: [2]
---

# Phase 5: Data display and discovery primitives

## Overview

Deliver the reusable presentation and discovery components that assets, liabilities, cash flow,
goals and insights all compose: cards, list rows, tabs and segmented controls, search and filter
controls, the mobile filter sheet, and the empty-list next action.

## Context links

- Issue: [#117](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/117)
- Contract: `docs/design-guidelines.md` section 16.2 Cards, Lists, Tabs and Bottom-navigation rows
- Also: sections 9 (money and dates), 11 (states), 12 (accessibility)

## Requirements

### Functional

- [x] Card variants: KPI, record summary, insight, goal, and empty/next-action, each in tappable
      and non-tappable form.
- [x] List rows covering asset, liability, cash-flow, obligation and valuation-history shapes,
      with dividers, metadata and an empty state.
- [x] Tabs and segmented controls with selected, unselected, focused and disabled states.
- [x] An accessible search field integration and filter controls with controlled state.
- [x] A mobile filter sheet presentation for narrow widths.
- [x] An empty list always offers the relevant next action rather than a bare message.

### Non-functional

- [x] Component APIs stay domain-neutral. A row takes a title, metadata and values; it does not
      know what an asset is.
- [x] Lists reflow vertically at large text sizes rather than truncating or clipping amounts.
- [x] Every row and card exposes an accessible name and, where interactive, a role and state.

## Architecture

```text
src/components/data/cards/kpi-card.tsx
src/components/data/cards/record-card.tsx
src/components/data/cards/insight-card.tsx
src/components/data/cards/goal-card.tsx
src/components/data/cards/empty-card.tsx
src/components/data/cards/card-shell.tsx        shared padding, radius, elevation, press semantics
src/components/data/rows/record-row.tsx         one row primitive, configured by props
src/components/data/rows/row-metadata.tsx
src/components/data/list-view.tsx               dividers, empty state, next action
src/components/data/tabs.tsx
src/components/data/segmented-control.tsx
src/components/data/filter-bar.tsx
src/components/data/filter-sheet.tsx
src/components/data/index.ts
```

A single `record-row` configured by props beats five near-identical row components. The five row
shapes in section 16.2 differ in which metadata they show, not in structure, so the primitive
takes a title, an optional category, a primary value, an optional secondary value such as original
currency, and a date. Domain features choose what to put in each slot.

The search input itself is Phase 4's `search-field`. This phase imports it and owns the discovery
behaviour around it. Do not create a second search input here.

`filter-sheet.tsx` presents at narrow widths. Its sheet mechanics are a Phase 7 concern; to keep
the phases independent, this phase defines the filter content and its controlled state, and takes
the presentation container as a prop. Phase 8 wires it to the Phase 7 bottom sheet.

## Related code files

- Create: the files listed under Architecture, plus `apps/mobile/src/components/data/index.ts`
- Create: `apps/mobile/__tests__/data/*.test.tsx` mirroring each component
- Import only: `apps/mobile/src/components/form/fields/search-field.tsx` (Phase 4, not modified)

## Tests Before

| Spec file | Pins |
|---|---|
| `card-shell.test.tsx` | Non-tappable cards expose no button role. Tappable cards expose a button role with an accessible name and meet the 44pt minimum target. Radius is within 12–16 and padding comes from tokens. |
| `kpi-card.test.tsx` | A label and a value are both present and separately readable. A missing value renders the explicit unavailable state, never zero. Values use tabular figures. |
| `record-card.test.tsx` | Title, category, primary value and date each render and are individually addressable. Original currency renders only when supplied. |
| `insight-card.test.tsx` | Renders observation and action slots. Status is conveyed by icon and text, never by color alone. |
| `goal-card.test.tsx` | Progress is exposed with an accessible value, not only as a visual bar. |
| `empty-card.test.tsx` | Identifies what is absent and renders exactly one relevant next action. |
| `record-row.test.tsx` | All five configured shapes render their intended slots. Dividers appear between rows and not after the last. At a large `fontScale` the row reflows vertically and no value is clipped. |
| `list-view.test.tsx` | An empty list renders the empty state with a next action rather than a bare message. A populated list renders one row per item with stable keys. |
| `tabs.test.tsx` | Selected, unselected, focused and disabled states expose correct accessible state. Keyboard navigation moves between tabs on web. |
| `segmented-control.test.tsx` | Exactly one segment is selected. Changing selection reports the new value. The control is domain-neutral and takes its labels from props. |
| `filter-bar.test.tsx` | Controlled value in, change callback out. Active filters are announced. Clearing filters is reachable and has an accessible name. |
| `filter-sheet.test.tsx` | Filter content renders inside the supplied container. Applying reports the new filter state. Dismissing without applying leaves state unchanged. |

Run and confirm red:

```bash
npm --prefix apps/mobile test -- __tests__/data
```

## Implementation

1. Build `card-shell.tsx` first; all five card variants compose it.
2. Build the five card variants, each adding only its content arrangement.
3. Build `record-row.tsx` and `row-metadata.tsx` as one configurable primitive.
4. Build `list-view.tsx` with divider rules and the empty-state contract.
5. Build `tabs.tsx` and `segmented-control.tsx` with full state coverage.
6. Build `filter-bar.tsx` composing Phase 4's `search-field` plus the filter controls, exposing
   controlled state only.
7. Build `filter-sheet.tsx` taking its presentation container as a prop.

## Refactor

- If card variants converge, keep the shared parts in `card-shell.tsx` rather than cross-importing
  one variant from another.
- Confirm every component reads spacing, radius, elevation and color from Phase 2's tokens.
- Confirm no file under `src/components/data/` defines its own search input.

## Tests After

- A spec that fails if any file under `src/components/data/` imports from `src/features/`.
- A spec that fails if any file under `src/components/data/` defines a `TextInput` for search,
  pinning reuse of the Phase 4 field.
- Text scaling across all rows and cards at a large `fontScale`.
- Money presentation: a spec asserting that a ratio which cannot be calculated renders the
  explicit unavailable state and never a zero fallback, per section 9.
- Status conveyance: a spec asserting every status indicator carries text or an icon, so no
  distinction is color-only.

## Regression gate

```bash
npm --prefix apps/mobile test
npm --prefix apps/mobile run typecheck
npm --prefix apps/mobile run lint
npm --prefix apps/mobile run build:web
```

## Todo

- [x] Write all Tests Before spec files and confirm red.
- [x] Implement `card-shell.tsx` and the five card variants.
- [x] Implement the configurable record row and metadata.
- [x] Implement `list-view.tsx` with the empty-state next action.
- [x] Implement tabs and segmented control with full state coverage.
- [x] Implement the filter bar composing Phase 4's search field.
- [x] Implement the filter sheet content with an injected container.
- [x] Add the Tests After specs including both import-boundary scans.
- [x] Pass the regression gate.

## Success criteria

- Components cover the inventory in section 16.2 for cards, lists and tabs.
- Search and filter controls expose controlled state and domain-neutral APIs.
- Lists reflow at large text sizes and have accessible names and states.
- Component tests, typecheck, lint and the web compile pass.

## Risk assessment

| Risk | Mitigation |
|---|---|
| Five separate row components drift apart. | One configurable row primitive, with the five shapes pinned as spec cases rather than as separate files. |
| A second search input appears here. | An explicit import-boundary spec, plus stated ownership in `plan.md`. |
| Domain vocabulary leaks into props. | Props are named by role (title, category, primaryValue, date), never by domain noun; the import-boundary spec catches the rest. |
| Charts are assumed to be in scope. | They are not. Section 10 charts belong to later domain work; this phase delivers no chart component. |

## Security considerations

None beyond Phase 4's rule: no component logs displayed financial values.

## Next steps

Feeds Phase 8. Its filter sheet is wired to the Phase 7 bottom sheet there.
