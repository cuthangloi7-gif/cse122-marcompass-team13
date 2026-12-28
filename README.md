# MarCompass — Hệ thống hỗ trợ giảng dạy và học tập môn Marketing

> Bài tập lớn BTL-13 · Học phần CSE122 – Phát triển ứng dụng Web cơ bản · Nhóm 13

MarCompass là nền tảng web mô phỏng quá trình học Marketing thực hành cho sinh viên: khám phá case study 4P, xây dựng chiến dịch Marketing Mix (4P) theo từng nhánh, thiết kế Customer Journey 5 giai đoạn, phân tích bản đồ định vị phân khúc và làm – nộp bài tập có chấm điểm.

## 1. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Giao diện | HTML5, CSS thuần (design system `mc-*` trong `css/style.css`, `css/responsive.css`), Bootstrap 6.0.0-alpha.2 (CDN) cho khu khách – sinh viên – quản trị – tài khoản, Google Fonts *Be Vietnam Pro* dùng chung cho cả dự án. Khu giảng viên dùng `css/teacher.css` + `css/teacher-responsive.css` và **không** nạp Bootstrap: `.modal { display:none }` và `.toast { opacity:0 }` của Bootstrap làm hỏng modal/toast tự viết mà `teacher.css` không định nghĩa lại |
| Logic | JavaScript ES Modules (không dùng framework, không cần build) cho khu khách – sinh viên – quản trị; khu giảng viên dùng script cổ điển IIFE (`js/teacher-api.js`, `js/teacher-main.js`) và cổng đăng nhập `js/teacher-auth.js` |
| Dữ liệu | Mock API trong `js/api.js` — lưu bằng `localStorage` (`marcompass_db_v1`, `marcompass_session_v1`, `marcompass_prefs_v1`), dữ liệu mẫu trong `assets/data/seed.js`. `js/teacher-api.js` là adapter dùng **chung kho `marcompass_db_v1`**: lần đầu vào khu giảng viên sẽ nạp `js/teacher-seed-data.js` vào kho chung (id offset +20, marker `sv2MergedV1`), khi đọc chuẩn hoá về dạng khu giảng viên cần, khi ghi điền thêm trường chia sẻ (`questions[]`, `segmentId`, `gradedAt/By`…) để khu Sinh viên / Quản trị đọc được ngay |
| Biểu mẫu / hộp thoại | Native `<dialog>` + form validation tự viết, toast thông báo |

## 2. Chạy thử dự án

**Link demo trực tuyến (gửi giảng viên):** https://cuthangloi7-gif.github.io/marcompass/ — bản phát hành công khai trên GitHub Pages (repo `cuthangloi7-gif/marcompass`, cùng mã nguồn với nhánh `main`), truy cập không cần đăng nhập tài khoản GitHub; đăng nhập vào web bằng các tài khoản demo ở mục 3. Đã kiểm tra trên bản phát hành: toàn bộ các trang đều trả về HTTP 200 và không có tài nguyên nào lỗi; đăng nhập đúng vai trò vào đúng `student-dashboard.html` / `teacher-dashboard.html` / `admin-dashboard.html`; sai vai trò bị chuyển sang `403.html`, chưa đăng nhập bị chuyển sang `login.html?redirect=...`; bảng ở khu giảng viên và toàn bộ các trang không tràn ngang ở 375px; console không còn lỗi (đã bỏ bước dò `http://localhost:3000` trên bản deploy) và các thao tác xóa/lưu trữ dùng hộp thoại xác nhận trong trang thay cho `confirm()` gốc. Chi tiết lỗi đã phát hiện và cách sửa ở `docs/team-defect-report.md`.

Chạy cục bộ: dự án dùng ES Modules nên cần chạy qua HTTP server (không mở trực tiếp `file://`):

```bash
# Cách 1: Node
npx serve .

# Cách 2: Python
python -m http.server 8080

# Cách 3: Extension Live Server của VS Code
```

Sau đó mở `http://localhost:<port>/index.html`.

> Dữ liệu được khởi tạo từ `assets/data/seed.js` ở lần chạy đầu. Muốn reset về dữ liệu gốc, mở DevTools → Console:
> `localStorage.removeItem("marcompass_db_v1"); localStorage.removeItem("marcompass_session_v1"); location.reload();`

## 3. Tài khoản demo

Mật khẩu của **tất cả** tài khoản mẫu là `123456`.

