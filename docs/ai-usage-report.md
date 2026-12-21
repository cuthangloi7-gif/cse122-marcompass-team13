# Khai báo sử dụng AI — MarCompass (Nhóm 13)

Ngày cập nhật: 21/12/2026 · Người thực hiện: Nguyễn Nam Khánh (SV1 — MSSV 2551271167)

## 1. Công cụ AI đã sử dụng

- **Qoder Desktop** (trợ lý lập trình AI tích hợp trong IDE): hỗ trợ phân tích đề bài và sinh mã nguồn cho phần giao diện Khách + Sinh viên + Đăng nhập dùng chung.
- Không sử dụng AI để tạo hình ảnh, video hay nội dung đa phương tiện.

## 2. Phạm vi sử dụng AI

| Hạng mục | Mức độ AI hỗ trợ | Ghi chú |
|---|---|---|
| Đọc – tóm tắt đề BTL-13, tách nhiệm vụ SV1 | Toàn bộ phần tóm tắt | Sinh viên đối chiếu lại với file đề gốc |
| Dữ liệu mẫu (`assets/data/seed.js`, `db.json`) | AI soạn thảo | Nội dung case study, phân khúc, bài tập mang tính minh hoạ; sinh viên biên tập lại theo kiến thức môn học |
| HTML/CSS/JS 8 màn hình khách + sinh viên, đăng nhập, mock API | AI sinh mã, sinh viên rà soát và duyệt kết quả | Kiến trúc và yêu cầu chức năng do sinh viên quyết định từ đề bài |
| Tài liệu (`README.md`, `docs/screen-list.md`) | AI soạn thảo | Sinh viên kiểm tra lại trước khi nộp |
| Mockup Figma/Canva, video demo OBS | Không dùng AI | Sinh viên tự thực hiện |

## 3. Cách kiểm chứng mã nguồn do AI sinh

- Chạy kiểm thử tự động bằng Chrome headless (CDP) trên 9 màn hình:
  - 90 kiểm tra ở kích thước desktop 1280×900 (luồng đăng nhập, lọc/tìm kiếm, tạo–sửa–xoá dữ liệu, validate form, nộp bài, chặn truy cập khi chưa đăng nhập, không có lỗi console).
  - 20 kiểm tra ở kích thước di động 375×812 (không tràn ngang, menu mobile, hộp thoại vừa màn hình, không lỗi runtime).
- Sinh viên tự mở từng màn hình, thao tác lại các luồng chính và đối chiếu với yêu cầu trong đề trước khi tạo Pull Request.
- Pull Request được gửi để thành viên khác trong nhóm review trước khi merge vào `dev`.

## 4. Cam kết

- Toàn bộ mã nguồn do AI hỗ trợ đã được khai báo ở trên; không che giấu việc sử dụng AI.
- Sinh viên chịu trách nhiệm về nội dung, tính đúng đắn của mã nguồn và khả năng giải thích từng phần khi giảng viên hỏi.
- Mã nguồn không sao chép từ sản phẩm khác; giao diện và tên thương hiệu "MarCompass" do nhóm tự đặt.
