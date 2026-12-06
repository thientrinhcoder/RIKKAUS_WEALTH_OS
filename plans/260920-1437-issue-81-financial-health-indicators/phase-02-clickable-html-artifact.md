# Phase 2 — Build the clickable HTML artifact

Status: Complete

## Context

The review surface follows the six labeled layers of design-guidelines section 16.2 and the
visual language already used by the sibling review artifacts in `docs/`, so the set reads as one
system.

## Files

- `docs/financial-health-indicators-insights-review.html`: create.

## Steps

1. Reuse the shared token block, base element styles, hero, section rhythm, device stage and
   five-destination shell from the sibling artifacts without inventing conflicting values.
2. Add the band-rail component: a horizontal track with the system reference bands, a marker for
   the observed value, and an explicit unavailable track variant.
3. Build the five KPI cards on the **Sức khỏe tài chính** screen with value, unit, band label,
   status indicator using icon plus text, the reporting period, and a "Cách tính" route.
4. Build the **Cách tính chỉ số** screen: formula, the canonical input rows with their amounts,
   the resulting value, the reference bands, and the trace to the source records.
5. Build the **Nhận định** screen: the six rules grouped into Đang ổn, Cần chú ý and Hành động có
   thể cân nhắc, each carrying its observed metric and threshold.
6. Build the **Chi tiết nhận định** screen with the approved anatomy: Quan sát, Ngưỡng tham chiếu,
   Dữ liệu liên quan, Hành động đề xuất, Lưu ý, plus a link to the affected record.
7. Add the scenario switcher driving all screens from one data object, and compute every displayed
   ratio in JavaScript from the visible inputs.
8. Add the definition, threshold, reconciliation and double-count tables beneath the stage.

## Validation

Open the file offline. Switch all four scenarios and confirm each screen, the KPI values, the rule
groups and the reconciliation tables update together and agree with Phase 1.

## Risk and rollback

Style drift from the sibling artifacts. Mitigated by copying the shared token and base block
verbatim and adding only the band rail, KPI card and rule-group classes. Rollback is deleting the
file.
