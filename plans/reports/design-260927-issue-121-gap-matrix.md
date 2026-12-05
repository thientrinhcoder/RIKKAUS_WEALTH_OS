# Issue #121 shared interaction contract gap audit — gap matrix

## Decision status

- **Decision:** Approved
- **Approver:** `thientrinhcoder` (Product Owner and repository owner)
- **Decision date:** 2026-09-27
- **Scope of approval:** all thirteen gap fills, plus R1 through R6 accepted as proposed, plus Q1 answered
- **Audit date:** 2026-09-27
- **Auditor:** Design, phase 1 of `plans/260927-0728-issue-37-design-system-component-kit`
- **Contract under audit:** `docs/design-guidelines.md`
- **Prior approval record:** `plans/reports/design-260913-issue-36-po-review.md`
- **Slices audited:** #114, #115, #116, #117, #118, #119, #120
- **Branch carrying the contract edits:** `thientrinhcoder/feat/issue-121-design-contract-gap-audit`

Per the repository rule for design-only work, no code-reviewer, tester, lint, typecheck, or build
gate was run. No file under `apps/` was touched. Product Owner acceptance is the completion gate.

## Verdict vocabulary

| Verdict | Meaning | Action taken |
|---|---|---|
| Specified | The contract already says enough to implement without inventing design. | None. |
| Partial | The contract states the intent but leaves an implementable detail open. | Filled with the minimum addition. |
| Gap | The contract implies a shared pattern it never specifies. | Filled with the minimum addition. |
| Redesign request | Filling it would change a decision approved in #36. | Not filled; raised as a PO question. |
| Process | A CI or review gate, not a design contract clause. | Out of audit scope. |

No finding in this audit is a redesign request. Every approved decision from #36 stands unchanged.

## Structural finding, affecting six of seven slices

**F0 — Section 16.2 was scoped to the review prototype, not to the production kit.**

Issues #114, #116, #117, #118, #119, and #120 each cite `docs/design-guidelines.md` section 16.2 as
the inventory their production components must cover. Section 16.2 is a subsection of "16. Product
Owner clickable mockup contract", and its closing paragraph said components "do not need
production-grade APIs, exhaustive configurability, or a standalone component package". Read
literally, six slices cited a clause that disclaimed the thing they were being asked to build, and
the contract had no production component inventory anywhere else.

This is a specification gap, not a redesign: the inventory itself is the approved one, and nothing
about it changes. What was missing was the statement that it applies to production too.

**Fill:** a new `16.2` subsection, "Applicability to the MVP 0 production component kit", states
that #37 inherits the families, variants, and states from the table and additionally owes
production-grade APIs, the section 11 state coverage, and the section 12 accessibility baseline. The
relaxation now reads as applying only to a clickable mockup. Every existing "section 16.2" citation
in #37 and its sub-issues therefore remains valid and now resolves to a production obligation.

The same subsection carries a production ownership table mapping each component family to its
owning sub-issue, which is what let findings F1 and F8 below be closed against a named owner.

## Decided before this audit, recorded here

These three were found while planning #37 and answered by the Product Owner on 2026-09-27. They are
inputs, not questions. Each is now recorded against its contract section.

| # | Finding | Decision | Recorded in |
|---|---|---|---|
| D1 | Section 16.2 requires a Buttons family across five variants and five states, and none of #114–#119 claimed it. | Ship it as early as possible: #114 owns it under `src/components/action/`. Extends #114 past the theme adapter in its issue body. | 16.2 production ownership table and its Buttons note |
| D2 | Section 16.2's status indicator row mixes success/warning/error/info/stale with on-track/at-risk/behind. | The shared kit ships one generic indicator; the caller supplies the label. On-track, at-risk, and behind are goal vocabulary that MVP 1C passes in. | 16.2 status indicator note |
| D3 | #119 calls the undo hook optional; section 11.1 said undo is used "when feasible". | Optional. The overlay exposes an undo slot and stores nothing; the domain owning the consequence decides whether to offer undo. | 11.1 destructive and unsaved-change clause |

## Ownership arbitration, confirmed

**A1 — `apps/mobile/app.json` and `apps/mobile/src/ui/responsive.ts` are each cited by both #114 and
#115.** The plan arbitrates both files to #114. This audit was asked to confirm that reading against
the contract's own ownership language, and it holds:

