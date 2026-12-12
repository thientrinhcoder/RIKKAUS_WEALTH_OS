# PM — Thứ tự implement các ticket BackEnd còn Todo

Ngày 2026-11-14 17:25 ICT. Nguồn: GitHub Project #6 (field Status), nhãn `team:backend`, phần
"Dependency chain" của `RIKKAUS_WEALTH_OS_MVP_DELIVERY_BACKLOG.md` và mục *Feature-level blocker* trong
từng issue. `origin/main` tại `6e57e92`.

## Kết luận

Còn **18 ticket BackEnd ở trạng thái Todo**, cộng 2 ticket In Progress. Ba ticket đã đủ điều kiện làm
ngay và không chạm file của nhau: **#62 Liability**, **#71 Cash-flow entry**, **#86 Goals**. Chúng được
giao cho ba session BE dev song song trên ba worktree riêng. Mọi ticket còn lại đều bị chặn bởi ít nhất
một trong ba ticket này hoặc bởi #56/#59.

## Trạng thái hiện tại của nhánh Backend

| Trạng thái | Ticket |
|---|---|
| Done (7) | #35, #39, #42, #45, #47, #50, #53 |
| In Progress (2) | #56 — PR #147 mở, CI xanh, chờ merge. #59 — nhánh `issue-59-asset-valuation-history` đã tạo nhưng **chưa có commit nào**, thực chất vẫn là Todo |
| Todo (18) | #62 #65 #68 #71 #74 #77 #80 #83 #86 #89 #92 #95 #98 #101 #104 #107 #110 #113 |

## Thứ tự implement theo dependency

Blocker của mỗi task là Feature cha; Feature chỉ "Ready" về phía Backend khi task Backend của nó Done.
Design cho mọi Feature MVP 1A–1C đã Done; Frontend không chặn Backend.

| Batch | Ticket | Effort | Chặn bởi (backend) | Ghi chú |
|---|---|---|---|---|
| 1 — làm ngay | #62 Liability catalog, schedules & collateral | L/5d | #42 #45 #53 (Done) | Collateral link trỏ tới `wealth.assets` |
| 1 — làm ngay | #71 Cash-flow entry catalog & CRUD | L/5d | #42 #45 (Done) | Link tới liability chỉ thêm được sau khi #62 merge |
| 1 — làm ngay | #86 Generic financial goals & templates | M/3d | #42 #45 (Done) | Không làm projection (thuộc #89) |
| 1 — ngoài phạm vi điều phối | #59 Asset valuation history | L/5d | #53 #45 (Done) | Đang In Progress trên board nhưng chưa có code; chặn #65 |
| 2 | #74 Recurring schedule expansion | L/5d | #71 | |
| 2 | #65 Wealth snapshot dashboard | L/5d | #56 #59 #62 (+#50 #53) | Aggregation đầu tiên |
| 3 | #77 Monthly cash-flow reports | L/5d | #71 #74 | |
| 3 | #80 Three-month forecast | L/5d | #62 #74 | |
| 3 | #68 Explainable snapshot insights | L/5d | #65 | |
| 3 | #89 Goal projection & status | L/5d | #86 #77 | |
| 4 | #83 Financial-health indicators | L/5d | #65 #68 #77 #80 | |
| 4 | #92 Basic Advisor report | L/5d | #68 #83 #89 | |
| 5 (MVP 1D) | #95 Onboarding checklist | M/3d | #50 #53 #62 #71 #86 | |
| 5 (MVP 1D) | #101 Search & filters | M/3d | #53 #62 #71 #86 | |
| 5 (MVP 1D) | #104 Safe edit & delete | L/5d | #53 #62 #71 #86 | |
| 5 (MVP 1D) | #98 Validation hardening, #110 Feedback & observability | L/5d, L/5d | Chỉ MVP 0 | Backlog xếp Wave 7: làm sau khi domain ổn định |
| 6 (MVP 1D) | #107 A11y/perf support | S/2d | — | Wave 8 |
| 6 (MVP 1D) | #113 Printable/PDF export | S/2d | #65 #77 #92 | Wave 8, chờ #111 chốt hướng |

## Rủi ro khi chạy song song và cách xử lý

