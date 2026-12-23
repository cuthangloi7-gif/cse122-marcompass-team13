# Khai báo sử dụng AI — MarCompass (Nhóm 13)

Ngày cập nhật: 22/12/2026 · Người thực hiện: Nguyễn Nam Khánh (SV1 — MSSV 2551271167)

## 1. Công cụ AI đã sử dụng

- **Qoder Desktop** (trợ lý lập trình AI tích hợp trong IDE): hỗ trợ phân tích đề bài và sinh mã nguồn cho phần giao diện Khách + Sinh viên + Đăng nhập dùng chung.
- Không sử dụng AI tạo sinh hình ảnh, video hay nội dung đa phương tiện; ảnh mockup trong `design/mockups/` là ảnh chụp trực tiếp giao diện của nhóm.

## 2. Prompt chính đã dùng

1. "Bạn có thể truy cập và đọc nội dung [đề BTL-13] không?"
2. "Hãy tóm tắt toàn bộ nội dung và nhiệm vụ của SV1."
3. "Tôi cần bạn định hướng và chỉ dẫn tôi làm từng bước theo yêu cầu và nhiệm vụ SV1."
4. "Bootstrap 6 CDN và CSS thuần để làm gì?"
5. "Làm và push nhiệm vụ của tôi lên repo trên GitHub tôi mới tham gia."
6. "Hãy soạn cho tôi" (đề cương mockup) và "làm hộ tôi" (nhờ AI xuất sẵn bộ ảnh mockup từ giao diện đã làm để đưa vào Figma).
7. "Kết hợp: đồng bộ file theo app thật" (nhờ AI sửa bảng thiết kế HTML mẫu `design/mockup-board.html` cho khớp màu, dữ liệu và chức năng của app).

## 3. Phần AI sinh và phần sinh viên tự chỉnh

| Hạng mục | Mức độ AI hỗ trợ | Ghi chú |
|---|---|---|
| Đọc – tóm tắt đề BTL-13, tách nhiệm vụ SV1 | Toàn bộ phần tóm tắt | Sinh viên đối chiếu lại với file đề gốc |
| Dữ liệu mẫu (`assets/data/seed.js`, `db.json`) | AI soạn thảo | Nội dung case study, phân khúc, bài tập mang tính minh hoạ; sinh viên biên tập lại theo kiến thức môn học |
| HTML/CSS/JS 8 màn hình khách + sinh viên, đăng nhập, mock API | AI sinh mã, sinh viên rà soát và duyệt kết quả | Kiến trúc và yêu cầu chức năng do sinh viên quyết định từ đề bài |
| Tài liệu (`README.md`, `docs/screen-list.md`) | AI soạn thảo | Sinh viên kiểm tra lại trước khi nộp |
| Ảnh mockup (`design/mockups/`, 23 PNG) | AI viết script chụp màn hình giao diện bằng Chrome headless và vẽ 2 bảng sơ đồ luồng + thành phần | Không dùng AI tạo ảnh; sinh viên đưa ảnh vào file Figma/Canva, lấy link và tự quay video OBS |
| Bảng thiết kế tương tác (`design/mockup-board.html`) | Khung HTML mẫu do sinh viên cung cấp; AI đồng bộ bảng màu 16 token, chữ, dữ liệu mẫu (6 case study, 5 phân khúc, 5 bài tập), trạng thái Loading/Empty/Error theo đúng app hiện có, bỏ các mục không có trong app (AI-1/AI-3, trắc nghiệm, đường cong cảm xúc, menu đáy), và viết script kiểm thử Chrome headless | Chỉ là công cụ trình bày để xuất PDF/đối chiếu khi dựng slide Canva; sinh viên tự kiểm tra nội dung, tự tạo link Figma/Canva và quay video OBS |
| File Figma/Canva, link thiết kế, video demo OBS | Không dùng AI | Sinh viên tự thực hiện |

Phần sinh viên tự điều chỉnh sau khi chạy thử: chọn lại màu/nút trong header do xung đột lớp CSS của Bootstrap 6 với CSS tự viết, chỉnh font hiển thị emoji, sắp xếp lại nhãn bong bóng bị chồng ở bản đồ phân khúc, sửa bố cục nút tài khoản demo trên màn hình 375px.

## 4. Lỗi gặp phải khi dùng AI và cách khắc phục