- `responsive.ts`. The breakpoint table and the 16/24/32pt padding scale are section 5.3 foundation
  tokens, and section 5.3 sits inside "5. Foundation tokens", which #114 owns in full. #115's claim
  rested on citing the file, not on owning the tokens in it. Confirmed to #114.
- `app.json`, light-only appearance. Section 5.1 states the light-only MVP baseline and closes with
  "Frontend issue #37 owns the implementation of this adapter and must keep the MVP theme
  light-only". `userInterfaceStyle: "light"` is the configuration expression of a section 5.1
  decision. Confirmed to #114.
- `app.json`, predictive back. This one is genuinely #115's requirement: section 6.3 requires that
  Android predictive back not be intercepted. Only its *expression* happens to share #114's file.
  Confirmed: #114 makes the one-line edit because it lands first; the requirement and its acceptance
  evidence stay recorded against #115, which tests the resulting behaviour without editing the file.

No shared-system and domain ownership overlap was found elsewhere. Section 11.1's closing paragraph
already partitions #36, #37, #40, and later domain work cleanly.

## Gap matrix by slice

### #114 Semantic theme foundation — phase 2

| Acceptance criterion | Contract section | Verdict | Resolution |
|---|---|---|---|
| Theme maps the approved roles in sections 5.1–5.3 | 5.1 token table, 5.1 MD3 handoff, 5.2 typography table and Paper mapping, 5.3 spacing | Specified | None needed |
| No production component consumes hard-coded page colors where a semantic role exists | 5 preamble, 15 first clause | Specified | None needed |
| Required contrast pairs are verified | 12 thresholds only | **Gap (F1)** | Filled: see F1 |
| Vietnamese font weights are verified | 5.2 diacritic clause | Specified | None needed |
| Unit tests, typecheck, lint, web build pass | — | Process | Out of scope |
| Buttons family (inventory item, unclaimed) | 16.2 Buttons row | **Gap (D1)** | Filled: ownership recorded to #114 |

**F1 — "required contrast pairs" were never enumerated.** Section 12 gives the thresholds, 4.5:1
for normal text and 3:1 for large text and meaningful UI graphics, and section 5.1 lists seventeen
tokens with a prose "Use" column. Neither states which foreground-on-background combinations #114
must verify, so "required contrast pairs are verified" was not a checkable criterion. The #36
approval record mentions "documented contrast results" as approved, but those results were never
carried into the guideline file.

**Fill:** a `5.1` subsection, "Verified contrast pairs", enumerating 15 pair groups with computed
ratios. All were computed from the approved baseline hex values during this audit; no token value
was changed. Every pair passes its threshold. Three results carry a note because they would
otherwise read as defects and invite a token "fix" that would break the approved visual direction:

- `color.heritageGold` is 3.71:1 on canvas and 4.04:1 on surface. It passes the 3:1 large-text and
  graphic threshold and fails the 4.5:1 normal-text threshold. This matches its approved
  restriction to large decorative accents and editorial rules, so it is documented as large-only.
- `color.border` is 1.38:1 on canvas and 1.51:1 on surface. It is a decorative divider, not a
  meaningful UI graphic, so 3:1 does not apply. This is exactly why section 5.3 already forbids it
  as the only boundary for an input or control. Documented as intentional.
- `color.controlBorder` on `color.surfaceSubtle` passes at 3.01:1, a margin of 0.01. Both tokens are
  documented as frozen for the MVP, because section 5.1 permits tuning a value after verification
  and any tuning of this pair in either direction drops it below AA.

### #115 Responsive navigation shell — phase 3

| Acceptance criterion | Contract section | Verdict | Resolution |
|---|---|---|---|
| Shell matches section 6 at 360, 375, 768, 1024, 1440px | 6.1, 6.2, 6.3 | Specified | None needed |
| Bounded content area at 1024px and above | 6.3 "centered, bounded" with no value | **Gap (F2)** | Filled: 1120px maximum |
| Keyboard operation of the navigation list | 12 keyboard clause, no interaction model | **Gap (F3)** | Filled: single tab stop, arrow keys, skip link |
| Focus return on route change | 12 "route changes move focus to the new main heading" | Specified | None needed |
| Safe area behaviour | 6.3 fixed-bar clause | Specified | None needed |
| Platform back behaviour | 6.3 back clause | Specified | None needed |
| No domain screen logic embedded in the shell | 11.1 ownership, 15 | Specified | None needed |
| Bottom navigation badge | 16.2 "optional badge", absent from 6.1 | **Gap (F4)** | Filled: semantics defined, not required for MVP 0 |
| Typecheck, lint, component tests, web build pass | — | Process | Out of scope |

