# Rikkaus Wealth OS — Design System Guidelines

> Status: Approved design baseline  
> Owner: Product Design  
> Applies to: MVP 1A–1D, Expo/React Native/React Native Web  
> Last updated: 2026-11-29 (split into topic parts; content unchanged from the 2026-11-28
> private-banking refresh)

This page is the index of the design guideline. The content lives in topic parts under
[`design-guidelines/`](design-guidelines/), and each part keeps its original section numbers. A
reference such as "design-guidelines.md section 6.3" therefore still resolves: find section 6 in
the table below and open that part.

## How to load the guideline

Always read [part 1](design-guidelines/01-purpose-principles-visual-direction.md). It holds the
authority rules, the experience principles and the Quiet Heritage direction that every UI
decision rests on. Then load only the parts the task touches.

| Sections | Part | Load it when the task involves |
|---|---|---|
| 1–4 | [Purpose, principles, visual direction](design-guidelines/01-purpose-principles-visual-direction.md) | Any UI work (always) |
| 5 | [Foundation tokens](design-guidelines/05-foundation-tokens.md) | Colors, contrast, fonts, type roles, spacing, radii, shadows, card/dialog/button chrome, icons, motion |
| 6 | [Navigation and responsive shell](design-guidelines/06-navigation-responsive-shell.md) | Top app bar, bottom nav, rail, sidebar, `Thêm` create action, breakpoints |
| 7 | [Screen hierarchy](design-guidelines/07-screen-hierarchy.md) | Layout of `Tổng quan`, `Tài sản & Nợ`, `Dòng tiền`, `Mục tiêu`, `Nhận định` |
| 8 | [Forms and data entry](design-guidelines/08-forms-data-entry.md) | Forms, fields, validation, currency input, search and filter controls |
| 9–10 | [Money, dates, charts](design-guidelines/09-money-dates-charts.md) | Money and rate display, dates and timestamps, charts |
| 11 | [Component states](design-guidelines/11-component-states.md) | Loading, empty, error, stale, read-denied and other states |
| 12–13 | [Accessibility, content and tone](design-guidelines/12-accessibility-content-tone.md) | Screen reader, keyboard, focus, Vietnamese copy and tone |
| 14–15 | [Review checklist and governance](design-guidelines/14-review-checklist-governance.md) | Design review, adding variants, the record of approved changes |
| 16 | [Clickable mockup contract](design-guidelines/16-clickable-mockup-contract.md) | Product Owner HTML review artifacts, mock data baseline, prototype review gate |

A full design review or a change to the guideline itself needs every part. For reusable
component props and variants, see [`component-usage.md`](component-usage.md).

## Maintaining the parts

- Edit the part that owns the section. Keep section numbers stable, since code comments and
  review HTML refer to them.
- Record approved changes in section 15 of
  [part 14–15](design-guidelines/14-review-checklist-governance.md), and update the
  `Last updated` line on this page.
- A new topic gets a new part file and a row in the table above. Keep each part well under the
  docs size limit.
