<!-- Part of the design guideline. Index and loading rules: ../design-guidelines.md -->

## 5. Foundation tokens

Token names are semantic. Components must consume semantic roles rather than hard-coded color
values. Values below are the design baseline; implementation may tune a value only after contrast
and cross-platform rendering are verified.

### 5.1 Light color roles

| Token | Baseline | Use |
|---|---:|---|
| `color.canvas` | `#F6F4EF` | Warm application background |
| `color.surface` | `#FFFFFF` | Cards, forms, sheets, dialogs |
| `color.surfaceSubtle` | `#F1EEE7` | Grouped sections and quiet highlights |
| `color.ink` | `#121A26` | Primary text and financial values |
| `color.inkSecondary` | `#5A6472` | Secondary text and metadata |
| `color.border` | `#DDD8CD` | Decorative dividers and card separation |
| `color.controlBorder` | `#858992` | Input and interactive-control boundaries; see the note below the contrast table |
| `color.brandNavy` | `#0A2240` | Top app bar, card top rules, dialog top border, active navigation line |
| `color.primary` | `#0F2E57` | Primary actions, active navigation, links |
| `color.primaryPressed` | `#0A2240` | Pressed primary state |
| `color.primaryContainer` | `#E8EDF4` | Selected and informational tonal surfaces |
| `color.heritageGold` | `#8A6A3F` | Bronze; large decorative accents and editorial rules only |
| `color.success` | `#15803D` | Positive state with text/icon label |
| `color.warning` | `#8A5A00` | Attention/stale state with text/icon label |
| `color.error` | `#A6192E` | Error and destructive actions |
| `color.info` | `#1F4E8C` | Neutral informational state |
| `color.focus` | `#1F4E8C` | Visible focus ring |
| `color.rule` | `#121A26` | Section-head and table rules |
| `color.goldLight` | `#C9A66B` | Decorative rule under the navy top app bar; never text on a light surface |
| `color.createAction` | `#15803D` | Fill of the round **Thêm** button only (section 6.2); pressed `#166534`. Not a CTA or status colour elsewhere |
| `color.scrim` | `rgba(10, 34, 64, 0.62)` | Modal and sheet backdrop |

Light mode is the required MVP baseline. A dark theme is not implied by this document. If dark
mode enters approved scope, define and contrast-test a complete semantic token set; do not invert
the light palette mechanically.

#### Verified contrast pairs

These are the required contrast pairs for the approved light palette. Ratios were computed from the
baseline hex values above against the WCAG 2.2 thresholds in section 12: 4.5:1 for normal text,
3:1 for large text and meaningful UI graphics. A token value may be tuned only if every pair it
appears in still meets its threshold.

| Foreground | Background | Required for | Ratio | Threshold |
|---|---|---|---:|---:|
| `color.ink` | `canvas`, `surface`, `surfaceSubtle` | Normal text | 15.90 / 17.48 / 15.08 | 4.5:1 |
| `color.inkSecondary` | `canvas`, `surface`, `surfaceSubtle` | Normal text | 5.46 / 6.00 / 5.18 | 4.5:1 |
| `color.primary` | `canvas`, `surface`, `primaryContainer` | Normal text | 12.34 / 13.56 / 11.53 | 4.5:1 |
| `color.primaryPressed` | `canvas`, `surface` | Normal text | 14.52 / 15.96 | 4.5:1 |
| `color.surface` | `primary`, `primaryPressed` | Text on filled action | 13.56 / 15.96 | 4.5:1 |
| `color.success` | `canvas`, `surface` | Normal text | 4.56 / 5.02 | 4.5:1 |
| `color.warning` | `canvas`, `surface` | Normal text | 5.39 / 5.93 | 4.5:1 |
| `color.error` | `canvas`, `surface` | Normal text | 6.82 / 7.50 | 4.5:1 |
| `color.surface` | `error` | Text on a filled error surface | 7.50 | 4.5:1 |
| `color.info` | `canvas`, `surface` | Normal text | 7.56 / 8.31 | 4.5:1 |
| `color.brandNavy` | `canvas`, `surface` | Normal text | 14.52 / 15.96 | 4.5:1 |
| `color.surface` | `brandNavy` | Text on the top app bar | 15.96 | 4.5:1 |
| `color.goldLight` | `brandNavy` | Rule under the top app bar | 6.95 | 3:1 |
| `color.controlBorder` | `canvas`, `surface`, `surfaceSubtle` | Control boundary graphic | 3.19 / 3.51 / 3.03 | 3:1 |
| `color.focus` | `canvas`, `surface`, `surfaceSubtle` | Focus ring graphic | 7.56 / 8.31 / 7.17 | 3:1 |
| `color.heritageGold` | `canvas`, `surface` | Large text and decorative accent only | 4.53 / 4.98 | 3:1 |

