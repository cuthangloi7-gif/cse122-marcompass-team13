# Đề xuất đề tài — MarCompass (BTL-13, Nhóm 13)

Học phần: CSE122 – Phát triển ứng dụng Web cơ bản · Nhóm 3 sinh viên · Loại sản phẩm: Web frontend nguyên mẫu, nhiều vai trò, CRUD, responsive, mock API.

## 1. Lĩnh vực

Giáo dục đại học, giảng dạy môn Marketing: lý thuyết 4P, phân khúc thị trường (STP), customer journey, chiến dịch truyền thông thương hiệu.

## 2. Tóm tắt sản phẩm

MarCompass giúp **giảng viên** dựng học liệu trực quan (bộ lý thuyết 4P, kho case study, đề kiểm tra, bảng phân tích chiến dịch) và giúp **sinh viên** học qua thực hành (mô phỏng chiến dịch 4P từng bước, tự vẽ customer journey, khám phá bản đồ phân khúc, làm và nộp bài tập có chấm điểm theo từng nhánh). Sản phẩm là frontend nhiều trang, dữ liệu đi qua mock API lưu trong trình duyệt.

## 3. Ngữ cảnh và vấn đề

Marketing là môn cần tư duy chiến lược và thực hành nhiều, nhưng các khái niệm như 4P hay customer journey rất trừu tượng nếu chỉ học lý thuyết.

| Mã | Vấn đề | Màn hình giải quyết |
|---|---|---|
| P1 | Khái niệm 4P và hành trình khách hàng trừu tượng, khó gắn với chiến dịch thực tế | `student-campaign-sim.html`, `student-journey.html` |
| P2 | Sinh viên không thấy quyết định ở từng nhánh P tác động thế nào đến hiệu quả chiến dịch | `student-journey.html`, `student-exercise.html` |
| P3 | Học liệu nằm rải rác, khó cập nhật, khó theo dõi tiến độ | `teacher-topic-manage.html`, `admin-config.html` |
| P4 | Giảng viên tốn thời gian soạn đề, chấm bài và khó phát hiện sinh viên yếu ở khâu nào | `teacher-exercise-build.html`, `teacher-analysis.html`, `student-dashboard.html` |
| P5 | Tài khoản, kho case study và chất lượng dữ liệu không có người kiểm soát | `admin-user.html`, `admin-dashboard.html` |

## 4. Mục tiêu

- **O1** Biến bài toán dạy–học Marketing thành sản phẩm frontend có hành trình người dùng rõ ràng.
- **O2** Đủ giao diện cho 4 vai trò Khách – Sinh viên – Giảng viên – Quản trị viên để nghiệp vụ chạy từ đầu đến cuối.
- **O3** Thể hiện CRUD và trạng thái nghiệp vụ: chiến dịch 4P, journey, phân khúc, bài tập, nộp bài, chấm điểm, duyệt nội dung, khoá tài khoản.
- **O4** Dùng JavaScript/DOM cho mô phỏng 4P, vẽ journey, phân khúc, tìm kiếm, lọc, validate, thẻ trạng thái.
- **O5** Dữ liệu qua mock API / LocalStorage.
- **O6** Tối thiểu 3 cách truyền đạt kiến thức trực quan.
- **O7** Làm việc nhóm bằng Trello và Git theo nhánh + PR.

## 5. Các vai trò