| Vai trò | Họ tên | Email | Ghi chú |
|---|---|---|---|
| Sinh viên | Nguyễn Nam Khánh | `khanh.nam@e.tlu.edu.vn` | MSSV 2551271167 — tài khoản chính khi demo SV1 |
| Sinh viên | Trần Thị Bình | `binh.tran@e.tlu.edu.vn` | MSSV 2551272002 |
| Sinh viên | Lê Hoàng Cường | `cuong.le@e.tlu.edu.vn` | MSSV 2551272003 |
| Giảng viên | TS. Phạm Minh Dũng | `dung.pham@e.tlu.edu.vn` | Đăng nhập xong vào thẳng `pages/teacher-dashboard.html` — khu giảng viên do SV2 phụ trách |
| Quản trị viên | Quản trị viên | `admin@e.tlu.edu.vn` | Đăng nhập xong vào thẳng `pages/admin-dashboard.html` — khu quản trị do SV3 phụ trách |

Trang đăng nhập có nút đăng nhập nhanh cho 2 tài khoản sinh viên demo.

Sau khi đăng nhập, `js/main.js` tự đưa người dùng về trang chủ của vai trò theo `ROLE_HOME`. Vào khu vực không thuộc vai trò của mình sẽ bị chuyển sang `pages/403.html`; mở trang bắt buộc đăng nhập khi chưa đăng nhập sẽ bị đưa về `pages/login.html?redirect=<trang>` và quay lại đúng trang đó sau khi đăng nhập thành công.

## 4. Cấu trúc thư mục

```
.
├── .gitignore                     # Bỏ qua tệp hệ thống, biên tập và node_modules
├── index.html                     # 1. Trang chủ (khách) — SV1
├── pages/                         # 23 màn hình còn lại, đặt tên theo đúng bảng kiểm kê
│   ├── visitor-campaign-gallery.html   # 2. Case study (khách) — SV1
│   ├── visitor-sim-preview.html        # 3. Mô phỏng 4P xem trước (khách) — SV1
│   ├── login.html                      # 4. Đăng nhập (dùng chung) — SV1
│   ├── student-dashboard.html          # 5. Dashboard sinh viên — SV1
│   ├── student-campaign-sim.html       # 6. Studio 4P — SV1
│   ├── student-journey.html            # 7. Customer Journey — SV1
│   ├── student-segment.html            # 8. Bản đồ phân khúc — SV1
│   ├── student-exercise.html           # 9. Bài tập thực hành — SV1
│   ├── teacher-dashboard.html          # 10. Dashboard giảng viên — SV2
│   ├── teacher-campaign-manage.html    # 11. Quản lý chiến dịch & case study — SV2
│   ├── teacher-topic-manage.html       # 12. Quản lý lý thuyết — SV2
│   ├── teacher-exercise-build.html     # 13. Bài tập & chấm điểm — SV2
│   ├── teacher-analysis.html           # 14. Phân tích lớp học — SV2
│   ├── admin-dashboard.html            # 15. Giám sát hệ thống — SV3
│   ├── admin-user.html                 # 16. Quản lý người dùng — SV3
│   ├── admin-config.html               # 17. Kho case study & cấu hình — SV3
│   ├── 403.html                        # 18. Không có quyền truy cập — SV3
│   ├── 404.html                        # 19. Không tìm thấy trang — SV3
│   ├── register.html                   # 20. Đăng ký — SV3
│   ├── forgot-password.html            # 21. Quên mật khẩu 3 bước — SV3
│   ├── profile.html                    # 22. Hồ sơ của tôi — SV3
│   ├── settings.html                   # 23. Cài đặt (nền tối, màu nhấn, chuyển động) — SV3
│   └── notifications.html              # 24. Thông báo suy ra từ dữ liệu thật — SV3
├── css/
│   ├── style.css                  # Biến màu, layout, component mc-* — SV1
│   ├── responsive.css             # Breakpoint 1199 / 991 / 899 / 767 / 575px — SV1
│   ├── teacher.css                # Design system riêng khu giảng viên — SV2
│   ├── teacher-responsive.css     # Breakpoint khu giảng viên — SV2
│   ├── admin.css                  # Class riêng khu quản trị (mc-admin-*) — SV3
│   └── account.css                # Class riêng khu tài khoản dùng chung — SV3
├── js/
│   ├── api.js                     # Mock API (localStorage) + session — SV1
│   ├── constants.js               # Hằng số 4P, giai đoạn journey, trạng thái... — SV1
│   ├── main.js                    # Header/footer dùng chung, menu theo vai trò, toast — SV1 + SV3
│   ├── teacher-auth.js            # Cổng đăng nhập + guard vai trò cho 5 màn giảng viên — SV3 (tích hợp)
│   ├── teacher-api.js             # Mock API riêng khu giảng viên — SV2
│   ├── teacher-main.js            # Sidebar/topbar/modal/toast khu giảng viên — SV2
│   ├── teacher-seed-data.js       # Dữ liệu mẫu khu giảng viên — SV2
│   ├── admin-shared.js            # Helper khu quản trị (requireAdmin, barChart, paginate...) — SV3
│   ├── account-shared.js          # Tuỳ chọn giao diện, thông báo, subnav tài khoản — SV3
│   └── modules/                   # 23 file cho 24 màn hình (403 và 404 dùng chung status-page.js)
├── assets/data/
│   ├── seed.js                    # Dữ liệu mẫu dùng chung (users, topics, segments, campaigns, mktMixes, journeys, exercises, submissions) — SV1
│   └── teacher-db.json            # Dữ liệu mẫu khu giảng viên — SV2
├── db.json                        # Bản JSON của seed (tham khảo cho backend thật)
├── docs/                          # 15 tài liệu: screen-list, team-assignment, project-proposal,
│                                  # team-defect-report, trello-board.csv, ai-usage-report,
│                                  # sv2-*, sv3-*, mockup-outline*
└── design/
    ├── figma-link.txt             # Link Figma/Canva + video demo + tên 8 file OBS — SV1 cập nhật
    ├── mockup-board.html          # Bảng thiết kế Canva/Figma tương tác, đồng bộ theo app thật (SV1) — xuất PDF để đưa vào Canva
    ├── mockup-outline.md          # Đề cương bố cục 9 màn hình của SV1
    ├── mockup-outline-sv3.md      # Đề cương bố cục khu quản trị của SV3
    ├── mockups/                   # 23 ảnh mockup PNG (sơ đồ, desktop 1440, mobile 375, thành phần)
    └── screenshots/               # 14 ảnh chụp giao diện thật của khu quản trị + tài khoản
```

