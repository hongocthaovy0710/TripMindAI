# TripMind AI 🧠✈️

> **Ứng dụng web lập và quản lý lịch trình du lịch**

TripMind AI tìm điểm đến và gợi ý lịch trình theo ngày dựa trên sở thích của người dùng. Bạn có thể chỉnh hoạt động, theo dõi ngân sách, chuẩn bị hành lý và xuất lịch.

## Chạy thử trên Windows

Nếu đã cài các phụ thuộc, chạy lệnh sau tại thư mục gốc.

```powershell
.\start.ps1
```

- Mở [giao diện TripMind AI](http://localhost:5173) và chọn **Lên lịch chuyến đi**.
- Mở [Swagger UI](http://127.0.0.1:8000/docs) để thử `GET /api/v1/health` hoặc `GET /api/v1/places/search`.
- Khi cài lần đầu, làm theo [hướng dẫn thiết lập frontend và backend](./apps/README.md#cách-chạy).

## Tính năng hiện có

- Khám phá địa điểm từ các nguồn công khai, với bộ sưu tập cục bộ cho những điểm đến đã thu thập.
- Tạo lịch trình, đổi ngày khởi hành, thêm hoặc chuyển hoạt động giữa các ngày và đánh dấu điểm đã ghé thăm.
- Quản lý ngân sách dự kiến, ghi chú, checklist hành lý và nơi lưu trú đã chọn.
- Xuất dữ liệu chuyến đi dạng JSON, tải lịch khởi hành dạng ICS hoặc in lịch trình.

Trình lập lịch trên web hiện dùng quy tắc sắp xếp và dữ liệu địa điểm. Lưu chuyến đi, mục yêu thích và sở thích sử dụng bộ nhớ của trình duyệt hiện tại. [Chi tiết nguồn dữ liệu và phạm vi](./docs/place-discovery.md)

## Kiểm thử

- Trong `apps/web`, chạy `npm test` và `npm run build`.
- Trong `apps/api`, chạy `python -m pytest -q` bằng môi trường Python đã cài phụ thuộc.
- Xem [quy trình GitHub Actions](./.github/workflows/test.yml) và [ghi chép tiến độ](./docs/weekly-progress.md) để đối chiếu kết quả kiểm tra theo phiên bản.

---

## 📋 Giới thiệu dự án

| Thông tin | Chi tiết |
|-----------|----------|
| **Tên dự án** | TripMind AI |
| **Môn học** | Chuyên đề 4: AI Product Development |
| **Loại sản phẩm** | Ứng dụng web (responsive) |
| **Lĩnh vực** | Du lịch + Trí tuệ nhân tạo (AI) |
| **Giai đoạn hiện tại** | Bản demo React và FastAPI chạy cục bộ |
| **Ngày cập nhật** | 10/12/2026 |

---

## 🎯 Vấn đề & Giải pháp

**Vấn đề:** Lập kế hoạch du lịch tốn nhiều thời gian, thông tin phân mảnh, khó tối ưu
chi phí và thiếu cá nhân hóa.

**Giải pháp** là tập hợp tìm kiếm điểm đến, gợi ý lịch trình theo sở thích, ước tính chi phí và quản lý chuyến đi trong cùng một ứng dụng.

---

## 📚 Danh mục tài liệu

Toàn bộ tài liệu phân tích và đặc tả sản phẩm nằm trong thư mục [`docs/`](./docs):

### Chương 3 — Phân tích & Đặc tả yêu cầu

| # | Tài liệu | Mô tả | Liên kết |
|---|----------|-------|----------|
| 3.1 | **Khám phá Sản phẩm** (Product Discovery) | Tầm nhìn, vấn đề, người dùng mục tiêu, phân tích đối thủ | [📄 Xem](./docs/3.1-product-discovery.md) |
| 3.2 | **Tài liệu Yêu cầu Sản phẩm** (PRD) | Mục tiêu, yêu cầu chức năng & phi chức năng, luồng người dùng | [📄 Xem](./docs/3.2-prd.md) |
| 3.3 | **Phân tích Yêu cầu** (Requirements Analysis) | Use case, mô hình dữ liệu, quy tắc nghiệp vụ | [📄 Xem](./docs/3.3-requirements-analysis.md) |
| 3.4 | **User Stories & Tiêu chí Chấp nhận** | Câu chuyện người dùng theo Agile + Given-When-Then | [📄 Xem](./docs/3.4-user-stories-acceptance-criteria.md) |
| 3.5 | **Đặc tả Tính năng** (Feature Specification) | Đặc tả chi tiết từng tính năng, luồng xử lý, kiến trúc | [📄 Xem](./docs/3.5-feature-specification.md) |
| 3.6 | **Kiến trúc & Công nghệ** (Technical Architecture) | Tech stack, phân tầng kiến trúc, API, tích hợp AI, mô hình dữ liệu | [📄 Xem](./docs/3.6-technical-architecture.md) |

### Chương 4 — AI trong Thiết kế Sản phẩm

> Tính năng minh hoạ cho Chương 4: **Activity Priority System** — hệ thống độ ưu tiên
> (High/Medium/Low) cho các hoạt động trong lịch trình. Thể hiện đầy đủ quy trình:
> PRD → User Flow → Wireframe → Prototype → AI Design Review → Human Decision →
> Validation → Final Iteration.

| # | Tài liệu | Mô tả | Liên kết |
|---|----------|-------|----------|
| 4.1 | **Luồng Người dùng** (User Flow) | Flow đổi/lọc/thêm Priority + alternative flow + review | [📄 Xem](./docs/4.1-user-flow.md) |
| 4.2 | **Bố cục Khung** (Wireframing) | Wireframe 4 màn hình + khảo sát 2 layout Priority | [📄 Xem](./docs/4.2-wireframing.md) |
| 4.3 | **Tạo Bản mẫu** (Prototyping) | 5 interaction + failure paths + demo minh hoạ | [📄 Xem](./docs/4.3-prototyping.md) |
| 4.4 | **AI Đánh giá Thiết kế** (AI Design Review) | Review P0/P1/P2 + Human Decision + Validation + Final Iteration | [📄 Xem](./docs/4.4-ai-design-review.md) |

### Chương 5 — Thiết kế Kiến trúc & Hệ thống

> Thiết kế kỹ thuật cho toàn hệ thống TripMind AI (chi tiết + code mẫu: SQL, API spec,
> design pattern), nhất quán với Chương 3 & 4.

| # | Tài liệu | Mô tả | Liên kết |
|---|----------|-------|----------|
| 5.1 | **Thiết kế Kiến trúc** (Architecture Design) | Phân rã thành phần, data flow, ADR, quality attributes | [📄 Xem](./docs/5.1-architecture-design.md) |
| 5.2 | **Các Mô hình Kiến trúc** (Architecture Patterns) | So sánh & chọn pattern, layered, gateway, cache-aside | [📄 Xem](./docs/5.2-architecture-patterns.md) |
| 5.3 | **Mô hình hóa Hệ thống & UML** | Use Case, Class, Sequence, Activity, State diagram | [📄 Xem](./docs/5.3-system-modeling-uml.md) |
| 5.4 | **Thiết kế Cơ sở Dữ liệu** (Database Design) | ERD, SQL DDL, index, chuẩn hóa 3NF, migration | [📄 Xem](./docs/5.4-database-design.md) |
| 5.5 | **Thiết kế API** (API Design) | Quy ước REST, endpoint, request/response, lỗi, JWT | [📄 Xem](./docs/5.5-api-design.md) |
| 5.6 | **Mô hình Thiết kế** (Design Patterns) | Adapter, Repository, Factory, Strategy, Singleton (code TS) | [📄 Xem](./docs/5.6-design-patterns.md) |

### Chương 6 — Lập trình cùng AI

> Giai đoạn **code ra sản phẩm thật**. Có **app full-stack chạy được** trong [`apps/`](./apps)
> (FastAPI + React), hiện thực hóa thiết kế Chương 5 và tính năng Activity Priority (Chương 4).

| # | Tài liệu | Mô tả | Liên kết |
|---|----------|-------|----------|
| 6.1 | **AI Sinh Mã nguồn** (Code Generation) | Sinh backend/frontend từ thiết kế, prompt + kiểm chứng | [📄 Xem](./docs/6.1-ai-code-generation.md) |
| 6.2 | **AI Hoàn thành Mã** (Code Completion) | Completion theo ngữ cảnh, ví dụ thật, giới hạn | [📄 Xem](./docs/6.2-ai-code-completion.md) |
| 6.3 | **AI Sửa lỗi** (Debugging) | 2 bug thật (email-validator, bcrypt) + quy trình debug | [📄 Xem](./docs/6.3-ai-debugging.md) |
| 6.4 | **Lập trình Cặp cùng AI** (Pair Programming) | Driver/Navigator, phiên pair thật, nguyên tắc | [📄 Xem](./docs/6.4-ai-pair-programming.md) |
| 6.5 | **Quy trình Lập trình cùng AI** | Vòng lặp end-to-end, checkpoint con người | [📄 Xem](./docs/6.5-ai-development-workflow.md) |

> 💻 **Chạy thử app:** xem hướng dẫn tại [`apps/README.md`](./apps/README.md).

> **Làm việc nhóm:** xem [tiến độ theo tuần](./docs/weekly-progress.md) và [hướng dẫn bàn giao](./docs/team-onboarding.md) để nắm chức năng hiện có, giới hạn lưu trữ và backlog.

### Chương 7 — Tái cấu trúc & Review Mã nguồn cùng AI

> Giai đoạn **nâng cao chất lượng mã nguồn**. AI đóng vai trò kiểm tra chất lượng,
> phát hiện code smells, hỗ trợ tái cấu trúc và thực hiện code review — dựa trên
> codebase thật từ Chương 6.

| # | Tài liệu | Mô tả | Liên kết |
|---|----------|-------|----------|
| 7.1 | **AI cho Chất lượng Mã nguồn** (Code Quality) | Đánh giá 4 chiều: Readability, Maintainability, Reliability, Security | [📄 Xem](./docs/7.1-ai-code-quality.md) |
| 7.2 | **Tái cấu trúc có AI Hỗ trợ** (Refactoring) | 3 refactoring thật + quy trình + kiểm chứng | [📄 Xem](./docs/7.2-ai-refactoring.md) |
| 7.3 | **AI Phát hiện Code Smells** | 10 smells phân loại theo Martin Fowler, mức độ ưu tiên | [📄 Xem](./docs/7.3-ai-code-smells.md) |
| 7.4 | **Review Mã nguồn bằng AI** (AI Code Review) | 2 phiên review thật + so sánh AI vs Human review | [📄 Xem](./docs/7.4-ai-code-review.md) |

### Chương 8 — AI trong Kiểm thử Phần mềm

> Giai đoạn **đảm bảo chất lượng & tự động hóa kiểm thử**. Ứng dụng AI để thiết kế ma trận
> kiểm thử chuẩn ISTQB, tự động sinh test cases và thiết lập pipeline CI cho toàn bộ ứng dụng.
> Bộ kiểm thử chạy thật bằng `pytest` trong [`apps/api/tests/`](./apps/api/tests/).

| # | Tài liệu | Mô tả | Liên kết |
|---|----------|-------|----------|
| 8.1 | **Kiểm thử Đơn vị** (Unit Testing) | Unit test auth (bcrypt/JWT), ai_service (thuật toán sinh lịch trình), models validation | [📄 Xem](./docs/8.1-unit-testing.md) |
| 8.2 | **Kiểm thử Tích hợp** (Integration Testing) | Tích hợp Router + DB SQLite, vòng đời chuyến đi, kiểm tra cô lập quyền sở hữu (Ownership) | [📄 Xem](./docs/8.2-integration-testing.md) |
| 8.3 | **Kiểm thử Hệ thống** (System Testing) | E2E traveler journey, kiểm thử bảo mật (tampered token, SQLi), độ trễ SLA (< 500ms) | [📄 Xem](./docs/8.3-system-testing.md) |
| 8.4 | **Tự động hóa Kiểm thử** (Test Automation) | Test runner tự động `run_tests.py`, tích hợp GitHub Actions CI, Quality Gate | [📄 Xem](./docs/8.4-test-automation.md) |
| 8.5 | **Thiết kế Bài kiểm thử** (Test Design) | Kỹ thuật BVA, Phân vùng tương đương EP, Bảng quyết định Decision Table | [📄 Xem](./docs/8.5-test-design.md) |

---

## 🛠️ Công nghệ sử dụng (Tech Stack)

| Tầng | Công nghệ |
|------|-----------|
| **Frontend** | React + Next.js, TypeScript, Tailwind CSS |
| **Backend** | Node.js + Express (REST API) |
| **Cơ sở dữ liệu** | PostgreSQL (dữ liệu quan hệ) + Redis (cache) |
| **AI / LLM** | OpenAI GPT-4 API / Anthropic Claude API (sinh lịch trình) |
| **Xác thực** | JWT (JSON Web Token) + bcrypt |
| **API bên thứ ba** | Google Maps API, OpenWeather API, Unsplash API |
| **Triển khai** | Vercel (frontend) + Render/Railway (backend), Docker |

> Chi tiết đầy đủ về kiến trúc, luồng gọi API và tích hợp AI xem tại
> [3.6 - Kiến trúc & Công nghệ](./docs/3.6-technical-architecture.md).

---

## ✨ Tính năng chính (MVP)

- 🔐 **Quản lý tài khoản** — Đăng ký, đăng nhập, khôi phục mật khẩu.
- 🤖 **Tạo lịch trình bằng AI** — Sinh lịch trình chi tiết theo ngày từ thông tin người dùng.
- 💰 **Ước tính chi phí** — Tính tổng chi phí và cảnh báo khi vượt ngân sách.
- 📂 **Quản lý chuyến đi** — Lưu, xem, chỉnh sửa, xóa các chuyến đi.
- 📤 **Xuất & chia sẻ** — Xuất PDF hoặc chia sẻ liên kết lịch trình.

---

## 👥 Đối tượng người dùng

- Người đi làm bận rộn muốn lên kế hoạch nhanh.
- Sinh viên / người du lịch tiết kiệm cần tối ưu ngân sách.
- Gia đình, nhóm bạn du lịch tự túc.

---

## 🗂️ Cấu trúc thư mục

```
TripMindAI/
├── .github/workflows/test.yml                   # CI/CD tự động hóa kiểm thử (Chương 8.4)
├── README.md                                    # Tài liệu tổng quan (file này)
├── apps/                                        # 💻 App full-stack chạy được (Chương 6)
│   ├── api/                                     # Backend FastAPI + SQLite
│   │   ├── pytest.ini                           # Cấu hình kiểm thử pytest
│   │   ├── run_tests.py                         # Test runner tự động (Chương 8.4)
│   │   ├── tests/                               # 🧪 Bộ kiểm thử phần mềm (Chương 8)
│   │   │   ├── conftest.py                      # Fixtures môi trường DB cô lập
│   │   │   ├── test_unit.py                     # 8.1 Kiểm thử đơn vị
│   │   │   ├── test_integration.py              # 8.2 Kiểm thử tích hợp
│   │   │   ├── test_system.py                   # 8.3 Kiểm thử hệ thống & E2E
│   │   │   └── test_design_matrix.py            # 8.5 Ma trận thiết kế BVA/EP
│   │   └── tripmind/                            # Mã nguồn API & AI Service
│   └── web/                                     # Frontend React + Vite
└── docs/
    ├── 3.1-product-discovery.md                 # Khám phá sản phẩm
    ├── 3.2-prd.md                               # Tài liệu yêu cầu sản phẩm
    ├── 3.3-requirements-analysis.md             # Phân tích yêu cầu
    ├── 3.4-user-stories-acceptance-criteria.md  # User stories & tiêu chí chấp nhận
    ├── 3.5-feature-specification.md             # Đặc tả tính năng
    ├── 3.6-technical-architecture.md            # Kiến trúc & công nghệ
    ├── 4.1-user-flow.md                         # Luồng người dùng
    ├── 4.2-wireframing.md                       # Bố cục khung (wireframe)
    ├── 4.3-prototyping.md                       # Tạo bản mẫu (prototype)
    ├── 4.4-ai-design-review.md                  # AI đánh giá thiết kế
    ├── 5.1-architecture-design.md               # Thiết kế kiến trúc
    ├── 5.2-architecture-patterns.md             # Các mô hình kiến trúc
    ├── 5.3-system-modeling-uml.md               # Mô hình hóa hệ thống & UML
    ├── 5.4-database-design.md                   # Thiết kế cơ sở dữ liệu
    ├── 5.5-api-design.md                        # Thiết kế API
    ├── 5.6-design-patterns.md                   # Mô hình thiết kế
    ├── 6.1-ai-code-generation.md                # AI sinh mã nguồn
    ├── 6.2-ai-code-completion.md                # AI hoàn thành mã
    ├── 6.3-ai-debugging.md                      # AI sửa lỗi
    ├── 6.4-ai-pair-programming.md               # Lập trình cặp cùng AI
    ├── 6.5-ai-development-workflow.md           # Quy trình lập trình cùng AI
    ├── 7.1-ai-code-quality.md                   # AI cho chất lượng mã nguồn
    ├── 7.2-ai-refactoring.md                    # Tái cấu trúc có AI hỗ trợ
    ├── 7.3-ai-code-smells.md                    # AI phát hiện code smells
    ├── 7.4-ai-code-review.md                    # Review mã nguồn bằng AI
    ├── 8.1-unit-testing.md                      # 8.1 Kiểm thử đơn vị
    ├── 8.2-integration-testing.md               # 8.2 Kiểm thử tích hợp
    ├── 8.3-system-testing.md                    # 8.3 Kiểm thử hệ thống
    ├── 8.4-test-automation.md                   # 8.4 Tự động hóa kiểm thử
    └── 8.5-test-design.md                       # 8.5 Thiết kế bài kiểm thử
```

---

## 🚀 Lộ trình phát triển

| Giai đoạn | Nội dung | Trạng thái |
|-----------|----------|------------|
| **Ch.3 – Discovery & Specification** | Tài liệu 3.1 → 3.6 | ✅ Hoàn thành |
| **Ch.4 – AI trong Thiết kế** | User Flow, Wireframe, Prototype, AI Review (4.1 → 4.4) | ✅ Hoàn thành |
| **Ch.5 – Thiết kế Kiến trúc & Hệ thống** | Kiến trúc, patterns, UML, database, API, design patterns (5.1 → 5.6) | ✅ Hoàn thành |
| **Ch.6 – Lập trình cùng AI** | App full-stack (FastAPI + React) + tài liệu 6.1 → 6.5 | ✅ Hoàn thành |
| **Ch.7 – Tái cấu trúc & Review cùng AI** | Code quality, refactoring, code smells, code review (7.1 → 7.4) | ✅ Hoàn thành |
| **Ch.8 – AI trong Kiểm thử Phần mềm** | Unit, Integration, System, Automation, Test Design (8.1 → 8.5) + Test Suite pytest | ✅ Hoàn thành |
| **Triển khai & Phát hành** | Đóng gói Docker, triển khai Cloud | ⏳ Kế hoạch |

---

## 👤 Tác giả

- **Sinh viên thực hiện:** Hồ Ngọc Thảo Vy
- **Môn học:** Chuyên đề 4: AI Product Development

---

> 📌 *Tài liệu này thuộc giai đoạn Khám phá & Đặc tả yêu cầu của dự án TripMind AI.*
