# Khai báo sử dụng AI (AI Usage Disclosure — SV2)

Theo yêu cầu Mục 14 & Mục 21 của đề tài **BTL-13 — MarCompass**.

## 1. Thông tin chung
- **Vai trò**: SV2 — Phân hệ Giảng viên + Mock API
- **Công cụ đã sử dụng**: Gemini / Antigravity (hỗ trợ dựng khung code và dữ liệu mẫu)

## 2. Các prompt chính đã dùng
1. Đọc đề tài `BTL-13 — MarCompass` và lọc toàn bộ yêu cầu liên quan đến SV2.
2. Dựng `db.json` đủ 9 entity theo đúng gợi ý Mục 13 và viết `js/api.js` hỗ trợ cả JSON Server lẫn LocalStorage.
3. Dựng 5 màn hình Giảng viên bằng HTML + CSS + Vanilla JS thuần, dễ đọc và dễ sửa khi bảo vệ.

## 3. Phần AI hỗ trợ vs Phần sinh viên cần tự kiểm chứng & hiểu
- **AI tạo khung ban đầu**: `db.json`, `css/style.css`, `css/responsive.css`, `js/api.js`, `js/main.js`, 5 trang `pages/teacher-*.html` và 5 module JS tương ứng.
- **Sinh viên cần tự làm & ghi lại trước khi nộp**:
  - [ ] Tự chạy thử cả 5 trang trên trình duyệt (thêm/sửa/xóa/lưu trữ/chấm điểm/lọc/mobile).
  - [ ] Tự tạo wireframe/mockup Figma hoặc Canva cho 5 màn hình.
  - [ ] Tự sửa ít nhất 1 chỗ nhỏ (màu sắc, text, validation, dữ liệu mẫu) để hiểu chắc code.
  - [ ] Tự quay 5 video OBS giải thích lại từng file bằng lời của mình.
  - [ ] Cập nhật mục này với lỗi thật đã gặp và cách tự sửa.

## 4. Phân biệt dữ liệu Mock vs Thật
- Toàn bộ dữ liệu lớp, sinh viên, chiến dịch, bài tập, điểm số là **dữ liệu giả lập (mock)** trong `db.json` / `localStorage`.
- Không sử dụng backend server thật và không bắt buộc tích hợp LLM API.

## 5. Điều học được
- Cách tách tầng dữ liệu (`js/api.js`) khỏi giao diện (`js/modules/*.js`) để cả nhóm dùng chung.
- Cách xử lý đủ trạng thái UI: đang tải, rỗng, lỗi, thành công, lưu trữ, chờ chấm, đã chấm.
- Cách tính điểm trung bình theo từng khâu 4P từ mảng `exercises` và `submissions`.

## 6. Bổ sung 23/12 — đợt tích hợp dữ liệu (khai báo AI tiếp theo)
- **Công cụ**: Qoder Desktop (agent AI) hỗ trợ viết lại `js/teacher-api.js` thành adapter dùng chung kho `marcompass_db_v1`, bổ sung chế độ tối (`js/teacher-auth.js` + `css/teacher.css`), sửa `js/modules/teacher-analysis.js` (khớp khoá `pScores` viết thường) và liên kết "Tài khoản chung" ở sidebar giảng viên.
- **Phạm vi AI tạo**: mã nguồn + ghi chú kỹ thuật; toàn bộ được kiểm thử thủ công trên trình duyệt theo luồng SV nộp → GV chấm → SV xem điểm → Admin thống kê trước khi commit.
- **Sinh viên tự kiểm chứng**: đọc lại từng hàm `normalize`/`decorateCreate`/`decorateUpdate` để giải thích được khi bảo vệ; cập nhật checkbox mục 3 sau khi chạy thử.
