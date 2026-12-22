# Đề cương 3 video OBS — phần SV3

> Trọng số **30%**: video thuyết minh + khả năng **làm lại theo yêu cầu** của giảng viên.
> Đề tài yêu cầu đủ 7 yếu tố trong mỗi video. Tên tệp bắt buộc theo mẫu `SV3-01-<tên-màn-hình>.mp4`.
> Đặt máy quay 1080p, OBS Scene gồm: toàn màn hình + webcam góc phụ (bắt buộc thấy mặt), mic rõ.

## Khung 7 yếu tố bắt buộc (áp cho cả 3 video)

| # | Yếu tố | Cách đáp |
|---|---|---|
| 1 | Thấy mặt và nghe giọng nói | Webcam overlay, nói liên tục chứ không để chữ tự chạy |
| 2 | Mở Figma/Canva và **lý giải** vì sao chọn thiết kế đó | Mở mockup trước, nói về luồng mắt, vì sao đặt chỉ số nào ở đâu |
| 3 | Mở đúng tệp HTML/CSS/JS | Mở VS Code cạnh trình duyệt, bấm `Ctrl+P` mở đúng tệp khi được hỏi |
| 4 | Giải thích bố cục và logic nghiệp vụ | Dẫn từ `<div id="mc-header">` → `initLayout()` → `list()` → `render()` |
| 5 | Sửa một thay đổi nhỏ và chạy lại | Mỗi video có sẵn 1 bài thay đổi ở mục dưới |
| 6 | Commit lên GitHub đúng quy ước tên / nhánh / commit | Làm thật trước camera, không dựng lại |
| 7 | Làm lại một thao tác theo yêu cầu | Tự bấm lại luồng chính, không nhờ AI |

---

## SV3-01-admin-dashboard.mp4 — Giám sát hệ thống (dự kiến 5–6 phút)

| Phút | Nội dung | Nói gì |
|---|---|---|
| 0:00–0:30 | Giới thiệu | Tên, MSSV 2551271176, vai trò SV3: quản trị viên + tích hợp bố cục điều hướng. Câu mở đầu: "Hệ thống có ba loại người dùng, và người quản trị cần nhìn thấy sức khoẻ của toàn bộ hệ thống trong một màn hình." |
| 0:30–1:30 | Mở mockup Figma | Chỉ vào lưới: vì sao 4 chỉ số đặt trên cùng, vì sao hàng đợi nằm cạnh rà soát toàn vẹn, vì sao dùng biểu đồ cột thay vì biểu đồ tròn (dễ đọc số nhỏ, không cần thư viện) |
| 1:30–2:30 | `pages/admin-dashboard.html` | Khung `#mc-header` / `main` / `#mc-footer`, `aria-live="polite"` để người đọc màn hình nghe khi nội dung đổi, bộ skeleton dựng sẵn trong HTML để không có khoảnh khắc trắng |
| 2:30–4:00 | `js/modules/admin-dashboard.js` | `requireAdmin(user)` chặn sai vai trò; `Promise.all` gọi `list()` trên 9 nhóm dữ liệu một lượt; `buildKpis()` tính điểm trung bình; **điểm nói hay nhất:** đề tài không có nhóm `notifications`, nên hàng đợi và hoạt động đều *suy ra* từ `submissions`/`campaigns`/`users` qua `updatedAt`, không sửa `js/api.js` |
| 4:00–4:45 | `css/admin.css` + `js/admin-shared.js` | Vì sao tách tệp riêng: không sửa 3983 dòng của SV1 để tránh xung đột merge, theo tiền lệ `css/teacher.css` của SV2. Giải thích `barChart()` thuần CSS: `width` tính theo `max` của nhóm |
| 4:45–5:30 | **Sửa nhỏ + chạy lại** | Đổi nhãn chỉ số "Bài nộp chờ chấm" → "Chờ giảng viên chấm", hoặc đổi ngưỡng màu thanh. Reload, chỉ ra kết quả, rồi commit: `git add` + `git commit -m "style(admin): rename pending submissions KPI label"` + push |
| 5:30–6:00 | Kết | Tóm tắt 3 trạng thái đã xử lý: đang tải, rỗng, lỗi |

**Câu hỏi giảng viên hay hỏi + câu trả lời:** điểm trung bình 8.2 tính thế nào (chỉ trên bài `status === "graded"` và có `score`, nên khác tổng số bài nộp); vì sao "Rà soát toàn vẹn" ra số 0 (dữ liệu seed đủ khoá ngoại); làm sao reset (tab Cấu hình hệ thống → `resetDb()`).

---

## SV3-02-admin-user.mp4 — Quản lý người dùng (dự kiến 6–7 phút)

