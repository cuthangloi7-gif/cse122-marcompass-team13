# SV3 — Khu vực Quản trị viên & tích hợp dùng chung

> Bài tập lớn BTL-13 · Học phần CSE122 – Phát triển ứng dụng Web cơ bản · Nhóm 13
> Thành viên: **Cù Thắng Lợi** — MSSV 2551271176 — `2551271176@e.tlu.edu.vn`
> Nhánh làm việc: `feature/sv3-quan-tri-vien` (tạo từ `dev`, đã merge `feature/sv1-khach-sinh-vien` để chạy được trên tầng dùng chung)

## 1. Phạm vi được giao

Theo phân công của đề tài, SV3 phụ trách **Quản trị viên + tích hợp bố cục, điều hướng, dashboard**, trách nhiệm chéo là **nhất quán toàn dự án và phát hành**.

| Màn hình | File | Nghiệp vụ | Quyền |
|---|---|---|---|
| Giám sát hệ thống | `pages/admin-dashboard.html` | Read — thống kê, báo cáo | Quản trị viên |
| Quản lý người dùng | `pages/admin-user.html` | Create / Read / Update / Delete | Quản trị viên |
| Kho case study & cấu hình | `pages/admin-config.html` | Create / Read / Update / Delete | Quản trị viên |
| Không có quyền truy cập | `pages/403.html` | Trang trạng thái | Dùng chung |
| Không tìm thấy trang | `pages/404.html` | Trang trạng thái | Dùng chung |

## 2. Chạy thử

Khu vực SV3 chạy trên **đúng tầng dùng chung của SV1** (ES Modules, Bootstrap 6 CDN, design system `mc-*`, mock API localStorage) nên không cần cài thêm gì.

```bash
py -3 -m http.server 8137      # hoặc: npx serve .
```

Mở `http://localhost:8137/pages/login.html` và đăng nhập:

| Vai trò | Email | Mật khẩu | Kết quả |
|---|---|---|---|
| Quản trị viên | `admin@e.tlu.edu.vn` | `123456` | Vào được cả 3 màn hình quản trị |
| Sinh viên | `khanh.nam@e.tlu.edu.vn` | `123456` | Bị chuyển hướng sang `pages/403.html` |

Muốn khôi phục dữ liệu demo: vào tab **Cấu hình hệ thống** → *Khôi phục dữ liệu gốc*, hoặc chạy trong Console
`localStorage.removeItem("marcompass_db_v1"); location.reload();`

## 3. File do SV3 thêm mới

```
css/admin.css                      # 60 quy tắc, chỉ dùng riêng khu vực quản trị
js/admin-shared.js                 # requireAdmin, barChart, paginate, confirmDialog, validateForm, stateBlock
js/modules/admin-dashboard.js
js/modules/admin-user.js
js/modules/admin-config.js
js/modules/status-page.js          # dùng chung cho 403.html và 404.html
pages/admin-dashboard.html
pages/admin-user.html
pages/admin-config.html
pages/403.html
pages/404.html
docs/sv3-README.md                 # tệp này
docs/sv3-ai-usage-report.md
docs/sv3-checklist.md
```

## 4. File dùng chung có chỉnh sửa

Chỉ **một** tệp: `js/main.js`.

| Thay đổi | Trước | Sau |
|---|---|---|
| Điều hướng theo vai trò | `const nav = isStudentPage ? NAV_STUDENT : NAV_VISITOR;` | `const nav = navForRole(user, isStudentPage);` với `NAV_VISITOR` / `NAV_STUDENT` / `NAV_TEACHER` / `NAV_ADMIN` |
| Nút “Vào Dashboard” trên header | Luôn trỏ về `student-dashboard.html` | Trỏ theo `ROLE_HOME[user.role]` |

Đây đúng là trách nhiệm chéo được giao (“tích hợp bố cục, điều hướng”): trước khi sửa, giảng viên và quản trị viên đăng nhập xong vẫn nhìn thấy menu của khách.

**Không sửa** `js/api.js`, `js/constants.js`, `css/style.css`, `css/responsive.css`, `assets/data/seed.js` — để tránh xung đột khi merge nhánh SV1.

## 5. Chức năng chi tiết

### 5.1 Giám sát hệ thống (`admin-dashboard.html`)

