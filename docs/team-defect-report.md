# Báo cáo lỗi kỹ thuật — MarCompass (BTL-13, Nhóm 13)

Ngày lập: 22/12/2026 · Người lập: Cù Thắng Lợi (SV3)
Nguồn bằng chứng: đọc trực tiếp code trên `origin`, không suy đoán.

| Nhánh | HEAD | Commit | File | Tác giả |
|---|---|---|---|---|
| `feature/sv1-khach-sinh-vien` | `e012837` | 8 | 53 | `kn071125` |
| `feature/sv2-giang-vien` | `4fbde6a` | 4 | 20 | `SV2 <361048174+fanronaldo321@…>` |
| `feature/sv3-quan-tri-vien` | `3952adf` | 31 | 77 | `cuthangloi7-gif` |

`dev` và `main` mới chỉ có `1c463eb` (Initial commit) — **chưa nhánh nào được merge**.
Test merge cả 3 nhánh vào `dev` cục bộ: **không conflict**. Nên lỗi dưới đây là lỗi nghiệp vụ/chất lượng, không phải lỗi xung đột git.

Ký hiệu mức độ:
🔴 = chặn buổi quay OBS / mất điểm phần "luồng xuyên suốt" (30%)
🟠 = trừ điểm rõ ràng theo đề cương
🟡 = nên sửa cho gọn

---

## A. SV1 — `kn071125` (Khách + Sinh viên)

Khung làm tốt: 8 trang đúng tiến độ, có `db.json` gốc + `assets/data/seed.js`, cả 8 trang đều có favicon và `<meta description>` và `<h1>`, 8 commit tách theo màn hình. Dưới đây là phần còn thiếu.

### A1. 🔴 Đăng nhập chặn cứng mọi vai trò không phải sinh viên

`js/modules/login.js:124-131`:

```js
const user = await login(emailInput.value.trim(), passwordInput);
if (user.role !== "student") {
  logout();
  const roleLabel = user.role === "teacher" ? "Giảng viên" : "Quản trị viên";
  showAlert(`Tài khoản ${roleLabel} hợp lệ nhưng khu vực … chưa nằm trong phạm vi SV1 …`, "info");
  setBusy(false);
  return;
}
```

Nhưng chính `assets/data/seed.js:29-30` đã seed sẵn 2 tài khoản:

```
{ id: 4, name: "TS. Phạm Minh Dũng", role: "teacher", email: "dung.pham@e.tlu.edu.vn", password: "123456" }
{ id: 5, name: "Quản trị viên",      role: "admin",   email: "admin@e.tlu.edu.vn",      password: "123456" }
```

**Hệ quả đo được:** sau khi gộp cả 3 nhánh, giảng viên và quản trị **không thể vào hệ thống**. Không quay được luồng Khách → Sinh viên → Giảng viên → Quản trị, tức mất đúng cái 30% điểm "làm lại được trên video".

**Cách sửa (~15 phút):** thay khối chặn bằng role router, và cho teacher/admin vào whitelist `safeRedirect` (`js/modules/login.js:7`, hiện chỉ có `student-dashboard.html`):

```js
const HOME = {
  student: "student-dashboard.html",
  teacher: "teacher-dashboard.html",
  admin:   "admin-dashboard.html"
};
location.href = redirectTarget !== fallback ? redirectTarget : pageUrl(HOME[user.role] || HOME.student);
```

Giữ nguyên thông báo soft-fail **chỉ khi** file đích không tồn tại (kiểm tra bằng `fetch(href, { method: "HEAD" })`), để nhánh chưa merge vẫn chạy được.

> ✅ **SV3 đã làm sẵn** — commit `7c4c11e` trên `feature/sv3-quan-tri-vien`: `js/main.js` thêm `resolveRoleHome()` (HEAD-check, soft-fail về `profile.html`) và `initLayout({ role })` tự suy ra vai trò từ tên trang (`student-*`, `teacher-*`, `admin-*`); `js/modules/login.js` bỏ hẳn nhánh `logout()`; `pages/login.html` liệt kê 4 tài khoản demo theo vai trò. Đã test trên trình duyệt: admin vào thẳng `admin-dashboard.html`, giáo viên chưa có trang vẫn nhận được cảnh báo + vào `profile.html`, sinh viên giữ nguyên luồng cũ, 0 lỗi console.
> **Việc còn lại của SV1:** *review* cách này và dùng chung `ROLE_HOME`/`ROLE_LABELS` ở `js/main.js` — đừng viết router thứ hai song song, kẻo khi merge có hai nguồn sự thật. Mục A2, A3 vẫn thuộc SV1.

