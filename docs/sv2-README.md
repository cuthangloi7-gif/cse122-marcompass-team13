# MarCompass (BTL-13) — Phần việc SV2 (Giảng viên + Mock API)

Dự án thuộc học phần **Phát triển ứng dụng Web cơ bản – CSE122**.
Thư mục này chứa trọn bộ phần việc của **SV2**: **5 màn hình vai trò Giảng viên** + **Mock API (`db.json` & `js/api.js`)** + **tài liệu Git / Trello / OBS / AI**.

## 1. Cách chạy (2 cách cực nhanh)

### Cách 1: Mở chạy ngay (không cần cài gì)
- Mở trực tiếp file `pages/teacher-dashboard.html` bằng trình duyệt (Chrome/Edge).
- Hệ thống tự dùng `localStorage` kèm dữ liệu mẫu từ `js/seed-data.js` → vẫn Thêm / Sửa / Lưu trữ / Xóa / Chấm điểm đầy đủ.
- Nút **Khôi phục dữ liệu mẫu** ở góc dưới menu trái dùng để đưa dữ liệu về ban đầu.

### Cách 2: Chạy kèm JSON Server (đúng chuẩn REST API)
```bash
npx json-server db.json --port 3000
```
Sau đó mở `pages/teacher-dashboard.html`. File `js/api.js` tự nhận ra server `:3000` và đổi nhãn ở góc trái sang **`Nguồn: JSON Server (:3000)`**.

## 2. Danh sách 5 màn hình SV2 đã làm

| STT | Tệp | Chức năng chính | CRUD | Video OBS |
|---|---|---|---|---|
| 1 | `pages/teacher-dashboard.html` | Tổng quan lớp, KPI, bài nộp chờ chấm, chiến dịch gần đây | R | `SV2-01-teacher-dashboard.mp4` |
| 2 | `pages/teacher-campaign-manage.html` | Quản lý chiến dịch mẫu, case study, xem chi tiết 4P, lọc/tìm, lưu trữ | C/R/U/D | `SV2-02-teacher-campaign-manage.mp4` |
| 3 | `pages/teacher-topic-manage.html` | Quản lý bài giảng lý thuyết theo chương & ví dụ minh họa | C/R/U/D | `SV2-03-teacher-topic-manage.mp4` |
| 4 | `pages/teacher-exercise-build.html` | 2 tab: Soạn đề bài tập 4P & Chấm điểm + phản hồi bài nộp | C/R/U/D | `SV2-04-teacher-exercise-build.mp4` |
| 5 | `pages/teacher-analysis.html` | Biểu đồ điểm TB từng khâu 4P, chỉ rõ khâu yếu nhất, bảng điểm SV | R | `SV2-05-teacher-analysis.mp4` |

*(Ghi chú: 4 màn hình 1, 2, 4, 5 được gán thẳng SV2 trong bảng kiểm kê; màn hình 3 `teacher-topic-manage.html` nằm ở Mục 08 thuộc vai trò Giảng viên nên đã làm luôn cho đủ 100%.)*

## 3. Cấu trúc thư mục

```text
cse122-marcompass-sv2/
├── README.md
├── db.json                              # Mock API đủ 9 entity (users, courses, topics, campaigns, mktMixes, journeys, segments, exercises, submissions)
├── docs/
│   ├── sv2-checklist.md                 # Git commit, Trello, kịch bản quay OBS & câu hỏi bảo vệ
│   └── ai-usage-report.md               # Khai báo sử dụng AI (Mục 21)
├── css/
│   ├── style.css                        # Giao diện chung
│   └── responsive.css                   # Tablet & mobile
├── js/
│   ├── seed-data.js                     # Dữ liệu mẫu offline (đồng bộ từ db.json)
│   ├── api.js                           # Tầng gọi CRUD (JSON Server + fallback LocalStorage)
│   ├── main.js                          # Sidebar, Topbar, Toast, Modal, Validate, Badge
│   └── modules/
│       ├── teacher-dashboard.js
│       ├── teacher-campaign-manage.js
│       ├── teacher-topic-manage.js
│       ├── teacher-exercise-build.js
│       └── teacher-analysis.js
└── pages/
    ├── teacher-dashboard.html
    ├── teacher-campaign-manage.html
    ├── teacher-topic-manage.html
    ├── teacher-exercise-build.html
    └── teacher-analysis.html
```
