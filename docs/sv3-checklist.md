# Checklist hoàn thành — phần SV3

> Đối chiếu theo “Định nghĩa hoàn thành” từng màn hình trong đề tài BTL-13 và theo trọng số chấm điểm.
> Đánh dấu: ✅ đã xong · 🟡 đang làm · ⬜ chưa làm

## 1. Theo từng màn hình

### `admin-dashboard.html` — Giám sát hệ thống

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| HTML ngữ nghĩa, khung `#mc-header` / `main` / `#mc-footer` | ✅ | `section`, `h1`–`h2`, `aria-labelledby` cho từng panel |
| CSS đầy đủ + responsive | ✅ | `css/admin.css`, kiểm tra ở 489px không tràn ngang |
| JS tương tác | ✅ | `js/modules/admin-dashboard.js`, nút *Làm mới* |
| Dữ liệu qua mock API | ✅ | `list()` trên 9 nhóm dữ liệu, `Promise.all` |
| Trạng thái đang tải / rỗng / lỗi | ✅ | Skeleton, `mc-inline-empty`, `errorState()` + nút thử lại |
| Accessibility cơ bản | ✅ | `aria-live="polite"`, tiêu đề panel, icon có `aria-hidden` |
| Mockup Figma/Canva | ⬜ | **Cần làm** — cập nhật link vào `design/figma-link.txt` |
| Video OBS `SV3-01-admin-dashboard.mp4` | ⬜ | **Cần làm** — đủ 7 yếu tố bắt buộc |
| PR được review và merge vào `dev` | 🟡 | Nhánh SV3 không mở PR riêng vì công việc đã nằm trên `dev` qua các commit tích hợp; bù lại review chéo của SV3 cho PR #4 (SV2) và PR #5 (SV1) được ghi đầy đủ trong message của merge commit `bd9ee71` và `7e5821b`, cả hai PR đã **Merged** ngày 23/12 |

### `admin-user.html` — Quản lý người dùng

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Create | ✅ | Hộp thoại thêm, `id`/`createdAt`/`updatedAt` tự sinh |
| Read | ✅ | Bảng + tìm kiếm + lọc vai trò/trạng thái + sắp xếp + phân trang |
| Update | ✅ | Hộp thoại sửa, tự bảo vệ vai trò của chính mình |
| Delete | ✅ | Hộp thoại xác nhận, tự bảo vệ tài khoản đang đăng nhập |
| Validate biểu mẫu | ✅ | Tên ≥ 2 ký tự, email hợp lệ + duy nhất, mật khẩu ≥ 6 ký tự, MSSV 6–12 chữ số |
| Khoá / mở khoá tài khoản | ✅ | Trạng thái `locked`, chip đếm cập nhật |
| Trạng thái đang tải / rỗng / lỗi / vô hiệu hoá | ✅ | Nút của chính mình bị `disabled` |
| Accessibility | ✅ | `caption` ẩn, `scope`, `aria-sort`, `aria-label` cho nút icon |
| Mockup Figma/Canva | ⬜ | **Cần làm** |
| Video OBS `SV3-02-admin-user.mp4` | ⬜ | **Cần làm** |
| PR được review và merge | ⬜ | |

### `admin-config.html` — Kho case study & cấu hình

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Create / Update / Delete case study | ✅ | Đủ trường: tên, thương hiệu, ngành, icon, phân khúc, trạng thái, tóm tắt |
| Duyệt công khai | ✅ | Bật–tắt `isPublic`, ảnh hưởng thư viện trang khách |
| Chuẩn hoá dữ liệu | ✅ | 7 phép rà soát + nút chuẩn hoá tự động trường `status` |
| Cấu hình hệ thống | ✅ | Tham số nền tảng, dung lượng kho, xuất JSON, `resetDb()` |
| Điều hướng tab bằng bàn phím | ✅ | `role="tablist"`, phím ← →, `aria-selected`, `tabIndex` |
| Trạng thái đang tải / rỗng / lỗi | ✅ | |
| Mockup Figma/Canva | ⬜ | **Cần làm** |
| Video OBS `SV3-03-admin-config.mp4` | ⬜ | **Cần làm** |
| PR được review và merge | ⬜ | |

