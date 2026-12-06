---
title: "Issue #78 three-month cash-flow forecast design artifact"
date: 2026-09-20
summary: "Delivered the PO-review HTML for the three-month forecast; the fixture turned out healthy, so the negative-balance case moved to the state gallery instead of being faked in live data."
---

# Issue #78 three-month cash-flow forecast design artifact

## What happened

Turned GitHub issue #78 into a self-contained clickable review page at
`docs/three-month-cash-flow-forecast-review.html`, following the pattern the sibling design issues
already established in `docs/`. The four deliverables named in the issue are the forecast timeline,
the minimum-balance signal, the assumptions surface, and the source-trace interaction.

The forecast owns no data of its own. It reads the eleven recurring entries frozen by the issue #72
review and the six liabilities frozen by the issue #60 review. Every amount, cadence, anchor day,
start date, and end date was carried over unchanged, and all 25 projected occurrences are computed
in the page at load time rather than written into the markup, so the narrative and the
reconciliation tables cannot drift apart.

## Decisions

**The minimum is not a month-end number.** Presenting three independent month cards answers "how
much is left each month" but not "when am I lowest". The page therefore draws one continuous
balance line across all three months and evaluates the minimum on every date an amount lands. With
this fixture the lowest point is 650,000,000 VND on 01/10/2026 — the opening balance, before the
October salary arrives — which matches no month-end balance at all. A month-end report would have
hidden it entirely, which is the clearest possible argument for the choice.

**The negative case belongs in the state gallery, not the live data.** The approved fixture is a
healthy profile: the balance rises every month. Faking a negative balance in the main path to
demonstrate the signal would have broken reconciliation with the sibling artifacts. So all four
signal variants — adequate, thin, negative, insufficient data — are designed in the state gallery,
and the live path stays honest.

**A fixture inconsistency became a Product Owner question instead of a silent fix.** The mortgage
carries a payment schedule of 18,750,000 VND per month, while its two linked recurring entries sum
to 16,250,000 VND. Rather than picking one and hiding the other, the page suppresses the schedule
to avoid double counting, keeps it visible with its reason, and states the 2,500,000 VND residual
as an open question for Feature Contract #22.

**A missing schedule produces a warning, not a number.** Dư nợ ký quỹ HOSE matures inside the
horizon but has no payment schedule entered, so November carries a partial-data signal naming the
record. The forecast does not invent an amount for an obligation the user has not described.

## Defects caught by reading the rendered output

Three, all fixed: the opening chart point announced itself as "Đầu kỳ" with no date; the chart
readout concatenated a day's movements into one run-on string with a single trailing currency
symbol; and the legend claimed the reference-threshold line is always drawn, when it is drawn only
if the threshold falls inside the plotted range — which it does not for this fixture.

Worth remembering: each of these was invisible in a screenshot and only surfaced by reading the
DOM back. Visual inspection alone would have shipped all three.

## Next steps

Product Owner review is the completion gate. Five questions are surfaced in the artifact for
Feature Contract #22: horizon definition, opening-balance source, how to treat a maturity without a
schedule, where to reconcile the schedule-versus-entries residual, and which reference threshold
the signal should use. A real screen-reader pass with VoiceOver or NVDA is worth doing before
frontend issue #79 implements the balance chart.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
