# MarCompass — Hệ thống hỗ trợ giảng dạy và học tập môn Marketing

> Bài tập lớn BTL-13 · Học phần CSE122 – Phát triển ứng dụng Web cơ bản · Nhóm 13

MarCompass là nền tảng web mô phỏng quá trình học Marketing thực hành cho sinh viên: khám phá case study 4P, xây dựng chiến dịch Marketing Mix (4P) theo từng nhánh, thiết kế Customer Journey 5 giai đoạn, phân tích bản đồ định vị phân khúc và làm – nộp bài tập có chấm điểm.

## 1. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Giao diện | HTML5, CSS thuần (design system `mc-*` trong `css/style.css`, `css/responsive.css`), Bootstrap 6.0.0-alpha.2 (CDN), Google Fonts *Be Vietnam Pro* |
| Logic | JavaScript ES Modules (không dùng framework, không cần build) |
| Dữ liệu | Mock API trong `js/api.js` — lưu bằng `localStorage` (`marcompass_db_v1`, `marcompass_session_v1`), dữ liệu mẫu trong `assets/data/seed.js` |
| Biểu mẫu / hộp thoại | Native `<dialog>` + form validation tự viết, toast thông báo |

## 2. Chạy thử dự án

Dự án dùng ES Modules nên cần chạy qua HTTP server (không mở trực tiếp `file://`):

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
| Giảng viên | TS. Phạm Minh Dũng | `dung.pham@e.tlu.edu.vn` | Dùng cho giao diện giảng viên (thành viên khác phụ trách) |
| Quản trị viên | Quản trị viên | `admin@e.tlu.edu.vn` | Dùng cho giao diện quản trị (thành viên khác phụ trách) |

Trang đăng nhập có nút đăng nhập nhanh cho 2 tài khoản sinh viên demo.

## 4. Cấu trúc thư mục

```
.
├── index.html                     # Trang chủ (khách)
├── pages/
│   ├── login.html                 # Đăng nhập (dùng chung)
│   ├── visitor-campaign-gallery.html
│   ├── visitor-sim-preview.html
│   ├── student-dashboard.html
│   ├── student-campaign-sim.html
│   ├── student-journey.html
│   ├── student-segment.html
│   └── student-exercise.html
├── css/
│   ├── style.css                  # Biến màu, layout, component mc-*
│   └── responsive.css             # Breakpoint 1199 / 991 / 899 / 767 / 575px
├── js/
│   ├── api.js                     # Mock API (localStorage) + session
│   ├── constants.js               # Hằng số 4P, giai đoạn journey, trạng thái...
│   ├── main.js                    # Header/footer dùng chung, toast, tiện ích
│   └── modules/                   # 1 file cho mỗi màn hình
├── assets/data/seed.js            # Dữ liệu mẫu (users, topics, segments, campaigns, mktMixes, journeys, exercises, submissions)
├── db.json                        # Bản JSON của seed (tham khảo cho backend thật)
├── docs/
│   ├── screen-list.md             # Danh sách màn hình & trạng thái
│   └── ai-usage-report.md         # Khai báo sử dụng AI
└── design/
    ├── figma-link.txt             # Link Figma/Canva + video demo + tên file OBS — SV1 cập nhật
    ├── mockup-board.html          # Bảng thiết kế Canva/Figma tương tác (màu, chữ, wireframe, 8 màn hình desktop/mobile, trạng thái) — xuất PDF để đưa vào Canva
    ├── mockup-outline.md          # Đề cương bố cục để vẽ mockup 9 màn hình
    └── mockups/                   # 23 ảnh mockup PNG (sơ đồ, desktop 1440, mobile 375, thành phần)
```

## 5. Màn hình (phạm vi SV1 — Khách & Sinh viên)

| # | Màn hình | Đường dẫn | Quyền truy cập |
|---|---|---|---|
| 1 | Trang chủ | `index.html` | Khách |
| 2 | Case study (thư viện chiến dịch) | `pages/visitor-campaign-gallery.html` | Khách |
| 3 | Mô phỏng 4P (xem trước) | `pages/visitor-sim-preview.html` | Khách |
| 4 | Đăng nhập | `pages/login.html` | Dùng chung |
| 5 | Dashboard sinh viên | `pages/student-dashboard.html` | Sinh viên (bắt buộc đăng nhập) |
| 6 | Studio 4P (mô phỏng chiến dịch) | `pages/student-campaign-sim.html` | Sinh viên |
| 7 | Customer Journey | `pages/student-journey.html` | Sinh viên |
| 8 | Bản đồ phân khúc | `pages/student-segment.html` | Sinh viên |
| 9 | Bài tập thực hành | `pages/student-exercise.html` | Sinh viên |

Chi tiết từng màn hình xem tại [docs/screen-list.md](docs/screen-list.md).

## 6. Chức năng chính đã hoàn thành (SV1)