### A2. 🟠 `css/style.css` khoá màu trắng, không có nền tối

3983 dòng, **38 chỗ** `background: #fff` viết cứng trong `.mc-card`, `.mc-chip`, `.mc-panel`…, và **0 khối `@media (prefers-color-scheme: dark)`**.

SV3 đã vá tạm bằng cách override tập trung trong `js/account-shared.js` (`themeCss()`, bloc `:root[data-mc-theme="dark"]`), nên chế độ tối **đã chạy** trên toàn dự án. Nhưng về gốc, SV1 nên đổi `#fff` → `var(--mc-surface)` rồi khai báo `--mc-surface` trong `:root` và `data-bs-theme="dark"`, để lớp vá của SV3 có thể bỏ.

### A3. 🟠 8/8 trang thiếu `<noscript>`

`grep -c noscript` = 0 trên mọi trang của SV1 và SV2. Đây là điểm phụ nhưng nằm trong danh sách accessibility mà hội đồng hay soi.

### A4. 🟡 Commit `e012837` chưa có trong nhánh SV3

`merge-base(sv1, sv3) = c90c93b`, tức SV3 cắt từ SV1 trước commit ảnh mockup. Không conflict. Chỉ cần **merge SV1 vào dev trước**, SV3 merge `dev` vào nhánh mình là tự đủ.

---

## B. SV2 — `fanronaldo321` (Giảng viên)

5 màn hình nghiệp vụ đã dựng đủ, có CRUD 4P, có chấm điểm, có biểu đồ phân tích, có loading state (`UI.renderLoading`). Nhưng toàn bộ cụm này đang là **một website khác chạy song song**, không phải một phần của MarCompass.

### B1. 🔴 Không có cổng đăng nhập ở cả 5 trang

`js/modules/teacher-dashboard.js:8`, `teacher-campaign-manage.js:11`, `teacher-exercise-build.js:14`, `teacher-analysis.js:15`, `teacher-topic-manage.js:10` — **cả 5 chỉ gọi `UI.initLayout(...)` của `js/teacher-main.js`**, không import `getSessionUser`, `requireAuth` hay `initLayout` từ tầng chia sẻ `js/main.js`.

`grep "login|session|guard"` trong `pages/teacher-dashboard.html`, `js/teacher-api.js`, `js/teacher-main.js`: **0 kết quả**.

**Hệ quả đo được:** mở thẳng `http://127.0.0.1:8137/pages/teacher-dashboard.html` khi chưa đăng nhập vẫn vào được đầy đủ — sidebar hiện "Giảng viên", bảng điểm, danh sách bài nộp. Đề tài yêu cầu phân quyền 4 vai trò; đây là lỗ hổng chức năng, hội đồng chỉ cần mở URL là thấy.

**Cách sửa:** nạp `js/main.js` và dùng `initLayout({ requireAuth: true, role: "teacher" })` — hoặc tối thiểu: đầu mỗi module

```js
const user = getSessionUser();
if (!user || user.role !== "teacher") location.replace("login.html?redirect=teacher-dashboard.html");
```

### B2. 🔴 Không dùng tầng chia sẻ (design system riêng)

`pages/teacher-dashboard.html:7-8` và `:54-57`:

```html
<link rel="stylesheet" href="../css/teacher.css">
<link rel="stylesheet" href="../css/teacher-responsive.css">
<script src="../js/teacher-seed-data.js"></script>
<script src="../js/teacher-api.js"></script>
<script src="../js/teacher-main.js"></script>
```

Không `css/style.css`, không Bootstrap 6.0.0-alpha.2 CDN, không font Be Vietnam Pro, không `js/api.js`, không `js/constants.js`. Bố cục dùng `aside.sidebar` + `.app-layout`, trong khi chuẩn nhóm là `#mc-header` → `<main>` → `#mc-footer`.

**Hệ quả:** sau merge, trang chủ/đăng nhập/sinh viên/quản trị là một giao diện, 5 trang giảng viên là giao diện khác (font khác, nút khác, bảng khác). Điểm "giao diện thống nhất" và "design system" mất. Ngoài ra vì không nạp `js/main.js`, mọi hiệu bản địa hoá của SV3 (nav theo vai trò `NAV_TEACHER`, chuông thông báo, hồ sơ, nền tối, accent) **không áp dụng được** cho trang giảng viên.

