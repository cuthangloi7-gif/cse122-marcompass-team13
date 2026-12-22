# Mô tả Pull Request — dán trực tiếp vào GitHub

Repo: `cuthangloi7-gif/cse122-marcompass-team13` · **Base luôn là `dev`, không phải `main`.**
Tạo PR: `https://github.com/cuthangloi7-gif/cse122-marcompass-team13/pull/new/<tên-nhánh>`

> Thứ tự mở và merge bắt buộc: **SV1 → SV2 → SV3**. Nhánh SV3 được tạo bằng cách merge nhánh SV1 vào,
> nên nếu SV3 merge trước thì 30 tệp của SV1 sẽ bị tính trong PR của SV3. Xem `docs/sv3-integration-report.md` mục 2C.

---

## PR 1 — SV1

**Title:** `feat: khu vực Khách và Sinh viên (9 man hinh) + tang dung chung`

```markdown
## Phạm vi
SV1 phụ trách 9 màn hình Khách + Sinh viên và tầng dùng chung cho cả nhóm.

## Tầng dùng chung được thêm
- `css/style.css` (3983 dòng) + `css/responsive.css` — design system tiền tố `mc-*`, breakpoint 1199/991/899/767/575px
- `js/api.js` — mock API trên localStorage (`marcompass_db_v1`), `list/get/create/update/remove`, độ trễ mô phỏng 160–260 ms
- `js/main.js` — `initLayout({ active, requireAuth })`, header/footer dùng chung, toast, `escapeHtml`
- `js/constants.js` — hằng số 4P, 5 giai đoạn journey, trạng thái chiến dịch/bài nộp
- `assets/data/seed.js` + `db.json` — dữ liệu mẫu 9 nhóm thực thể

## Màn hình
| Vai trò | Màn hình |
|---|---|
| Khách | trang chủ, thư viện 6 case study thẻ lật, xem trước mô phỏng 4P |
| Dùng chung | đăng nhập (validate, hiện/ẩn mật khẩu, `?redirect=`, đăng nhập nhanh demo) |
| Sinh viên | dashboard, Studio 4P 4 nhánh, Customer Journey 5 giai đoạn, bản đồ phân khúc, bài tập có chấm điểm |

## Kiểm chứng
- Chạy qua HTTP server, đăng nhập `khanh.nam@e.tlu.edu.vn` / `123456`
- Responsive kiểm tra tới 375px không tràn ngang
- Không lỗi console trên cả 9 màn hình

## Lưu ý cho thành viên khác
SV3 có sửa `js/main.js` để phân nhánh điều hướng theo vai trò — xem commit `67ca5f1`, chỉ thêm chứ không xoá logic cũ.

## Declaration
- [ ] Tôi đã tự chạy thử toàn bộ luồng
- [ ] Tôi có thể làm lại thao tác trên lớp không cần trợ giúp
```

---

## PR 2 — SV2

**Title:** `feat: khu vực Giang vien (5 man hinh)`

```markdown
## Phạm vi
SV2 phụ trách 5 màn hình Giảng viên: dashboard, chiến dịch & case study, quản lý lý thuyết, bài tập & chấm điểm, phân tích lớp.

## Cài đặt
Tầng riêng theo hướng không đụng tệp SV1:
`css/teacher.css`, `css/teacher-responsive.css`, `js/teacher-api.js`, `js/teacher-main.js`, `js/teacher-seed-data.js`, `assets/data/teacher-db.json`.
localStorage key: `marcompass_sv2_db_v1`.

## Đã kiểm chứng khi tích hợp
SV3 đã thử merge cả ba nhánh vào `dev`: **không xung đột tệp nào** (tệp SV2 thay đổi không giao với SV1/SV3).
Trạng thái gộp chạy bình thường, không lỗi console.

## Hai điểm cần cả nhóm quyết (xem docs/sv3-integration-report.md)
1. Trang giảng viên **chưa chặn truy cập khi chưa đăng nhập** — mở trực tiếp URL vẫn vào được dữ liệu lớp.
   Cách sửa gọn: dùng `getSessionUser()` trong `js/api.js`, nếu `role !== "teacher"` thì `location.replace(pageUrl("403.html"))`. SV3 đã có sẵn `pages/403.html`.
2. `teacher-db.json` tạo giảng viên bản thứ hai, trùng với `users` trong `marcompass_db_v1` — cần chốt một nguồn.

Tôi sẵn sàng nhận 1 trong 2 việc, hoặc nhờ SV3 làm vì helper đã có sẵn.

## Declaration
- [ ] Đã tự chạy thử
- [ ] Có thể làm lại không cần trợ giúp
```

---

## PR 3 — SV3 (của bạn)

