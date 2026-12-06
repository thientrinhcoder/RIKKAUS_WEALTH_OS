---
title: Brainstorm MVP cross-team backlog
date: 2026-09-12
status: accepted
sources:
  - RIKKAUS_WEALTH_OS_MVP_BACKBONE.md
  - ARCHITECTURE_TECHNOLOGY_DECISIONS.md
  - RIKKAUS_WEALTH_OS_V1.0.md
---

# Brainstorm: phân rã backlog MVP cho Design, Frontend và Backend

## Tóm tắt

Nên tổ chức backlog theo mô hình **contract-first vertical slices**: mỗi increment MVP là một Epic; mỗi Feature tạo ra một kết quả kiểm thử được cho người dùng; dưới Feature là các ticket độc lập theo Design, Frontend và Backend. Design contract, OpenAPI contract, rule/calculation contract và test fixtures được chốt sớm để các đội có thể triển khai song song bằng mock/stub, nhưng nghiệm thu Feature vẫn dựa trên một luồng end-to-end.

Phạm vi MVP chính thức là Foundation/MVP 0 cộng với MVP 1A–1D. Phase 2A–2E chỉ được giữ ở roadmap sau MVP, không đưa vào backlog delivery MVP.

**Product Owner confirmation (2026-09-12):** dùng GitHub Organization Project làm công cụ đích; phạm vi pilot gồm MVP 0 và MVP 1A–1D; Phase 2 chỉ là roadmap.

**Execution update (2026-09-12):** theo quyết định tiếp theo của Product Owner, backlog được triển khai trên personal GitHub Project `Rikkaus Wealth OS — MVP Pilot` tại `https://github.com/users/thientrinhcoder/projects/6`. Project gồm 5 Epic, 28 Feature, 80 Task, 108 parent/sub-issue links và 68 native feature dependencies.

## Brainstorm contract

### Outcome

- Có backlog EPIC/Feature/Task đủ rõ để nhiều engineer thuộc Design, Frontend và Backend nhận việc độc lập.
- Các ticket mô tả theo Who/When/What/How, kèm acceptance criteria, đầu ra, dependency và điều kiện sẵn sàng.
- Các đội làm song song theo hợp đồng chung; dependency thật được thể hiện bằng `blocked by`/`blocks`.
- Backlog có thể nhập lên GitHub Projects và tiếp tục liên kết trực tiếp với issue, pull request, CI/CD và release.

### Constraints

- `RIKKAUS_WEALTH_OS_MVP_BACKBONE.md` là nguồn chuẩn khi tài liệu tầm nhìn xung đột với MVP.
- MVP chỉ hỗ trợ người dùng cá nhân tại Việt Nam, nhập tay, tiền tệ VND/USD, tỷ giá do người dùng nhập.
- Không đưa real-time market data, tích hợp ngân hàng/chứng khoán, AI chat, document upload/OCR, Household/Family Office hoặc role-management UI vào MVP.
- Frontend dùng Expo + React Native + React Native Web; Backend dùng Spring Boot modular monolith + PostgreSQL; API REST `/api/v1` và OpenAPI là hợp đồng tích hợp.
- Tiền tệ dùng decimal-safe arithmetic; mọi truy cập dữ liệu phải kiểm tra ownership phía server; không log financial payload.
- Browser preview là kênh delivery đầu tiên; mobile web vẫn phải responsive, native store release không phải điều kiện hoàn thành MVP.

### Non-goals

- Không thiết kế hoặc triển khai Phase 2A–2E trong backlog MVP.
- Không thay đổi product scope, technology decisions hoặc kiến trúc đã được phê duyệt.
- Không lập lịch theo số engineer, velocity hoặc ngày phát hành khi chưa có capacity data.
- Không biến mọi chi tiết kỹ thuật nhỏ thành issue riêng; checklist nội bộ của một engineer vẫn nằm trong Task nếu không có owner/dependency/deliverable độc lập.
- Không dùng ticket làm nơi sao chép toàn bộ product/architecture docs; ticket liên kết về nguồn chuẩn.

### Acceptance criteria