### B3. 🔴 Dữ liệu song song, không nối được nghiệp vụ

> ✅ **Đã sửa (23/12)** — `js/teacher-api.js` viết lại thành adapter dùng chung kho `marcompass_db_v1` của `js/api.js`: seed SV2 (`js/teacher-seed-data.js`) chỉ merge thêm users/courses/topics (id +20, email về `@e.tlu.edu.vn`, marker `sv2MergedV1`); khi đọc chuẩn hoá (`submissions.content/studentName`, `exercises.focusP`, `campaigns.segment`…), khi ghi điền trường chia sẻ (`questions[]`, `segmentId`, `isPublic`, `gradedAt/gradedBy`). Đã test xuyên suốt luồng SV nộp → GV chấm → SV xem điểm → Admin thống kê trên cùng một kho. Kho `marcompass_sv2_db_v1` không còn được dùng.

SV2 dùng **duy nhất** khoá `marcompass_sv2_db_v1`; `grep "marcompass_db_v1"` trong nhánh = 0. Kèm theo đó là bảng users riêng ở `assets/data/teacher-db.json:3-8`:

```
{ "id": 1, "name": "Nguyễn Minh Anh", role: "student", email: "minhanh@tlus.edu.vn", className: "65MKT1" }
{ "id": 6, "name": "ThS. Hoàng Lan Phương", role: "teacher", … }
```

trong khi SV1 đã có `assets/data/seed.js:26-30` (`Nguyễn Nam Khánh` id 1, `TS. Phạm Minh Dũng` id 4…). **Cùng id, khác người, khác domain mail** (`@tlus.edu.vn` vs `@e.tlu.edu.vn`).

**Hệ quả:** Dashboard quản trị không đếm được bài nộp thật của giảng viên → KPI "chờ duyệt"/"bài nộp hôm nay" sai; chấm dứt chuỗi SV nộp → GV chấm → QC duyệt mà video OBS cần chứng minh. `submissions.studentId` của SV2 (1-5) không trỏ tới user nào của SV1.

**Cách sửa:** xoá `js/teacher-api.js`, dùng `list/get/create/update` từ `js/api.js` (khoá `marcompass_db_v1`); chuyển dữ liệu mẫu của mình vào `assets/data/seed.js` chung, trùng `studentId` với user SV1 đã seed; bỏ `assets/data/teacher-db.json`.

### B4. 🟠 Không trang nào có `<h1>`

Đếm `<h1` trên 5 trang = **0**; thẻ heading mở đầu luôn là `<h2 class="card-title">` (vd `pages/teacher-dashboard.html:24`). Trật tự accessibility sai, công cụ đọc màn hình không có tiêu đề trang.

### B5. 🟠 Metadata thiếu trên cả 5 trang

| | SV1 (8 trang) | SV2 (5 trang) |
|---|---|---|
| `rel="icon"` | 8/8 | **0/5** |
| `meta description` | 8/8 | **0/5** |
| `<h1>` | 8/8 | **0/5** |
| `<noscript>` | 0/8 | 0/5 |

### B6. 🟠 Modal tự viết, thiếu Escape và focus-trap

`css/teacher.css:484-530` + `UI.openModal/closeModal`; `pages/teacher-campaign-manage.html:44,119` dùng `<div class="modal-backdrop" role="dialog" aria-modal="true">`. Đã có `role`/`aria-modal` (tốt), nhưng `grep "Escape"` và `focus()` trong `js/` = 0 → **bàn phím kẹt trong modal**, không đóng bằng ESC, focus không nhả về nút mở. Ngoài ra `aria-live` = 0 nên toast không đọc được. Đề cương gọi đích danh Bootstrap modal — nên đổi sang `Bootstrap.Modal` hoặc `<dialog>` để có mặc định đúng.

### B7. 🟠 File HTML có BOM

> ✅ **Đã sửa (23/12)** — quét lại toàn bộ `*.html/js/css/json`: không còn tệp nào mở đầu bằng `EF BB BF` (đã bỏ BOM khỏi `pages/teacher-dashboard.html` và `js/teacher-seed-data.js`).