| Vai trò | Trách nhiệm chính | Màn hình |
|---|---|---|
| Khách | Xem giới thiệu môn học, case study mẫu, mô phỏng công khai | `index.html`, `visitor-campaign-gallery.html`, `visitor-sim-preview.html` |
| Sinh viên | Học lý thuyết, chạy mô phỏng, vẽ journey, làm bài, xem điểm và tiến độ | `student-dashboard.html`, `student-campaign-sim.html`, `student-journey.html`, `student-segment.html`, `student-exercise.html` |
| Giảng viên | Dựng học liệu, xây bộ phân tích, giao bài, chấm và phản hồi | `teacher-dashboard.html`, `teacher-campaign-manage.html`, `teacher-topic-manage.html`, `teacher-exercise-build.html`, `teacher-analysis.html` |
| Quản trị viên | Quản lý tài khoản, kho case study, cấu hình, báo cáo hệ thống | `admin-dashboard.html`, `admin-user.html`, `admin-config.html` |
| Dùng chung | Đăng nhập, đăng ký, quên mật khẩu, hồ sơ, cài đặt, thông báo, trang lỗi | `login.html`, `register.html`, `forgot-password.html`, `profile.html`, `settings.html`, `notifications.html`, `403.html`, `404.html` |

## 6. Hành trình người dùng tổng quát

```
Khám phá / đăng nhập
   ↓
Thực hiện nghiệp vụ theo vai trò (sinh viên xây chiến dịch 4P, vẽ journey; giảng viên dựng học liệu, chấm bài)
   ↓
Xem trạng thái / dữ liệu / phản hồi (hiệu quả chiến dịch, điểm bài tập, tiến độ)
   ↓
Vai trò vận hành duyệt / xử lý (giảng viên duyệt bộ phân tích, admin duyệt case study)
   ↓
Bảng điều khiển / báo cáo / hoàn tất
```

## 7. Ba cách truyền đạt kiến thức trực quan

1. **Mô phỏng chiến dịch 4P từng bước** — `student-campaign-sim.html`: trình hướng dẫn 4 nhánh Product–Price–Place–Promotion có tiến/lùi, giải thích vai trò từng nhánh, tổng hợp thành bản kế hoạch.
2. **Customer journey tương tác** — `student-journey.html`: trục 5 giai đoạn Nhận biết → Cân nhắc → Mua → Dùng → Trung thành, mỗi điểm chạm hiển thị cảm xúc và nhiệm vụ marketing.
3. **Gallery case study thẻ lật** — `visitor-campaign-gallery.html`: mặt trước là chiến dịch/thương hiệu, mặt sau là phân tích 4P thực tế để tự kiểm tra kiến thức.
4. **(Thêm) Sơ đồ phân khúc định vị** — `student-segment.html`: bong bóng theo thị phần, tooltip chân dung khách hàng.

## 8. Dữ liệu giả lập

Chín thực thể: `users`, `courses`, `topics`, `campaigns`, `mktMixes`, `journeys`, `segments`, `exercises`, `submissions`. Lưu trong `localStorage` (`marcompass_db_v1`), khởi tạo từ `assets/data/seed.js`, bản sao JSON Server ở `db.json`. Quy tắc CRUD của đề bài được áp dụng: với dữ liệu nghiệp vụ, xoá được thay bằng vô hiệu hoá / lưu trữ — admin khoá tài khoản thay vì xoá, case study gỡ công khai thay vì xoá.

## 9. Kế hoạch và phân công

Chi tiết ở [docs/team-assignment.md](team-assignment.md). Tiến độ theo từng thẻ ở [docs/trello-board.csv](trello-board.csv).

## 10. Tiêu chí tự đánh giá theo đề bài

| Trọng số | Tiêu chí | Hiện trạng |
|---|---|---|
| 30% | Đầy đủ nghiệp vụ + chất lượng frontend | Đủ 24 màn hình theo bảng kiểm kê (9 khách + sinh viên, 5 giảng viên, 5 quản trị và trang lỗi, 5 dùng chung); CRUD đầy đủ ở cả 3 khu |
| 25% | Truyền đạt kiến thức trực quan | 4 cách, vượt mức tối thiểu 3 |
| 30% | Video OBS + làm lại được | Kịch bản theo phút đã có ở `docs/sv3-obs-video-outline.md`; quay video là phần đang làm |
| 15% | Git/GitHub + Trello + khai báo AI | Nhánh + commit Conventional, `docs/trello-board.csv`, `docs/sv3-ai-usage-report.md` |
