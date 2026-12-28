# Danh sách màn hình — MarCompass (Nhóm 13)

Cập nhật: 22/12/2026 · Đủ 24 màn hình của cả 3 thành viên, đánh số theo trật tự luồng người dùng: Khách → Sinh viên → Giảng viên → Quản trị viên → màn hình dùng chung

## 1. Màn hình trong phạm vi SV1

| # | Màn hình | File | Vai trò | Trạng thái | Chức năng chính | Dữ liệu dùng |
|---|---|---|---|---|---|---|
| 1 | Trang chủ | `index.html` | Khách | Hoàn thành | Hero giới thiệu, 4 số liệu thống kê, quy trình 4 bước, chiến dịch nổi bật, CTA đăng nhập/khám phá | `campaigns`, `segments`, `mktMixes` |
| 2 | Case study (Thư viện chiến dịch) | `pages/visitor-campaign-gallery.html` | Khách | Hoàn thành | 6 thẻ lật (mặt trước tóm tắt 4P, mặt sau insight & kết quả), lọc theo ngành, tìm theo tên/thương hiệu/từ khoá, đếm kết quả, trạng thái rỗng + nút xoá bộ lọc | `campaigns`, `mktMixes` |
| 3 | Mô phỏng 4P (xem trước) | `pages/visitor-sim-preview.html` | Khách | Hoàn thành | Chọn chiến dịch công khai, xem 4 thẻ P + 5 giai đoạn hành trình mẫu, đồng bộ `?campaign=` | `campaigns`, `mktMixes`, `journeys`, `segments` |
| 4 | Đăng nhập | `pages/login.html` | Dùng chung | Hoàn thành | Validate email/mật khẩu, hiện–ẩn mật khẩu, báo lỗi sai thông tin, đăng nhập nhanh tài khoản demo, điều hướng theo `?redirect=`, chặn khi đã đăng nhập | `users`, session |
| 5 | Dashboard sinh viên | `pages/student-dashboard.html` | Sinh viên | Hoàn thành | Lời chào theo tên, 4 chỉ số (chiến dịch, bài tập đã nộp, điểm trung bình, tiến độ), tiến độ 5 chủ đề, mức thành thạo 4P, danh sách chiến dịch đã lưu | `campaigns`, `mktMixes`, `topics`, `exercises`, `submissions`, `journeys` |
| 6 | Studio 4P | `pages/student-campaign-sim.html` | Sinh viên | Hoàn thành | Danh sách chiến dịch của tôi (tiến độ 4 nhánh), tạo/sửa thông tin chiến dịch qua hộp thoại, trình hướng dẫn 4 bước Product–Price–Place–Promotion, lưu nháp, kiểm tra tối thiểu 20 ký tự/nhánh, tổng kết 4P, hoàn thành chiến dịch | `campaigns`, `mktMixes`, `segments` |
| 7 | Customer Journey | `pages/student-journey.html` | Sinh viên | Hoàn thành | Bảng 5 giai đoạn (Nhận biết → Trung thành), thêm/sửa/xoá điểm chạm (tên, cảm xúc, nhiệm vụ) qua hộp thoại có validate và hộp thoại xác nhận xoá, đồng bộ `?campaign=` | `campaigns`, `journeys` |
| 8 | Bản đồ phân khúc | `pages/student-segment.html` | Sinh viên | Hoàn thành | 5 bong bóng định vị (kích thước theo thị phần), nhãn tự tránh chồng lấn, chọn bằng chuột/phím, tooltip, bảng chân dung (nhân khẩu, nhu cầu, nỗi đau, hành vi, kênh tiếp cận, case study liên quan) | `segments`, `campaigns` |
| 9 | Bài tập thực hành | `pages/student-exercise.html` | Sinh viên | Hoàn thành | Breadcrumb ngữ cảnh tĩnh Dashboard › Bài tập › Bài #id (`aria-current` đổi theo bài đang mở, bấm Dashboard/Bài tập để quay lại), bộ lọc theo trạng thái kèm số lượng, chi tiết bài tập theo trạng thái: chưa làm (form sinh theo `questions` của đề — 4P, hành trình khách hàng, phân khúc thị trường, thương hiệu…, thiếu `questions` thì mặc định 4P), đang chờ chấm (bài đã nộp), đã chấm (điểm từng phần, nhận xét, đáp án tham khảo 4P/Journey/Phân khúc), bị từ chối (làm lại); validate 30 ký tự/câu, hộp thoại xác nhận nộp | `exercises`, `submissions`, `campaigns`, `mktMixes`, `topics`, `segments`, `journeys` |