- **Flyway version va chạm.** `main` đang ở `V4__assets.sql`; PR #147 thêm V5. Gán trước: #62 → `V6`,
  #71 → `V7`, #86 → `V8`; khi merge phải đánh số lại thành `max(main)+1` và merge theo thứ tự
  #62 → #71 → #86. Session không tự merge: PR sẵn sàng thì báo về, coordinator ra lệnh merge tuần tự.
- **`openapi.json` và inventory test.** `OpenApiContractIT` liệt kê mọi path; mỗi branch regenerate
  contract riêng. Trước khi merge phải merge `main` vào branch, regenerate, chạy `verify` lại.
- **Cổng và DB local.** Mỗi session dùng một container PostgreSQL dùng một lần trên cổng riêng
  (5462/5471/5486) và API trên cổng riêng (8062/8071/8086); không đụng volume `rikkaus-postgres-data`.
- **Không viết unit test** theo chỉ đạo PO; thay bằng danh sách test scenario viết trước khi code, chạy
  thật qua HTTP vào DB Docker, ghi evidence theo mẫu
  `plans/reports/manual-verification-261103-2231-GH-53-asset-catalog-common-crud.md`.

## Câu hỏi chưa chốt

1. #59 đang In Progress nhưng không có code. Có giao cho session thứ tư không, hay PO đang làm?
2. PR #147 (#56) đã xanh nhưng chưa merge. Nên merge trước để #62 lấy V6 đúng như dự kiến.

## Kết quả batch 1 (cập nhật 18:35 ICT)

| Ticket | PR | Migration cuối | Evidence | Merge |
|---|---|---|---|---|
| #62 Liability | #149 | `V7__liabilities.sql` | 82 case HTTP + 12 case PostgreSQL, `plans/reports/manual-verification-261114-1735-GH-62-liability-catalog-schedules-collateral.md` | `f7e5fdb` |
| #71 Cash-flow | #150 | `V8__cash_flow_entries.sql` | 100/100 case (gồm liên kết công nợ), `plans/reports/manual-verification-261114-1735-GH-71-cash-flow-entry-catalog-crud.md` | `cdfec5a` |
| #86 Goals | #151 | `V9__goals.sql` | 81 case, `plans/reports/manual-verification-261114-1740-GH-86-generic-financial-goals-templates.md` | `d9abcd8` |

Trong lúc batch 1 chạy, PO đã merge #59 (PR #148, `V6__asset_valuations.sql`), nên ba migration được đánh
số lại từ V6/V7/V8 thành V7/V8/V9; V5 bỏ trống. Lệnh `gh pr create` và `gh pr merge` bị classifier
chặn trong session của BE dev, coordinator mở và merge thay sau khi kiểm tra CI xanh toàn bộ.

Board Backend sau batch 1: Done 11, In Progress 1 (#56), Todo 15.

### Việc kế tiếp

- **#56 chưa có trên `main`.** PR #147 merge vào nhánh issue-53; cần một PR từ nhánh đó (hoặc cherry-pick
  `1bb2756`) vào `main`, migration lấy số V10, không điền V5.
- **Batch 2 có thể bắt đầu ngay:** #74 Recurring schedule expansion (chỉ chặn bởi #71, đã Done).
  #65 Wealth snapshot dashboard chờ #56 vào `main`.
- Ba PR đều có mục "Câu hỏi cho PO" về các quyết định ngoài design đã duyệt (SEMIANNUAL, dư nợ 0, đổi
  `type` khi PUT, allocated mặc định `0.00`).

## Kết quả batch 2 (cập nhật 19:30 ICT)

Chạy trên Opus 5.5 theo yêu cầu PO. Ba ticket được chọn vì đã hết blocker và tạo slice hoặc route riêng,
không chạm file của nhau; #101, #104, #98 cũng đã hết blocker nhưng cùng sửa bốn slice domain nên để
batch sau.

