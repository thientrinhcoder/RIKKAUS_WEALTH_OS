---
title: "Issue #90 Basic Advisor rule-based report design"
description: "Create a polished, self-contained clickable HTML artifact for Product Owner approval of the Basic Advisor report: three-group composition, the five-row evidence block, the action-language contract, and the informational disclaimer."
status: complete
priority: P1
effort: "2d"
issue: 90
branch: main
tags: [design, advisor, insights, composition, accessibility, frontend]
blockedBy: [18, 23, 25]
blocks: []
created: 2026-09-20
---

# Issue #90 Basic Advisor rule-based report design

## Outcome

Create `docs/basic-advisor-rule-based-report-review.html`: a high-fidelity, offline, clickable HTML
artifact that lets the Product Owner review how the **Nhận định** destination composes one
rule-based report out of three already-approved upstream sources, how every suggestion carries its
observed metric, triggering reference threshold, affected record, plain-language action and note,
what language a suggested action may and may not use, and where the informational disclaimer sits.
This is design evidence only. It is not production frontend (Frontend issue #91) and not the report
composition API (Backend issue #92).

## Constraints

- Follow `docs/design-guidelines.md`, especially Quiet Heritage, section 5 tokens, section 7.5
  Nhận định hierarchy and its `Quan sát → Ngưỡng tham chiếu → Dữ liệu liên quan → Hành động đề xuất
  → Lưu ý` anatomy, section 11 state anatomy, section 12 accessibility, section 13 tone, and the
  section 16 Product Owner clickable-mockup contract.
- Stay inside Feature #26 and backbone `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md:331-359`: exactly three
  groups, the five required parts of a suggestion, no AI or LLM, no chat surface, and no
  guaranteed-outcome claim.
- The advisor **composes, it does not recalculate.** The artifact consumes the already-approved
  evaluated outputs of issue #66 snapshot insights, issue #81 health indicators and rules, and
  issue #84 goal status as report inputs. It defines no new metric and no new threshold.
- Every displayed figure reconciles with the approved baseline fixture: total assets
  12,002,000,000 VND, total liabilities 1,532,000,000 VND, net worth 10,470,000,000 VND, monthly
  income 180,000,000 VND, monthly expenses 92,000,000 VND, net cash flow 88,000,000 VND, exchange
  rate 1 USD = 25,100 VND updated 12/09/2026.
- Vietnamese product copy, realistic fictional data, inline CSS and JavaScript, no remote
  dependencies, no server requirement, readable with JavaScript disabled.
- Preserve the approved five-destination shell and the visual language already used by the sibling
  review artifacts in `docs/`.

## Non-goals

- No API, schema, rule identifier registry, threshold configuration policy, persistence,
  authentication or analytics.
- No new metric, indicator or threshold. Anything the upstream features do not already publish is
  raised as a Product Owner decision instead of being designed in.
- No chat interface, assistant avatar, conversational styling, AI or LLM behaviour of any kind.
- No dashboard redesign, no goal editor, no cash-flow editor. The artifact links to those records
  and simulates the return path only.
- No Phase 2 behaviour, no notification or scheduling model, no advisor history or archive.

## Design Direction

Continue the Quiet Ledger foundation with a restrained Modern Heritage brand layer so this artifact
reads as one system with the sibling reviews. The report is a reading surface first: grouped
headings, quiet cards, one evidence block anatomy repeated without variation, and no colour-only
status. The third group, **Hành động có thể cân nhắc**, is presented as a derived list rather than a
third severity tier, so the Product Owner can see that every suggestion traces back to a named
attention finding.

## Composition contract

1. **Inputs.** Eighteen evaluated findings: six snapshot insights (#66), six health rules (#81) and
   six goal statuses (#84). Each input arrives with a source, a rule label, an observed metric, a
   reference threshold, affected records and an evaluation state.
2. **Grouping.** `Đang ổn` receives every finding that evaluated and did not trigger.
   `Cần chú ý` receives every finding that triggered, including stale-data findings and goal
   statuses of `Có rủi ro` or `Chậm kế hoạch`. `Hành động có thể cân nhắc` is derived: each
   attention finding contributes exactly one suggestion.
3. **Unknown findings are not a fourth group.** A finding that could not be evaluated is collected
   into one `Chưa đủ dữ liệu để đánh giá` completion block above the three groups, carrying its
   count, its reason and the completion path. This keeps section 7.5's three-group contract intact
   while covering the partial state.
4. **Deduplication.** Two attention findings merge into one suggestion only when they share an
   action family **and** at least one affected record. A merged suggestion keeps the higher tier,
   lists both sources and both rules, and shows the union of affected records. Findings that share
   a record but not an action family stay separate and cross-link instead.
5. **Priority.** Five tiers: upcoming obligations and liquidity; in-period cash flow; reserve and
   composition; goal status; data freshness. Ties break by nearest due date, then by relative
   deviation from the threshold, then by ascending rule code. The first three suggestions carry an
   `Ưu tiên` marker that mirrors the dashboard's top-three contract in section 7.1.

## Acceptance criteria

- Every suggestion visibly shows observed metric, triggering rule and threshold, affected record,
  plain-language action and note; a suggestion missing any part is impossible to render.
- No guaranteed-outcome, urgency or advisory-relationship language appears anywhere, and the
  artifact publishes the allowed and banned action-language lexicon that produced that result.
- The informational disclaimer is present at report level and at item level, and is not dismissible.
- All four scenarios (base, stress, partial, empty) compose deterministically and every figure
  reconciles with its named source records.
- Loading, empty, partial, error, resolved and unavailable-target states are designed.
- 360px behaviour, adaptive navigation at tablet and desktop widths, contrast, focus order, text
  scaling and reduced motion are specified.
- The Product Owner can record approval, change request or rejection per screen and per flow.

## Phases

| Phase | Title | Status |
|---|---|---|
| 1 | Composition model and reconciled fixture | Complete |
| 2 | Clickable HTML artifact | Complete |
| 3 | Action language, disclaimer and state coverage | Complete |
| 4 | Verification and Product Owner handoff | Complete |