- **Nút "Đăng nhập" trên header bị chìm màu** (chữ trùng nền): AI dùng lớp nút của Bootstrap 6, nhưng CSS tự viết (không nằm trong `@layer`) ghi đè màu chữ của Bootstrap. Khắc phục: chuyển sang bộ lớp `mc-btn*` tự viết.
- **Trùng tên biến trong `segment.js`** (`label` vừa là tham số vừa là biến cục bộ) gây `SyntaxError`, trang phân khúc không hiển thị. Phát hiện nhờ chạy kiểm thử trên trình duyệt, sửa bằng cách đổi tên tham số.
- **Tràn ngang trang đăng nhập ở màn hình 375px** (nút tài khoản demo có email `nowrap` đẩy rộng trang). Khắc phục: cho nút được xuống dòng và đặt cột lưới `minmax(0, 1fr)`.
- **Nhãn bong bóng phân khúc đè lên nhau**: AI đặt nhãn cố định dưới bong bóng; sinh viên nhận thấy qua ảnh chụp màn hình và yêu cầu thêm thuật toán chọn vị trí tránh chồng lấn.

## 5. Cách kiểm chứng mã nguồn do AI sinh

- Chạy kiểm thử tự động bằng Chrome headless (CDP) trên 9 màn hình:
  - 90 kiểm tra ở kích thước desktop 1280×900 (luồng đăng nhập, lọc/tìm kiếm, tạo–sửa–xoá dữ liệu, validate form, nộp bài, chặn truy cập khi chưa đăng nhập, không có lỗi console).
  - 20 kiểm tra ở kích thước di động 375×812 (không tràn ngang, menu mobile, hộp thoại vừa màn hình, không lỗi runtime).
- Sinh viên tự mở từng màn hình, thao tác lại các luồng chính và đối chiếu với yêu cầu trong đề trước khi tạo Pull Request.
- Riêng bảng thiết kế `design/mockup-board.html`: chạy 57 kiểm tra tự động bằng Chrome headless (đủ 8 màn hình ở cả desktop lẫn mobile, không tràn ngang, không lỗi runtime; thao tác thử lật thẻ/lọc case study, đổi chiến dịch xem trước, từng bước Studio 4P + validate, thêm/sửa/xoá điểm chạm Journey, chọn bong bóng phân khúc, nộp bài/làm lại Bài tập, 3 trạng thái Loading/Empty/Error) — đạt 57/57.
- Pull Request được gửi để thành viên khác trong nhóm review trước khi merge vào `dev`.

## 6. Điều học được

- Cách tổ chức trang nhiều vai trò với HTML ngữ nghĩa, CSS dùng biến tái sử dụng và chia breakpoint responsive.
- Cách dùng JavaScript ES Modules, thao tác DOM, quản lý trạng thái và kiểm tra hợp lệ biểu mẫu không cần thư viện ngoài.
- Cách hoạt động của mô hình dữ liệu quan hệ đơn giản (chiến dịch – 4P – hành trình – phân khúc – bài tập – bài nộp) khi lưu bằng `localStorage`.
- Quy trình làm việc nhóm với Git: nhánh `feature/*`, Conventional Commits, Pull Request và review.
- Kinh nghiệm đọc hiểu và kiểm chứng mã do AI sinh: không tin ngay kết quả, phải chạy thử và đối chiếu đề.

## 7. Tính năng mô phỏng (mock) và tính năng thật

| Hạng mục | Hiện trạng |
|---|---|
| Dữ liệu | **Mock** — lưu trong `localStorage` của trình duyệt qua `js/api.js`, khởi tạo từ `assets/data/seed.js`; `db.json` để tham khảo khi nối JSON Server thật |
| Đăng nhập | **Mô phỏng** — so khớp email/mật khẩu với dữ liệu mẫu, lưu phiên trong `localStorage`; không có xác thực máy chủ |
| CRUD chiến dịch, hành trình, bài tập | **Thật ở mức frontend** — thêm/sửa/xoá dữ liệu thật trong mock API, dữ liệu giữ nguyên khi tải lại trang |
| Chấm điểm bài tập | **Mô phỏng** — điểm và nhận xét lấy từ dữ liệu mẫu (vai trò giảng viên do SV2 phụ trách) |
| Đa người dùng đồng thời | **Không** — mỗi trình duyệt có dữ liệu riêng |

## 8. Cam kết

- Toàn bộ mã nguồn do AI hỗ trợ đã được khai báo ở trên; không che giấu việc sử dụng AI.
- Sinh viên chịu trách nhiệm về nội dung, tính đúng đắn của mã nguồn và khả năng giải thích từng phần khi giảng viên hỏi.
- Mã nguồn không sao chép từ sản phẩm khác; giao diện và tên thương hiệu "MarCompass" do nhóm tự đặt.
