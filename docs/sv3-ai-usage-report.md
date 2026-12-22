# Khai báo sử dụng AI — phần SV3 (Quản trị viên)

> Bài tập lớn BTL-13 · CSE122 · Nhóm 13
> Người khai báo: **Cù Thắng Lợi** — MSSV 2551271176
> Phạm vi khai báo: các tệp thuộc khu vực quản trị viên và tích hợp dùng chung liệt kê ở `docs/sv3-README.md` mục 3 và 4.

## 1. Công cụ đã dùng

| Công cụ | Loại | Dùng để làm gì |
|---|---|---|
| Qoder (trợ lý lập trình tích hợp AI) | AI code assistant | Sinh khung HTML, viết CSS bố cục, viết logic JS cho 3 màn hình quản trị theo yêu cầu do tôi mô tả |
| Trình duyệt Chrome + DevTools | Không phải AI | Tự kiểm thử từng luồng, đọc lỗi console, đo tràn ngang |
| Tài liệu MDN / Bootstrap 6 | Không phải AI | Tra cứu cú pháp `<dialog>`, `aria-sort`, `role="tablist"` |

## 2. Phân định rõ phần người và phần máy

### Tôi tự quyết định (không do AI đề xuất)

- Đọc đề tài và xác định 3 màn hình được giao, quyền C/R/U/D của từng màn hình.
- Quyết định **không sửa** `js/api.js`, `css/style.css`, `assets/data/seed.js` của SV1 để tránh xung đột merge; thay vào đó thêm `css/admin.css` và `js/admin-shared.js` theo tiền lệ `css/teacher.css` của SV2.
- Quyết định nền nhánh: tạo `feature/sv3-quan-tri-vien` từ `dev` rồi merge `feature/sv1-khach-sinh-vien` vào để trang chạy được trên tầng dùng chung thật.
- Quy ước nghiệp vụ: `users.status` không có trong seed thì `undefined` nghĩa là *đang hoạt động*; đề tài không có nhóm `notifications` nên số liệu dashboard phải **suy ra** từ `users`/`campaigns`/`submissions`.
- Yêu cầu tự bảo vệ tài khoản: không cho quản trị viên tự khoá, tự xoá hoặc tự hạ vai trò của chính mình.
- Toàn bộ việc kiểm thử trên trình duyệt và đọc kết quả.

### AI hỗ trợ

- Sinh mã HTML/CSS/JS theo mô tả chi tiết của tôi.
- Đề xuất cấu trúc hàm tiện ích (`barChart`, `paginate`, `confirmDialog`, `validateForm`).
- Viết nội dung văn bản tiếng Việt trong giao diện.

### Tôi đã soát lại và sửa

- Thay `mc-btn-ghost` (class này của SV1 là chữ trắng trên nền gradient, đặt lên panel trắng sẽ vô hình) bằng `mc-btn-outline`.
- Bỏ `mc-dot-list` cho khối hoạt động gần đây vì cấu trúc `li` của tôi không khớp; viết riêng `.mc-activity` trong `css/admin.css`.
- Sửa `.mc-check-mark` sang dùng `li.is-done` / `li.is-bad` vì SV1 không định nghĩa class tông màu cho phần tử này.
- Chuẩn hoá trạng thái người dùng trước khi sắp xếp để cột *Trạng thái* sort đúng.
- Sửa vị trí chèn điều hướng phụ từ `screen.parentElement` về `screen` để không phá vỡ `.container`.
- Gỡ các import không dùng (`highlight`, `tag`).

## 3. Cam kết

- Tôi **hiểu và giải thích được** từng dòng mã trong các tệp thuộc phạm vi SV3: luồng dữ liệu từ `js/api.js`, cách `initLayout()` dựng header/footer, cách validate form, cách bảng lọc–sắp xếp–phân trang, và cách các con số trên dashboard được tính.
- Tôi **làm lại được** các thao tác chính (thêm/sửa/khoá/xoá người dùng, duyệt case study, chuẩn hoá dữ liệu, khôi phục dữ liệu gốc) mà không cần sự trợ giúp của AI, và sẽ chứng minh trong video OBS cũng như khi giảng viên yêu cầu làm lại trực tiếp.
- Không dùng AI để sinh nội dung thay cho việc tìm hiểu đề tài; không nộp sản phẩm mà mình chưa tự kiểm thử.

## 4. Ghi chú trung thực

Phần lớn mã nguồn ban đầu của 3 màn hình quản trị do công cụ AI sinh ra dựa trên mô tả yêu cầu chi tiết của tôi; tôi chịu trách nhiệm về thiết kế kiến trúc, các quy ước nghiệp vụ, việc soát lỗi và toàn bộ kiểm thử. Khai báo này được lập để giảng viên có thể đối chiếu khi chấm mục *sử dụng AI minh bạch* và khi yêu cầu tôi làm lại thao tác trên lớp.

> **Người nộp cần đọc lại và điều chỉnh mục 2–4 cho đúng với thực tế làm bài của mình trước khi nộp.** Nếu có phần nào tôi mô tả chưa đúng với những gì bạn tự làm, hãy sửa lại — khai báo sai còn rủi ro hơn khai báo có dùng AI.