**F2 — the shell's bounded content width had no number.** Section 6.3 requires "a centered, bounded
content area" at 1024px and above but gives no measure. Section 5.3's 640–720px is explicitly
scoped to "long forms and explanatory text", so reusing it would have made every desktop list and
dashboard as narrow as a form. **Fill:** section 5.3 now specifies a 1120px maximum for the shell's
content area at 1024px and above, and states that 640–720px is the narrower limit for forms and
prose *inside* that area. The 1120px figure is new and is flagged for ratification below.

**F3 — the navigation list had no keyboard interaction model.** Section 12 requires keyboard
operation on web, but with five destinations rendered as bottom navigation, a rail, or a sidebar,
nothing said whether each destination is its own tab stop or the list is one stop with arrow-key
movement inside it. The difference is five tab presses before main content on every screen.
**Fill:** section 6.3 now specifies one tab stop for the list, arrow keys between destinations,
Enter or Space to activate, consistent accessible names and order across all three modes, and a
skip link before the list on web. The skip link is a new requirement and is flagged below.

**F4 — badge semantics were undefined.** Section 16.2 lists "optional badge" on the bottom
navigation row; section 6.1 never mentions badges, so their meaning, count behaviour, and
accessibility exposure were unspecified. **Fill:** section 6.1 now defines a badge as "this
destination has something that needs your attention now", forbids unread-style counts and growth
figures, requires the count be actionable and never the sole carrier of the information, requires
exposure through the destination's accessible name rather than as a separate focusable element, and
states that no badge is required for MVP 0.

### #116 Forms and validation primitives — phase 4

| Acceptance criterion | Contract section | Verdict | Resolution |
|---|---|---|---|
| Implements sections 8–9 and the section 16.2 input inventory | 8, 9, 16.2 Inputs row | Specified, via F0 | None beyond F0 |
| React Hook Form / Zod adapters do not encode domain rules | 11.1 ownership clause | Specified | None needed |
| Correct keyboard type per control | Section 8 never states one | **Gap (F5)** | Filled: control-to-keyboard table |
| Validation timing | 8 "validate on blur for most fields" | **Partial (F6)** | Filled: the exceptions are now named |
| Read-only input state | 16.2 lists it; 11 and 11.1 cover only disabled | **Gap (F7)** | Filled: read-only distinguished from disabled |
| Accessibility name and state are tested | 12 | Specified | None needed |
| Text scaling is tested | 5.2 reflow clause, 12 Dynamic Type clause | Specified | None needed |
| Typecheck, lint, component tests, web build pass | — | Process | Out of scope |

**F5 — no control-to-keyboard mapping existed.** #116's acceptance criterion requires a tested
"keyboard type", and section 16.2's mock-interaction layer mentions "correct input type", but the
durable contract never said which keyboard a currency, number, or date field opens. **Fill:** a
table in section 8 maps all seven control kinds to their keyboard or picker, including the detail
that currency shows no minus key unless the field permits negatives, which ties it to section 8's
existing rule that negative values are accepted only where the product contract permits them.

**F6 — "most fields" was not a rule.** Section 8 said validation runs on blur "for most fields",
which left each slice to guess the remainder. The practical consequence is whether a currency field
shows an error while a number is half-typed. **Fill:** the clause now reads that amount, number, and
date fields validate on blur only, because a partially entered value is not yet a wrong value, while
fields with a fixed short format such as a selection may validate on change. This narrows an
ambiguous clause rather than reversing it, and is flagged for ratification below.

**F7 — read-only had no anatomy.** Section 16.2 lists read-only as a required input state. Section
11 lists disabled, and section 11.1 gives disabled its semantics, but read-only appeared nowhere, so
the two would likely have shipped looking identical. That matters for financial data: a converted
VND value the user may read and copy but not edit is read-only, not disabled. **Fill:** section 8
now separates them, requiring read-only to keep ordinary text contrast and expose read-only
semantics, and keeping disabled on native disabled semantics with a nearby reason.

