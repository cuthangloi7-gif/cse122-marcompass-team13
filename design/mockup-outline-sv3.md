# Đề cương vẽ mockup Figma/Canva — SV3 (Khu vực Quản trị viên)

Tài liệu này hướng dẫn SV3 vẽ mockup trên Figma (hoặc Canva) cho 5 màn hình Quản trị viên: `admin-dashboard`, `admin-user`, `admin-config`, `403`, `404`. Nội dung bám sát giao diện thật đang chạy trong repo để khi quay video OBS, mockup và trang web khớp nhau — cùng chuẩn với `design/mockup-outline.md` của SV1.

Ảnh chụp thật của các màn hình này nằm trong `design/screenshots/` (8 file: 4 màn × desktop 1440px và mobile 390px). Dùng ảnh làm reference khi vẽ, không chép ảnh vào mockup.

## 0. Chuẩn bị file thiết kế

- Tạo 1 file Figma tên `MarCompass-SV3-Mockup`, gồm 4 trang (pages):
  1. `00 · Luồng quản trị` — sơ đồ điều hướng khu vực admin.
  2. `01 · Desktop` — 5 frame (1440px rộng).
  3. `02 · Mobile` — 3 frame (390×844).
  4. `03 · Thành phần` — bộ component riêng của khu admin.
- Grid desktop: 12 cột, container giữa 1200px, lề trang 24px, gutter 24px. Mobile: 4 cột, lề 16px.
- Font: **Be Vietnam Pro** (Google Fonts). Cỡ gợi ý: H1 34–40 ExtraBold, H2 24–28 Bold, H3 17–19 Bold, body 14–15, phụ 12–13.
- Kế thừa nguyên bộ màu và bo góc của SV1 (xem bảng màu trong `design/mockup-outline.md`). Khu admin chỉ thêm các tông trạng thái sau:

| Vai trò | Mã màu | Dùng cho |
|---|---|---|
| Primary chart | `#4F46E5` | Cột biểu đồ vai trò / trạng thái duyệt |
| Gradient thương hiệu | `#4F46E5 → #7C3AED → #DB2777` | Cột biểu đồ ngành, thanh tiến độ |
| Success | `#10B981` | Cột "Đã duyệt", badge "Đang hoạt động" |
| Warning | `#D97706` | Hàng đợi chờ xử lý, badge "Chờ duyệt" |
| Danger | `#E11D48` | Badge "Bị khoá", cảnh báo dữ liệu mồ côi |
| Neutral | `#64748B` / nền `#F1F5F9` | Chip đếm 0, nhãn "Seed gốc" |

## 1. Trang 03 · Thành phần — frame 1440×1400

Vẽ 7 nhóm component dùng riêng khu admin (tất cả prefix `mc-`, khai báo trong `css/admin.css`):

1. **Hộp thoại (`dialog.mc-dialog`)** — 2 cỡ: `--sm` 420px (xác nhận) và `--lg` 720px (form). Cấu trúc: đầu (tiêu đề + nút đóng) / thân (form) / chân (2 nút, phải). Nền phủ `rgba(15,23,42,.55)`, thân bo 18px, nổi trên mọi nội dung.
2. **Bảng xếp trang (`mc-table` + `mc-pagination`)** — header chữ hoa 12px, dòng 56px, hover nền `#F8FAFC`. Cột sắp xếp được có mũi tên ↑↓ và trạng thái `aria-sort`. Phân trang: "Trang X / Y" giữa, nút Prev/Next + số trang bo tròn 10px, trang đang chọn nền gradient.
3. **Biểu đồ cột ngang (`mc-bar-*`)** — mỗi hàng: nhãn trái (150px) + đường ray (`#F1F5F9`, cao 12px, bo pill) + giá trị phải. Cột điền gradient theo tỉ lệ, animation width 0.6s.
4. **Ô người dùng (`mc-user-cell`)** — avatar tròn 40px nền gradient, 2 chữ cái đầu viết hoa + tên in đậm phía trên, email chữ thường xám phía dưới.
5. **Hàng đợi (`mc-queue`)** — danh sách 4–6 dòng, mỗi dòng: icon emoji trong ô 36px + mô tả + số đếm badge bên phải + nút "Xem".
6. **Dòng hoạt động (`mc-activity`)** — avatar nhỏ + "Ai · cái gì" đậm + dòng thời gian phụ xám nhạt.
7. **Badge trạng thái (`mc-status-*`)** — pill, chữ 12 SemiBold, 4 tông: success / warning / danger / neutral.

## 2. Trang 01 · Desktop

### Frame 1 — `admin-dashboard` (1440×2260)

Thứ tự khối từ trên xuống:

1. **Hero trang** — nhãn nhỏ "KHU VỰC QUẢN TRỊ VIÊN", H1 "Giám sát hệ thống", mô tả 1 dòng, phải có nút "Làm mới dữ liệu" (`mc-btn-outline`).
2. **Thanh điều hướng phụ (`mc-admin-subnav`)** — 3 pill: `Giám sát hệ thống` (đang chọn, viền indigo) · `Quản lý người dùng` · `Kho case study & cấu hình`.
3. **4 thẻ KPI (`mc-admin-grid`)** — Người dùng / Case study / Bài chờ chấm / Điểm trung bình. Mỗi thẻ: icon emoji, số lớn 32px, nhãn, dòng so sánh phụ.
4. **Hàng 2 cột** — trái: "Hàng đợi cần xử lý" (`mc-queue`, đếm bài chờ chấm + case chưa duyệt + user bị khoá); phải: "Rà soát toàn vẹn dữ liệu" — 5 dòng check, đạt nền xanh, lỗi nền hồng.
5. **4 biểu đồ cột (`mc-admin-grid--2`)** — Phân bố vai trò · Trạng thái case study · Trạng thái bài nộp · Case study theo ngành.
6. **Hoạt động gần đây** — 8 dòng `mc-activity`.
7. Footer chung của dự án (nền tối `#0F172A`).