- 4 chỉ số: số người dùng (kèm tách sinh viên/giảng viên), số case study (kèm số đã công khai / chờ duyệt), số bài nộp chờ chấm, điểm trung bình tính trên các bài đã chấm.
- **Hàng đợi cần xử lý** — gộp 3 nguồn: bài nộp `pending` (chuyển sang màn hình chấm của giảng viên), case study chưa công khai (duyệt ngay), tài khoản đang bị khoá (mở khoá).
- **Rà soát toàn vẹn dữ liệu** — 5 phép kiểm tra khoá ngoại: chiến dịch thiếu phân khúc, thiếu Marketing Mix, bài nộp mồ côi, bài tập mồ côi, tài khoản bị khoá.
- 4 biểu đồ cột **thuần CSS** (không dùng thư viện vẽ đồ thị): người dùng theo vai trò, case study theo trạng thái, bài nộp theo trạng thái, phân bổ case study theo ngành.
- Hoạt động gần đây: suy ra từ `updatedAt`/`createdAt`/`submittedAt` của `users`, `campaigns`, `submissions` rồi sắp xếp giảm dần, lấy 8 mục mới nhất.

> Đề tài không có nhóm dữ liệu `notifications`, nên mọi số liệu trên dashboard đều **được suy ra** từ các nhóm có sẵn thay vì thêm nhóm mới vào `js/api.js`.

### 5.2 Quản lý người dùng (`admin-user.html`)

- Tìm kiếm theo tên, email, MSSV, lớp (có `debounce` 220 ms).
- Lọc theo vai trò và theo trạng thái, mỗi chip kèm số đếm; hai bộ lọc kết hợp theo phép AND.
- Bảng sắp xếp được ở 4 cột (Người dùng, Vai trò, Trạng thái, Cập nhật) với `aria-sort`.
- Phân trang 5 / 8 / 12 / 20 dòng mỗi trang.
- Hộp thoại thêm–sửa: validate tên ≥ 2 ký tự, email đúng định dạng **và không trùng**, mật khẩu ≥ 6 ký tự, MSSV 6–12 chữ số; trường hiển thị thay đổi theo vai trò (sinh viên → MSSV + lớp; giảng viên/quản trị → chức danh).
- Khoá / mở khoá và xoá đều qua hộp thoại xác nhận; nút khoá–xoá của **chính tài khoản đang đăng nhập bị vô hiệu hoá**, và không thể tự hạ vai trò admin của mình.
- Xuất JSON với mật khẩu đã che thành `******`.

> `assets/data/seed.js` không có trường `status`. SV3 quy ước `undefined` = đang hoạt động, và trạng thái chỉ được ghi vào khi quản trị viên thao tác — nhờ vậy không phải sửa seed của SV1.

### 5.3 Kho case study & cấu hình (`admin-config.html`)

Ba tab, điều hướng được bằng chuột và bằng phím (← →, đúng mẫu `role="tablist"`):

1. **Kho case study** — tìm kiếm, lọc theo ngành (chip sinh tự động từ dữ liệu) và lọc theo trạng thái duyệt; thêm/sửa/xoá case study; bật–tắt công khai một chạm; cột *Độ đầy đủ* cảnh báo case study thiếu bộ 4P hoặc thiếu hành trình khách hàng.
2. **Chuẩn hoá dữ liệu** — 7 phép rà soát (thiếu `status`, phân khúc không hợp lệ, thiếu Marketing Mix, thiếu Journey, bài tập thiếu hạn nộp, bài nộp mồ côi, email trùng lặp) kèm biểu đồ số bản ghi của 9 nhóm dữ liệu; phép rà soát nào tự sửa được thì có nút **Chuẩn hoá**.
3. **Cấu hình hệ thống** — tham số nền tảng đọc từ `js/constants.js`, dung lượng kho dữ liệu, xuất toàn bộ JSON, khôi phục dữ liệu gốc qua `resetDb()`.

### 5.4 Trang trạng thái (`403.html`, `404.html`)

Dùng chung một module `status-page.js`, đọc mã lỗi từ `data-mc-status`. Nút điều hướng sinh theo vai trò người đang đăng nhập; 404 hiển thị thêm đường dẫn đã yêu cầu.

## 6. Các trạng thái bắt buộc đã có