**Title:** `feat: khu vực Quan tri vien (3 man hinh) + tich hop dieu huong theo vai tro`

```markdown
## Phạm vi được giao
Quản trị viên + **tích hợp bố cục, điều hướng, dashboard**. Trách nhiệm chéo: nhất quán toàn dự án, phát hành.

## Màn hình thêm mới
| Màn hình | Nghiệp vụ | Điểm chính |
|---|---|---|
| `pages/admin-dashboard.html` | Read | 4 chỉ số vận hành, hàng đợi cần xử lý, rà soát toàn vẹn khoá ngoại, 4 biểu đồ cột thuần CSS, hoạt động gần đây |
| `pages/admin-user.html` | C/R/U/D | Tìm kiếm debounce, lọc vai trò + trạng thái có số đếm, bảng sort 4 cột, phân trang 5/8/12/20, validate email duy nhất, khoá/mở khoá và xoá có xác nhận, tự bảo vệ tài khoản đang đăng nhập, xuất JSON che mật khẩu |
| `pages/admin-config.html` | C/R/U/D | 3 tab (kho case study có duyệt công khai, chuẩn hoá dữ liệu 7 phép rà soát + tự sửa, cấu hình hệ thống + `resetDb()`) |
| `pages/403.html`, `pages/404.html` | — | Trang trạng thái dùng chung module, điều hướng theo vai trò |

## Tích hợp dùng chung — tệp duy nhất bị sửa
`js/main.js`: thêm `NAV_TEACHER`, `NAV_ADMIN`, `ROLE_HOME`, `navForRole(user, isStudentPage)`.
**Lý do:** trước đó header chỉ phân biệt khách/sinh viên nên giảng viên và quản trị viên đăng nhập xong vẫn thấy menu của khách.

## Không đụng vào
`js/api.js`, `js/constants.js`, `css/style.css`, `css/responsive.css`, `assets/data/seed.js`.
Bổ sung theo tiền lệ `css/teacher.css` của SV2: `css/admin.css` (60 quy tắc) và `js/admin-shared.js`.

## Hai quy ước nghiệp vụ đáng chú ý
- `users` trong seed **không có** trường `status`; quy ước `undefined` = đang hoạt động, trạng thái chỉ ghi khi quản trị viên thao tác → không phải sửa seed của SV1.
- Đề tài **không có** nhóm `notifications`; mọi số liệu dashboard đều suy ra từ `users`/`campaigns`/`submissions` qua `updatedAt`, không thêm nhóm mới vào api.

## Đã kiểm chứng thật (Chrome, `python -m http.server`)
- Đăng nhập `admin@e.tlu.edu.vn` / `123456`: đủ 3 màn hình, **không lỗi console**
- CRUD người dùng: tạo `id` tự sinh và ghi xuống localStorage, khoá → chip đếm cập nhật, xoá → mất khỏi kho
- Validate chặn email trùng, mật khẩu < 6 ký tự, MSSV sai định dạng
- Nút "Chuẩn hoá" sửa 5 tài khoản thiếu `status`, phép rà soát về 0
- Duyệt case study đổi nhãn Chờ duyệt → Công khai
- Đăng nhập sinh viên rồi mở `admin-user.html` → bị đẩy sang `403.html`
- Trang sinh viên SV1 không hồi quy (đã kiểm tra dashboard: nav, lời chào, 4 chỉ số)
- Trạng thái gộp cả 3 nhánh: 63 tệp, merge sạch, chạy được
- Không tràn ngang ở khung nhìn 489px (`scrollWidth` = `clientWidth`)

## Cách test
    py -3 -m http.server 8137
    mở http://localhost:8137/pages/login.html  →  admin@e.tlu.edu.vn / 123456

## Còn lại của SV3
Mockup Figma/Canva 3 màn hình, video OBS `SV3-01/02/03`, rà responsive 375px toàn dự án, merge `dev` → `main`.
Đề cương chi tiết: `docs/sv3-obs-video-outline.md`. Hiện trạng từng hạng mục: `docs/sv3-checklist.md`.

## Declaration
- [ ] Tôi hiểu và giải thích được từng dòng trong các tệp SV3
- [ ] Tôi làm lại được luồng thêm/sửa/khoá/xoá và chuẩn hoá dữ liệu không cần AI
- [ ] Đã khai báo sử dụng AI tại `docs/sv3-ai-usage-report.md`
```

---

## Sau khi cả ba PR được merge

Cả nhóm mở PR cuối `dev` → `main` để phát hành. Khi đó trang mặc định của repo sẽ hiển thị sản phẩm hoàn chỉnh thay vì repo trống như hiện tại (`main` = `1c463eb`, chỉ có Initial commit + README).