| Ticket | PR | Migration | Evidence | Merge |
|---|---|---|---|---|
| #74 Schedule expansion | #152 | không có (tính khi đọc) | 53/53 case, `plans/reports/manual-verification-261114-1843-GH-74-recurring-schedule-expansion.md` | `3bd5f9d` |
| #95 Onboarding checklist | #153 | `V11__onboarding_progress.sql` | 60/60 case, `plans/reports/manual-verification-261114-1843-GH-95-onboarding-checklist.md` | `703f4e2` |
| #110 Feedback & observability | #155 (thay #154) | `V12__feedback_entries.sql` | 64/64 case, log grep sạch dữ liệu mồi, `plans/reports/manual-verification-261114-1843-GH-110-feedback-observability.md` | `a8cb647` |

Sự cố: PR #154 fail bước quét bí mật vì guide test thủ công ghi thẳng một JWT secret dùng một lần
(commit `a5d697d`). Không viết lại history; thay đổi được squash sang nhánh sạch
`issue-110-feedback-observability-clean`, guide sinh secret lúc chạy, mở PR #155 và đóng #154. Giá trị cũ
coi là đã lộ. V10 bỏ trống vì #74 không cần migration.

Design #93 (onboarding) và #108 (feedback) chưa được PO duyệt; hai PR #153 và #155 ghi các giả định ở mục
"Câu hỏi cho PO".