### Frame 2 — `admin-user` (1440×1320)

1. Hero: H1 "Quản lý người dùng" + 2 nút "Xuất JSON" và "+ Thêm người dùng".
2. Subnav (tab 2 đang chọn).
3. Ô tìm kiếm nguyên chiều rộng + 2 nhóm chip lọc: theo vai trò (Tất cả 5 · Sinh viên 3 · Giảng viên 1 · Quản trị viên 1) và theo trạng thái (Mọi trạng thái 5 · Đang hoạt động 5 · Bị khoá 0) — số đếm nằm trong badge nhỏ.
4. Chọn "Số dòng mỗi trang" (5/8/12/20) + dòng "Tìm thấy N người dùng".
5. Bảng 5 cột: Người dùng (avatar) · Vai trò · Lớp/MSSV · Cập nhật · Tác vụ. Hai nút icon ở cột Tác vụ: khoá/mở khoá và xoá.
6. Phân trang + "Tổng cộng N bản ghi".
7. **Vẽ thêm frame lồng**: hộp thoại "Thêm người dùng" (`--lg`) với các trường hiện theo vai trò — sinh viên có MSSV + lớp, giảng viên có lớp phụ trách; kèm dòng lỗi đỏ dưới trường sai.

### Frame 3 — `admin-config` (1440×1550)

1. Hero: H1 "Kho case study & cấu hình".
2. Subnav (tab 3 đang chọn) + **3 tab nội dung** (`role="tablist"`): `Kho case study` · `Chuẩn hoá dữ liệu` · `Cấu hình hệ thống`.
3. Tab 1: tìm kiếm + lọc ngành + lọc trạng thái duyệt, bảng case study có cột **"Độ đầy đủ"** — 2 chỉ báo nhỏ 4P và Journey, thiếu thì hồng. Nút bật/tắt công khai dạng switch.
4. Tab 2: 7 phép rà soát liệt kê dạng check-list + nút "Chuẩn hoá tự động".
5. Tab 3: bảng tham số nền tảng, dung lượng kho (KB), 2 nút "Xuất toàn bộ JSON" và "Khôi phục dữ liệu gốc".

### Frame 4 — `403` và Frame 5 — `404` (1440×1200)

Cả hai dùng bố cục giữa trang (`mc-status-page`): mã lớn 96px gradient (`#0F172A`), H2 tiêu đề, đoạn giải thích, cụm nút điều hướng **thay đổi theo vai trò người đang đăng nhập** — khách: "Về trang chủ" + "Đăng nhập"; sinh viên: "Dashboard sinh viên"; giảng viên: "Dashboard giảng viên"; quản trị: "Dashboard quản trị". Vẽ 2 biến thể nút cho 403 (khách vs admin) để thuyết minh trong video.

## 3. Trang 02 · Mobile (390×844)

Điểm khác biệt cần vẽ rõ (đã kiểm chứng bằng ảnh chụp thật ở `design/screenshots/*-mobile.png`):

- Hero đơn cột, nút CTA xuống dưới chữ, cụm nút action xuống dòng.
- Subnav: pill tự ngắt dòng, căn trái.
- Bảng người dùng / bảng case study giữ nguyên kích thước tối thiểu và **cuộn ngang trong wrapper của chính nó** — trang không tràn ngang (đã đo `scrollWidth = 375` tại viewport 390px). Vẽ mũi tên cuộn mờ ở mép phải bảng để nói rõ hành vi này.
- Lưới KPI 4 → 1 cột; lưới biểu đồ 2 → 1 cột.
- Hộp thoại chiếm ~92% chiều rộng, chân nút stacking dọc.

## 4. Luồng người dùng (page `00`)

Sơ đồ 6 node, mũi tên liền:

`Đăng nhập admin@e.tlu.edu.vn` → `admin-dashboard` → chọn tab subnav → `admin-user` (thêm/sửa/khoá/xoá) → `admin-config` (duyệt case study, chuẩn hoá, khôi phục) → `Đăng xuất`.

Nhánh lỗi vẽ rời: `Vai trò khác truy cập trang admin` → `403.html` · `Đường dẫn không tồn tại` → `404.html` · `Chưa đăng nhập vào trang admin` → `login.html?redirect=...`.

## 5. Checklist trước khi export

- [ ] Tên frame trùng khít tên file HTML thật (`admin-dashboard.html`, …) để lúc quay OBS đối chiếu nhanh.
- [ ] Mọi số liệu trên mockup lấy từ `assets/data/seed.js` (5 người dùng, 6 case study, 3 phân khúc…) — không bịa số.
- [ ] Dùng emoji làm icon đúng như code, không gắn bộ icon ngoài.
- [ ] Export PNG 2x, đặt vào `design/figma/` rồi dán link vào `design/figma-link.txt`.