## 2. Quy ước đặt tên & cấu trúc chung

- Mỗi trang HTML chỉ chứa khung `#mc-header`, `#mc-footer` và vùng nội dung; logic nằm ở `js/modules/<tên>.js` tương ứng. Quy ước này áp dụng cho màn hình của SV1 và SV3; khu giảng viên của SV2 dùng bố cục riêng, xem ghi chú ở mục 3.
- Trang sinh viên gọi `initLayout({ active, requireAuth: true })` — tự chuyển về `login.html?redirect=...` nếu chưa đăng nhập.
- Thành phần giao diện dùng tiền tố `mc-` (tránh đụng độ Bootstrap), hộp thoại dùng `<dialog>` native + validate tự viết.
- Breakpoint responsive: 1199px, 991px, 899px, 767px, 575px (đã kiểm tra tới 375px không tràn ngang).

## 3. Màn hình trong phạm vi SV2 (Giảng viên)

| # | Màn hình | File | Vai trò | Trạng thái | Chức năng chính | Dữ liệu dùng |
|---|---|---|---|---|---|---|
| 10 | Dashboard giảng viên | `pages/teacher-dashboard.html` | Giảng viên | Hoàn thành | 4 chỉ số nhanh, danh sách bài nộp đang chờ chấm, chiến dịch & case study gần đây, nhóm lối tắt nghiệp vụ | `users`, `campaigns`, `topics`, `exercises`, `submissions` |
| 11 | Quản lý chiến dịch & Case study | `pages/teacher-campaign-manage.html` | Giảng viên | Hoàn thành | Thêm/sửa/xoá chiến dịch, tìm kiếm và lọc theo trạng thái, đánh dấu case study công khai, xem cấu trúc 4P đi kèm | `campaigns`, `mktMixes` |
| 12 | Quản lý lý thuyết | `pages/teacher-topic-manage.html` | Giảng viên | Hoàn thành | Thêm/sửa chủ đề theo chương, thời lượng, tóm tắt kiến thức, ví dụ thực tế; lọc bản nháp và đã xuất bản | `topics` |
| 13 | Bài tập & Chấm điểm | `pages/teacher-exercise-build.html` | Giảng viên | Hoàn thành | Hai tab: soạn đề (khâu 4P trọng tâm, hạn nộp, thang điểm, trạng thái) và chấm bài nộp (điểm, nhận xét, đánh dấu đã chấm) | `exercises`, `submissions` |
| 14 | Phân tích lớp học | `pages/teacher-analysis.html` | Giảng viên | Hoàn thành | Điểm trung bình theo từng khâu 4P, nhận định khâu yếu kèm gợi ý giảng dạy, bảng mức nắm bài theo từng sinh viên | `users`, `exercises`, `submissions` |

