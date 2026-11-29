<!-- Part of the design guideline. Index and loading rules: ../design-guidelines.md -->

## 16. Product Owner clickable mockup contract

### 16.1 Objective and delivery boundary

When a design task requests a mockup, the required outcome is a **high-fidelity clickable
prototype for Product Owner review and approval**. It should feel coherent and realistic enough
for the Product Owner to experience the proposed UX/UI, but it is not production frontend
implementation.

The prototype must include:

- A complete MVP screen inventory and a visible map of how screens relate.
- Navigation between all major screens.
- Realistic, internally consistent mock financial data.
- Main happy-path interactions and traceable drill-down paths.
- Important dialog and bottom-sheet states.
- Relevant empty, loading, error, partial, stale, and success states.
- Form validation examples and recovery behavior.
- Mobile-first layouts, with representative responsive behavior where it changes the experience.

The prototype must not:

- Integrate real APIs or require a running backend.
- Implement real authentication, authorization, session renewal, or account recovery.
- Introduce production state management, caching, persistence, analytics, or telemetry.
- Recreate backend calculations as production business logic.
- Over-engineer application architecture, abstractions, routing, or component infrastructure.
- Be described as production-ready frontend code.

Static sign-in and sign-up screens may be represented to make the end-to-end journey reviewable,
but their actions only transition to mock states. Simulated delays and outcomes are acceptable
when they exist to demonstrate loading, error, validation, and success behavior.

### 16.2 Required separation of design deliverables

Every clickable-mockup deliverable must organize its artifact or accompanying handoff into these
six explicitly labeled layers. Do not mix screen-specific styling into the UX map or bury global
component decisions inside individual screens.

#### 1. UX structure

- Information architecture and complete screen map.
- Primary and secondary navigation model.
- Screen hierarchy and mobile content priority.
- Entry points, back paths, modal boundaries, and responsive navigation changes.

#### 2. Design system

- Color roles from section 5.1.
- Typography hierarchy from section 5.2.
- Spacing scale, layout widths, touch sizes, and border-radius rules from section 5.3.
- Icon, elevation, motion, accessibility, and data-visualization rules.
- A compact token reference available inside or beside the prototype for review.

The mockup may implement only the tokens it actually uses, but it must not invent conflicting
page-specific values.

#### 3. Reusable components

The prototype component inventory must cover the following minimum set and demonstrate the states
that materially change appearance or behavior:

| Component family | Required variants or behavior |
|---|---|
| Buttons | Primary, secondary, tonal, text/icon, destructive; default, pressed, focused, disabled, loading |
| Inputs | Text, currency, number, date, select, search, textarea; label, helper, error, disabled, read-only |
| Cards | KPI, record summary, insight, goal, empty/next-action; tappable and non-tappable states |
| Lists | Asset, liability, cash-flow, obligation, valuation-history rows; dividers, metadata, empty state |
| Tabs | Top/section tabs and segmented controls; selected, unselected, focused, disabled when relevant |
| Bottom navigation | Five approved destinations, labels, active state, safe-area behavior, optional badge |
| Dialogs | Confirmation, destructive confirmation, unsaved changes, blocking error |
| Bottom sheets | Global create menu, filters, lightweight selection, contextual details; clear dismiss route |
| Status indicators | Success, warning, error, info, stale, on-track/at-risk/behind; icon and text, never color only |
| Feedback | Skeleton, progress, inline validation, banner, snackbar/toast, retry and success confirmation |

Components should be reusable enough to keep the mockup visually consistent, but they do not need
production-grade APIs, exhaustive configurability, or a standalone component package.

##### Applicability to the MVP 0 production component kit