## 5. Màn hình (24 màn, đánh số theo trật tự luồng người dùng)

Thứ tự dưới đây khớp với `docs/screen-list.md` và với thứ tự thẻ trong `docs/trello-board.csv`: Khách → Sinh viên → Giảng viên → Quản trị viên → màn hình dùng chung.

| # | Màn hình | Đường dẫn | Quyền truy cập | Người làm |
|---|---|---|---|---|
| 1 | Trang chủ | `index.html` | Khách | SV1 |
| 2 | Case study (thư viện chiến dịch) | `pages/visitor-campaign-gallery.html` | Khách | SV1 |
| 3 | Mô phỏng 4P (xem trước) | `pages/visitor-sim-preview.html` | Khách | SV1 |
| 4 | Đăng nhập | `pages/login.html` | Dùng chung | SV1 |
| 5 | Dashboard sinh viên | `pages/student-dashboard.html` | Sinh viên (bắt buộc đăng nhập) | SV1 |
| 6 | Studio 4P (mô phỏng chiến dịch) | `pages/student-campaign-sim.html` | Sinh viên | SV1 |
| 7 | Customer Journey | `pages/student-journey.html` | Sinh viên | SV1 |
| 8 | Bản đồ phân khúc | `pages/student-segment.html` | Sinh viên | SV1 |
| 9 | Bài tập thực hành | `pages/student-exercise.html` | Sinh viên | SV1 |
| 10 | Dashboard giảng viên | `pages/teacher-dashboard.html` | Giảng viên (bắt buộc đăng nhập) | SV2 |
| 11 | Quản lý chiến dịch & Case study | `pages/teacher-campaign-manage.html` | Giảng viên | SV2 |
| 12 | Quản lý lý thuyết | `pages/teacher-topic-manage.html` | Giảng viên | SV2 |
| 13 | Bài tập & Chấm điểm | `pages/teacher-exercise-build.html` | Giảng viên | SV2 |
| 14 | Phân tích lớp học | `pages/teacher-analysis.html` | Giảng viên | SV2 |
| 15 | Giám sát hệ thống | `pages/admin-dashboard.html` | Quản trị viên (bắt buộc đăng nhập) | SV3 |
| 16 | Quản lý người dùng | `pages/admin-user.html` | Quản trị viên | SV3 |
| 17 | Kho case study & cấu hình | `pages/admin-config.html` | Quản trị viên | SV3 |
| 18 | Không có quyền truy cập | `pages/403.html` | Dùng chung | SV3 |
| 19 | Không tìm thấy trang | `pages/404.html` | Dùng chung | SV3 |
| 20 | Đăng ký | `pages/register.html` | Khách | SV3 |
| 21 | Quên mật khẩu | `pages/forgot-password.html` | Khách | SV3 |
| 22 | Hồ sơ của tôi | `pages/profile.html` | Mọi vai trò đã đăng nhập | SV3 |
| 23 | Cài đặt | `pages/settings.html` | Mọi vai trò đã đăng nhập | SV3 |
| 24 | Thông báo | `pages/notifications.html` | Mọi vai trò đã đăng nhập | SV3 |