Three results are intentional and must not be "corrected" by changing a token value:

- `color.heritageGold` (bronze) now clears 4.5:1 on `canvas` by 0.03, but its use stays restricted
  to large decorative accents and editorial rules. Passing the normal-text threshold does not
  license it for body text, financial values, or control labels; section 4 still forbids that.
- `color.border` reaches only 1.29:1 on `canvas` and 1.42:1 on `surface`. It is a decorative
  divider, not a meaningful UI graphic, so the 3:1 threshold does not apply to it. This is why
  `color.border` must never be the only visual boundary for an input or interactive control.
- `color.controlBorder` is `#858992`, not the `#8C909A` shown in the review HTML. `#8C909A` clears
  3:1 only on `surface` (3.20:1) and fails on `canvas` (2.91:1) and `surfaceSubtle` (2.76:1).
  The Product Owner chose on 2026-11-28 to darken it about 5% in the same hue rather than accept
  a control boundary below AA.

`color.controlBorder` on `color.surfaceSubtle` passes at 3.03:1 with almost no margin. Treat both
tokens as frozen for the MVP: any darkening of `surfaceSubtle` or lightening of `controlBorder`
drops this pair below AA.

#### React Native Paper MD3 handoff

Production components consume the project semantic roles first; the Paper theme is an adapter,
not the design authority. Use these approved mappings:

| Project role | React Native Paper MD3 role |
|---|---|
| `color.canvas` | `colors.background` |
| `color.surface` | `colors.surface`, `colors.onPrimary`, and `colors.onError` |
| `color.surfaceSubtle` | `colors.surfaceVariant` |
| `color.ink` | `colors.onBackground` and `colors.onSurface` |
| `color.inkSecondary` | `colors.onSurfaceVariant` |
| `color.primary` | `colors.primary` and `colors.onPrimaryContainer` |
| `color.primaryContainer` | `colors.primaryContainer` |
| `color.error` | `colors.error` |
| `color.border` | `colors.outlineVariant`; decorative separation only |
| `color.controlBorder` | `colors.outline`; interactive boundaries |

Keep `color.brandNavy`, `color.primaryPressed`, `color.heritageGold`, `color.goldLight`,
`color.rule`, `color.success`, `color.warning`, `color.info`, and `color.focus` as typed
project-theme extensions because MD3 has
no single faithful role for their approved meaning. Frontend issue #37 owns the implementation of
this adapter and must keep the MVP theme light-only.

### 5.2 Typography

- Primary family: **Inter** 400/500/600, with system sans-serif fallback.
- Brand/editorial family: **Source Serif 4** 300/400/500, with Georgia or a system serif fallback.
- Serif is restricted to the wordmark, display titles at 24pt or larger, printable cover titles,
  and the net-worth hero. Forms, navigation, tables, charts and body copy stay sans-serif.
- All Vietnamese diacritics must render correctly at every supported weight before a font is
  approved for production.
- Use tabular figures for amounts, percentages, dates, rates, and chart labels.

| Role | Size / line height | Weight | Typical use |
|---|---:|---:|---|
| Display | 32 / 40 | Source Serif 4 300 | Net-worth value, rare hero moments |
| Heading 1 | 24 / 32 | 600 | Screen title |
| Heading 2 | 20 / 28 | 600 | Section title |
| Title | 18 / 24 | 600 | Cards and dialogs |
| Body | 16 / 24 | 400 | Default copy and form values |
| Body strong | 16 / 24 | 600 | Important labels and row values |
| Supporting | 14 / 20 | 400–500 | Dates, helper text, metadata |
| Label | 12 / 16 | 500 | Compact labels; never critical body content |
| Button label | 12 / 16 | 600, uppercase, tracking 0.09em | Every button variant |
| Status label | 11 / 16 | 600, uppercase, tracking 0.12em | Status indicator pill |

Button and status labels are uppercase. Verify the longest Vietnamese label at 360px; a label
that would wrap past two lines is shortened in copy, not truncated.

