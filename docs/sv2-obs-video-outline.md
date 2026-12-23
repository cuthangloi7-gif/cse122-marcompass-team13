# Đề cương 5 video OBS — phần SV2 (khu Giảng viên)

> Trọng số **30%**: video thuyết minh + khả năng **làm lại theo yêu cầu** của giảng viên.
> Mỗi video phải đủ 7 yếu tố. Tên tệp bắt buộc theo mẫu `SV2-NN-<tên-màn-hình>.mp4`.
> Đặt máy quay 1080p. OBS Scene gồm: toàn màn hình (chia đôi VS Code trái + Chrome phải) + webcam góc phụ (bắt buộc thấy mặt) + mic rõ.

## Khung 7 yếu tố bắt buộc (áp cho cả 5 video)

| # | Yếu tố | Cách đáp |
|---|---|---|
| 1 | Thấy mặt và nghe giọng nói | Webcam overlay, nói liên tục chứ không để chữ tự chạy |
| 2 | Mở Figma/Canva và **lý giải** vì sao chọn thiết kế đó | Mở Canva nhóm (link trong `design/figma-link.txt`) hoặc ảnh mockup, nói về vì sao đặt bảng/modal/KPI ở vị trí đó |
| 3 | Mở đúng tệp HTML/CSS/JS | VS Code mở sẵn cạnh trình duyệt, bấm `Ctrl+P` mở đúng tệp khi được hỏi |
| 4 | Giải thích bố cục và logic nghiệp vụ | Dẫn chuỗi: hàm `load*()` → `API.list()` → `normalize()` → render → form → `API.create/update()` → `decorate*()` |
| 5 | Sửa một thay đổi nhỏ và chạy lại | Mỗi video có 1 bài "sửa nhỏ" riêng ở bảng dưới — nghĩ trước, tự tay làm không cần AI |
| 6 | Commit lên GitHub đúng quy ước | `git commit -m "type(scope): ..."` + push thật trước camera, không dựng lại |
| 7 | Làm lại một thao tác theo yêu cầu | Tự bấm lại luồng chính, không nhờ AI |

## Chuẩn bị chung trước khi bấm quay (làm 1 lần cho cả 5 video)

- [ ] Chạy app: mở `index.html` bằng Live Server hoặc server tĩnh bất kỳ.
- [ ] Đăng nhập giảng viên `dung.pham@e.tlu.edu.vn` / `123456` (id 4).
- [ ] Mở sẵn tab thứ hai đăng nhập sinh viên `khanh.nam@e.tlu.edu.vn` / `123456` để demo chéo.
- [ ] Vào Dashboard giảng viên → "Khôi phục dữ liệu mẫu" cho sạch trước video đầu.
- [ ] Mở sẵn tab Canva/Figma của nhóm.
- [ ] Tắt thông báo Windows/Zalo/Slack; kiểm tra mic bằng Recording Mixer trong OBS.
- [ ] Tên tệp đúng chuẩn `SV2-01-...mp4` … `SV2-05-...mp4`; quay xong upload Drive/YouTube unlisted rồi dán link vào `design/figma-link.txt`.

---

## SV2-01-teacher-dashboard.mp4 — Tổng quan khu giảng viên (5–6 phút)