| Phút | Nội dung | Nói gì |
|---|---|---|
| 0:00–0:30 | Giới thiệu nhanh | Màn hình C/R/U/D của khu vực quản trị |
| 0:30–1:15 | Mockup | Vì sao dùng bảng thay vì thẻ: so sánh nhiều bản ghi theo cột; vì sao cột thao tác nằm phải cùng icon-button |
| 1:15–2:15 | Đọc dữ liệu | `list("users")` qua mock API có độ trễ mô phỏng 160–260 ms, nên skeleton hiện thật; `paginate()` cắt mảng theo `perPage` |
| 2:15–3:30 | Lọc và sắp xếp | `filteredUsers()` nối ba điều kiện AND; `sortRows()` dùng `localeCompare(..., "vi")` cho chuỗi và phép trừ cho số; `aria-sort` để bàn đọc màn hình biết chiều; lưu ý: `status` không có trong seed nên phải chuẩn hoá `undefined` → `active` **trước khi sort** |
| 3:30–4:45 | **Làm thật trước camera** | Thêm người dùng mới với email trùng một email có sẵn → để lỗi hiện ra → giải thích `check()` trong `validateForm` phát hiện trùng và chặn. Sau đó sửa email hợp lệ, lưu, chỉ bản ghi xuất hiện và chip đếm tăng |
| 4:45–5:30 | Khoá và xoá | `confirmDialog()` trả về Promise; vì sao khoá thay vì xoá (giữ bài làm); vì sao nút khoá/xoá của **chính tài khoản đang đăng nhập** bị `disabled` — tránh tự khoá mình khỏi hệ thống |
| 5:30–6:15 | **Sửa nhỏ + chạy lại** | Thêm bộ lọc theo lớp, hoặc đổi `perPage` mặc định. Reload, quay kết quả, commit + push |
| 6:15–6:45 | Kết | Xuất JSON có che mật khẩu thành `******` |

**Câu hỏi hay gặp:** mật khẩu lưu plaintext có được không (prototype chạy localStorage nên chấp nhận, nhưng production phải băm — nói rõ giới hạn này ghi điểm); vì sao không dùng `confirm()` của trình duyệt (`<dialog>` native style được, không bị chặn bởi tab).

---

## SV3-03-admin-config.mp4 — Kho case study & cấu hình (dự kiến 6–7 phút)

| Phút | Nội dung | Nói gì |
|---|---|---|
| 0:00–0:30 | Giới thiệu | Một màn hình ba tab vì cả ba cùng phục vụ "dữ liệu dùng chung" |
| 0:30–1:15 | Mockup + tab | Vì sao gom tab thay vì 3 trang riêng: cùng một đối tượng nghiệp vụ, giảm điều hướng; `role="tablist"` và điều hướng được bằng phím ← → |
| 1:15–2:30 | Tab 1 — kho case study | Lọc ngành sinh chip tự động từ dữ liệu qua `groupCount()`, không hardcode ngành; cột *Độ đầy đủ* kiểm tra `mktMixes` và `journeys` để báo case study chưa dùng được; nút duyệt đổi `isPublic` → ảnh hưởng trực tiếp thư viện trang khách của SV1 |
| 2:30–4:00 | Tab 2 — chuẩn hoá dữ liệu | **Đây là phần nên nói kỹ nhất, đúng nghiệp vụ "Chuẩn hóa dữ liệu" của đề.** 7 phép rà soát; demo bấm nút *Chuẩn hoá*: `users.status` rỗng → `update()` từng bản ghi; giải thích vì sao không sửa `seed.js` (tránh đụng tệp SV1) |
| 4:00–5:00 | Tab 3 — cấu hình hệ thống | Đọc hằng số từ `js/constants.js` thay vì nhập lại; dung lượng kho đo bằng `new Blob(JSON.stringify(db)).size`; `resetDb()` khôi phục seed qua hộp thoại xác nhận |
| 5:00–6:00 | **Sửa nhỏ + chạy lại** | Thêm phép rà soát thứ 8 (ví dụ chiến dịch thiếu `summary`), chạy lại, chỉ kết quả. Commit + push |
| 6:00–6:30 | Kết | Liên kết sang `docs/sv3-integration-report.md`: vì sao thứ tự merge là SV1 → SV2 → SV3 |

**Câu hỏi hay gặp:** "Chuẩn hoá dữ liệu" nghĩa là gì trong đề tài (một thực thể chỉ thuộc một nhóm cha, không khoá ngoại mồ côi, không trùng định danh, trường bắt buộc phải có); nếu backend thật thì làm sao (migration + ràng buộc UNIQUE/FOREIGN KEY, `status` có default).

---

## Checklist trước khi bấm quay (làm cho cả 3 video)

- [ ] Đăng nhập `admin@e.tlu.edu.vn` / `123456`
- [ ] Dọn dữ liệu thử nghiệm: tab Cấu hình hệ thống → *Khôi phục dữ liệu gốc*
- [ ] Mở sẵn mockup Figma/Canva ở tab đầu tiên
- [ ] Mở VS Code đúng tệp, tắt popup đăng nhập GitHub
- [ ] Tắt thông báo Windows/Zalo/Slack (tránh lộ nội dung cá nhân lên video)
- [ ] Kiểm tra mic bằng Recording Mixer trong OBS
- [ ] Bài "sửa nhỏ" đã nghĩ xong từ trước và **tự tay làm được không cần AI**
- [ ] Tên tệp đúng: `SV3-01-admin-dashboard.mp4`, `SV3-02-admin-user.mp4`, `SV3-03-admin-config.mp4`
- [ ] Dán link video vào `design/figma-link.txt`

## Điểm chốt quan trọng nhất

Mục 30% không chấm video hay, mà chấm **bạn có làm lại được không**. Vì vậy: hãy đọc kỹ ba module và tự tay gõ lại luồng thêm–sửa–khoá–xoá mà không nhìn tài liệu. Nếu chỗ nào chưa giải thích được dòng mã, hỏi tôi ngay để tôi giải thích — **đừng để tôi sửa hộ**, vì giảng viên sẽ bắt bạn làm lại trực tiếp.