Chi tiết chức năng và dữ liệu của từng màn hình xem tại [docs/screen-list.md](docs/screen-list.md).

## 6. Chức năng chính đã hoàn thành

**Khu khách & sinh viên (SV1)**

- **Khách:** trang chủ giới thiệu + thống kê + chiến dịch nổi bật; thư viện 6 case study dạng thẻ lật (mặt trước 4P – mặt sau insight), lọc theo ngành, tìm kiếm, trạng thái rỗng; xem trước mô phỏng 4P + hành trình 5 giai đoạn theo từng chiến dịch (đồng bộ `?campaign=`).
- **Đăng nhập:** validate email/mật khẩu, hiện/ẩn mật khẩu, thông báo lỗi, đăng nhập nhanh tài khoản demo, chuyển hướng theo `?redirect=`, chặn truy cập trang sinh viên khi chưa đăng nhập.
- **Dashboard sinh viên:** lời chào, 4 chỉ số (chiến dịch, bài tập, điểm trung bình, tiến độ), tiến độ theo chủ đề, mức thành thạo 4P, chiến dịch đã lưu.
- **Studio 4P:** chọn/tạo/sửa chiến dịch (hộp thoại có validate), làm lần lượt 4 nhánh Product – Price – Place – Promotion kèm hướng dẫn lý thuyết, đếm ký tự, lưu nháp, kiểm tra tối thiểu 20 ký tự, tổng kết 4P và nút "Hoàn thành chiến dịch" (chuyển trạng thái *Đang chạy*).
- **Customer Journey:** 5 giai đoạn (Nhận biết → Trung thành), thêm/sửa/xoá điểm chạm (touchpoint, cảm xúc, nhiệm vụ) qua hộp thoại có validate, thống kê theo chiến dịch.
- **Bản đồ phân khúc:** 5 bong bóng theo thị phần/độ tuổi/thu nhập, nhãn tự tránh chồng lấn, chọn bằng chuột hoặc bàn phím (Tab + Enter), tooltip, bảng chân dung khách hàng + case study liên quan.
- **Bài tập:** breadcrumb ngữ cảnh Dashboard › Bài tập › Bài #id (quay về Dashboard hoặc danh sách bằng liên kết), lọc theo trạng thái (Tất cả / Chưa làm / Đang chờ chấm / Đã chấm / Bị từ chối), làm bài theo danh sách câu hỏi của từng đề (4P, hành trình khách hàng, phân khúc thị trường, thương hiệu…; tối thiểu 30 ký tự/câu), xem điểm từng phần + nhận xét + đáp án tham khảo từ case study, nộp bài có hộp thoại xác nhận, làm lại khi bị từ chối.
- **Dùng chung:** header/footer đồng bộ, menu mobile, toast, nút đăng xuất; responsive tới 375px.

**Khu giảng viên (SV2)**

