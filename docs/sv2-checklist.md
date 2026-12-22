# Checklist SV2: Git, Trello, Quay OBS & Bảo vệ

## 1. Quy trình GitHub cho SV2 (Mục 16)
Quy trình: `task → branch → code → commit → push → PR → review → merge dev → main`

Tên nhánh gợi ý:
- `feature/sv2-mock-api`
- `feature/sv2-teacher-dashboard`
- `feature/sv2-teacher-campaign`
- `feature/sv2-teacher-topic`
- `feature/sv2-teacher-exercise`
- `feature/sv2-teacher-analysis`

Mẫu commit chuẩn (Conventional Commit — **KHÔNG** ghi `update`, `done`, `final`):
```text
feat: add db.json mock API and api.js helper for all 9 entities
feat: build teacher dashboard with KPI cards and pending submissions
feat: implement campaign and 4P CRUD with search, filter and archive
feat: add theory topic management CRUD page for teacher role
feat: build exercise creator and submission grading workflow
feat: add 4P class analysis chart and student score summary
docs: add SV2 README, OBS script and AI usage report
```

**Trách nhiệm chéo của SV2**: review PR của SV1 & SV3 (kiểm tra gọi đúng tên entity trong `db.json` và dùng đúng hàm `API.list/create/update/remove`).

## 2. Danh sách Task Trello gợi ý (Mục 17)
Các cột: `TỒN ĐỌNG → CẦN LÀM → ĐANG LÀM → CHỜ DUYỆT → HOÀN THÀNH`

- **SV2-T01**: Dựng mockup Figma/Canva 5 màn hình Giảng viên
- **SV2-T02**: Thiết kế `db.json` (9 entity) & `js/api.js`
- **SV2-T03**: Code `teacher-dashboard.html` + responsive
- **SV2-T04**: Code `teacher-campaign-manage.html` (CRUD + 4P + lọc + lưu trữ)
- **SV2-T05**: Code `teacher-topic-manage.html` (CRUD bài giảng)
- **SV2-T06**: Code `teacher-exercise-build.html` (tạo đề + chấm bài)
- **SV2-T07**: Code `teacher-analysis.html` (biểu đồ 4P + gợi ý giảng dạy)
- **SV2-T08**: Quay 5 video OBS + cập nhật README & `ai-usage-report.md`

## 3. Kịch bản quay 5 video OBS (Mục 18)
Tên file bắt buộc:
1. `SV2-01-teacher-dashboard.mp4`
2. `SV2-02-teacher-campaign-manage.mp4`
3. `SV2-03-teacher-topic-manage.mp4`
4. `SV2-04-teacher-exercise-build.mp4`
5. `SV2-05-teacher-analysis.mp4`

Trong **mỗi video (3–5 phút)** nhớ làm đủ 6 ý:
1. Hiện mặt + giọng nói rõ ràng.
2. Mở mockup Figma/Canva và nói ngắn gọn vì sao bố trí như vậy.
3. Mở file HTML/CSS/JS đúng trang đó, chỉ luồng: `HTML → JS → API.list/create/update/remove → render bảng`.
4. Chạy demo chức năng thật (tìm kiếm, lọc, thêm/sửa/lưu trữ, chấm bài, validation báo lỗi khi bỏ trống).
5. **Sửa nhỏ tại chỗ** (VD: đổi chữ nút, đổi màu badge, thêm 1 filter), reload trình duyệt chứng minh chạy đúng.
6. Mở terminal/GitHub chỉ rõ nhánh & commit của màn hình đó.

## 4. Mẹo trả lời nhanh khi giảng viên hỏi sửa 5–10 phút
- **Thêm trạng thái mới** (VD: `"paused"` - Tạm dừng): thêm option trong `<select>` của HTML và thêm 1 dòng vào `map` trong `badgeStatus()` ở `js/main.js`.
- **Thêm validation ngân sách tối thiểu** (VD: >= 1 triệu): sửa điều kiện `budgetVal <= 0` thành `budgetVal < 1000000` trong `validateCampaignForm()` (`js/modules/teacher-campaign-manage.js`).
- **Xử lý khi API trả mảng rỗng**: mỗi hàm `render...()` đều đã gọi `UI.renderEmpty(...)` khi `filtered.length === 0`.
- **Đổi ngưỡng màu biểu đồ 4P**: sửa `p.avg >= 7.5 ? "good" : p.avg >= 6 ? "mid" : "weak"` trong `js/modules/teacher-analysis.js`.
- **Thu nhỏ màn hình mobile**: mở DevTools (F12) → chọn khung 390px → menu tự gọn thành nút `☰`.
