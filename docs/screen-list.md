# Danh sách màn hình — MarCompass (Nhóm 13)

Cập nhật: 21/12/2026 · Phụ trách đợt này: SV1 (Khách + Sinh viên + Đăng nhập dùng chung)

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
| 9 | Bài tập thực hành | `pages/student-exercise.html` | Sinh viên | Hoàn thành | Bộ lọc theo trạng thái kèm số lượng, chi tiết bài tập theo trạng thái: chưa làm (form 4 nhánh), đang chờ chấm (bài đã nộp), đã chấm (điểm từng nhánh, nhận xét, đáp án tham khảo), bị từ chối (làm lại); validate 30 ký tự/nhánh, hộp thoại xác nhận nộp | `exercises`, `submissions`, `campaigns`, `mktMixes`, `topics`, `segments` |

## 2. Quy ước đặt tên & cấu trúc chung

- Mỗi trang HTML chỉ chứa khung `#mc-header`, `#mc-footer` và vùng nội dung; logic nằm ở `js/modules/<tên>.js` tương ứng.
- Trang sinh viên gọi `initLayout({ active, requireAuth: true })` — tự chuyển về `login.html?redirect=...` nếu chưa đăng nhập.
- Thành phần giao diện dùng tiền tố `mc-` (tránh đụng độ Bootstrap), hộp thoại dùng `<dialog>` native + validate tự viết.
- Breakpoint responsive: 1199px, 991px, 899px, 767px, 575px (đã kiểm tra tới 375px không tràn ngang).

## 3. Màn hình ngoài phạm vi SV1 (thành viên khác phụ trách)

| Màn hình dự kiến | Vai trò | Trạng thái |
|---|---|---|
| Dashboard giảng viên, quản lý lớp/bài tập, chấm bài | Giảng viên | Chưa thực hiện trong nhánh `feature/sv1-khach-sinh-vien` |
| Quản trị người dùng, nội dung, thống kê hệ thống | Quản trị viên | Chưa thực hiện trong nhánh `feature/sv1-khach-sinh-vien` |

> Dữ liệu mẫu đã có sẵn tài khoản giảng viên (`dung.pham@e.tlu.edu.vn`) và quản trị viên (`admin@e.tlu.edu.vn`), mật khẩu `123456`, để nhóm phát triển tiếp.
