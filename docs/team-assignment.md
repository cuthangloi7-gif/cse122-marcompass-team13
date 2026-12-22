# Phân công công việc — Nhóm 13 · MarCompass

Học phần CSE122 · BTL-13 · 3 sinh viên · Cập nhật: 22/12/2026

## 1. Bảng phân công theo đề bài (mục 15)

| Sinh viên | Phụ trách | Trách nhiệm chéo | Màn hình thuộc phạm vi |
|---|---|---|---|
| **SV1** | Khách + Sinh viên: trang giới thiệu, studio chiến dịch 4P, customer journey, phân khúc, làm bài | Một phần giao diện dùng chung, responsive | `index.html`, `visitor-campaign-gallery.html`, `visitor-sim-preview.html`, `login.html`, `student-dashboard.html`, `student-campaign-sim.html`, `student-journey.html`, `student-segment.html`, `student-exercise.html` + `css/style.css`, `css/responsive.css`, `js/api.js`, `js/main.js`, `js/constants.js` |
| **SV2** | Giảng viên: quản lý chiến dịch & case study, soạn bài, chấm điểm, phân tích | JavaScript / dữ liệu / mock API; review PR | `teacher-dashboard.html`, `teacher-campaign-manage.html`, `teacher-topic-manage.html`, `teacher-exercise-build.html`, `teacher-analysis.html` + tầng dữ liệu riêng `js/teacher-*.js`, `css/teacher.css` |
| **SV3** | Quản trị viên + tích hợp bố cục, điều hướng, dashboard | **Nhất quán toàn dự án, phát hành** | `admin-dashboard.html`, `admin-user.html`, `admin-config.html`, `403.html`, `404.html` + 8 màn hình dùng chung + `js/main.js` (điều hướng vai trò), `css/admin.css`, `css/account.css`, `js/admin-shared.js`, `js/account-shared.js` |

Tên và MSSV từng thành viên do nhóm tự điền trên bảng Trello và trong PR; repo dùng GitHub `cuthangloi7-gif` cho SV3.

## 2. Trách nhiệm chéo bắt buộc — ai làm gì

Đề bài yêu cầu mỗi sinh viên đều có: HTML + CSS + JavaScript + Git + video OBS + phần "làm lại được". Ba nhóm trách nhiệm chéo được chia như sau.

| Nhóm trách nhiệm | Nội việc | Người chủ trì | Người hỗ trợ |
|---|---|---|---|
| Hệ thống thiết kế / Điều hướng / Tiếp cận | Token màu, chữ, bo góc trong `css/style.css`; menu theo vai trò trong `js/main.js`; `aria-label`, điều hướng bàn phím, hộp thoại đóng bằng Esc | SV1 (token) · SV3 (điều hướng, tiếp cận) | SV2 |
| JavaScript / Dữ liệu / Tương tác | Mock API `js/api.js`, `db.json`, `assets/data/seed.js`; logic CRUD và trạng thái | SV2 | SV1 (tầng dùng chung) · SV3 (kho admin, chuẩn hoá dữ liệu) |
| Responsive / Tích hợp / Phát hành / QA | Breakpoint 1199–575px; gộp 3 nhánh vào `dev`; kiểm tra tràn ngang; merge `dev` → `main` | SV1 (responsive) · SV3 (tích hợp, phát hành, QA) | SV2 |

## 3. Quy ước làm việc chung

- **Nhánh**: `main` ← `dev` ← `feature/sv1-khach-sinh-vien`, `feature/sv2-giang-vien`, `feature/sv3-quan-tri-vien`.
  Topology thực tế, kiểm tra bằng `git merge-base`: SV1 rẽ từ commit khởi tạo `1c463eb` và có 8 commit riêng; SV2 cũng rẽ thẳng từ `1c463eb`, có 4 commit riêng và **không chứa commit nào của SV1** — vì vậy khu giảng viên không kế thừa design system và `js/api.js` của SV1; SV3 rẽ từ SV1 tại `c90c93b` nên chứa 7/8 commit của SV1 (chỉ thiếu `e012837`) và có 29 commit riêng.
- **Quy trình**: task → branch → code → commit → push → PR → review → merge `dev` → test → merge `main`.
- **Commit**: Conventional Commit (`feat:`, `fix:`, `style:`, `refactor:`, `docs:`); mỗi commit một thay đổi nhỏ, có ngữ cảnh ở body. Không dùng `update` / `done` / `final` / `fix code`.
- **Đặt tên tệp**: chữ thường, nối bằng dấu gạch, phản ánh đúng tên màn hình trong bảng kiểm kê.
- **Không sửa tệp của thành viên khác**: SV3 thêm `css/admin.css`, `css/account.css`, `js/admin-shared.js`, `js/account-shared.js` thay vì sửa `css/style.css` (3983 dòng) và `js/api.js` của SV1 — cùng tiền lệ SV2 dùng `css/teacher.css`. Ngoại lệ duy nhất đã thống nhất: SV3 được bổ sung khối điều hướng theo vai trò trong `js/main.js`, vì đó là phần "tích hợp bố cục, điều hướng" thuộc phạm vi SV3.
- **Thứ tự merge bắt buộc SV1 → SV2 → SV3**: nhánh SV3 chứa 7 commit của SV1, merge ngược lại sẽ khiến công của SV1 bị tính cho SV3. Đã thực hiện đúng trên `dev`: `e0c503c` (SV1) → `1c19977` (SV2) → `f2cc672` (SV3), rồi `dev` → `main` bằng một merge `--no-ff`.

## 4. Khối lượng đã thực hiện theo thành viên

| Thành viên | Tệp HTML | Tệp JS | Tệp CSS | Tài liệu |
|---|---|---|---|---|
| SV1 | 9 | 9 module + `api.js`, `main.js`, `constants.js` | `style.css`, `responsive.css` | `docs/screen-list.md` mục 1, `design/mockup-outline.md` |
| SV2 | 5 | `teacher-api.js`, `teacher-main.js`, `teacher-seed-data.js` + 5 module | `teacher.css`, `teacher-responsive.css` | `docs/sv2-README.md`, `docs/sv2-checklist.md`, `docs/sv2-ai-usage-report.md` |
| SV3 | 8 (3 admin + 5 dùng chung) + 2 trang lỗi | `admin-shared.js`, `account-shared.js` + 8 module | `admin.css`, `account.css` | `docs/project-proposal.md`, `docs/team-assignment.md`, `docs/screen-list.md` mục 4–5, `docs/sv3-*.md`, `docs/trello-board.csv`, `design/mockup-outline-sv3.md`, `design/screenshots/` |

## 5. Việc còn lại và mốc thời gian

| Mốc | SV1 | SV2 | SV3 |
|---|---|---|---|
| 23/12 | Mockup 9 màn | Mockup 5 màn | Mockup 5 màn admin + dựng Trello |
| 24/12 | OBS khách + sinh viên | OBS giảng viên | OBS `admin-dashboard`, `admin-user` |
| 25/12 | Review PR SV2, SV3 | Review PR SV1, SV3 | OBS `admin-config` + khu tài khoản |
| 26/12 | Rà responsive toàn dự án | Kiểm thử đa trình duyệt | Rà tương phản chế độ tối, mở PR, hợp nhất `dev` |
| 27/12 | Bổ sung video còn thiếu | Bổ sung video còn thiếu | Phát hành `main`, đối chiếu bảng kiểm kê lần cuối |
