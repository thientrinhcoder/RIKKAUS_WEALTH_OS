<!-- Part of the design guideline. Index and loading rules: ../design-guidelines.md -->

## 7. Screen hierarchy guardrails

### 7.1 Tổng quan

Mobile order:

1. Net worth and last update time.
2. Up to three highest-priority conditions requiring attention.
3. Total assets, total liabilities, and debt-to-asset ratio.
4. Contextual quick actions.
5. Asset composition and liquidity.
6. Five largest assets.
7. Upcoming liability payments or maturity dates.

Do not give all KPIs equal visual weight. Charts appear after the primary answer and must reconcile
with the visible underlying records.

### 7.2 Tài sản & Nợ

- Use a segmented control for **Tài sản** and **Công nợ** within one top-level destination.
- Rows show name, category, reporting-currency value, original currency when relevant, and
  valuation/update date.
- Search is immediately available; filters use a bottom sheet on mobile.
- Asset detail prioritizes current value and freshness, then metadata, valuation history, linked
  cash flow, and secondary actions.
- Edit and delete belong in a predictable overflow area; deletion requires confirmation and, when
  feasible, a recoverable undo state.

### 7.3 Dòng tiền

- Default to the current month with a clearly labeled period switcher.
- Lead with income, expense, and net cash flow.
- Forecast months are interactive and traceable to recurring entries and scheduled liabilities.
- Negative forecasts use text, icon, and color together and provide a clear inspection path.

### 7.4 Mục tiêu

- Goal cards show name, progress, time remaining, monthly contribution need, and a text status.
- Status labels are **Đúng kế hoạch**, **Có rủi ro**, and **Chậm kế hoạch**, or approved equivalents;
  never rely on green/amber/red alone.
- Projection views expose user-entered expected return and state that it is not guaranteed.

### 7.5 Nhận định

Group results into **Đang ổn**, **Cần chú ý**, and **Hành động có thể cân nhắc**. Each item follows:

> Quan sát → Ngưỡng tham chiếu → Dữ liệu liên quan → Hành động đề xuất → Lưu ý

Every item links to the affected record or metric when one exists. Avoid chat bubbles, assistant
avatars, or conversational AI styling.
