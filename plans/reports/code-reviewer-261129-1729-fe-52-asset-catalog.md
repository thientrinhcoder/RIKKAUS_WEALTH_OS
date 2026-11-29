# Code review — asset catalog (issue #52)

Date: 29/11/2026. Scope: `git diff origin/main...HEAD -- apps/mobile .gitignore`, 21 files and about
2.75k added lines, read in full by a code-reviewer subagent. It found no problem in edit data
safety (`PUT` sends every editable field, the instrument fields included) or in the totals math
(exact hundredths in bigint, half-up share rounding, groups summing to the total).

## Findings and resolution

| # | Finding | Resolution |
|---|---|---|
| H1 | A failed background refetch replaced a loaded edit form or detail with the error screen, losing typed input | Fixed. Both screens show the failure only when no data was ever loaded (`query.data === undefined`). Verified: with the API stopped, a stale refetch failed twice and the form kept `Bảo dưỡng định kỳ tại đại lý Volvo Quận 7.` |
| H2 | `Đổi danh mục` discarded a filled create form without asking | Fixed. Every exit goes through the same dirty check, and the dialog remembers where the user was going. Verified: `Giữ thay đổi chưa lưu?` appears, and `Bỏ thay đổi` opens the picker |
| M1 | The search debounce wrote stale filters over a filter changed within 300 ms | Fixed. The timer writes only `q`, relying on `setParams` merging. Verified: `USD` chosen 40 ms after typing survives, giving `?q=an%20tin&currency=USD` |
| M2 | The shell scroll view kept its offset across routes | Fixed. `AppShell` takes `scrollKey` (the pathname), and the scroll view is keyed by it. Verified: a row opened from the bottom of the list shows the detail at its top |
| M3 | Submit does not focus the first invalid field | Not fixed here. Kit fields expose no ref, so `FormShell.onFocusField` has nothing to focus. Already recorded in `docs/follow-ups.md` |
| M4 | A failed rate read was treated as "no rate declared" | Fixed. A rate that never loaded shows `Không tải được tỷ giá USD/VND` with retry on the list, and an error with retry instead of the create form, so a USD asset is never saved without its rate. A failed refetch over a cached rate keeps using the cached rate. The error path was not exercised live, because the rate is always cached in a running session |
| M5 | The total read `Chưa đủ tỷ giá để tính` while the rate was still loading | Fixed. While the rate loads or has failed, the total stays unavailable with `Đang tải tỷ giá` or `Không tải được tỷ giá` |
| L1 | A deleted asset stayed in cached lists until the refetch | Fixed. `forgetDeletedAsset` drops it from every list cache at once. Verified 120 ms after the delete |
| L2 | "Tài sản vẫn còn nguyên" shown when the asset was already gone | Fixed. A `not-found` returns to the list with `Tài sản “…” không còn trong danh mục.` and clears it from the lists |
| L3 | A successful delete dropped the list's search and filters | Fixed. It returns to the remembered list URL |
| L4 | Values longer than about 15 significant digits are rounded as JSON numbers | Fixed. Value, purchase value and quantity refuse them with `Giá trị có quá nhiều chữ số để lưu chính xác, tối đa 15 chữ số.` |
| L5 | A server "blank" error on an optional field showed no text | Fixed. It falls back to `<field> chưa hợp lệ. Kiểm tra lại.` |
| L6 | The remembered list URL survives sign-out | Not fixed. Resetting it needs a hook in `features/identity`, which this task does not own. Impact is limited to the next user's back link carrying the previous search on a shared device |
| L7 | Unused `LinkedRecordsProblemSchema` | Removed |
| L8 | Group toggle exposes no expanded state | Not fixed. `ActionButton` takes no `accessibilityState`; the label does change between `Thu gọn nhóm …` and `Mở rộng nhóm …` |
| L9 | Leaving a dirty form through navigation skips the prompt | Kit limitation, already in `docs/follow-ups.md` |

After the fixes, `npm run typecheck`, `npm run lint` and `npm test` (46 suites, 513 tests) are
green.