> **Vì sao khu giảng viên lệch quy ước mục 2:** nhánh `feature/sv2-giang-vien` rẽ thẳng từ commit khởi tạo `1c463eb` chứ không rẽ từ `dev`, nên không kế thừa `css/style.css` và `js/api.js` của SV1. SV2 vì thế dựng tầng dữ liệu riêng `js/teacher-api.js` + `js/teacher-seed-data.js` (khoá `marcompass_sv2_db_v1`) và bố cục riêng `aside.sidebar` + `header.topbar` của `css/teacher.css`. Đây là nguyên nhân gốc của hai lỗi B2 và B3 trong `docs/team-defect-report.md`.
>
> **Đợt tích hợp 22/12/2026 đã bổ sung cho cả 5 màn:** cổng đăng nhập `js/teacher-auth.js` đọc chung phiên `marcompass_session_v1` và danh sách `users` của `marcompass_db_v1` (khách bị đưa về `login.html?redirect=`, sai vai trò bị đưa về `403.html`); nạp `css/style.css`, font Be Vietnam Pro, favicon, meta description và `<noscript>`; `<h1>` tĩnh trong HTML; modal đóng bằng Escape có focus-trap và trả focus; toast có `role="status"` + `aria-live`; sidebar hiện đúng tên giảng viên đang đăng nhập và có nút Đăng xuất. Chủ ý **không** nạp Bootstrap vào khu này vì `.modal { display:none }` và `.toast { opacity:0 }` của Bootstrap làm hỏng modal/toast mà `teacher.css` không định nghĩa lại.
>
> **Đợt rà responsive 22/12:** đo cả 24 trang bằng iframe 375px trên server cục bộ (`py -m http.server`) sau khi dữ liệu đã nạp xong — 23 trang không tràn ngang, riêng `teacher-dashboard.html` tràn 378px vì `.main-area` là flex item có `min-width: auto` trong khi bảng đặt `min-width: 680px`. Đã vá trong `css/teacher-responsive.css` bằng `.main-area, .page-content, .card { min-width: 0 }`; đo lại còn `scrollWidth = 360` và bảng cuộn bên trong `.table-wrap`. Chi tiết ở lỗi B10 của `docs/team-defect-report.md`.
>
> **Chế độ tối chưa áp dụng cho khu giảng viên:** đo với `marcompass_prefs_v1 = { theme: "dark" }`, khu SV1 và SV3 đổi nền đúng (`data-mc-theme="dark"`, nền `rgb(10,15,26)`) nhưng 5 trang giảng viên vẫn sáng (`data-bs-theme="light"`, nền `rgb(244,246,250)`) vì không nạp `js/main.js` và `css/teacher.css` có hệ token `--surface: #ffffff` riêng. Ghi nhận là lỗi B11 của `docs/team-defect-report.md`, thuộc SV2 chủ trì sửa.
>
> Dữ liệu mẫu đã có sẵn tài khoản giảng viên (`dung.pham@e.tlu.edu.vn`) và quản trị viên (`admin@e.tlu.edu.vn`), mật khẩu `123456`.

## 4. Màn hình trong phạm vi SV3 (Quản trị viên + tích hợp)

| # | Màn hình | File | Vai trò | Trạng thái | Chức năng chính | Dữ liệu dùng |
|---|---|---|---|---|---|---|
| 15 | Giám sát hệ thống | `pages/admin-dashboard.html` | Quản trị viên | Hoàn thành | 4 chỉ số vận hành (người dùng, case study, bài chờ chấm, điểm trung bình), hàng đợi cần xử lý, rà soát toàn vẹn dữ liệu (khoá ngoại mồ côi), 4 biểu đồ cột thuần CSS (vai trò / trạng thái case study / trạng thái bài nộp / ngành), hoạt động gần đây, nút làm mới | `users`, `campaigns`, `exercises`, `submissions`, `segments`, `topics`, `courses`, `mktMixes`, `journeys` |
| 16 | Quản lý người dùng | `pages/admin-user.html` | Quản trị viên | Hoàn thành | Tìm kiếm (tên/email/MSSV/lớp), lọc theo vai trò và trạng thái kèm số đếm, bảng sắp xếp 4 cột, phân trang 5–8–12–20 dòng, thêm/sửa qua hộp thoại có validate (email duy nhất, mật khẩu ≥ 6 ký tự, trường theo vai trò), khoá/mở khoá có xác nhận, xoá có xác nhận, tự bảo vệ tài khoản đang đăng nhập, xuất JSON đã che mật khẩu | `users` |
| 17 | Kho case study & cấu hình | `pages/admin-config.html` | Quản trị viên | Hoàn thành | 3 tab điều hướng bằng chuột và phím: (1) kho case study — tìm kiếm, lọc theo ngành và trạng thái duyệt, thêm/sửa/xoá, bật–tắt công khai, cột “độ đầy đủ” cảnh báo thiếu 4P hoặc Journey; (2) chuẩn hoá dữ liệu — 7 phép rà soát và nút chuẩn hoá tự động trường `status`; (3) cấu hình hệ thống — tham số nền tảng, dung lượng kho, xuất toàn bộ JSON, khôi phục dữ liệu gốc qua `resetDb()` | `campaigns`, `segments`, `mktMixes`, `journeys`, `exercises`, `submissions`, `users`, `topics`, `courses` |
| 18 | Không có quyền truy cập | `pages/403.html` | Dùng chung | Hoàn thành | Trang trạng thái 403, nút điều hướng theo vai trò người đang đăng nhập | session |
| 19 | Không tìm thấy trang | `pages/404.html` | Dùng chung | Hoàn thành | Trang trạng thái 404, hiển thị đường dẫn đã yêu cầu | — |