- **Dashboard giảng viên:** 4 chỉ số nhanh, danh sách bài nộp đang chờ chấm, chiến dịch & case study gần đây, nhóm lối tắt nghiệp vụ.
- **Quản lý chiến dịch & Case study:** thêm/sửa/xoá chiến dịch, tìm kiếm và lọc theo trạng thái, đánh dấu case study công khai, xem cấu trúc 4P đi kèm.
- **Quản lý lý thuyết:** thêm/sửa chủ đề theo chương, thời lượng, tóm tắt kiến thức trọng tâm, ví dụ thực tế; lọc bản nháp và đã xuất bản.
- **Bài tập & Chấm điểm:** tab soạn đề (khâu 4P trọng tâm, hạn nộp, thang điểm, trạng thái) và tab chấm bài nộp (điểm, nhận xét, đánh dấu đã chấm).
- **Phân tích lớp học:** điểm trung bình theo từng khâu 4P, nhận định khâu yếu kèm gợi ý giảng dạy, bảng mức nắm bài theo từng sinh viên.
- Chi tiết ở [docs/sv2-README.md](docs/sv2-README.md) và [docs/sv2-checklist.md](docs/sv2-checklist.md).

**Khu quản trị và các màn dùng chung (SV3)**

- **Giám sát hệ thống:** 4 chỉ số vận hành, hàng đợi cần xử lý, rà soát toàn vẹn dữ liệu (khoá ngoại mồ côi), 4 biểu đồ cột thuần CSS, hoạt động gần đây.
- **Quản lý người dùng:** tìm kiếm, lọc theo vai trò/trạng thái kèm số đếm, bảng sắp xếp và phân trang, thêm/sửa có validate, khoá–mở khoá, xoá có xác nhận, tự bảo vệ tài khoản đang đăng nhập, xuất JSON đã che mật khẩu.
- **Kho case study & cấu hình:** 3 tab điều hướng bằng chuột và bàn phím — kho case study có cột "độ đầy đủ" cảnh báo thiếu 4P/Journey, chuẩn hoá dữ liệu với 7 phép rà soát, cấu hình hệ thống và khôi phục dữ liệu gốc.
- **Đăng ký / Quên mật khẩu:** validate theo vai trò, luồng quên mật khẩu 3 bước có mã giả lập hết hạn 5 phút và thước đo độ mạnh mật khẩu.
- **Hồ sơ / Cài đặt / Thông báo:** sửa thông tin và đổi mật khẩu; tuỳ chọn Sáng–Tối–Theo hệ thống, 4 màu nhấn, giảm hiệu ứng chuyển động; thông báo suy ra từ dữ liệu thật theo vai trò kèm bộ lọc và đánh dấu đã đọc.
- **Tích hợp chéo:** menu theo vai trò trong `js/main.js` (`NAV_STUDENT`/`NAV_TEACHER`/`NAV_ADMIN`/`NAV_VISITOR`), điều hướng sau đăng nhập theo `ROLE_HOME`, cổng đăng nhập `js/teacher-auth.js` cho 5 màn giảng viên.
- Chi tiết ở [docs/sv3-README.md](docs/sv3-README.md), [docs/sv3-checklist.md](docs/sv3-checklist.md) và [docs/sv3-integration-report.md](docs/sv3-integration-report.md).

## 7. Quy trình làm việc nhóm