Map these roles to Paper typography as follows: Display to `displaySmall`, Heading 1 to
`headlineSmall`, Heading 2 to `titleLarge`, Title to `titleMedium`, Body to `bodyLarge`, Body
strong to `labelLarge`, Supporting to `bodyMedium`, and Label to `labelSmall`. Font loading and
weight availability must still be verified on every production platform by issue #37.

Support platform text scaling. Prefer wrapping over truncation. At large text sizes, reflow cards
and rows vertically rather than hiding or clipping amounts and labels.

### 5.3 Spacing, sizing, and layout

- Base spacing rhythm: 4pt; preferred gaps and padding use 8pt increments.
- Screen horizontal padding: 16pt on phones, 24pt on tablets, 32pt on desktop containers.
- Section spacing: 24–32pt; related control spacing: 8–16pt.
- Minimum touch target: 44×44pt on iOS/web and 48×48dp on Android.
- Minimum gap between adjacent touch targets: 8pt.
- Form control height: at least 48pt; primary button height: 52–56pt.
- Card radius: 2pt; input and button radius: 2pt; sheet/dialog radius: 4pt.
- Use a restrained elevation scale: flat, raised card, modal. Borders are preferred over shadows
  for ordinary grouping.
- Interactive-control boundaries use `color.controlBorder`; the quieter `color.border` must not
  be the only visual boundary for an input or control.
- Long forms and explanatory text use a maximum content width of 640–720px on large screens.
- The shell's bounded content area uses a maximum width of 720px at 1024px and above, centred
  within the remaining space beside the sidebar (Product Owner decision, 2026-11-28). This is the
  current value; revisit it if later MVP 1 tables need more width.

The approved elevation recipes are:

- Flat: level 0, no shadow, with the ordinary `color.border` separation where grouping is needed.
- Raised card: Paper elevation level 1 or the platform equivalent of the two-layer
  `0 1px 2px rgba(10, 34, 64, 0.06), 0 8px 24px rgba(10, 34, 64, 0.08)`; use only when interaction
  or hierarchy needs separation.
- Modal: Paper elevation level 3 or the platform equivalent of
  `0 24px 48px rgba(10, 34, 64, 0.28)` over the `color.scrim` `rgba(10, 34, 64, 0.62)`.

### 5.3.1 Component chrome

- **Top app bar:** 64pt, `color.brandNavy` fill, the white Source Serif 4 wordmark `Rikkaus`
  (500, uppercase, tracking 0.22em), the route title, and a 40pt circular avatar with the user's
  initials. A 2pt `color.goldLight` rule runs along its bottom edge.
- **Card:** `color.surface`, 1pt `color.border`, a 2pt `color.brandNavy` top rule, 24pt padding,
  2pt radius.
- **Dialog and sheet:** a 3pt `color.brandNavy` top border, 32pt top padding, 24pt side and bottom
  padding, 4pt radius, and a `color.border` rule above the action row.
- **Buttons:** primary is a `color.primary` fill with white text. Secondary is a white fill with a
  `color.primary` border and text. Tonal is transparent with a `color.primary` border and fills
  with `color.primaryContainer` on hover or press. Destructive is a white fill with
  `color.error` text and border and keeps its alert icon. Text buttons have no border. All use the
  button label role.
- **Status indicator:** an 8pt dot and the status label inside a tinted, bordered pill per tone
  (for example warning: fill `#FBEFD9`, border `#E8C98A`, text `color.warning`).
- **Skeleton:** bars with a 1pt `color.border` and no radius, under a visible `Đang tải` status.

### 5.4 Icons and imagery

- Use one consistent vector icon family with matching stroke weight.
- Navigation icons always include text labels, with the single exception in section 6.1 for the
  bottom bar below 340pt, where the label is dropped rather than clipped and the accessible name
  is kept.
- Icon-only actions require an accessible label and a full-size hit area.
- Core financial workflows should not depend on illustrations.
- If illustrations are introduced for onboarding or empty states, keep them abstract, mature, and
  culturally neutral; never depict guaranteed growth or effortless wealth.

### 5.5 Motion

- Tap feedback appears within 100ms.
- Micro-interactions last approximately 150–300ms and communicate cause and effect.
- Forward/back transitions preserve spatial direction and platform conventions.
- Loading longer than 300ms uses a stable skeleton or progress indicator with reserved space.
- Avoid animating financial values in a way that delays reading or dramatizes gains/losses.
- Respect reduced-motion settings; no workflow may depend on animation for comprehension.