- 100% Feature thuộc đúng một Epic và trả lời ít nhất một câu hỏi thành công MVP.
- Mỗi Feature có tối đa một owner chịu trách nhiệm tích hợp và có các ticket Design/Frontend/Backend với phạm vi file/module hoặc artifact không chồng lấn.
- Mỗi ticket có Who, When, What, How, acceptance criteria, deliverables, dependencies và out-of-scope.
- Dependency phân biệt rõ hard dependency và soft coordination; không dùng thứ tự ngầm qua số ticket.
- Frontend có thể bắt đầu từ OpenAPI examples/mock server; Backend có thể bắt đầu từ business rules/schema; Design có thể bắt đầu từ user flow và domain vocabulary.
- Mỗi Feature có contract/integration check để chứng minh UI, API, calculation và ownership cùng hoạt động.
- Backlog bao phủ Foundation/MVP 0 và toàn bộ MVP 1A, 1B, 1C, 1D; Phase 2 chỉ xuất hiện dưới dạng roadmap reference.
- Cấu trúc có thể ánh xạ trực tiếp sang GitHub Issue types, sub-issues, dependencies, Project fields và views.

## Evidence đã xác nhận

- Product backbone chia delivery thành 1A Wealth Snapshot, 1B Cash Flow and Financial Health, 1C Goals and Basic Advisor, 1D Pilot Readiness.
- Backbone yêu cầu không xây increment sau trước khi increment trước usable và đã thu feedback; tuy nhiên các contract và discovery cho increment kế tiếp có thể chạy sớm miễn không phát hành behavior vượt scope.
- Architecture record đã chốt module ownership theo feature và cấm Backend truy cập trực tiếp repository của module khác.
- GitHub Projects hỗ trợ table/board/roadmap, custom fields, issue types, nhiều cấp sub-issues, parent progress, dependencies, automation và liên kết PR.
- GitHub Free có Issues & Projects, private repositories và collaborators; Amazon CodeCatalyst không còn mở cho khách hàng mới từ 2025-11-07 và không có kế hoạch thêm feature mới, nên không phù hợp để khởi tạo hệ thống quản lý mới.

## Các phương án

### A. Layer-first: Design toàn bộ, rồi Backend, rồi Frontend

**Ưu điểm:** dễ quản lý theo phòng ban; ít thay đổi context trong từng team.

**Nhược điểm:** feedback end-to-end rất muộn; Frontend bị chờ API; lỗi hiểu domain xuất hiện khi tích hợp; work-in-progress lớn.

**Giả định chịu tải:** đặc tả ban đầu gần như hoàn hảo và ít thay đổi.

**Điểm thất bại đầu tiên:** một field/rule thay đổi khiến design, schema và UI lệch nhau trên nhiều feature.

### B. Pure vertical slice: một squad làm trọn từng Feature

**Ưu điểm:** feedback nhanh, ownership end-to-end rõ, ít handoff.

**Nhược điểm:** khó dùng hiệu quả nhiều engineer chuyên môn; dễ lặp design-system, API conventions và calculation primitives; Foundation có thể bị xây nhiều lần.

**Giả định chịu tải:** có squad ổn định với đủ năng lực Design/Frontend/Backend cho từng slice.

**Điểm thất bại đầu tiên:** nhiều slice cùng thay đổi shared auth, money, error hoặc chart contracts.

### C. Contract-first vertical slices — khuyến nghị

**Cấu trúc:** shared enabling work được làm một lần ở MVP 0; mỗi Feature sau đó có các lane Design/Frontend/Backend độc lập dựa trên contract chung, rồi một integration ticket nhỏ để nghiệm thu end-to-end.

**Ưu điểm:** song song hóa tốt; giảm hard dependencies; vẫn có feedback theo giá trị người dùng; phù hợp modular monolith và OpenAPI đã chọn.

**Nhược điểm:** cần kỷ luật version contract, example payload, state matrix và fixture; một người phải giữ vai trò Feature integrator.

**Giả định chịu tải:** các đội chấp nhận contract-first và review cross-team ngắn trước khi code.

**Điểm thất bại đầu tiên:** contract chỉ là tài liệu mơ hồ, không có schema/examples/acceptance tests thực thi được.

## Hướng được khuyến nghị

### Cây phân cấp

1. **Initiative/Milestone:** Rikkaus Wealth OS MVP Pilot.
2. **Epic:** MVP 0 Foundation; MVP 1A Wealth Snapshot; MVP 1B Cash Flow & Health; MVP 1C Goals & Basic Advisor; MVP 1D Pilot Readiness.
3. **Feature:** một user-visible capability có thể demo và nghiệm thu end-to-end, thường hoàn thành trong khoảng một iteration.
4. **Task:** một deliverable độc lập của một discipline/owner, lý tưởng 1–3 ngày làm việc và không vượt quá một pull request hoặc một design artifact reviewable.
5. **Checklist:** bước nội bộ nhỏ hơn một ngày, không có dependency/owner riêng.

### Ticket contract Who/When/What/How