### #117 Data display and discovery primitives — phase 5

| Acceptance criterion | Contract section | Verdict | Resolution |
|---|---|---|---|
| Components cover the section 16.2 inventory | 16.2 Cards, Lists, Tabs, Bottom navigation rows | Specified, via F0 | None beyond F0 |
| Search and filter controls expose controlled state and domain-neutral APIs | Only 16.2's mock-interaction layer | **Gap (F8)** | Filled: new section 8.1 |
| Lists reflow at large text sizes | 5.2 reflow clause | Specified | None needed |
| Lists have accessible names and states | 12 | Specified | None needed |
| Empty-list next action | 11, 11.1 empty clause | Specified | None needed |
| Tabs versus segmented control | 16.2 lists both, no selection rule | **Gap (F9)** | Filled: selection rule in 8.1 |
| Component tests, typecheck, lint, web build pass | — | Process | Out of scope |

**F8 — the search and filter interaction contract did not exist.** This was the largest single-slice
gap. The only mention of filters in the durable contract was section 16.2's mock-interaction line,
"Filters and segmented controls visibly change the presented mock state", which is a prototype
requirement. Nothing specified debounce, minimum query length, the clear affordance, how applied
filters are shown or removed, what a no-match search does, or how a mobile filter sheet applies
changes. Four MVP catalogs search and filter — assets, liabilities, cash flow entries, and goals —
so leaving this unspecified guaranteed four different behaviours.

**Fill:** a new section 8.1, "Search, filter, and discovery controls", specifying that search
filters the list in place rather than navigating, applies as the user types debounced at roughly
250–300ms with no minimum length, shows a clear control that is part of the field's accessible name,
states the match count, and on no match uses the section 11.1 empty anatomy naming the query and
offering to clear it rather than offering record creation as the only way out. Filters are additive,
shown with a count, individually removable, with one clear-all. Below 768px they open in a bottom
sheet that stages changes and applies on an explicit action, so a filter is never applied while the
sheet still covers the result; at 768px and above they may apply immediately because the result
stays visible. All query and filter state is held by the caller. The debounce figure is new and is
flagged below.

**F9 — tabs and segmented controls had no selection rule.** Section 16.2 requires both families and
never says which to use, and they are visually similar enough to be used interchangeably. **Fill:**
section 8.1 now assigns tabs to sibling sections with their own content and scroll position, and
segmented controls to changing how one set of content is presented or narrowed, which makes a
segmented control a filter that inherits the filter rules above it. Neither is primary navigation.

### #118 Async states and user feedback — phase 6

| Acceptance criterion | Contract section | Verdict | Resolution |
|---|---|---|---|
| Implements sections 5.5, 11, and 11.1 | 5.5, 11, 11.1 | Specified | None needed |
| Each state exposes accessible status semantics | 11.1 gives content anatomy, not announcement | **Gap (F10)** | Filled: announcement table |
| Each state exposes a recovery or next action | 11.1 | Specified | None needed |
| Snackbar and toast behaviour | 12 "announced politely" only | **Gap (F11)** | Filled: dwell, stacking, escalation |
| Examples cover the states without fake business data | 16.3 mock data baseline | Specified | None needed |
| Status indicator vocabulary | 16.2 status row | **Gap (D2)** | Filled: generic indicator, caller supplies label |
| Component tests, typecheck, lint, web build pass | — | Process | Out of scope |

**F10 — announcement semantics were missing for every async state.** Section 11.1 specifies what
each state must *say*, thoroughly, but never how it reaches assistive technology. Whether a stale
badge is a polite status or an assertive alert, and whether a loading skeleton announces once or on
every frame, decides whether a screen reader user learns the same thing a sighted user does or is
interrupted continuously. **Fill:** a table in section 11.1 assigning each of the eight states its
announcement mechanism and politeness, including that a loading region announces busy once rather
than per frame, that request and offline errors are assertive while everything else is polite, and
that the validation summary announces then moves focus to the first invalid field.