Board Backend sau batch 2: Done 14, In Progress 1 (#56), Todo 12.

### Việc kế tiếp

- **Batch 3 có thể chạy song song:** #77 Monthly reports (chặn bởi #71, #74: Done), #80 Three-month
  forecast (chặn bởi #74, #62: Done) và một trong nhóm sửa đa slice, ưu tiên #101 Search & filters.
  #104 và #98 chạy tuần tự sau #101.
- **#89** chờ #77. **#65** vẫn chờ #56 vào `main` (PR #147 merge vào nhánh issue-53; migration của #56
  phải lấy V13).
- Sáu worktree của batch 1 và 2 dưới `.claude/worktrees/` có thể dọn sau khi PO xem xong.

## Kết quả batch 3 và #56 (cập nhật 2026-11-22 16:40 ICT)

Chạy trên Opus 5.5. #77 và #80 nằm trong slice `cashflow` ở hai package riêng (`reporting`, `forecast`)
và tái dùng service expansion của #74; #101 chỉ sửa bốn list endpoint. #56 được cherry-pick từ commit
`1bb2756` lên `main` mới vì PR #147 đã merge nhầm vào nhánh issue-53.

| Ticket | PR | Migration | Evidence | Merge |
|---|---|---|---|---|
| #77 Monthly reports | #158 | không có | 60/60 phép kiểm, reconciliation bằng `jq` | `a52b453` |
| #80 Three-month forecast | #159 | không có | 55/55 scenario, body deterministic | `c025079` |
| #56 Type-specific asset details (rebase) | #160 (thay #147) | `V14__asset_instrument_details.sql` | 118/118 case, gồm smoke #59 | `becca58` |
| #101 Search & filters | #161 | không có | 152/152 lượt kiểm, `q` bỏ dấu tiếng Việt | `da67680` |

Sự cố: PR #158 fail check CodeQL (`java/comparison-with-wider-type`, mức high) ở vòng lặp phân bổ phần
dư làm tròn; đã sửa trong `9001eda` và chạy lại 60/60 trước khi merge. Từ đó mọi session được yêu cầu
tự rà cảnh báo này trước khi push. V13 bỏ trống vì #101 không cần migration.

Board Backend sau batch 3: Done 18, In Progress 0, Todo 9 (#65 #68 #83 #89 #92 #98 #104 #107 #113).

### Việc kế tiếp

- **Batch 4 có thể chạy song song:** #65 Wealth snapshot dashboard (mọi blocker đã Done), #89 Goal
  projection & status (chặn bởi #86, #77: Done), #104 Safe edit & delete (sửa bốn slice, chạy một mình
  trong nhóm đa slice).
- **Batch 5:** #68 (sau #65), #83 (sau #65, #68), #98 Validation hardening (sau #104 vì cùng sửa bốn slice).
- **Batch 6:** #92 (sau #68, #83, #89), #107, #113 (sau #65, #77, #92; chờ #111 chốt hướng export).
- Design #99 (search), #102 (safe edit/delete), #96 (validation) vẫn chưa được PO duyệt; các PR ghi giả định
  ở mục "Câu hỏi cho PO".

## Kết quả batch 4 (cập nhật 2026-11-23 16:05 ICT)

Chạy trên Opus 5.5. Hai session (#65, #89) dừng giữa chừng ngày 22/11 vì hết hạn mức và được cho chạy
tiếp ngày 23/11. Trong lúc đó `main` nhận ba PR frontend (#162, #163, #164) chạm 14 file API (web
refresh cookie, dev sign-in), nên thứ tự merge đổi thành #104 → #65 → #89.

| Ticket | PR | Migration | Evidence | Merge |
|---|---|---|---|---|
| #104 Safe edit & delete | #167 | không có | 45/45 scenario; deletion-impact cho 4 domain, guard 409 `linked-records` | `8f3249e` |
| #65 Wealth snapshot dashboard | #168 | không có | 32 case, 51/51 phép kiểm; partial state khi thiếu tỷ giá | `4612f0e` |
| #89 Goal projection & status | #169 | không có | 44/44 scenario; công thức future-value và ngưỡng status cấu hình | `e8983f8` |

Worktree của 15 ticket đã merge (batch 1–4 và #50, #53, #56, #59) đã gỡ; bước "Worktree cleanup" đã
thêm vào Finalize của `ak:cook`.

Board Backend sau batch 4: Done 21, Todo 6 (#68 #83 #92 #98 #107 #113).

### Việc kế tiếp

- **Batch 5 có thể chạy song song:** #68 Explainable snapshot insights (sau #65: Done), #98 Validation
  hardening (sửa bốn slice; #104 đã xong nên không còn xung đột), #107 A11y/performance support.
- **Batch 6:** #83 Financial-health indicators (sau #68), rồi #92 Basic Advisor (sau #68, #83, #89),
  rồi #113 Printable/PDF (sau #92, chờ #111 chốt hướng export).
- Design #96, #105, #111 chưa được PO duyệt; các PR tương ứng sẽ ghi giả định ở mục "Câu hỏi cho PO".

## Kết quả batch 5 (cập nhật 2026-11-24 10:45 ICT)

Chạy trên Opus 5.5, ba session song song từ `main` `7d1b1b8`, mỗi session một worktree, một container
PostgreSQL dùng một lần và một cổng API riêng (8068, 8098, 8107). Cả ba xong trong buổi sáng; merge theo
thứ tự #68 → #107 → #98, mỗi nhánh sau merge `main` vào trước để xếp lại ba mục mới ở cuối
`docs/api-contract-conventions.md`. Không có xung đột nào cần quyết định của PO.

| Ticket | PR | Migration | Evidence | Merge |
|---|---|---|---|---|
| #68 Explainable insights | #172 | không có | 28/28 kịch bản, 46/46 phép kiểm; `GET /wealth-snapshot/insights`, sáu rule, ngưỡng cấu hình fail-fast, client frontend sinh lại | `bd162b2` |
| #107 A11y backend support | #173 | không có | Không đổi Java hay contract; ba script fixture gọi API thật (`services/api/fixtures/`), `docs/local-fixtures-guide.md`, số đo list 367 phần tử dưới 10 ms | `ed81b82` |
| #98 Validation hardening | #174 | không có | Ma trận 121 kịch bản từ 98 lên 121 pass; hết 500 từ PostgreSQL, package `shared/validation`, `openapi.json` không đổi | `b50371d` |

Ba session đã archive và ba worktree đã gỡ; `.claude/worktrees` trống. Không còn container của batch.

Board Backend sau batch 5: Done 24, In Progress 0, Todo 3 (#83 #92 #113).

### Câu hỏi cho PO còn mở sau batch 5

- #172: duyệt sáu ngưỡng lấy từ artifact #66 (tập trung trên 50 %, nợ/tài sản trên 40 %, thanh khoản thấp
  trên 60 %, hạn nợ trong 30 ngày, định giá quá 30 ngày, tỷ giá quá 5 ngày); rule thanh khoản theo backbone
  (tài sản `LOW` trên 60 %) hay theo artifact (tài sản thanh khoản dưới 20 %); tỷ giá cũ khi không còn bản
  ghi USD; thiếu tỷ giá là `UNAVAILABLE` hay `ATTENTION`; `NO_LIABILITIES` là `UNAVAILABLE` hay `OK`.
- #173: sắp xếp theo tên tiếng Việt (`COLLATE "vi-x-icu"` ở backend, hay `Intl.Collator('vi')` ở frontend);
  ngưỡng xem lại pagination (khoảng 500 bản ghi hoặc 250 KB một list).
- #174: lỗi ngày/enum trong body giữ `malformed-request` hay chuyển sang `validation-failed` kèm `field`;
  trần `targetDate` của mục tiêu; trần lãi suất khoản nợ 100 %/năm; cận dưới ngày 01/01/1900; giữ ép kiểu
  vô hướng của Jackson; tên chỉ gồm ký tự vô hình bị từ chối.
- Phát hiện #107 chuyển cho #98 chưa xử lý trong #174: lỗi theo trường che lỗi liên trường (form cần hai
  lượt gửi); OpenAPI chưa công bố `@Digits` và `minLength: 1` cho trường bắt buộc; body 401 thiếu
  `instance`. Nên gom thành một ticket backend nhỏ sau khi PO trả lời câu hỏi đầu của #174.

### Việc kế tiếp

- **Batch 6 chạy tuần tự:** #83 Financial-health indicators (chặn bởi #65, #68: Done; design #81 có artifact
  `docs/financial-health-indicators-insights-review.html`), rồi #92 Basic Advisor rule-based report (sau #68,
  #83, #89), rồi #113 Printable/PDF (sau #92; chờ design #111 chốt go/no-go và hướng export).
- #83 và #92 cùng đọc dữ liệu snapshot/insights nên không nên chạy song song với nhau; #113 chỉ nên bắt đầu
  khi #111 có quyết định.

## Kết quả batch 6, bước 1: #83 (cập nhật 2026-11-27 13:20 ICT)

| Ticket | PR | Xung đột | Kết quả | Merge |
|---|---|---|---|---|
| #83 Financial-health indicators & insights | #176 | không có | 22/22 kịch bản, 65/65 phép kiểm trên API thật; `GET /api/v1/financial-health?month=` trong `cashflow/health`, năm chỉ số và sáu rule, ngưỡng `rikkaus.cashflow.health` fail-fast; contract thêm một path và 11 schema, phần cũ giống hệt `main`; client frontend sinh lại; không migration | `e165475` |

Session đã archive, worktree `issue-83-financial-health-587f90` đã gỡ; không còn container `rikkaus-pg-83`.

Board Backend sau #83: Done 25, In Progress 0, Todo 2 (#92 #113).

### Câu hỏi cho PO còn mở sau #83 (ghi trong PR #176)

- Nhóm tài sản thanh khoản tính theo danh mục `CASH`, `BANK_ACCOUNT`, `TERM_DEPOSIT`, không theo cờ `liquidity`.
- `EDUCATION` đang ở nhóm "có thể điều chỉnh"; nếu tính thiết yếu thì chi thiết yếu Cơ sở đổi từ 83,37 %
  lên 97,28 % (chỉ cần đổi cấu hình `essential-categories`).
- Gánh nặng trả nợ chỉ cộng `DEBT_PRINCIPAL_PAYMENT` và `INTEREST_PAYMENT`; bản ghi `HOUSING` liên kết cùng
  khoản vay và lịch trả của liability không cộng thêm.
- Thu nhập thụ động chỉ theo liên kết tài sản (như #77); `Thu nhập kinh doanh 26.200.000 ₫` không được tính.
- Nghĩa vụ đến hạn trong 30 ngày: kỳ trả theo lịch, cộng dư nợ nếu đáo hạn trong cửa sổ; khoản nợ chỉ có
  `nextPaymentDate` mà không có số tiền trả định kỳ (thẻ tín dụng) hiện không được tính.
- "Nguồn thu" trong rule tập trung thu nhập là danh mục (`SALARY` 73,3 %), không phải từng bản ghi.
- Chỉ số `PARTIAL` không có dải (`band null`); có muốn dải tạm kèm nhãn "Một phần" không.
- Số dư thấp nhất xếp dải theo một tháng chi thiết yếu định kỳ (61.600.000 ₫, design #81), khác
  `referenceThreshold` của forecast (61.150.000 ₫, trung bình chi dự báo).

Thay đổi nội bộ đáng lưu ý cho reviewer: `ForecastSourceReader` và `LiabilityPaymentSchedule` chuyển `public`,
record `CashAccount` đổi tên `ValuedAsset`; output forecast không đổi, `OpenApiContractIT` thêm path mới.

### Việc kế tiếp

- #92 Basic Advisor rule-based report: mọi blocker (#68, #83, #89) đã Done; có thể chạy ngay, một session.
- #113 Printable/PDF: sau #92, và chỉ khi design #111 chốt go/no-go.

## Kết quả batch 6, bước 2: #92 (cập nhật 2026-11-28 11:20 ICT)

| Ticket | PR | Xung đột | Kết quả | Merge |
|---|---|---|---|---|
| #92 Basic Advisor rule-based report | #179 | không có | 26/26 kịch bản, 56/56 phép kiểm trên API thật, `recon.jq` đối soát 144/144 với ba route nguồn; `GET /api/v1/advisor-report?month=` trong slice mới `advisor`, tổng hợp insights, financial-health và goal-projections qua application service, không tính lại, không lưu, không migration, không ngưỡng mới; contract thêm một path và 8 schema, phần cũ giống hệt `main`; client frontend sinh lại | `7e652c5` |

Session đã archive, worktree `issue-92-basic-advisor-cc72b4` đã gỡ; không còn container `rikkaus-pg-92`.
Đã bình luận trên #91 (Frontend) về contract và các hằng số cần ánh xạ.

Board Backend sau #92: Done 26, In Progress 0, Todo 1 (#113).

### Quyết định kiến trúc đáng lưu ý cho reviewer

`ArchitectureRulesTest.featureSlicesDoNotDependOnEachOther` nay cho phép một slice phụ thuộc vào package
`..application..` của slice khác (đúng câu "communicate through explicit application interfaces" trong
`ARCHITECTURE_TECHNOLOGY_DECISIONS.md`, rule cũ chặt hơn văn bản); `domain`, `persistence`, `api` của slice
khác vẫn bị chặn và đã kiểm ngược. Sổ đăng ký mã quy tắc (câu hỏi mở 1 của design #90) chốt là
`WEALTH_SNAPSHOT:<RuleId>`, `FINANCIAL_HEALTH:<RuleId>`, `GOAL_PROJECTION:GOAL_CONTRIBUTION_COVERAGE:<goalId>`.
Một rule upstream mới chưa được gán tier sẽ làm route trả 500 nêu tên rule (fail-fast, chủ ý).

### Câu hỏi cho PO còn mở sau #92 (ghi trong PR #179)

- Câu `action` tiếng Anh giữ trong API làm bản tham chiếu, hay chỉ gửi `actionId` để client tự dựng câu.
- Nguồn financial-health không có tên bản ghi nên `affectedRecords.name` là `null`; advisor có cần tra tên hay
  health nên gửi `name`.
- Giới hạn số hành động: Cơ sở 8, Áp lực 9; hiện trả đủ, đánh dấu ba mục đầu.
- Mục tiêu `EXPIRED` (ví dụ `Quỹ cưới`, đích 31/10/2026, thiếu 60.000.000 ₫) đang ở khối "Chưa đủ dữ liệu";
  có nên vào Cần chú ý với hành động riêng.
- Thứ tự tier 4: ngày đích xét trước mức lệch nên "Có rủi ro" đích 2029 đứng trước "Chậm kế hoạch" đích 2034,
  khác câu trong design "Chậm kế hoạch luôn đứng trước Có rủi ro".
- Gộp bắc cầu: ở Áp lực `FORECAST_CASH_NEGATIVE` gộp cùng hai rule thanh khoản thành một hành động ba nguồn.

Chưa chạy: mục tiêu thiếu lợi suất kỳ vọng (`EXPECTED_ANNUAL_RETURN_MISSING`) và nhánh lý do
`TIMELINE_<timeline>` (calculator hiện không tạo ra được).

### Việc kế tiếp

- #113 Printable/PDF: ticket Backend cuối cùng ở Todo; chỉ bắt đầu khi design #111 chốt go/no-go và hướng export.
- Các câu hỏi PO của #176 và #179 có thể sinh ticket chỉnh contract nhỏ sau khi PO trả lời.