- **Who:** persona hưởng lợi và discipline/role sở hữu ticket; không dùng tên cá nhân trong template chuẩn.
- **When:** trigger hoặc precondition để bắt đầu, bối cảnh sử dụng, và milestone/increment; ngày cụ thể nằm ở Project fields.
- **What:** kết quả quan sát được, dữ liệu vào/ra, states và boundary; tránh mô tả chung kiểu “build screen/API”.
- **How:** contract cần tuân thủ, module/artifact được phép thay đổi, test evidence và implementation constraints; không khóa engineer vào chi tiết không cần thiết.
- **Acceptance criteria:** viết Given/When/Then cho behavior và thêm checks cho empty/loading/error/ownership/calculation khi áp dụng.
- **Dependencies:** `blocked by` chỉ cho hard dependency; `coordinates with` cho contract/review song song; ghi rõ artifact mở khóa công việc.
- **Out of scope:** nêu rõ phần Phase 2 hoặc adjacent behavior bị loại khỏi ticket.

### Cách tránh block giữa các đội

- Tạo một **Feature Contract** ngắn trước code: user flow, state matrix, OpenAPI paths/schemas/examples, calculation rules, error cases, analytics/feedback events nếu có.
- Design giao flow, component/state spec và content trước pixel polish toàn bộ; Frontend dùng data fixtures bám OpenAPI examples.
- Backend publish OpenAPI/examples và contract tests trước khi endpoint hoàn tất; Frontend không cần chờ môi trường shared.
- Shared primitives ở MVP 0 có owner riêng: auth/session, ownership guard, money/currency, RFC 9457 errors, design tokens/components, typed API client, test fixtures và local environment.
- Mỗi Feature có một integration owner nhưng không gom implementation của ba team vào một ticket.
- Chỉ merge contract-breaking change sau khi cập nhật consumer hoặc có compatibility window rõ.

### Epic boundaries đề xuất

| Epic | Kết quả | Gate sang Epic kế tiếp |
|---|---|---|
| MVP 0 Foundation | Repo, local env, CI skeleton, design system, API conventions, auth/ownership primitives, money/currency primitives | FE và BE chạy độc lập; contract sample chạy; ownership test pass |
| MVP 1A Wealth Snapshot | Account/settings, assets + valuation history, liabilities, dashboard, initial rules | Người dùng mới tạo snapshot đúng VND và hiểu insight |
| MVP 1B Cash Flow & Health | One-time/recurring cash flow, reports, forecast, health indicators/rules | Totals/forecast truy ngược được về source records |
| MVP 1C Goals & Basic Advisor | Generic goals, transparent projections, grouped rule-based advisor report | Mọi recommendation liên kết metric/rule và không hứa kết quả |
| MVP 1D Pilot Readiness | Onboarding, validation, search/filter, safe mutations, responsive UX, feedback, observability | 2–5 pilot users dùng lặp lại không cần developer hỗ trợ |

### GitHub Projects setup đề xuất

- Dùng **GitHub Organization + private repository + one organization Project** để có issue types dùng chung.
- Issue types: `Epic`, `Feature`, `Task`, `Bug`; dùng sub-issues cho Epic → Feature → Task.
- Project fields tối thiểu: `MVP Increment`, `Discipline`, `Status`, `Priority`, `Effort`, `Iteration`, `Start date`, `Target date`, `Feature owner`, `Contract status`.
- Labels chỉ cho thuộc tính ít thay đổi hoặc automation: `design`, `frontend`, `backend`, `security`, `contract-change`; tránh lặp lại Project fields bằng label.
- Views: Roadmap by Epic; Feature Delivery; Design lane; Frontend lane; Backend lane; Blocked; Pilot readiness.
- Milestone: một milestone cho MVP Pilot release; increments nằm ở field để không lạm dụng milestone.
- GitHub issue dependencies thể hiện hard blockers; PR dùng closing keywords để trace ticket → code → CI.

## Rủi ro còn lại

- Chưa có team size, iteration length, target pilot date hoặc capacity nên backlog tiếp theo chỉ nên đưa effort relative/size, chưa cam kết calendar.
- Chưa có design guidelines/wireframes; backlog cần gồm MVP 0 design foundation thay vì giả định design system đã tồn tại.
- Chưa có source code theo target structure; MVP 0 phải bao gồm repo bootstrap trước feature delivery.
- “MVP 0” chưa được tài liệu hiện tại định nghĩa chính thức; đề xuất dùng nó cho enabling foundation, không thêm product capability.
- Cần chọn chính xác GitHub Organization sở hữu Project và quyết định repository hiện tại có được chuyển từ tài khoản cá nhân sang organization hay không.
