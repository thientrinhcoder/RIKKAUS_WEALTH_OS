<!-- Part of the design guideline. Index and loading rules: ../design-guidelines.md -->

## 14. Design review checklist

A design task is ready for frontend implementation only when the review can answer **yes** to all
applicable items:

### Product integrity

- Does the screen support an approved MVP 1A–1D behavior?
- Are VND reporting, USD conversion, source dates, and manual-data limitations visible where
  relevant?
- Can every aggregate, forecast, projection, and insight be traced to its inputs?

### Mobile usability

- Does the 360/375px layout work without horizontal scrolling?
- Is the primary action reachable with one hand and clear above the keyboard/safe area?
- Are all touch targets and gaps large enough?
- Does back navigation preserve draft, filters, and scroll position as appropriate?

### Responsive behavior

- Are phone, tablet, desktop, and landscape behaviors specified?
- Does navigation retain the same hierarchy and labels at every breakpoint?
- Are long forms and explanations bounded on larger screens?

### Accessibility

- Are contrast, text scaling, keyboard navigation, screen-reader order, focus behavior, and
  reduced motion specified?
- Does every color-coded state also have a label or icon?
- Is there an accessible alternative to each chart?

### State coverage

- Are loading, empty, partial, stale, error, success, disabled, and destructive states designed?
- Do errors include a recovery path and preserve valid user input?

### Visual consistency

- Does Quiet Ledger govern the functional UI?
- Is Modern Heritage limited to approved brand moments?
- Are semantic tokens and shared components used instead of page-specific styling?
- Are gold, serif, motion, elevation, and decoration within the guardrails above?

## 15. Governance and extension

- Shared tokens and components are the default. A design task may introduce a new variant only
  when an existing variant cannot express a real product state.
- Page-specific decisions should be added under a clearly named section in the owning guideline
  part or a linked page guideline when the page has enough durable exceptions to justify one.
- Do not copy token values into task descriptions. Link to the guideline part and document only
  the task-specific behavior.
- Accessibility and responsive behavior are part of design acceptance, not a final polish phase.
- Pilot feedback may change these guidelines. Record approved changes here with the affected
  principle or token; do not preserve obsolete alternatives in production guidance.
- 2026-11-28: the Product Owner adopted the private-banking refresh of the review HTML (commit
  `134b23f`) in full, including the 720px content width, the full `Tài sản & Nợ` bottom-bar label
  and the inset navigation indicator. Where the HTML and an older rule here disagreed, the HTML
  won, with one exception: `color.controlBorder` was darkened to `#858992` to stay above AA.
- The approved issue #36 evidence is the
  [`design-system-responsive-shell-review.html`](../design-system-responsive-shell-review.html)
  design-contract review board. It illustrates this contract but is not a second source of truth
  and does not approve the complete MVP clickable prototype described in section 16.
- 2026-11-29: the guideline was split into topic parts behind the
  [`design-guidelines.md`](../design-guidelines.md) index so a task loads only the parts it
  touches. Section numbers and content did not change.
- 2026-11-29: the Product Owner approved that, with the MVP 1A profile and exchange-rate screens
  (issue #49, design #48), the top app bar avatar opens **Hồ sơ & cài đặt** instead of the
  sign-out confirmation, and that sign-out moves into that hub (section 6.1). This supersedes the
  2026-11-28 one-tap decision; sign-out is now two taps from any screen instead of one.
- 2026-12-03: design #201 (MVP 1D) added the support-access banner as section 11.2 of
  [part 11](11-component-states.md). It is the only new shared component for membership and the
  admin portal. Product Owner acceptance is pending on the review board
  [`membership-admin-portal-review.html`](../membership-admin-portal-review.html).
- 2026-12-11: the Product Owner replaced the labelled navy **Thêm** button with a round green
  floating button that shows only a plus (section 6.2), because the wide labelled button read as
  clutter in the middle of the screen. `color.createAction` (`#15803D`, pressed `#166534`) is
  reserved for that button; white on it clears 4.5:1. It departs from part 1's navy primary
  action rule for this one control only.