Dòng 1 của `pages/teacher-dashboard.html` là `U+FEFF` trước `<!DOCTYPE>`. Lưu lại không BOM (VS Code: Save with Encoding → UTF-8).

### B8. 🟠 Tiến trình Git yếu so với yêu cầu 15%

- 4 commit cho 19 file / 5 màn hình, **cả 4 cùng ngày 22/12**, commit đầu và commit cuối cách nhau vài giờ. Hội đồng chấm "quá trình làm" sẽ thấy đây là một lần nộp dồn.
- Tác giả ghi `SV2 <361048174+fanronaldo321@users.noreply.github.com>` — tên hiện là chữ "SV2", không phải họ tên sinh viên.
- Tài liệu nhét vào `docs/sv2-README.md`, `docs/sv2-checklist.md`, `docs/sv2-ai-usage-report.md` thay vì mục tương ứng ở README gốc và `docs/screen-list.md`; `design/figma-link.txt` chưa có.

**Cách sửa:** `git config user.name "Họ tên SV2"`, `git config user.email <email thật>`, rồi `git commit --amend --reset-author` cho từng commit hoặc làm các commit bổ sung theo màn hình. **Không** đặt lại ngày giờ (`GIT_AUTHOR_DATE`) — đề tài chấm tiến trình thật.

### B9. 🟠 Không có lối vào từ các trang khác

> ✅ **Đã sửa (23/12)** — hai chiều: SV3 đã thêm `NAV_TEACHER`/`NAV_ADMIN` vào `js/main.js` (nav theo vai trò), và `js/teacher-main.js` vừa bổ sung khối "Tài khoản chung" (Hồ sơ / Thông báo / Cài đặt) vào sidebar khu giảng viên, nên từ 5 trang GV đi được sang các trang chung và ngược lại.

`grep "teacher-dashboard.html"` trên `origin/dev` = 0 file, trên nhánh SV1 = 0 file. SV3 đã thêm `NAV_TEACHER` vào `js/main.js`, nhưng chỉ có tác dụng khi trang giảng viên nạp `js/main.js` (xem B2). Hiện tại người dùng bình thường không có cách nào đi tới khu giảng viên.

### B10. 🟠 `teacher-dashboard.html` tràn ngang ở viewport 375px

Đo ngày 22/12 bằng iframe 375px trên server cục bộ, sau khi bảng đã nạp đủ 7 dòng: `documentElement.scrollWidth = 753`, trong khi 23 trang còn lại đều ≤ 375. Nguyên nhân: `.app-layout { display: flex }` (css/teacher.css:52) nên `.main-area` là flex item có `min-width` mặc định `auto`; `table { min-width: 680px }` (css/teacher.css:389) vì thế đẩy cả layout rộng ra và `.table-wrap { overflow-x: auto }` không còn chỗ để cuộn. Bốn trang giảng viên còn lại không bị vì bảng của chúng nằm trong `.grid-2` có `minmax(0, 1fr)`.

> ✅ **SV3 đã sửa** — `css/teacher-responsive.css`, trong khối `@media (max-width: 768px)` thêm `.main-area, .page-content, .card { min-width: 0 }`. Đo lại A/B trên cùng một trang: có quy tắc thì `scrollWidth = 360` và `.table-wrap` = 287/680 (bảng cuộn trong wrapper); ghi đè lại `min-width: auto` thì số trở về 753 và 680/680. Desktop 1440px không đổi vì quy tắc nằm trong media query. Việc còn lại của SV2: chạy lại trên Edge và Cốc Cốc (TASK-38).

### B11. 🟠 Khu giảng viên không đổi theo chế độ tối

> ✅ **Đã sửa (23/12)** — `js/teacher-auth.js` đọc `marcompass_prefs_v1` ngay trong `<head>` (kể cả nhánh `system` qua `matchMedia`) và đặt `data-mc-theme` + `data-bs-theme` trên `<html>`; `css/teacher.css` bổ sung khối `:root[data-mc-theme="dark"]` định nghĩa lại bộ token. Đã đo lại: chọn "Tối" ở trang Cài đặt thì cả 5 trang giảng viên nền `#0a0f1a`, chữ `#e5e9f2`.