The paragraph above sets the bar for a review prototype. The component inventory in the table,
however, is also the required inventory for the MVP 0 production component kit delivered by issue
[#37](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/37). When #37 and its sub-issues
cite this table, they inherit the families, variants, and states, and they additionally require
production-grade APIs, the full state coverage of section 11, and the accessibility baseline of
section 12. The relaxation of production-grade APIs applies only to a clickable mockup.

Production ownership of the inventory across #37's delivery slices is:

| Component family | Owning sub-issue |
|---|---|
| Buttons | [#114](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/114) |
| Bottom navigation, rail, sidebar | [#115](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/115) |
| Inputs | [#116](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/116) |
| Cards, lists, tabs, search and filter controls | [#117](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/117) |
| Status indicators, feedback | [#118](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/118) |
| Dialogs, bottom sheets | [#119](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/119) |

Two entries in the table need a boundary that the table itself does not draw:

- **Buttons** are required by this inventory but were not claimed by any sub-issue's scope. The
  family belongs to #114 so that it exists before the shell and the overlay slices need it. This
  extends #114 beyond the theme adapter described in its issue body.
- **Status indicators** list success, warning, error, info, and stale alongside on-track,
  at-risk, and behind. Only the first five are shared vocabulary. The production kit ships one
  generic indicator whose label is supplied by the caller; on-track, at-risk, and behind are goal
  vocabulary that the goals feature passes in. The shared kit never hard-codes goal language.

#### 4. Screens

The screen inventory below is the baseline for a complete MVP mockup. A task may deliver it in
reviewable increments, but the master inventory must remain visible and mark each screen as not
started, drafted, review-ready, approved, or intentionally out of scope.

**Entry and onboarding**

- Welcome/sign-in and sign-up simulation.
- Personal profile setup.
- USD/VND exchange-rate setup.
- Financial-profile checklist.
- Guided add-cash/bank-account step.
- Guided add-major-assets step.
- Guided add-liabilities step.
- Guided add-recurring-cash-flow step.
- First-dashboard review and onboarding completion.

**Tổng quan**

- Wealth snapshot dashboard.
- KPI calculation/source explanation.
- Data-freshness overview.
- Upcoming-obligation detail.
- Representative empty, partial, loading, error, and stale dashboard states.

**Tài sản & Nợ**

- Asset catalog, search, and filter.
- Liability catalog, search, and filter.
- Global create-action sheet.
- Asset category selection and common asset form.
- Type-specific asset details.
- Asset detail and edit.
- Add/update valuation and valuation history.
- Liability category selection and liability form.
- Liability detail and edit, including schedule and linked collateral.
- Safe-delete, unsaved-change, validation-error, loading, empty, and success states.

**Dòng tiền**

- Monthly overview and period selection.
- Income/expense catalog, search, and filter.
- Add/edit one-time entry.
- Add/edit recurring entry and recurrence details.
- Income and expense composition drill-down.
- Three-month forecast.
- Forecast-month source breakdown and upcoming-obligation linkage.
- Empty, negative-forecast, loading, error, validation, and success states.

**Mục tiêu**

- Goal list.
- Goal-template selection.
- Create/edit goal form.
- Goal detail, progress, shortfall, and projection explanation.
- On-track, at-risk, behind, empty, validation, and success states.

**Nhận định**

- Grouped rule-based report.
- Insight detail with observed metric, reference threshold, source data, suggested action, and
  disclaimer.
- Linked-record navigation.
- Positive, attention, resolved, empty, loading, and error states.

**Hồ sơ & cài đặt**

- Personal profile.
- Exchange rate and update date.
- Display preferences supported by approved scope.
- Privacy-safe in-product feedback form.
- Sign-out confirmation simulation.

#### 5. User flows

At minimum, connect and demonstrate these complete happy paths:

1. Enter the simulated account, set the exchange rate, add initial wealth records, and reach the
   first useful dashboard.
2. Add an asset through progressive disclosure and inspect its converted value.
3. Update a stale asset valuation and verify that valuation history is retained.
4. Add a liability, including its next payment date and optional collateral.
5. Add recurring income and expense records, inspect the monthly result, then trace a forecast
   month to its source records.
6. Create a goal from a template, adjust an assumption, and inspect the updated projection.
7. Open a rule-based insight, inspect its metric and threshold, navigate to the affected record,
   update it, and see a simulated resolved state.
8. Trigger and recover from a representative validation error, request error, unsaved-change
   warning, and destructive confirmation.

Each flow must identify its start state, user actions, decision points, completion state, and safe
way back. The primary happy path must not depend on a hidden gesture or hover interaction.

#### 6. Mock interactions

- All primary navigation items, major cards, list rows, CTAs, back controls, and explicit close
  controls are clickable.
- Forms demonstrate progressive disclosure, correct input type, inline validation, disabled and
  loading submission, and a success result.
- Dialogs and bottom sheets demonstrate open, dismiss, confirm, cancel, and unsaved-change paths.
- Filters and segmented controls visibly change the presented mock state.
- Charts expose values and drill-down on tap/focus; an accessible textual equivalent is present.
- Simulated loading must resolve deterministically to a designed state; avoid random outcomes.
- Prototype state may reset on reload unless persistence itself is under review.
- Links or routes should be stable enough for reviewers to return directly to major screens.

### 16.3 Mock data baseline

Use fictional, non-sensitive, Vietnamese-market data. Avoid lorem ipsum, round-number-only
dashboards, impossible dates, and values that do not reconcile across screens. A recommended
baseline fixture is:

- Reporting currency: VND.
- User-entered exchange rate: 1 USD = 25,100 VND, updated 12/09/2026.
- Assets: 650,000,000 VND cash/bank; 1,200,000,000 VND term deposit; 2,150,000,000 VND listed
  securities; 7,500,000,000 VND real estate; 20,000 USD deposit converted to 502,000,000 VND.
- Total assets: 12,002,000,000 VND.
- Liabilities: 1,500,000,000 VND mortgage and 32,000,000 VND credit-card balance.
- Total liabilities: 1,532,000,000 VND; net worth: 10,470,000,000 VND.
- Monthly income: 180,000,000 VND; monthly expenses: 92,000,000 VND; net cash flow:
  88,000,000 VND.
- At least one stale valuation, one upcoming payment, one concentration insight, and one goal with
  an at-risk projection.

Alternative fixtures are acceptable when a task requires them, but every displayed aggregate,
chart, insight, and projection must reconcile with its source records.

### 16.4 Prototype review gate

A clickable mockup is ready for Product Owner review only when:

- The master screen inventory is present and coverage is explicit.
- All major screens are reachable without dead-end navigation.
- The eight required happy/recovery flows can be completed from their documented start states.
- The prototype demonstrates important dialogs, bottom sheets, validation, and system states.
- Mock values reconcile across lists, KPIs, charts, forecasts, goals, and insights.
- The 360px and 375px experiences have been reviewed for thumb reach, keyboard overlap, safe areas,
  text wrapping, and horizontal overflow.
- At least one tablet/desktop view demonstrates the intended adaptive navigation and content width.
- The prototype is clearly labeled as a design-review artifact using simulated data and behavior.
- The Product Owner can record approval, requested changes, or rejection by screen and by flow.

Approval of the prototype authorizes UX/UI direction only. It does not certify production
architecture, real calculations, API behavior, security, authentication, or implementation
readiness beyond the design contract.
