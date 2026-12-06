# Issue #90 Basic Advisor rule-based report: Product Owner review handoff

**Status:** Review-ready
**Artifact:** [`docs/basic-advisor-rule-based-report-review.html`](../../docs/basic-advisor-rule-based-report-review.html)
**Artifact SHA-256:** `17b973a4a0ff493f696ea543e37d34b405bfe929f03187a43783f010432387ed`
**Plan:** [`plans/260920-1610-issue-90-basic-advisor-report/plan.md`](../260920-1610-issue-90-basic-advisor-report/plan.md)
**Verified:** 29/09/2026
**Decision:** Pending Product Owner review

## Why this report exists

The artifact was delivered on 20/09/2026 alongside its siblings, but the handoff report every
other design task in this group has was never written. That gap was found on 29/09/2026 while
reconciling the project board, and this report closes it. The artifact itself is unchanged; this
records what was delivered and what the Product Owner still has to decide.

## Delivered review surface

A self-contained, offline, high-fidelity clickable HTML artifact in the approved Quiet Heritage
direction, organised into the six deliverable layers required by `docs/design-guidelines.md`
section 16.2.

Screens: the grouped rule-based report, insight detail with the five-line evidence block, the
affected source record with a simulated update, an explanation of how the report is composed, and
an eight-panel state gallery.

The report groups into the three sets section 7.5 requires — **Hành động có thể cân nhắc**,
**Cần chú ý**, **Đang ổn** — with actions placed first, on the stated reasoning that actions are
what a user opens the report to find. Section 7.5 fixes the three groups but not their display
order. Items that cannot yet be evaluated appear in their own block rather than becoming a fourth
group.

## Scope boundary held

The artifact owns the report composition layer and no calculation. It states explicitly that the
production Nhận định screen and record links belong to Frontend #91, the aggregation API to
Backend #92, the five indicators and six rules to #81, the Wealth Snapshot insights to #66, and
goal projection to #84.

It defines no API, schema, rule-code registry, threshold configuration policy or storage. Where
Feature Contract #26 is unsettled, the artifact raises an open question in its section 06 rather
than designing past it.

## Accessibility baseline claimed by the artifact

- WCAG 2.2 AA contrast: 4.5:1 for normal text, 3:1 for large text and meaningful UI graphics.
- Every state carries text and a shape; colour is never the only signal.
- Heading order is continuous, and a screen change moves focus to the new heading.
- A 3px focus ring with 3px offset, removed nowhere.
- Every card, record row and action is keyboard operable with a 44px minimum target.
- Each group's count sits inside its own heading, so a screen reader reads it immediately.
- Success messages use a polite region and do not steal focus.
- Reduced motion is respected; no flow depends on an effect.

## Language contract

Each suggested action carries all five parts: observation, reference threshold, related data,
action, and disclaimer. The artifact's own checklist forbids any sentence promising an outcome,
predicting a return, naming a financial product, or creating urgency. The informational
disclaimer appears at both report and item level and cannot be dismissed.

No assistant avatar, conversation bubble or question input appears anywhere, per the approved
direction.

## What the Product Owner still has to do

The artifact contains its own review gate in section 06. It is currently unexercised:

- The eight-point checklist reads **0 of 8 confirmed**.
- All five per-area decisions — report composition, evidence block, language contract,
  deduplication and priority order, the eight states and responsive behaviour — are unmarked.

Per the repository rule for design-only HTML artifacts, no code-reviewer, tester, lint, typecheck
or build gate applies. Product Owner visual acceptance is the completion gate, and it has not been
recorded.

## Open questions carried to Feature Contract #26

The artifact raises these rather than deciding them. The rule-code prefixes S, H and G used in the
artifact are review labels only; Backend #92 owns the real registry.

## Verification performed

The artifact was opened and read on 29/09/2026 at 1280px. It renders offline with no remote asset
or runtime-service dependency, its six layers are present, its screen inventory marks each screen
review-ready, and its scope boundary and open questions are as recorded above.

Keyboard, screen reader, text-scale and reduced-motion behaviour are stated as design requirements
in the artifact. They were not mechanically re-tested here, consistent with how the sibling design
tasks were handed off.