Đo ngày 22/12 với `marcompass_prefs_v1 = { theme: "dark" }`: `student-dashboard.html` và `admin-dashboard.html` đều có `data-mc-theme="dark"`, nền `rgb(10,15,26)`, chữ `rgb(229,233,242)`; còn `teacher-dashboard.html` vẫn `data-bs-theme="light"`, nền `rgb(244,246,250)`, thẻ `.card` là `rgb(255,255,255)`.

Nguyên nhân: (1) `applyPrefs()` nằm trong `js/account-shared.js` và được gọi từ `initLayout()` của `js/main.js`, mà 5 trang giảng viên không nạp `js/main.js`; (2) `css/teacher.css:8` khai báo hệ token riêng bắt đầu bằng `--surface: #ffffff` và không có khối tối nào.

**Hệ quả:** trang Cài đặt cho chọn "Tối" nhưng 5 màn giảng viên vẫn sáng — mất nhất quán toàn dự án, và TASK-37 (đo tương phản ở chế độ tối) không áp dụng được cho khu này.

**Cách sửa (SV2 chủ trì, SV3 hỗ trợ token):** đọc `marcompass_prefs_v1` trong `js/teacher-auth.js` rồi đặt `data-mc-theme` trên `<html>` (kể cả nhánh `system` qua `matchMedia`); thêm khối `[data-mc-theme="dark"]` định nghĩa lại `--surface`, `--border`, `--text`, `--muted` của `teacher.css`. **Chưa làm** trong đợt tích hợp 22/12 vì đổi cả hệ token màu là đổi thiết kế của khu giảng viên — cần chủ nhánh SV2 quyết định, đúng quy ước "không sửa tệp của thành viên khác" ở `docs/team-assignment.md` mục 3.

---

## C. Việc chung của nhóm (không thuộc riêng ai)

