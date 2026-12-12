---
title: Plan issue 36 design-system responsive shell
date: 2026-09-13
summary: "Created and adversarially validated an HTML-first implementation plan for issue #36."
---

# Plan issue 36 design-system responsive shell

## What happened

Issue #36 was inspected with its parent feature #7, sibling frontend task #37, the approved design guideline, architecture record, backlog, and current Expo foundation. The existing guideline already owns the visual system; the missing deliverable is review evidence and an explicit PO-to-frontend handoff.

## Decisions

- Keep scope Design-only and treat `docs/design-guidelines.md` as the sole evergreen authority.
- Plan a non-normative offline review board rather than a full MVP clickable mockup.
- Hold 768px rail and 1024px sidebar thresholds as PO proposals.
- Separate issue #36 approval from parent #7 implementation/API/calculation acceptance.
- Make external GitHub publication pass authentication, redaction, and explicit approval gates.

## Evidence and outcome

Created `plans/260913-0421-issue-36-design-system-responsive-shell/` with three detailed phases, research reports, a typed-IR workflow diagram, an embedded watercolor shell study, and an authoritative self-contained `plan.html`. Three adversarial reviewers produced 25 raw findings, deduplicated to 14 accepted corrections. AgentKit plan validation and static HTML checks passed with zero unresolved contradictions.

## Next steps

Execute with `/ak:cook plans/260913-0421-issue-36-design-system-responsive-shell/plan.md`, then obtain the Product Owner decision before any #37 implementation handoff or GitHub publication.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
