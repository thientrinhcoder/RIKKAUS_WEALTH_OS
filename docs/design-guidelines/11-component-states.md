<!-- Part of the design guideline. Index and loading rules: ../design-guidelines.md -->

## 11. Required component states

Every reusable data or interactive component defines, where applicable:

- Default, pressed, focused, selected, and disabled.
- Loading and skeleton.
- Empty with a relevant next action.
- Partial data.
- Stale data.
- Validation error and request error with recovery.
- Success confirmation.
- Offline or unreachable service state when the platform can detect it.

Do not hide a destination solely because it has no data. Show the destination, explain the empty
state, and offer the correct next action.

### 11.1 Shared state anatomy and ownership

- Empty identifies what is absent and provides the relevant next action.
- Loading reserves stable space and does not delay reading with animated financial values.
- Partial identifies available information, missing inputs, affected interpretation, and a
  completion path.
- Stale combines text with an icon or shape, includes an absolute date, identifies the affected
  value, and provides an update path.
- Validation errors identify the cause and correction inline; multi-error submissions include a
  summary and focus the first invalid field.
- Request and offline errors state what failed, what was preserved, and the retry or safe-return
  path.
- Success states identify what changed and the logical next action.
- Disabled controls use native semantics and show the reason nearby when it is not self-evident.
- Destructive and unsaved-change states name the consequence and keep a safe cancel route. Both are
  required. Undo is optional: the shared overlay exposes an undo slot and stores nothing itself, and
  whether a given action offers undo is decided by the domain that owns the consequence.
- An unavailable target uses the non-enumerating message “Không thể mở mục này” and a safe return
  path; it does not confirm record existence, account identity, or permissions.

Each state also declares how it reaches assistive technology, so a screen reader user learns the
same thing a sighted user does:

| State | Announcement | Politeness |
|---|---|---|
| Loading, skeleton, progress | Busy state on the region being loaded | Polite; announced once, not on every frame |
| Empty | Part of the region's content, read in normal reading order | Not announced separately |
| Partial, stale | Status message naming the affected value and the update path | Polite |
| Validation error, inline | Bound to its field as the field's error, plus an invalid state | Announced when the field is reached |
| Validation summary | Status message on submit, then focus moves to the first invalid field | Polite, followed by the focus move |
| Request, offline error | Alert naming what failed, what was preserved, and the retry path | Assertive |
| Success confirmation | Status message naming what changed | Polite |
| Snackbar, toast | Status message; never takes focus | Polite |

A snackbar or toast stays visible for at least 5 seconds, or longer when it carries an action, and
always offers an explicit dismiss route. At most one is visible at a time, and a message raised
while one is on screen waits its turn rather than stacking beside it or replacing it: replacing
would let a message the user never read disappear, and would take any undo it carried with it. A
failure that the user must act on is never delivered only as a toast, because a toast can expire
unread; it also appears in the affected region as an error state.

Issue #36 owns this shared visual anatomy. Issue #37 owns its production component and shell
implementation. Identity issue #40 owns session, account, ownership, and access behavior. Later
domain work owns record-specific validation, transport errors, destructive consequences, and undo
policy.

### 11.2 Support-access (impersonation) banner

Added for MVP 1D (design #201). While an Admin views the member app with a member's consent, the
app shows one persistent banner. It is the only new shared component the membership feature needs;
every other state reuses the primitives above. The review board is
[`membership-admin-portal-review.html`](../membership-admin-portal-review.html) (screen D11).

- **Placement:** the first row of the shell, above the navy top app bar, on every member screen for
  the whole session, at every breakpoint. It never covers content; the shell reserves its height.
- **Copy:** `Bạn đang xem với tư cách {tên thành viên} · còn {n} phút · Thoát`, where `Thoát` is a
  button. Minutes round up. The copy lives in the feature contract; do not reword it here.
- **Chrome:** warning tint `#FBEFD9`, a 2pt `color.warning` bottom rule, an eye icon in
  `color.warning`, body text in `color.ink` (supporting role). `Thoát` is a secondary-style button in
  `color.warning` on white, at least 44pt high. Colour is never the only signal: the icon and the
  text both say the session is a viewing session.
- **Behaviour:** not dismissible and has no close control. `Thoát` ends the session on the server
  and returns to the member's admin record. Expiry, withdrawn consent or suspension replace the app
  with the session-ended screen, not a toast.
- **Narrow widths:** at 360pt the text wraps to two lines and `Thoát` stays on the right; the text
  never truncates the member's name.
- **Assistive technology:** a `region` landmark named `Phiên hỗ trợ chỉ xem`, the first Tab stop
  after the skip link. The countdown is not announced each minute; one polite status message is
  raised when 5 minutes remain.
