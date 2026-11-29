<!-- Part of the design guideline. Index and loading rules: ../design-guidelines.md -->

## 1. Purpose and authority

This document is the shared UI/UX reference and review guardrail for Rikkaus Wealth OS. Product
design, frontend implementation, QA, and AI contributors must consult it before designing or
changing a screen, navigation pattern, component, visualization, or interaction.

The [MVP Product Backbone](../../RIKKAUS_WEALTH_OS_MVP_BACKBONE.md) remains authoritative for product
scope and business behavior. The
[Architecture and Technology Decisions](../../ARCHITECTURE_TECHNOLOGY_DECISIONS.md) remain
authoritative for the application stack. This document owns the visual language, interaction
model, responsive behavior, accessibility baseline, and design-review criteria. If a future task
needs to depart from these guidelines, record the reason and obtain Product Design approval; do
not introduce a silent page-level exception.

## 2. Product and audience

Rikkaus Wealth OS gives an individual one coherent, explainable view of wealth, debt, liquidity,
cash flow, obligations, and financial goals. MVP data is manually entered, VND is the reporting
currency, and USD is the only additional input currency.

The primary pilot audience is:

- Individuals in Vietnam aged 35–50.
- Financially experienced through expert-level users.
- People managing heterogeneous assets and liabilities who value control, traceability, and an
  efficient overview more than financial education or decorative novelty.
- A small pilot group of 2–5 users using mobile web first, with responsive desktop support.

Design for expert efficiency without assuming that users know the product's data model. Prefer
concise terminology, dense-on-demand views, and direct access to source records. Do not use a
patronizing tutorial tone. Explain system-specific calculations, thresholds, freshness, and
consequences even when the financial concept itself is familiar.

## 3. Experience principles

### 3.1 Manual entry must feel controlled, not laborious

- Put common required fields first and reveal type-specific fields progressively.
- Use the correct keyboard for currency, number, date, email, and text inputs.
- Preserve drafts when navigating back or when a long form is interrupted.
- Keep the primary save or continue action reachable near the bottom thumb zone.
- After saving, show what changed, the reporting-currency result, and the logical next action.

### 3.2 Snapshot before sophistication

- Lead with the current answer, then provide composition and history.
- Net worth is the primary dashboard metric; supporting KPIs must not compete with it.
- Show useful partial dashboards during onboarding instead of locking the dashboard until all
  steps are complete.
- Prefer a clear number and short interpretation over a decorative or overly dense chart.

### 3.3 Every result must be explainable

- Aggregates, forecasts, goal projections, and insights require a visible “Cách tính” or “Vì sao?”
  path.
- Explanations identify inputs, dates, exchange rate, applicable rule or reference threshold, and
  affected records.
- Use “ngưỡng tham chiếu của hệ thống,” never imply a universal financial standard.
- Rule-based output is called “Nhận định” or “Sức khỏe tài chính,” never AI Advisor or AI chat.

### 3.4 Freshness is part of the value

- Display the valuation/update date alongside important values.
- A stale state includes text and an icon; color alone is insufficient.
- Updating an asset value is described as adding a new valuation, not overwriting history.
- USD-derived values expose the original amount, exchange rate used, and exchange-rate date.

### 3.5 Calm confidence over spectacle

- The interface should feel private, precise, mature, and composed.
- Use restraint in color, motion, elevation, and promotional language.
- Never mimic trading terminals, crypto products, private-bank marketing, or casino-like reward
  patterns.
- Avoid false precision, guaranteed-outcome language, urgency theatre, and celebratory motion tied
  to changes in wealth.

## 4. Visual direction: Quiet Heritage

The approved direction combines **Quiet Ledger** as the functional foundation with **Modern
Heritage** as a restrained brand layer.

Quiet Ledger governs forms, navigation, tables, charts, lists, states, and everyday use. Modern
Heritage may appear in the wordmark, authentication/onboarding moments, the net-worth hero, major
section titles, and printable summaries. When the two conflict, clarity and accessibility win.

### Required characteristics

- Warm light canvas, white data surfaces, deep ink text, and restrained borders.
- Deep navy is the primary interactive color; brand navy carries the top app bar and the
  structural rules on cards and dialogs.
- Bronze (`heritageGold`) and light gold (`goldLight`) are decorative accents, not the default
  CTA or a status color.
- Typography and spacing establish hierarchy; shadows and gradients do not.
- Financial figures use tabular numerals.
- Cards, inputs and buttons are nearly square (2pt radius) with a navy top rule and quiet
  elevation rather than glass effects.

### Prohibited characteristics

- Gold text for body copy, input values, links, or small labels.
- Gold as a substitute for success, warning, selection, or focus states.
- Serif type in forms, navigation, tables, charts, or body copy.
- Dark-first screens for long forms.
- Purple/pink crypto gradients, glassmorphism, neon, excessive blur, or metallic textures.
- Ornamental dividers, crests, coins, crowns, or wealth/luxury clichés.
- Emoji as structural icons.