### Tích hợp dùng chung do SV3 thực hiện

| File | Thay đổi | Lý do |
|---|---|---|
| `js/main.js` | Thêm `NAV_TEACHER`, `NAV_ADMIN`, `ROLE_HOME` và hàm `navForRole(user, isStudentPage)`; nút “Vào Dashboard” trên header trỏ đúng trang theo vai trò | Trước đó header chỉ phân biệt khách/sinh viên nên giảng viên và quản trị viên đăng nhập vẫn thấy menu khách. Đây là trách nhiệm chéo “tích hợp bố cục, điều hướng” của SV3 |
| `css/admin.css` | Tệp mới, 60 quy tắc, chỉ chứa class dùng riêng khu vực quản trị (`.mc-dialog` nền, `.mc-admin-*`, `.mc-bar-*`, `.mc-queue-*`, `.mc-pagination`, `.mc-status-*`) | Theo tiền lệ `css/teacher.css` của SV2: không sửa `css/style.css` 3983 dòng của SV1 để tránh xung đột khi merge |
| `js/admin-shared.js` | Tệp mới: `requireAdmin()`, nhãn vai trò/trạng thái, `barChart()`, `paginate()`, `confirmDialog()` trả về Promise, `validateForm()`, `stateBlock()` | Không sửa `js/api.js` của SV1; toàn bộ thao tác dữ liệu vẫn qua `list/get/create/update/remove` |

> Khu vực quản trị chỉ truy cập được bằng tài khoản `admin@e.tlu.edu.vn` (mật khẩu `123456`). Vai trò khác bị chuyển hướng sang `pages/403.html`.


## 5. Màn hình dùng chung do SV3 bổ sung (mục "Màn hình dùng chung" của đề bài)

Đề bài liệt kê `index.html, login.html, register.html, forgot-password.html, profile.html, settings.html, notifications.html, 403.html, 404.html (xem xét trong bảng kiểm kê)`. SV1 đã làm `index.html` và `login.html`, SV3 đã làm `403.html`/`404.html`; năm màn còn lại được bổ sung đợt này để nghiệp vụ chạy từ đầu đến cuối và điều hướng không đứt.