**F11 — toast dwell time and stacking were unspecified.** Section 12 required only that toasts not
steal focus and be announced politely. Nothing said how long one stays, what happens when a second
arrives, or whether a failure may be delivered as a toast alone. **Fill:** section 11.1 now requires
at least 5 seconds, longer when the toast carries an action, an explicit dismiss route, at most one
visible at a time with a newer message replacing rather than stacking, and — the substantive rule —
that a failure the user must act on never appears only as a toast, because a toast can expire
unread; it also appears in the affected region as an error state. The 5-second minimum is new and is
flagged below.

### #119 Safe overlays and destructive actions — phase 7

| Acceptance criterion | Contract section | Verdict | Resolution |
|---|---|---|---|
| Implements the section 16.2 dialog and bottom-sheet inventory | 16.2 Dialogs, Bottom sheets rows | Specified, via F0 | None beyond F0 |
| Safe cancel route and consequence copy slot | 11.1 destructive clause | Specified | None needed |
| Native accessibility semantics | 12 | Specified | None needed |
| Escape, back, and dismiss behaviour | 12 "clear close/cancel route" only | **Gap (F12)** | Filled: dismissal routes per overlay kind |
| Focus restoration | 12 "focus returns to the invoking element" | Specified | Extended with an explicit focus-trap requirement |
| Optional undo integration hook | 11.1 "when feasible" | **Gap (D3)** | Filled: optional, domain decides |
| Component tests, typecheck, lint, web build pass | — | Process | Out of scope |

**F12 — which dismissal routes each overlay accepts was unspecified.** Section 12 required "a clear
close/cancel route" without saying whether a backdrop tap counts. For a filter sheet it harmlessly
should; for a destructive confirmation or an unsaved-change warning it must not, because an
accidental tap outside the dialog would silently choose on the user's behalf. The contract gave no
basis to distinguish them. **Fill:** section 12 now groups overlays by what dismissing costs.
Overlays that lose nothing accept Escape, the platform back gesture, a backdrop tap, and their own
close control. Overlays that would discard entered data or confirm a destructive action accept only
an explicit choice — cancel control, Escape, or back gesture, each resolving to cancel — and a
backdrop tap must not dismiss them. A blocking error dialog offers one safe way forward and is not
backdrop-dismissible. The same edit adds that cancel never carries out the consequence, that the
destructive choice is never the default focused control, and that focus is trapped in the overlay
while open with the content behind unreachable. The backdrop restriction is new and is flagged below.

### #120 Component conformance examples and verification — phase 8

| Acceptance criterion | Contract section | Verdict | Resolution |
|---|---|---|---|
| Examples compose production primitives without page-specific forks | 15 first clause | Specified | None needed |
| Coverage at 360, 375, 768, 1024, 1440px | 6.3 review widths | Specified | None needed |
| Keyboard and screen reader semantics coverage | 12, plus F3, F10, F12 | Specified after fills | None beyond fills |
| Text scaling coverage | 5.2, 12 | Specified | None needed |
| Reduced motion coverage | 5.5 final clause | Specified | None needed |
| Usage guidance links each concern to its owning primitive and extension rule | 15 permits "a linked page guideline"; 15 carries the extension rule | Specified | None needed |
| All focused tests, typecheck, lint, web build pass | — | Process | Out of scope |

No new gap. #120's dependency is that F0, F3, F10, and F12 are filled, because its verification
sweep is what would otherwise have discovered them at the end of the epic instead of the start.
Section 15's allowance for "a linked page guideline" also confirms that phase 8 may deliver
`docs/component-usage.md` as a linked document rather than a section of this file.

### #121 this audit

| Acceptance criterion | Verdict |
|---|---|
| Every slice #114–#120 has a clear design contract source | Met. Each slice above resolves to named sections; the six that cite 16.2 now resolve to a production obligation through F0. |
| No common flow, state, action, or responsive requirement is deferred to MVP 1D for definition | Met. All thirteen findings were filled in this phase. Nothing was deferred. |
| Gaps are Product Owner reviewed before Frontend adds a new production variant | Met. Reviewed and approved by `thientrinhcoder` on 2026-09-27, before phase 2 begins. |
| Domain and shared-system ownership do not overlap | Met. A1 confirms the two contested files; section 11.1's partition needed no change. |

## Contract edits made