| Trạng thái | Nơi thể hiện |
|---|---|
| Đang tải | Skeleton `mc-skeleton` ở cả 3 màn hình trước khi mock API trả về |
| Rỗng | `mc-state` nét đứt: chưa có người dùng / không khớp bộ lọc / kho case study trống |
| Thành công | Toast xanh sau mỗi thao tác tạo–sửa–xoá–duyệt–chuẩn hoá |
| Lỗi | `errorState()` + nút *Thử lại* khi mock API ném lỗi |
| Vô hiệu hoá | Nút khoá/xoá của chính mình, nút *Chuẩn hoá* đang chạy, nút *Lưu* khi đang gửi |
| Đang chờ | Hàng đợi “Bài nộp chờ chấm”, chip “Chờ duyệt”, nhãn *Đang lưu…* |
| Bị từ chối | Validate form báo đỏ từng trường + toast “Dữ liệu chưa hợp lệ” |
| Hoàn thành | Nhãn *Đạt* ở bảng rà soát, trạng thái *Hoàn thành* của case study |
| Đã huỷ / Lưu trữ | Hộp thoại xác nhận có nút *Huỷ*; trạng thái *Lưu trữ* trong bộ lọc case study |

## 7. Kiểm thử đã thực hiện

Chạy trên Chrome qua `http://127.0.0.1:8137`, đăng nhập bằng `admin@e.tlu.edu.vn`:

- Cả 3 màn hình quản trị + 403 + 404 render đầy đủ, **không có lỗi console**.
- Thêm người dùng mới → bản ghi xuất hiện trong bảng và trong `marcompass_db_v1` với `id` tự sinh.
- Khoá → mở khoá → trạng thái và số đếm chip cập nhật đúng.
- Xoá → bản ghi mất khỏi kho; tìm kiếm không ra kết quả → hiện trạng thái rỗng → bấm “Bỏ toàn bộ bộ lọc” khôi phục danh sách.
- Duyệt công khai case study → nhãn đổi từ *Chờ duyệt* sang *Công khai*.
- Nút *Chuẩn hoá* sửa 5 tài khoản thiếu `status`, phép rà soát về 0.
- Đăng nhập bằng tài khoản sinh viên rồi mở `admin-user.html` → bị chuyển sang `403.html`.
- Kiểm tra tràn ngang: chụp ảnh thật ở 1440px và 390px (`design/screenshots/`). Sau khi sửa lỗi, cả 4 trang đều có `scrollWidth = 375` tại khung nhìn 390px; bảng dài cuộn ngang trong wrapper của chính nó chứ không làm tràn trang.

## 8. Ảnh chụp giao diện và đề cương mockup

| Màn hình | Desktop 1440px | Mobile 390px |
|---|---|---|
| `admin-dashboard.html` | `design/screenshots/sv3-admin-dashboard-desktop.png` | `design/screenshots/sv3-admin-dashboard-mobile.png` |
| `admin-user.html` | `design/screenshots/sv3-admin-user-desktop.png` | `design/screenshots/sv3-admin-user-mobile.png` |
| `admin-config.html` | `design/screenshots/sv3-admin-config-desktop.png` | `design/screenshots/sv3-admin-config-mobile.png` |
| `403.html` | `design/screenshots/sv3-403-desktop.png` | `design/screenshots/sv3-403-mobile.png` |

Ảnh chụp bằng trình duyệt thật (Microsoft Edge ở chế độ headless), không phải ảnh dựng bằng AI. Đề cương bố cục để vẽ mockup Figma/Canva nằm ở `design/mockup-outline-sv3.md`, cùng chuẩn với `design/mockup-outline.md` của SV1.

## 9. Việc còn lại của SV3

- Vẽ mockup Figma/Canva cho 5 màn hình quản trị theo `design/mockup-outline-sv3.md` và cập nhật link vào `design/figma-link.txt`.
- Quay video OBS `SV3-01-admin-dashboard.mp4`, `SV3-02-admin-user.mp4`, `SV3-03-admin-config.mp4` đủ 7 yếu tố bắt buộc.
- Dựng bảng Trello tiến độ nhóm.
- Mở Pull Request `feature/sv3-quan-tri-vien` → `dev`, nhờ thành viên khác review.
- Rà soát responsive + accessibility lần cuối và đảm nhiệm việc phát hành `dev` → `main`.
