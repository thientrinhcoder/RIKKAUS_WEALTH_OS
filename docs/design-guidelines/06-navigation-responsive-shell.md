<!-- Part of the design guideline. Index and loading rules: ../design-guidelines.md -->

## 6. Navigation and responsive shell

### 6.1 Primary destinations

The mobile bottom navigation contains exactly five labeled destinations, in this order:

1. **Tổng quan**
2. **Tài sản & Nợ**
3. **Dòng tiền**
4. **Mục tiêu**
5. **Nhận định**

Every chrome shows the full name **Tài sản & Nợ**, including the bottom bar (Product Owner
decision, 2026-11-28). In the bottom bar the label uses the label role (11pt below 400pt wide)
and may wrap to a second line, as the review HTML does at 360px; it never truncates. The bar's row
stretches every item to the same height, so a wrapped label does not misalign its neighbours.

Below 340pt a fifth of the width cannot hold a readable label beside the icon, so the bottom bar
drops the visible text and shows the icon alone. This is the one exception to section 5.4's rule
that navigation icons always carry a text label: a clipped word is worse than none, and the
accessible name is unchanged, so a screen reader user loses nothing.

The top app bar avatar, labelled `Mở hồ sơ và cài đặt`, opens **Hồ sơ & cài đặt** (design #48,
MVP 1A; Product Owner decision, 2026-11-29). It is a secondary entry point, not a sixth destination. The hub lists **Hồ sơ cá nhân**,
**Tỷ giá USD/VND** and a **Đăng xuất** action that opens the same sign-out confirmation. In MVP 0,
before a profile page existed, the avatar opened that confirmation directly (Product Owner
decision, 2026-11-28). Do not add a hamburger menu for primary destinations. Do not mix a drawer and bottom navigation at the same hierarchy level.

A destination may carry an optional badge. A badge means "this destination has something that
needs your attention now", never an unread-message count or a growth figure. It shows a count
only when the count is itself actionable, is never the sole carrier of the information, and
is exposed to assistive technology as part of the destination's accessible name rather than as
a separate focusable element. No badge is required for MVP 0.

### 6.2 Global create action

A floating **Thêm** action remains reachable from the lower thumb zone. It is a 56pt circle in
`color.createAction` green that shows only a white plus icon; `Thêm` is its accessible name, not
visible text (Product Owner decision, 2026-12-11). This is the second exception to section 5.4's
rule that icons carry a text label: the plus is the universal create symbol and the button sits
alone. It is pinned bottom-right above the bottom navigation on phones, and bottom-left of the
content area on tablet and desktop. It opens the **Thêm bản ghi** sheet, with a short description and a **Hủy** button, for:

- Tài sản.
- Công nợ.
- Thu nhập.
- Chi phí.
- Mục tiêu.

The action sheet only selects the record type. The actual form opens as a navigable screen so
back behavior, drafts, keyboard avoidance, validation, and deep links remain predictable.

### 6.3 Responsive behavior

- Design and review at 360px and 375px first, then 768px, 1024px, and 1440px.
- Widths below 768px use bottom navigation and a single main content column.
- Widths from 768px through 1023px use a navigation rail and may use one or two content columns
  when this improves comparison.
- Widths of 1024px and above use a stable left sidebar and a centered, bounded content area.
- Names, order, selected state, and information hierarchy remain consistent across breakpoints.
- The active destination is marked by a 2pt `color.brandNavy` inset line and a heavier label, not
  by colour alone, so it stays identifiable under section 12's rule against colour-only
  distinctions. The line sits on the top edge of the item in the bottom bar. In the rail and the
  sidebar it sits on the left edge, and the item also takes a `color.primaryContainer` fill.
- The rail is 96pt wide and the sidebar 240pt.
- Avoid nested scroll areas and horizontal page scrolling.
- Fixed bars reserve space for safe-area insets and never cover content or primary actions.
- System back, iOS swipe-back, and Android predictive back must not be intercepted by custom
  gestures.
- The bottom navigation, rail, and sidebar are one navigation list in every mode. Tab moves into
  and out of the list as a single stop; arrow keys move between destinations inside it; Enter or
  Space activates. The active destination carries the selected state, and the list exposes the
  same accessible names and order that are visible.
- On web, a skip link precedes the navigation list so keyboard users can reach main content
  without traversing all five destinations.