- Nhánh: `main` (bản ổn định) ← `dev` (tích hợp) ← `feature/<ten-tinh-nang>` (mỗi thành viên làm trên nhánh riêng).
- Commit theo [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `style:`, `docs:`, `chore:`.
- Mỗi thành viên mở Pull Request từ nhánh `feature/*` vào `dev`, nhờ thành viên khác review trước khi merge.
- Không commit thư mục/công cụ tạm, không commit dữ liệu cá nhân.

## 8. Tài liệu khác

- [docs/screen-list.md](docs/screen-list.md) — bảng kiểm kê 24 màn hình, đánh số theo trật tự luồng người dùng.
- [docs/team-assignment.md](docs/team-assignment.md) — phân công theo đề bài, trách nhiệm chéo, quy ước nhánh và thứ tự merge.
- [docs/project-proposal.md](docs/project-proposal.md) — đề xuất dự án và tiêu chí tự đánh giá theo trọng số đề bài.
- [docs/team-defect-report.md](docs/team-defect-report.md) — rà soát chéo giữa 3 nhánh: lỗi của từng thành viên, mức độ và trạng thái đã sửa.
- [docs/trello-board.csv](docs/trello-board.csv) — 38 thẻ Trello, nhập được trực tiếp vào Trello.
- [docs/ai-usage-report.md](docs/ai-usage-report.md) — khai báo minh bạch việc sử dụng AI (bản của SV1); bản của SV2 và SV3 ở `docs/sv2-ai-usage-report.md` và `docs/sv3-ai-usage-report.md`.
- [docs/sv2-README.md](docs/sv2-README.md) · [docs/sv3-README.md](docs/sv3-README.md) — thuyết minh riêng của từng khu vực.
- [docs/sv3-obs-video-outline.md](docs/sv3-obs-video-outline.md) — kịch bản video OBS theo 7 yếu tố bắt buộc của đề bài.
- [docs/sv2-obs-video-outline.md](docs/sv2-obs-video-outline.md) — kịch bản 5 video OBS khu giảng viên (`SV2-01…05`), kèm câu hỏi hội đồng hay hỏi.
- [design/mockup-outline.md](design/mockup-outline.md) · [design/mockup-outline-sv3.md](design/mockup-outline-sv3.md) — đề cương bố cục, màu sắc, chữ và trạng thái cho từng frame mockup.
- [design/mockup-board.html](design/mockup-board.html) — bảng thiết kế Canva/Figma tương tác của SV1, đồng bộ màu/nội dung theo app thật: tab Tổng quan (8 màn hình), Hệ thống (16 màu, chữ, nút, trạng thái), Wireframe, Mockup (desktop + mobile, bật Loading/Empty/Error) và Canva (mẫu link Figma); mở bằng Chrome bấm "In / Xuất PDF" để đưa slide vào Canva.
- [design/mockups/](design/mockups/) — bộ 23 ảnh mockup PNG xuất sẵn từ giao diện (sơ đồ luồng, 9 màn desktop 1440px + 6 dialog, 5 màn mobile 375px, bảng thành phần) — kéo thả vào Figma/Canva.
- [design/screenshots/](design/screenshots/) — ảnh chụp giao diện thật của khu quản trị, khu tài khoản và chế độ tối trên màn hình của SV1.
- [design/figma-link.txt](design/figma-link.txt) — nơi cập nhật link Figma/Canva, video demo và tên 8 file video OBS (`SV1-01-index.mp4` … `SV1-08-student-exercise.mp4`).

## 9. Việc còn lại của nhóm

**Cả nhóm**

- Quay video demo bằng OBS cho từng thành viên theo kịch bản ở `docs/sv3-obs-video-outline.md` (đủ 7 yếu tố bắt buộc).
- Nhập `docs/trello-board.csv` vào Trello của nhóm và gắn link vào `design/figma-link.txt`.
- Mỗi thành viên mở Pull Request từ nhánh `feature/*` vào `dev` và nhờ **thành viên khác** review trước khi merge — đề bài yêu cầu người review khác người viết.

**SV1**

- File Canva của SV1 đã có link trong `design/figma-link.txt`; cập nhật thêm ảnh/PDF nếu bảng thiết kế thay đổi.
- Quay 8 video demo (OBS) theo tên file trong `design/figma-link.txt`, upload và dán link vào `design/figma-link.txt`.
- Rà responsive toàn dự án sau khi khu giảng viên đã nạp `css/style.css`.

**SV2**

- ~~Gộp tầng dữ liệu~~ **Đã làm**: `js/teacher-api.js` viết lại theo hướng adapter trên kho chung `marcompass_db_v1` (hết lỗi B3). Luồng SV nộp → GV chấm → SV xem điểm → Admin thống kê đã chạy xuyên suốt; sidebar khu giảng viên đã thêm liên kết Hồ sơ / Thông báo / Cài đặt (hết lỗi B9).
- Kiểm thử đa trình duyệt (Chrome, Edge, Cốc Cốc) ở 375px và 1440px. SV3 đã đo trước cả 24 trang ở 375px trên Chrome: 23 trang không tràn ngang, riêng `pages/teacher-dashboard.html` tràn 378px và đã vá trong `css/teacher-responsive.css` (lỗi B10 của `docs/team-defect-report.md`); phần còn lại cần SV2 chạy trên Edge và Cốc Cốc.
- ~~Chế độ tối cho khu giảng viên~~ **Đã làm**: `js/teacher-auth.js` đọc `marcompass_prefs_v1` và áp `data-mc-theme` ngay trong `<head>`; `css/teacher.css` bổ sung bộ token tối (hết lỗi B11).

**SV3**

- Đo lại tỉ lệ tương phản từng cặp màu ở chế độ tối và cập nhật nhãn tự đánh giá trong trang Cài đặt.
- Đối chiếu bảng kiểm kê lần cuối sau khi SV2 gộp xong tầng dữ liệu.