| Phút | Nội dung | Nói gì |
|---|---|---|
| 0:00–0:30 | Giới thiệu | Họ tên, MSSV, vai trò SV2: khu Giảng viên 5 màn hình. Câu mở: "Giảng viên cần trong 1 màn hình: lớp có bao nhiêu sinh viên, còn bao nhiêu bài phải chấm, và điểm trung bình cả lớp." |
| 0:30–1:30 | Mở mockup/Canva | Vì sao 4 thẻ KPI đặt trên cùng (đọc nhanh trước khi thao tác), vì sao danh sách "chờ chấm" nằm cạnh chiến dịch gần đây (việc gấp vs tài liệu), vì sao sidebar trái + topbar (mô hình app quản trị quen thuộc) |
| 1:30–2:30 | Cổng đăng nhập `js/teacher-auth.js` | Chạy thật: mở tab ẩn danh vào thẳng `teacher-dashboard.html` → bị `location.replace("login.html?redirect=...")`; đăng nhập bằng tài khoản SV → `403.html` vì `user.role !== "teacher"`. Giải thích script chạy trong `<head>` nên người sai vai trò không kịp thấy nội dung trang |
| 2:30–4:00 | `js/modules/teacher-dashboard.js` | `loadDashboard()` gọi `Promise.all` 5 nhóm `API.list()` một lượt; `students = users.filter(role==="student")`; `avgScore` chỉ tính trên bài `status==="graded"` và có `score`; mỗi vùng nạp dữ liệu đi qua `UI.renderLoading` → `renderError` (chỉ 3 trạng thái loading/empty/error) |
| 4:00–4:45 | Tầng dữ liệu chung `js/teacher-api.js` | **Điểm nhấn tích hợp:** `loadDb()` đọc kho chung `marcompass_db_v1` của SV1, lần đầu merge seed SV2 (`sv2MergedV1`, id +20, email về `@e.tlu.edu.vn`); chế độ tối: `applyTheme()` đọc `marcompass_prefs_v1` đặt `data-mc-theme` — bật "Tối" ở trang Cài đặt rồi reload để thấy 5 trang GV đổi theo |
| 4:45–5:30 | **Sửa nhỏ + chạy lại + commit** | Đổi nhãn KPI "Sinh viên trong lớp" → "Sinh viên đang học" trong `teacher-dashboard.js`, reload chỉ kết quả, commit `style(teacher): doi nhan KPI dashboard` + push |
| 5:30–6:00 | Kết | Tóm tắt: màn hình này là cổng vào, mọi số liệu đều suy ra từ kho chung, không bảng phụ nào |

**Câu hỏi hội đồng hay hỏi + trả lời:**
- *Vì sao dashboard GV và dashboard Admin cùng thấy một con số?* Vì cả hai đọc chung `marcompass_db_v1`, không còn kho riêng `marcompass_sv2_db_v1`.
- *Điểm TB khác tổng bài nộp thế nào?* Điểm TB chỉ tính bài đã chấm; bài `pending`/`rejected` bị loại khỏi trung bình.
- *`UI.initLayout` làm gì?* Vẽ sidebar + topbar thống nhất cho cả 5 trang từ `NAV_ITEMS` trong `js/teacher-main.js`, khỏi lặp HTML.

---

## SV2-02-teacher-campaign-manage.mp4 — Quản lý chiến dịch & Case study (6–7 phút)

