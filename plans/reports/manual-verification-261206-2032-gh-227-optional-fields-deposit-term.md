# Manual verification — GH-227 optional fields per category and deposit term

Date: 06/12/2026 · Local API (`local` profile, port 8380) · Expo web (port 8081) · account
`an.nguyen@example.com`

## Outcome

The asset form and the asset detail now show only the optional common fields a category offers, and
a term deposit records a term in months and a maturity date. Every check below passed.

## Product decisions applied

- Optional-field matrix: cash shows notes only; bank account shows institution and notes; term
  deposit, listed securities, bond, fund, collectible and other asset show all four; real estate,
  private equity and vehicle show purchase value, purchase date and notes. A field holding a stored
  value is always shown.
- Deposit term: two columns, `term_months` and `maturity_date`, on `TERM_DEPOSIT` only. Choosing a
  term fills the maturity from the deposit (purchase) date plus the term; a maturity the user enters
  wins and is not overwritten.

## API (curl)

| Request | Result |
|---|---|
| `POST /assets` TERM_DEPOSIT, `termMonths` 12, `maturityDate` 2027-03-15 | 201, both returned |
| `POST /assets` CASH with `termMonths` and `maturityDate` | 400, both fields `must not be set for this asset category` |
| `POST /assets` TERM_DEPOSIT, maturity 2026-01-01 before purchase 2026-03-15 | 400, `maturityDate` / `must not be earlier than the purchase date` |
| `POST /assets` `termMonths` 0 | 400, `termMonths` / `must be at least 1` |
| `PUT /assets/{id}` with `maturityDate` 2027-03-17 | 200, value stored |

Migration `V18__asset_deposit_term.sql` applied to the local database after a full `pg_dumpall`
backup.

## UI

| Check | Evidence |
|---|---|
| Cash form, 360px: "Thông tin tùy chọn" holds only Ghi chú | [01](fe-227-screenshots/01-cash-form-360.jpg) |
| Term deposit form, 360px: deposit date 15/03/2026 + term 12 fills maturity 15/03/2027 | [02](fe-227-screenshots/02-term-deposit-autofill-360.jpg) |
| Manual maturity 17/03/2027 kept after the term changes to 6 | checked in the page (`termMonths=6`, `maturityDate=17/03/2027`) |
| Term deposit detail, 360px: Kỳ hạn gửi 12 tháng, Ngày đáo hạn 17/03/2027 | [03](fe-227-screenshots/03-term-deposit-detail-360.jpg) |
| Cash detail, 1440px: Thông tin chung lists only Ghi chú | [04](fe-227-screenshots/04-cash-detail-1440.jpg) |
| Real estate form, 1440px: Giá mua, Ngày mua, Ghi chú; no institution | [05](fe-227-screenshots/05-real-estate-form-1440.jpg) |

No console error came from these screens; the two 400 responses in the log are `auth/refresh` calls
made before sign-in, with no session cookie yet.

## Automated checks

- `mvnw verify -Dopenapi.update=true`: BUILD SUCCESS, 123 integration tests passed; contract
  regenerated.
- Mobile `typecheck`, `eslint src/features/assets src/time`, `jest` (46 suites, 513 tests): passed.

## Limitations

No new unit tests, per the project's manual-evidence policy. The bank-account form was not captured;
its matrix row is the same code path as the captured categories. Test assets were deleted afterwards.

## Follow-up — type details without their own chrome

The Product Owner asked for the type details to drop their own heading, intro line, manual-entry
note and clear-all button in the form, and the separate card on the detail screen.

| Check | Evidence |
|---|---|
| Cash form, 360px: no type-details section at all | [06](fe-227-screenshots/06-cash-form-no-details-360.jpg) |
| Securities form, 1440px: detail fields follow Thanh khoản directly, no heading, note or clear button | [07](fe-227-screenshots/07-securities-form-plain-details-1440.jpg) |
| Term deposit detail, 360px: Lãi suất, Kỳ hạn gửi, Ngày đáo hạn sit inside Thông tin chung; no "Chi tiết theo loại" card or "Giá trị hiện tại là trường độc lập" note | [08](fe-227-screenshots/08-term-deposit-detail-rows-360.jpg) |
| Same detail, 1440px | [09](fe-227-screenshots/09-term-deposit-detail-rows-1440.jpg) |

Mobile `typecheck`, `eslint src/features/assets`, `jest` (46 suites, 513 tests): passed.