| # | Màn hình | File | Vai trò | Trạng thái | Chức năng chính | Dữ liệu dùng |
|---|---|---|---|---|---|---|
| 20 | Đăng ký | `pages/register.html` | Khách | Hoàn thành | Validate họ tên ≥ 4 ký tự, email đúng định dạng và chưa tồn tại, mật khẩu ≥ 6 và nhập lại khớp, MSSV 8–12 chữ số và chưa trùng, lớp bắt buộc với sinh viên; chọn vai trò tự ẩn/hiện trường riêng; chặn submit khi đang gửi; trạng thái thành công kèm nút tới trang đăng nhập | `users` |
| 21 | Quên mật khẩu | `pages/forgot-password.html` | Khách | Hoàn thành | Luồng 3 bước có thanh tiến trình: nhập email (báo lỗi nếu không có trong kho) → nhận mã giả lập 6 số hiển thị tại chỗ, hết hạn 5 phút, gửi lại được → đặt mật khẩu mới có thước đo độ mạnh 5 mức; ghi ngược `password` vào `users` | `users` |
| 22 | Hồ sơ của tôi | `pages/profile.html` | Dùng chung | Hoàn thành | Thẻ danh tính đọc từ phiên đăng nhập, bảng thông tin theo vai trò, sửa họ tên/MSSV/lớp hoặc bộ môn/lớp phụ trách, đổi mật khẩu có kiểm tra mật khẩu hiện tại, mục hoạt động tổng hợp chiến dịch tự tạo và bài đã nộp, điều hướng "Về Dashboard" đúng vai trò | `users`, `campaigns`, `submissions`, `exercises` |
| 23 | Cài đặt | `pages/settings.html` | Dùng chung | Hoàn thành | Ba nhóm tuỳ chọn lưu trong `marcompass_prefs_v1`: chế độ Sáng/Tối/Theo hệ thống, bốn màu nhấn đổi token `--mc-primary` + gradient, hiệu ứng chuyển động đầy đủ/giảm thiểu; bật tắt bản tin tóm tắt; bảng liệt kê dung lượng từng khoá localStorage; checklist khả năng tiếp cận | session, `localStorage` |
| 24 | Thông báo | `pages/notifications.html` | Dùng chung | Hoàn thành | Danh sách **suy ra từ dữ liệu thật** theo vai trò (bài đã chấm/còn chờ/bị từ chối, chiến dịch nháp, bài sắp đến hạn, case chờ duyệt, tài khoản bị khoá, bản ghi thiếu `status`), 5 chip lọc kèm số đếm, đánh dấu từng cái hoặc tất cả đã đọc lưu vào `marcompass_read_notif_v1`, trạng thái rỗng và lỗi có nút thử lại | `users`, `campaigns`, `exercises`, `submissions`, `courses` |

### Thay đổi tích hợp đợt này

| File | Thay đổi | Lý do |
|---|---|---|
| `js/main.js` | Gọi `applyPrefs()` và `paintNotifBadge(user)` trong `initLayout`; biến chip tên người dùng thành liên kết tới `profile.html`; thêm chuông thông báo có huy hiệu số chưa đọc; thêm cột "Tài khoản" ở footer | Năm màn dùng chung phải tới được từ mọi trang; tuỳ chọn giao diện cần áp dụng toàn dự án chứ không riêng trang của SV3 |
| `pages/login.html` | Thêm dòng liên kết "Đăng ký" và "Quên mật khẩu" dưới form | Khách không có tài khoản từng bị kẹt ở trang đăng nhập |
| `js/account-shared.js` | Tệp mới: lưu/đọc tuỳ chọn, sinh CSS theme động, dựng danh sách thông báo, subnav khu tài khoản | Không sửa `css/style.css` của SV1; theme nạp qua `<style id="mc-theme-style">` nên có tác dụng trên mọi trang đã dùng `main.js` |
| `css/account.css` | Tệp mới: bố cục đăng ký/hồ sơ/cài đặt/thông báo, bước tiến trình, chuông và huy hiệu, skeleton riêng | Theo tiền lệ `css/admin.css`, tránh xung đột khi merge |

### Ảnh chụp kiểm chứng

`design/screenshots/`: `sv3-register-desktop.png`, `sv3-profile-desktop.png`, `sv3-settings-desktop.png` (teal), `sv3-notifications-desktop.png`, `sv3-settings-mobile.png`, và `sv3-student-dashboard-dark.png` — ảnh cuối chứng minh chế độ tối áp dụng cả trên màn hình của SV1.

> **Cập nhật 23/12:** lỗi B2/B3 đã được xử lý ở tầng adapter — `js/teacher-api.js` giờ dùng chung kho `marcompass_db_v1` và `js/teacher-auth.js` áp theme từ `marcompass_prefs_v1`; bố cục `css/teacher.css` vẫn giữ riêng theo thiết kế SV2 nhưng đã có bộ token chế độ tối. Chi tiết: mục B trong `docs/team-defect-report.md`.