- **Khách:** trang chủ giới thiệu + thống kê + chiến dịch nổi bật; thư viện 6 case study dạng thẻ lật (mặt trước 4P – mặt sau insight), lọc theo ngành, tìm kiếm, trạng thái rỗng; xem trước mô phỏng 4P + hành trình 5 giai đoạn theo từng chiến dịch (đồng bộ `?campaign=`).
- **Đăng nhập:** validate email/mật khẩu, hiện/ẩn mật khẩu, thông báo lỗi, đăng nhập nhanh tài khoản demo, chuyển hướng theo `?redirect=`, chặn truy cập trang sinh viên khi chưa đăng nhập.
- **Dashboard sinh viên:** lời chào, 4 chỉ số (chiến dịch, bài tập, điểm trung bình, tiến độ), tiến độ theo chủ đề, mức thành thạo 4P, chiến dịch đã lưu.
- **Studio 4P:** chọn/tạo/sửa chiến dịch (hộp thoại có validate), làm lần lượt 4 nhánh Product – Price – Place – Promotion kèm hướng dẫn lý thuyết, đếm ký tự, lưu nháp, kiểm tra tối thiểu 20 ký tự, tổng kết 4P và nút "Hoàn thành chiến dịch" (chuyển trạng thái *Đang chạy*).
- **Customer Journey:** 5 giai đoạn (Nhận biết → Trung thành), thêm/sửa/xoá điểm chạm (touchpoint, cảm xúc, nhiệm vụ) qua hộp thoại có validate, thống kê theo chiến dịch.
- **Bản đồ phân khúc:** 5 bong bóng theo thị phần/độ tuổi/thu nhập, nhãn tự tránh chồng lấn, chọn bằng chuột hoặc bàn phím (Tab + Enter), tooltip, bảng chân dung khách hàng + case study liên quan.
- **Bài tập:** lọc theo trạng thái (Tất cả / Chưa làm / Đang chờ chấm / Đã chấm / Bị từ chối), xem điểm từng nhánh 4P + nhận xét + đáp án tham khảo, làm bài dạng 4 nhánh (tối thiểu 30 ký tự/nhánh), nộp bài có hộp thoại xác nhận, làm lại khi bị từ chối.
- **Dùng chung:** header/footer đồng bộ, menu mobile, toast, nút đăng xuất; responsive tới 375px.

## 7. Quy trình làm việc nhóm

- Nhánh: `main` (bản ổn định) ← `dev` (tích hợp) ← `feature/<ten-tinh-nang>` (mỗi thành viên làm trên nhánh riêng).
- Commit theo [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `style:`, `docs:`, `chore:`.
- Mỗi thành viên mở Pull Request từ nhánh `feature/*` vào `dev`, nhờ thành viên khác review trước khi merge.
- Không commit thư mục/công cụ tạm, không commit dữ liệu cá nhân.

## 8. Tài liệu khác

- [docs/screen-list.md](docs/screen-list.md) — danh sách màn hình, luồng và trạng thái.
- [docs/ai-usage-report.md](docs/ai-usage-report.md) — khai báo minh bạch việc sử dụng AI khi xây dựng.
- [design/mockup-outline.md](design/mockup-outline.md) — đề cương bố cục, màu sắc, chữ và trạng thái cho từng frame mockup.
- [design/mockup-board.html](design/mockup-board.html) — bảng thiết kế Canva/Figma tương tác, đồng bộ màu/nội dung theo app thật: tab Tổng quan (8 màn hình), Hệ thống (16 màu, chữ, nút, trạng thái), Wireframe, Mockup (xem desktop + mobile, bật Loading/Empty/Error) và Canva (mẫu link Figma); mở bằng Chrome bấm "In / Xuất PDF" để đưa slide vào Canva.
- [design/mockups/](design/mockups/) — bộ 23 ảnh mockup PNG xuất sẵn từ giao diện (sơ đồ luồng, 9 màn desktop 1440px + 6 dialog, 5 màn mobile 375px, bảng thành phần) — kéo thả vào Figma/Canva.
- [design/figma-link.txt](design/figma-link.txt) — nơi cập nhật link Figma/Canva, video demo và tên 8 file video OBS (`SV1-01-index.mp4` … `SV1-08-student-exercise.mp4`).

## 9. Việc còn lại của SV1

- Tạo file Figma/Canva từ `design/mockup-board.html` (xuất PDF hoặc bám theo các trang trong tab Canva) / kéo 23 ảnh trong `design/mockups/` (theo bảng trong `design/figma-link.txt`), lấy link và điền vào `design/figma-link.txt`.
- Quay 8 video demo (OBS) theo tên file trong `design/figma-link.txt`, upload và dán link vào `design/figma-link.txt`.
- Nhờ thành viên khác review Pull Request trước khi merge vào `dev`.
