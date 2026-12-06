---
title: "Issue #72 recurring schedule expansion design artifact"
date: 2026-09-20
summary: "Delivered the PO-reviewable clickable HTML design for recurrence summary, boundaries, occurrence explanation, and edit-series behavior."
---

# Issue #72 recurring schedule expansion design artifact

## What happened

Built `docs/recurring-cash-flow-schedule-expansion-review.html` for issue #72 under Feature #20,
following the Product Owner clickable-mockup contract in `docs/design-guidelines.md` section 16
and matching the visual language of the sibling `docs/*-review.html` artifacts.

The artifact covers the four things the issue asks for: a live recurrence summary sentence,
inclusive start and optional inclusive end dates, a generated occurrence list where each entry
carries its own explanation, and edit-series behavior with scope selection and an impact preview.

## Decision

Two fixture decisions shaped the work.

The eleven recurring series were derived from the already-approved issue #69 catalog instead of
being newly authored. That artifact pins each row's cadence and September date, so inventing new
ones would have contradicted a design the Product Owner has already seen. The September 2026
column now reconciles exactly: 153.565.000 recurring plus 26.435.000 one-time income equals
180.000.000, and 72.050.000 plus 19.950.000 expense equals 92.000.000.

Because none of those approved anchors exceeds day 28, no catalog row could demonstrate month-end
clamping. Rather than falsify a row, clamping is demonstrated two ways that do not touch the
fixture: a worked example table labeled as a rule illustration, and the live rule editor, where
setting the anchor to 29, 30, or 31 shows real clamped occurrences.

The single-occurrence edit scope is presented as a disabled option with its reason stated, because
Feature Contract #20 does not own it. Designing it in would have added behavior beyond the
feature; omitting it silently would have hidden a decision the Product Owner has to make. It is
also listed among five open contract questions in the artifact and the report.

## Verification

Verified in a browser against the rendered page rather than by reading the source. Monthly,
quarterly, and yearly expansion each produced the expected dates. An anchor of 31 produced
30/09/2026, 30/11/2026, and 28/02/2027 flagged as clamped and the long months unflagged. A series
ending 20/10/2026 kept its 20/10/2026 occurrence, confirming the inclusive end date. The boundary
table totals one occurrence per month for 09/2026 through 02/2027 both before and after the split
at 01/11/2026, which is the evidence for the no-double-count criterion.

Two defects were found and fixed during verification. The summary sentence read "bắt đầu từ
01/01/2026" when an anchor override moved the first occurrence to 31/01/2026, so it now names the
first actual occurrence when it differs from the start date. After a split, the new series had no
reachable schedule, so the spine now carries a split marker and round-trip navigation between the
ended original and the new series.

## Next steps

Product Owner review of the artifact. The five open questions — single-occurrence editing, history
recalculation on whole-series edit, delete semantics, stable occurrence identity across a split,
and the authoritative timezone — belong to Feature Contract #20 before Frontend #73 and Backend
#74 implement against it.

> Historical work record — not durable authority. Prefer docs/specs/ADRs for current decisions.
