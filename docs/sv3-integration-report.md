# Báo cáo tích hợp toàn dự án — SV3

> Trách nhiệm chéo được giao cho SV3: *nhất quán toàn dự án, phát hành*.
> Phạm vi: nhánh `feature/sv1-khach-sinh-vien`, `feature/sv2-giang-vien`, `feature/sv3-quan-tri-vien`
> trên repo `cuthangloi7-gif/cse122-marcompass-team13`. Toàn bộ kết luận dưới đây đều được kiểm chứng bằng lệnh git và bằng trình duyệt, không phải phỏng đoán.

## 1. Kết quả thử gộp ba nhánh

Tạo nhánh tạm từ `origin/dev`, lần lượt merge cả ba nhánh:

| Bước | Nhánh merge vào | Kết quả |
|---|---|---|
| 1 | `feature/sv1-khach-sinh-vien` | ✅ không xung đột |
| 2 | `feature/sv2-giang-vien` | ✅ không xung đột |
| 3 | `feature/sv3-quan-tri-vien` | ✅ không xung đột |

Cây sau khi gộp: **63 tệp**. Đã checkout trạng thái gộp và chạy thật trên trình duyệt — trang khách, trang sinh viên, trang giảng viên và cả 3 trang quản trị đều render, **không có lỗi console**.

### Vì sao không xung đột

So sánh tệp mỗi nhánh thay đổi so với `dev`:

- SV1 đổi 30 tệp, SV2 đổi 19 tệp, **giao rộng trống** — SV2 chỉ chạm vào các tệp có tiền tố `teacher`/`sv2`.
- SV3 chỉ thêm tệp mới (`admin*`, `sv3-*`, `css/admin.css`, `js/admin-shared.js`) và sửa đúng **một** tệp chung: `js/main.js`.
- Vì SV3 chứa sẵn commit của SV1 (nhánh được tạo từ `dev` rồi merge `feature/sv1-...`), nên phần chồng lấn SV3–SV1 là quan hệ cha–con, git tự xử lý.

## 2. Ba vấn đề cần cả nhóm quyết định

### Vấn đề A — SV2 là một hệ song song, không dùng tầng chung

Kiểm chứng bằng `grep`:

| Hạng mục | SV1 / SV3 | SV2 |
|---|---|---|
| Nạp script | `<script type="module" src>` | `<script src>` thường, bọc IIFE |
| Khởi tạo layout | `initLayout({ active, requireAuth })` từ `js/main.js` | `initLayout(activeKey, pageTitle, pageSubtitle)` riêng trong `js/teacher-main.js` |
| API dữ liệu | `js/api.js` | `js/teacher-api.js` |
| Kho dữ liệu | `marcompass_db_v1` | `marcompass_sv2_db_v1` |
| Khung giao diện | `#mc-header` / `#mc-footer` (navbar ngang) | `#sidebar` + topbar riêng, `css/teacher.css` |
| Kiểm tra đăng nhập | `requireAuth` + `requireAdmin()` | **không có** |

Không một tệp nào trong `js/modules/teacher-*.js`, `js/teacher-main.js`, `js/teacher-api.js` import `../main.js` hay `../api.js`.

**Hệ quả đo được:** mở `http://127.0.0.1:8137/pages/teacher-dashboard.html` khi **chưa đăng nhập** vẫn vào được đầy đủ, sidebar hiện nguyên chữ “Giảng viên · SV2” và dữ liệu lớp. Đề tài yêu cầu màn hình theo vai trò phải chặn truy cập — đây là lỗ hổng nghiệp vụ, không phải lỗi giao diện.

**Hệ quả với việc tôi đã làm:** phần điều hướng theo vai trò trong `js/main.js` **không có tác dụng trên trang giảng viên**, vì SV2 tự dựng menu riêng.

### Vấn đề B — `main` và `dev` vẫn rỗng

```
refs/heads/main                             1c463eb   ← chỉ Initial commit + README
refs/heads/dev                              1c463eb   ← giống hệt
refs/heads/feature/sv1-khach-sinh-vien      c90c93b
refs/heads/feature/sv2-giang-vien           4fbde6a
refs/heads/feature/sv3-quan-tri-vien        b761b00
```

Cả ba thành viên đã làm xong nhưng **chưa ai merge**. Giảng viên mở trang mặc định của repo sẽ thấy một dự án trống. Chạm trực tiếp vào mục 15% (Git/GitHub) và 30% (sản phẩm hoàn chỉnh).

### Vấn đề C — thứ tự merge bắt buộc

Nhánh SV3 được tạo bằng cách merge nhánh SV1 vào (stacked branch). Nếu SV3 merge vào `dev` **trước**, toàn bộ 30 tệp của SV1 sẽ nằm trong PR của SV3 và bị tính là công việc SV3. Điều này làm sai lệch bảng phân công mà giảng viên dùng để chấm điểm từng cá nhân.

**Thứ tự đúng: SV1 → SV2 → SV3.** Sau khi SV1 merge, diff của PR SV3 tự động co lại còn đúng 11 tệp của SV3.

## 3. Đề xuất xử lý

Theo mức độ ưu tiên và công sức:

| Ưu tiên | Việc | Ai | Ghi chú |
|---|---|---|---|
| 1 | SV1 mở PR → `dev`, cả nhóm review, merge | SV1 + nhóm | Mở khoá toàn bộ phần còn lại |
| 2 | Thêm kiểm tra đăng nhập cho trang giảng viên | SV2 | Nhẹ nhất: gọi `getSessionUser()` từ `js/api.js`, nếu `role !== "teacher"` thì `location.replace("403.html")`. SV3 đã có sẵn `pages/403.html` để dùng |
| 3 | Thống nhất một nguồn dữ liệu user | SV1 + SV2 | `users` đã có trong `marcompass_db_v1`; `teacher-db.json` đang tạo giảng viên bản thứ hai |
| 4 | Nối `css/teacher.css` vào design system `mc-*` | SV2 + SV3 | Có thể làm sau, không chặn merge |
| 5 | Đổi menu SV2 sang `initLayout()` chung | SV2 | Công sức lớn nhất, nên để sau khi sản phẩm chạy ổn |

Tôi (SV3) sẵn lòng làm mục 2 và 3 vì `403.html` và `requireAdmin()` đã có sẵn trong `js/admin-shared.js`; chỉ cần SV2 đồng ý.

## 4. Link chéo giữa các phần

`admin-dashboard.html` có nút **“Chuyển giảng viên”** trỏ tới `pages/teacher-exercise-build.html` trong hàng đợi “Bài nộp chờ chấm”. Link này **chỉ hoạt động sau khi SV2 merge vào `dev`**. Nếu SV2 chưa merge, người dùng bấm sẽ gặp 404. Đã kiểm chứng: ở trạng thái gộp cả ba nhánh, trang giảng viên tải bình thường.