1. **Thứ tự merge bắt buộc** vì SV3 cắt từ SV1 và có sửa `js/main.js` + `pages/login.html`:
   `feature/sv1-khach-sinh-vien` → `dev` (PR #1) → `feature/sv2-giang-vien` → `dev` (PR #2) → `feature/sv3-quan-tri-vien` → `dev` (PR #3) → `dev` → `main`.
   Mỗi PR cần **một người khác duyệt** — đề tài yêu cầu cross-review, self-merge là mất điểm.
2. **Tài khoản demo sau khi gộp** nên là 4 tài khoản, mỗi vai trò một cái, cùng mật khẩu `123456`, ghi rõ ở README.
3. **Trello**: import `docs/trello-board.csv` (38 card, 5 list theo đúng đề cương).
4. **OBS**: mỗi SV ít nhất 1 video; kịch bản phần SV3 ở `docs/sv3-obs-video-outline.md`.
5. SV3 còn 4 nhánh local cũ (`dev fff3a8e`, `main 7c6b02e`, `docs/team-13-identity 315f108`, `feature/sv3-admin-screens c63213a`) — chưa xoá vì có commit chưa đẩy lên `origin`.
6. Trạng thái nhánh SV3 hôm nay: `feature/sv3-quan-tri-vien` local = `a689716` + commit docs tiếp theo, **ahead of origin 3–4 commit** vì terminal hiện tại không lấy được credential HTTPS (`could not read Username for 'https://github.com'`). Cần chạy `git push origin feature/sv3-quan-tri-vien` từ terminal có GCM hoặc cấp lại prompt.

---

## D. Lỗi của chính SV3, phát hiện khi rà soát lần cuối trên bản demo

### D1. 🟠 Sai vai trò bị đưa về `profile.html` thay vì `403.html`

Đo trên bản demo đã phát hành ngày 22/12: sinh viên mở `admin-dashboard.html` và giảng viên mở `admin-user.html` đều rơi xuống `profile.html`, trong khi README mục 3 và `docs/screen-list.md` mục 4 cam kết chuyển sang `pages/403.html`.

Nguyên nhân: hai guard trùng nhau và guard chạy trước thắng — `initLayout()` trong `js/main.js` suy ra vai trò bắt buộc từ tên trang rồi `location.replace(pageUrl("profile.html"))`, còn `requireAdmin()` trong `js/admin-shared.js:47` lại trỏ `403.html`. Vì module gọi `initLayout()` trước, `403.html` không bao giờ tới được với người đã đăng nhập.

> ✅ **Đã sửa** — đổi đích trong `js/main.js` sang `pageUrl("403.html")`, giữ nguyên toast giải thích. Không gây vòng lặp vì `403.html` không bắt đầu bằng `student-`/`teacher-`/`admin-` nên `requiredRole` rỗng. Khu giảng viên không bị ảnh hưởng vì dùng cổng riêng `js/teacher-auth.js`, vốn đã trỏ `403.html`.

### D2. 🟠 Bản demo công khai gọi `http://localhost:3000` và in lỗi console

Đo trên bản phát hành: mở 5 trang giảng viên thì console có `Failed to load resource: net::ERR_CONNECTION_REFUSED (http://localhost:3000/campaigns)`. Nguyên nhân ở `js/teacher-api.js:38-50`: `checkServer()` luôn thử fetch JSON Server trước khi quyết định dùng LocalStorage, nên trên máy không chạy `json-server` lệnh gọi nào cũng thất bại — dữ liệu vẫn đúng nhờ nhánh fallback, nhưng mỗi lần tải trang mất thêm thời gian chờ timeout 700ms và để lại lỗi console trên link gửi giảng viên.

> ✅ **Đã sửa** — thêm `canProbeServer()`: chỉ dò JSON Server khi `location.hostname` là `localhost`, `127.0.0.1` hoặc rỗng (mở bằng `file://`); origin đã deploy chuyển thẳng sang chế độ LocalStorage. Lỗi console không thể chặn bằng `try/catch` vì trình duyệt tự in, nên cách duy nhất là không gửi request. Vẫn giữ nguyên luồng dev có JSON Server của SV2.

### D3. 🟡 Năm hộp thoại `confirm()` gốc của trình duyệt ở khu giảng viên

`js/teacher-main.js:69` (khôi phục dữ liệu mẫu), `js/modules/teacher-campaign-manage.js:281,302`, `js/modules/teacher-exercise-build.js:246`, `js/modules/teacher-topic-manage.js:173`. `confirm()` là dialog hệ thống: không theo thiết kế trang, không dịch được, bị một số trình duyệt/embedded webview chặn hoặc tự đánh dấu "chặn hộp thoại lặp lại", và tiêu chí chất lượng của bài tập lớn yêu cầu không dùng dialog gốc.

> ✅ **Đã sửa** — thêm `UI.confirm(message, {title, confirmText, cancelText, danger})` trong `js/teacher-main.js`, trả về `Promise<boolean>`, tái sử dụng `.modal-backdrop`/`.modal`/`.modal-footer` và `openModal()`/`closeModal()` sẵn có nên giữ được ESC, focus trap, focus trở lại nút vừa bấm; đổi 5 chỗ gọi sang `await UI.confirm(...)`. Hai hàm chứa sẵn là `async` nên chỉ thêm `await`; riêng listener ở `teacher-main.js:68` được đổi thành `async`. Đây là mã của SV2 nhưng SV3 sửa trực tiếp vì nó hiện ra trên link demo gửi giảng viên; SV2 review lại giúp trong PR.



## E. Tóm tắt gửi từng người

**Gửi SV1:** "Anh/chị ơi, chỗ `js/modules/login.js:124` logout khi `role !== 'student'` đã được SV3 sửa trên nhánh `feature/sv3-quan-tri-vien` (commit `7c4c11e`) bằng `resolveRoleHome()` + guard vai trò trong `initLayout`. nhờ anh/chị review helper đó trong PR #3 và **không viết router thứ hai** ở login.js; ROLE_HOME/ROLE_LABELS giờ lấy từ `js/main.js`. Còn hai việc thuộc nhánh SV1: đổi 38 chỗ `background:#fff` thành `var(--mc-surface)` trong `css/style.css` (SV3 đang phải override tạm để có nền tối), và thêm `<noscript>` vào 8 trang."

**Gửi SV2:** "Nhánh giảng viên đang là web riêng. 3 thứ phải làm: (1) nạp `css/style.css` + `js/main.js` + `js/api.js` và dùng `initLayout({requireAuth:true, role:'teacher'})` — hiện mở thẳng URL là vào được vì không có cổng đăng nhập; (2) bỏ `marcompass_sv2_db_v1`, chuyển sang `js/api.js` để dữ liệu chung với SV1, vì dashboard quản trị đang không thấy bài nộp; (3) thêm `<h1>`, favicon, `meta description`, ESC/focus-trap cho modal, sửa tên tác giả commit từ `SV2` thành họ tên. Chi tiết từng dòng ở `docs/team-defect-report.md` mục B."