All edits are on `thientrinhcoder/feat/issue-121-design-contract-gap-audit`, 176 insertions and 5
deletions in `docs/design-guidelines.md`, across nine hunks. The five deletions are three rewritten
clauses, not removals: the validate-on-blur clause (F6), the undo clause (D3), and the modal
close-route clause (F12). Sections remain numbered 1 through 16 with no renumbering, so every
existing citation in #37 and #114–#120 still resolves.

| Finding | Section edited | Nature |
|---|---|---|
| F1 | 5.1, new "Verified contrast pairs" | Addition |
| F2 | 5.3 | Addition |
| F4 | 6.1 | Addition |
| F3 | 6.3 | Addition |
| F6 | 8 | Rewritten clause |
| F7, F5 | 8 | Addition |
| F8, F9 | New 8.1 | Addition |
| D3 | 11.1 | Rewritten clause |
| F10, F11 | 11.1 | Addition |
| F12 | 12 | Rewritten clause plus addition |
| F0, D1, D2 | 16.2, new "Applicability to the MVP 0 production component kit" | Addition |

Verification performed, per this phase's design-only gate: section numbering is unbroken and
sequential 1–16; all 8 markdown tables in the file parse with consistent column counts; the 15
contrast ratios were computed from the approved hex values rather than asserted; new prose respects
the file's existing 100-column wrap; no file under `apps/` was touched.

## Flagged for Product Owner ratification

Every fill above adds specification the contract implied. Six introduce a number or a constraint
that did not previously exist anywhere in the approved material, so they are listed separately for
an explicit yes rather than being absorbed into a 176-line diff.

All six were ratified as proposed by the Product Owner on 2026-09-27. No value was changed, so the
contract edits already in `docs/design-guidelines.md` stand as written and need no revision.

| # | Finding | Ratified decision | Status |
|---|---|---|---|
| R1 | F2 | Shell content area maximum 1120px at 1024px and above. | Approved as proposed, 2026-09-27 |
| R2 | F3 | A skip link precedes the navigation list on web. | Approved as proposed, 2026-09-27 |
| R3 | F6 | Amount, number, and date fields validate on blur only, never while typing. | Approved as proposed, 2026-09-27 |
| R4 | F8 | Search debounce of roughly 250–300ms. | Approved as proposed, 2026-09-27 |
| R5 | F11 | Snackbar minimum 5 seconds, one visible at a time, and a failure needing action is never toast-only. | Approved as proposed, 2026-09-27; amended 2026-09-29 so a raised message queues rather than replacing the one on screen |
| R6 | F12 | A backdrop tap must not dismiss a destructive or unsaved-change overlay. | Approved as proposed, 2026-09-27 |

## Product Owner questions

None open.

| # | Question | Answer | Resolved |
|---|---|---|---|
| Q1 | D1 extends #114 past the theme adapter its issue body describes. Should #114's GitHub issue body be rewritten to include the Buttons family, or is recording the extension in `docs/design-guidelines.md` 16.2, this report, and the plan sufficient? | Rewrite the issue so it matches. | 2026-09-27 |

Acting on that answer, issue
[#114](https://github.com/thientrinhcoder/RIKKAUS_WEALTH_OS/issues/114) was edited on 2026-09-27:

- The title became "Semantic theme foundation and shared action primitive", matching the phase title.
- Scope gained the Button family under `apps/mobile/src/components/action/` with its five variants and
  five states, and gained the breakpoint table and padding scale in `apps/mobile/src/ui/responsive.ts`.
- A new acceptance criterion requires the family to be usable by #115–#119 on merge, and the contrast
  criterion now points at the "Verified contrast pairs" table rather than an unnamed set of pairs.
- A "Scope extension approved 2026-09-27" section records the Button ownership and the A1 file
  arbitration, including that predictive back stays #115's requirement and acceptance evidence even
  though #114 makes the one-line edit.
- Dependencies now name #121 as a blocker.

No other issue was edited by this audit.

## Handoff

Phase 2 (#114) is unblocked. This report was accepted on 2026-09-27 with R1–R6 ratified as proposed. Phases 3 through 7 are
unblocked by phase 2 as the plan already describes; the fills above remove the reasons phases 3, 4,
5, 6, and 7 would otherwise have had to invent design during a PR. Phase 8's verification sweep now
has a specified contract to verify against for keyboard navigation, async announcements, and overlay
dismissal, which were the three areas it would previously have found underspecified at the end.