| Phút | Nội dung | Nói gì |
|---|---|---|
| 0:00–0:30 | Giới thiệu | Màn C/R/U/D đầy đủ nhất khu GV: thêm, sửa, xem 4P, lưu trữ, xóa, tìm kiếm, lọc |
| 0:30–1:15 | Mockup | Vì sao dùng bảng thay vì thẻ:so sánh nhiều chiến dịch theo cột (phân khúc/ngân sách/loại/trạng thái); vì sao "Xem 4P" tách modal riêng khỏi "Sửa" (chỉ đọc vs có ghi); vì sao nút Lưu trữ đổi thành "Mở lại" theo trạng thái |
| 1:15–2:30 | Đọc & lọc | `loadCampaigns()` gọi `API.list("campaigns")` + `API.list("mktMixes")`; `normalize()` trong `teacher-api.js` ghép `segment` từ `segmentId` qua bảng `segments`, suy `isCaseStudy` từ `isPublic`; `renderTable()` lọc AND 3 điều kiện keyword/segment/status, `populateSegmentFilter()` lấy danh sách phân khúc động từ dữ liệu chứ không hardcode |
| 2:30–3:45 | Tạo & sửa | `openCampaignForm(null)` vs có bản ghi; `validateCampaignForm()` check tên/thương hiệu/phân khúc/budget > 0/**đủ cả 4 ô 4P**; `handleSaveCampaign` ghi 2 bảng: `campaigns` rồi `mktMixes` theo `campaignId`. Chạy thật: tạo 1 chiến dịch mới → mở tab khu SV thấy ngay trong thư viện |
| 3:45–4:45 | decorateCreate — vì sao SV1 đọc được | `API.create("campaigns")` tự điền `segmentId` (tra theo tên), `isPublic = isCaseStudy`, `icon/color/industry` mặc định, `createdBy` lấy từ `marcompass_session_v1` → bản ghi đủ schema để trang khách/admin dùng không cần sửa gì |
| 4:45–5:30 | Archive vs Xóa | `archiveCampaign()` chỉ đổi `status: "archived"` (giữ dữ liệu, `decorateCreate` của bài tập bỏ qua bản archived); `deleteCampaign()` xóa cả mix kèm theo qua `API.remove` — giải thích vì sao phải xóa `mktMixes` trước (tránh khoá ngoại mồ côi) |
| 5:30–6:15 | **Sửa nhỏ + chạy lại + commit** | Thêm validate: tên chiến dịch trùng thì báo lỗi; hoặc đổi badge "Case study" thành màu khác. Reload, demo, commit `fix(teacher): kiem trung ten chien dich` + push |
| 6:15–6:45 | Kết | Nhắc: tìm kiếm lọc client-side trên `campaignsData`, không gọi lại API mỗi phím |

**Câu hỏi hay gặp:**
- *Xóa chiến dịch rồi thì bài tập trỏ vào nó sao?* Bài tập giữ `campaignId` cũ — nói được hướng xử lý tốt hơn là soft-delete hoặc set null (prototype chấp nhận, production phải ràng buộc FOREIGN KEY).
- *Vì sao budget hiển thị dạng tiền VN?* `UI.formatMoney()` trong `teacher-main.js` dùng `Intl.NumberFormat("vi-VN")`.

---

## SV2-03-teacher-topic-manage.mp4 — Quản lý lý thuyết (5–6 phút)

| Phút | Nội dung | Nói gì |
|---|---|---|
| 0:00–0:30 | Giới thiệu | Ngân hàng chủ đề lý thuyết theo chương — SV đọc ở khu Sinh viên, GV thêm/sửa/xóa ở đây |
| 0:30–1:15 | Mockup | Vì sao mỗi chủ đề có "ví dụ thực tế" riêng: đề bài yêu cầu truyền đạt kiến thức, ví dụ là phần GV hay sửa nhất; vì sao cột trạng thái draft/published |
| 1:15–2:30 | Đọc dữ liệu | `loadTopics()` → `normalize("topics")`: bản ghi SV1 không có `chapter` thì suy ra "Chương N" từ `order`, `durationMinutes` suy từ `lessons × 15`; seed SV2 merge vào có sẵn `chapter/durationMinutes/example` (id +20) → chỉ ra trên bảng: chương 1–5 từ SV1, chương song song từ SV2 |
| 2:30–3:45 | Form & validate | `handleSaveTopic()`: bắt buộc `chapter`, `title`, `durationMinutes > 0`; payload gửi đi có `status` draft/published; khi tạo mới `decorateCreate("topics")` tự tính `order` từ số trong chapter, `lessons = round(duration/15)`, icon mặc định 📚 — giải thích: để khu SV (schema SV1 cần `order/lessons`) đọc được ngay |
| 3:45–4:30 | Sửa & xóa | `editTopic(id)` nạp lại form từ `topicsData`; `deleteTopic(id)` qua `UI.confirm()` — tự viết bằng `<dialog>`-style overlay thay `confirm()` gốc của trình duyệt vì bị chặn bởi tab và không style được |
| 4:30–5:15 | **Sửa nhỏ + chạy lại + commit** | Thêm validation: thời lượng tối đa 120 phút cảnh báo; hoặc thêm nút lọc theo chương. Reload, demo, commit `feat(teacher): loc chu de theo chuong` + push |
| 5:15–5:45 | Kết | Liên kết nghiệp vụ: chủ đề published xuất hiện ở trang tài liệu khu SV — mở tại chỗ cho hội đồng thấy |

**Câu hỏi hay gặp:**
- *Vì sao `courseId` hardcode 1?* Prototype một môn học (Nguyên lý Marketing); schema đã chừa chỗ `courseId` để thêm môn sau — nói rõ giới hạn này ghi điểm.
- *Sửa lý thuyết có ảnh hưởng bài nộp không?* Không, `submissions` chỉ tham chiếu `exerciseId`.

---

## SV2-04-teacher-exercise-build.mp4 — Bài tập & Chấm điểm (7–8 phút) ⭐ video quan trọng nhất

| Phút | Nội dung | Nói gì |
|---|---|---|
| 0:00–0:30 | Giới thiệu | Đây là xương sống nghiệp vụ của cả đề tài: Giao bài → SV nộp → GV chấm → SV xem điểm → Admin thống kê. Video này chứng minh chuỗi thông suốt |
| 0:30–1:15 | Mockup | Vì sao 2 tab "Bài tập" / "Bài nộp" trên một trang: cùng một luồng nghiệp vụ, GV chuyển qua lại liên tục; vì sao chấm điểm bằng modal thay vì trang riêng |
| 1:15–2:30 | Tạo bài tập | `renderExercises()`: bảng tiêu đề/khâu 4P/hạn nộp/số bài nộp; `handleSaveExercise()` gửi `{title, prompt, focusP, dueDate, status}`; `decorateCreate("exercises")` **tự sinh mảng `questions[]` đủ 4 nhánh P** với label + hint từ prompt — nhờ vậy bài GV tạo ở đây hiện ngay trong trang nộp bài của SV1 (module `exercise.js` render từ `questions`) |
| 2:30–4:30 | **Demo chéo 2 tab (quay liền mạch)** | Tab SV: mở `student-exercise.html` chọn bài vừa tạo, điền 4 nhánh, nộp → `status: "pending"`. Tab GV: bấm tab "Bài nộp" thấy dòng mới, `normalize("submissions")` ghép `studentName` từ bảng users và `content` từ `answers` (SV1 lưu answers, GV hiển thị content). Bấm "Chấm" |
| 4:30–5:45 | Logic chấm | `openGradeModal(id)` hiển thị nguyên văn bài làm (`UI.escapeHtml` chống XSS); `handleSaveGrade()` validate điểm 0–10 + bắt buộc feedback, rồi `API.update("submissions", id, {score, feedback, status:"graded"})`; `decorateUpdate()` tự điền `gradedAt` (ISO now) + `gradedBy` (lấy `userId` từ session) — GV không nhập tay 2 trường này |
| 5:45–6:30 | Đầu ra chuỗi | Quay lại tab SV: bài chuyển "Đã chấm", hiện điểm + nhận xét. Mở `admin-dashboard.html`: KPI "bài chờ chấm" giảm 1, điểm TB lớp đổi theo — chứng minh một nguồn sự thật |
| 6:30–7:15 | **Sửa nhỏ + chạy lại + commit** | Thêm nút lọc bài nộp theo trạng thái; hoặc chặn nộp lại bài đã graded. Reload, demo, commit `feat(teacher): loc bai nop theo trang thai` + push |
| 7:15–7:45 | Kết | Nhắc 3 trạng thái đã xử lý: chưa có bài nộp (empty), API lỗi (error banner + toast), đang tải (skeleton) |

**Câu hỏi hay gặp:**
- *Điểm từng nhánh 4P (`pScores`) ở đâu ra?* Khu SV tự chấm nháp theo rubric từng nhánh khi nộp (seed có sẵn `pScores`); màn Phân tích lớp ưu tiên đọc `pScores`, không có thì suy từ `focusP` của bài tập.
- *Vì sao reject?* `status: "rejected"` giữ bài cũ + feedback, SV nộp lại được — tốt hơn xóa.
- *Hạn nộp kiểm tra ở đâu?* Nói thẳng: prototype chưa chặn nộp muộn, hướng sửa là so `new Date()` với `dueDate` trong `validateSubmission` — tự nhận giới hạn ghi điểm trung thực.

---

## SV2-05-teacher-analysis.mp4 — Phân tích lớp (5–6 phút)

| Phút | Nội dung | Nói gì |
|---|---|---|
| 0:00–0:30 | Giới thiệu | Màn khép kín luồng: từ điểm số của toàn lớp, phát hiện khâu 4P nào yếu để GV điều chỉnh bài giảng |
| 0:30–1:15 | Mockup | Vì sao biểu đồ thanh ngang thay vì tròn: so 4 giá trị gần nhau dễ hơn nhìn góc quạt; vì sao bảng điểm xếp theo sinh viên chứ không theo bài |
| 1:15–2:45 | `js/modules/teacher-analysis.js` | `loadAnalysis()` gọi `Promise.all([users, exercises, submissions])`; `graded = status==="graded" && score !== null`; 4 thẻ stat: điểm TB lớp, tỷ lệ đạt `>= 5`, khâu yếu nhất, số bài chờ chấm |
| 2:45–4:00 | Thuật toán 4P — phần ăn điểm nhất | `P_GROUPS.map`: **ưu tiên** tính TB từ `s.pScores[key]` (key viết thường — đây là lỗi từng gặp: `P_GROUPS` dùng "Product" còn dữ liệu lưu "product", biểu đồ trả số 0, phải `.toLowerCase()` mới khớp); fallback: gom bài theo `exercises.focusP`; `weakest = withData.reduce(min)`; vẽ thanh `width = avg × 10%` thuần CSS, màu good/mid/weak theo ngưỡng 7.5/6 |
| 4:00–4:45 | Gợi ý hành động | Khối "Khâu cần ôn tập" link thẳng sang `teacher-topic-manage.html` (bổ sung ví dụ) và `teacher-exercise-build.html` (giao thêm bài) — phân tích không dừng ở số liệu mà dẫn tới thao tác |
| 4:45–5:30 | **Sửa nhỏ + chạy lại + commit** | Thêm cột "Điểm cao nhất/thấp nhất" vào bảng sinh viên; hoặc đổi ngưỡng badge "Cần hỗ trợ" từ 6.5 xuống 7. Reload, demo, commit `style(teacher): doi nguong danh gia sinh vien` + push |
| 5:30–6:00 | Kết | Tóm cả đề tài trong 30 giây: 5 màn GV dùng chung kho dữ liệu với SV1/SV3, một lần nộp — cả hệ thống thấy |

**Câu hỏi hay gặp:**
- *Vì sao "Khâu 4P yếu nhất" có lúc ra "—"?* Khi chưa có bài nào có `pScores` và không có bài tập `focusP` cụ thể (fallback cần `count > 0`) — nói được điều kiện empty là hiểu code.
- *Tỷ lệ đạt sao nhảy số lẻ?* `Math.round(graded>=5 / graded × 100)`, mẫu nhỏ nên đổi từng nấc lớn — production nên tính theo sinh viên chứ không theo bài.

---

## Ghi thuật quay

- Mỗi video **quay một mạch phần sửa-nhỏ-commit** (không cắt dựng đoạn này) — đây là bằng chứng "làm lại được" của yếu tố 5 + 6.
- Nếu nói vấp, tạm dừng ghi hình, nghỉ 5 giây, quay lại đoạn đó — các đoạn khác được phép dựng nối.
- Bài "sửa nhỏ" nên chọn đúng cái mình hiểu nhất trong 3 gợi ý mỗi video; chuẩn bị sẵn trên máy một branch nháp `demo/sv2-fix` để commit thật rồi push, sau video reset lại.
- Sau khi xong cả 5: dán link vào `design/figma-link.txt`, commit `docs: bo sung link video OBS khu giang vien`, push lên `feature/sv2-giang-vien` (hoặc PR riêng vào `dev`).