### `403.html` + `404.html`

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Trang trạng thái dùng `mc-state` | ✅ | |
| Điều hướng theo vai trò | ✅ | Sinh nút theo người đang đăng nhập |
| Chặn truy cập trái quyền | ✅ | `requireAdmin()` chuyển hướng sang 403 |

## 2. Tích hợp & nhất quán toàn dự án (trách nhiệm chéo)

| Hạng mục | Trạng thái | Ghi chú |
|---|---|---|
| Điều hướng theo vai trò trong `js/main.js` | ✅ | Thêm `NAV_TEACHER`, `NAV_ADMIN`, `navForRole()`, `ROLE_HOME` |
| Không phá vỡ màn hình SV1 | ✅ | Trang sinh viên và trang khách đã kiểm tra lại, không lỗi console |
| Không sửa `js/api.js` / `css/style.css` / `seed.js` | ✅ | Giảm xung đột khi merge |
| Cùng design system `mc-*`, cùng Bootstrap 6, cùng font | ✅ | |
| Cập nhật `docs/screen-list.md` | ✅ | Thêm mục 4 với 5 màn hình và bảng tích hợp |
| Khai báo sử dụng AI | ✅ | `docs/sv3-ai-usage-report.md` |
| Rà soát responsive 375–1440px trên cả 5 màn hình | ✅ | Chụp ảnh thật ở 1440px và 390px (`design/screenshots/`). Đã sửa 2 lỗi phát hiện qua ảnh: cột biểu đồ không hiển thị (`display: block`) và `visually-hidden` làm tràn trang — sau khi sửa đo `scrollWidth = 375` tại viewport 390px, bảng cuộn ngang trong wrapper của nó |
| Đảm nhiệm phát hành `dev` → `main` | ✅ | Merge `dev` → `main` ngày 23/12 ngay sau khi PR #4 và #5 merge; đóng gói lại `dist/` và phát hành lại link demo công khai cùng ngày |

## 3. Theo trọng số chấm điểm

| Trọng số | Tiêu chí | Phần SV3 cần làm |
|---|---|---|
| 30% | Nghiệp vụ đầy đủ + chất lượng frontend | ✅ Đã đủ C/R/U/D cho 2 màn hình và R cho dashboard. Cần rà soát lại chính tả và khoảng cách giao diện |
| 25% | Truyền đạt kiến thức trực quan | 🟡 Biểu đồ cột, bảng rà soát, hàng đợi đã có. Đã có đề cương vẽ mockup (`design/mockup-outline-sv3.md`) và ảnh chụp thật làm reference (`design/screenshots/`) — còn thiếu file Figma/Canva thật |
| 30% | Video OBS giảng giải + **làm lại được theo yêu cầu** | ⬜ **Quan trọng nhất và chưa làm.** Phải tự tay làm lại được từng thao tác, không dùng AI |
| 15% | Git/GitHub + Trello + khai báo AI | 🟡 Git và khai báo AI đã có. Cần dựng bảng Trello |

## 4. Việc ưu tiên từ nay đến thứ Bảy 27/12

| Ngày | Việc |
|---|---|
| **Hôm nay 22/12** | Push nhánh, mở PR, dựng bảng Trello, vẽ mockup 3 màn hình quản trị |
| **23/12** | Hoàn thiện mockup Figma/Canva, cập nhật `design/figma-link.txt`, tự đọc lại toàn bộ mã và ghi chú những chỗ chưa hiểu |
| **24/12** | Quay `SV3-01-admin-dashboard.mp4` và `SV3-02-admin-user.mp4`; **tập làm lại tay không** mỗi màn hình ít nhất 2 lần |
| **25/12** | Quay `SV3-03-admin-config.mp4`; review PR của SV1 và SV2 |
| **26/12** | Rà soát responsive 375px + accessibility, sửa lỗi phát sinh, tập trả lời vấn đáp, merge `dev` → `main` |
| **27/12** | Hoàn thiện tài liệu, kiểm tra link trong README, đối chiếu chuỗi phê duyệt: ngữ cảnh → vấn đề → mục tiêu → vai trò → màn hình → bản mô phỏng → công việc → nhánh → commit → PR → video → làm lại được → sản phẩm |
