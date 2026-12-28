# Đề cương vẽ mockup Figma/Canva — SV1 (MarCompass)

Tài liệu này là bản hướng dẫn bố cục để SV1 tự vẽ mockup trên Figma (hoặc Canva) cho 8 màn hình Khách + Sinh viên và trang Đăng nhập. Nội dung bám sát giao diện thật đang có trong repo (màu, chữ, tên chiến dịch, phân khúc, trạng thái) để lúc quay video OBS, mockup và trang web khớp nhau.

## 0. Chuẩn bị file thiết kế

- Ảnh mockup xuất sẵn: thư mục `design/mockups/` có 23 file PNG đúng kích thước frame (sơ đồ luồng, desktop 1440px, mobile 375px, bảng thành phần) — có thể kéo thả trực tiếp vào 4 trang dưới đây thay vì vẽ lại; danh sách kèm tên frame xem trong `design/figma-link.txt`.
- Tạo 1 file Figma tên `MarCompass-SV1-Mockup`, gồm 4 trang (pages):
  1. `00 · Luồng người dùng` — 1 frame sơ đồ điều hướng.
  2. `01 · Desktop` — 9 frame màn hình (1440px rộng).
  3. `02 · Mobile` — 4 frame (375×812).
  4. `03 · Thành phần` — bộ component tối thiểu.
- Grid desktop: 12 cột, container giữa 1200px, lề trang 24px, gutter 24px. Mobile: 4 cột, lề 16px.
- Font: **Be Vietnam Pro** (Google Fonts). Cỡ gợi ý: H1 44–52 ExtraBold, H2 30–32 Bold, H3 18–20 Bold, body 14–16, phụ 12–13.
- Không cần vẽ đẹp như ảnh chụp web: dùng khối màu + chữ thật + emoji làm icon (đúng tinh thần web đang dùng emoji). Ưu tiên bố cục rõ ràng và đúng thứ tự khối.

### Bảng màu (lấy từ `css/style.css`)

| Vai trò | Mã màu | Dùng cho |
|---|---|---|
| Chính (Indigo) | `#4F46E5` | Nút chính, active, viền chọn |
| Chính đậm | `#4338CA` | Gradient, hover |
| Chính nhạt | `#EEF2FF` | Nền chip, ô icon |
| Hồng nhấn (Accent) | `#EC4899` | Điểm nhấn gradient, badge hồng |
| Gradient thương hiệu | `#4F46E5 → #7C3AED → #DB2777` | Hero, banner, nút chính, logo |
| Chữ chính | `#0F172A` | Tiêu đề, nội dung |
| Chữ phụ | `#64748B` | Mô tả, meta |
| Đường viền | `#E2E8F0` | Viền thẻ, input |
| Nền trang | `#F5F7FB` | Nền toàn trang |
| Nền phụ | `#F8FAFC` | Ô, bảng phụ |
| Thành công | `#059669` / nền `#ECFDF5` | Badge Đang chạy, Đã chấm, toast thành công |
| Cảnh báo | `#D97706` / nền `#FFFBEB` | Badge Đang chờ chấm |
| Nguy hiểm | `#E11D48` / nền `#FFF1F2` | Badge Bị từ chối, lỗi validate, nút xoá |
| Thông tin | `#0284C7` / nền `#E0F2FE` | Notice "Bài đã nộp — đang chờ chấm", toast thông tin |
| Secondary (xám) | `#64748B` / nền `#F1F5F9` | Badge Bản nháp, chip chưa chọn |
| Footer tối | `#0F172A` | Chân trang |

Bo góc: thẻ 16–22px, ô nhập/nút 10–12px, chip & badge bo tròn hoàn toàn (pill). Bóng: mềm `0 10px 30px -12px rgba(15,23,42,.18)`; card gradient nổi dùng bóng tím `0 24px 60px -24px rgba(79,70,229,.35)`.

## 1. Trang 03 · Thành phần (components) — frame 1440×1400

Vẽ một lần, đặt tên từng nhóm để tái sử dụng:

1. **Logo**: ô vuông 36×36 bo 10px nền gradient + chữ "M" trắng đậm; bên phải chữ "Mar**Compass**" (Mar đen, Compass tím).
2. **Header khách** (72px, nền trắng, bóng nhẹ): logo trái — menu giữa "Trang chủ · Case study · Mô phỏng 4P" — phải nút tím "Đăng nhập". Ghi chú: mục đang xem là pill tím nhạt chữ tím.
3. **Header sinh viên** (72px): logo — menu "Dashboard · Studio 4P · Journey · Phân khúc · Bài tập" (mục active là pill tím chữ trắng) — phải: chip người dùng (avatar tròn tím "NK" + "Nguyễn Nam Khánh") + nút viền "Đăng xuất" có icon mũi tên.
4. **Header mobile** (375): logo trái + nút vuông bo góc có icon ☰ (ba gạch) phải.
5. **Nút**:
   - Chính: nền gradient tím→hồng, chữ trắng, bo 12px, cao 44px (`Đăng nhập`, `Tạo chiến dịch`, `Nộp bài ✓`).
   - Viền: nền trắng, viền xám, chữ tím đậm (`Đăng xuất`, `Huỷ`).
   - Sáng trên nền tối: nền trắng, chữ tím (`Khám phá case study →`).
   - Tối/ghost trên nền gradient: nền trong mờ, viền trắng mờ, chữ trắng (`Đăng nhập sinh viên`).
   - Cỡ nhỏ trong header (cao 36px).
6. **Chip lọc**: thường (xám nhạt, chữ xám đậm) và đang chọn (tím, chữ trắng), dạng pill kèm số: `Tất cả 5`, `Chưa làm 1`...
7. **Badge trạng thái** (pill nhạt, chữ đậm cùng tông): Bản nháp (xám) · Đang chạy (xanh lá) · Hoàn thành (tím) · Chưa làm (xám) · Đang chờ chấm (vàng) · Đã chấm (xanh lá) · Bị từ chối (đỏ).
8. **Ô nhập**: bình thường (cao 46px, viền xám, bo 12px, có label đậm phía trên) · đang nhập/đang focus (viền tím, quầng tím nhạt) · lỗi (viền đỏ `#E11D48` + dòng chữ đỏ nhỏ bên dưới).
9. **Textarea + bộ đếm**: cao ~130px, góc dưới phải ghi `128 / 20 ký tự tối thiểu` (màu xám, chuyển xanh khi đủ); trạng thái lỗi viền đỏ + dòng đỏ "Nhánh này cần tối thiểu 20 ký tự."
10. **Thẻ chiến dịch** (dùng ở trang chủ): cover gradient màu theo ngành cao ~110px có emoji lớn giữa và tag ngành góc phải trên; thân thẻ: tên đậm, dòng "Brand · 🎒 Phân khúc", mô tả 2 dòng, chân thẻ badge + link "Xem chi tiết →".
11. **Thẻ lật (flip card)** 2 mặt: mặt trước như thẻ chiến dịch + nút "Lật thẻ xem 4P ↻"; mặt sau nền sáng hơn, tiêu đề "Chiến lược 4P" + 4 dòng Product/Price/Place/Promotion rút gọn + "↻ Lật lại".
12. **Hộp thoại (dialog)**: nền trắng bo 22px rộng ~520px, tiêu đề + nút × góc phải, thân form, chân 2 nút phải (`Huỷ` viền + nút chính). Có phiên bản nền phía sau mờ tối.
13. **Toast**: thanh trắng bo 14px bóng, vạch màu bên trái + icon tròn (xanh ✓ thành công, đỏ ! lỗi, vàng ! cảnh báo, xanh dương i thông tin), tiêu đề đậm + mô tả, nút ×.
14. **Skeleton**: khối xám nhạt bo góc nhấp nháy (khung chờ tải).
15. **Trạng thái rỗng**: icon lớn trong ô tròn nhạt (🔍 / 🧭), tiêu đề đậm, mô tả xám, nút hành động.
16. **Thẻ điểm chạm (journey)**: nền trắng viền xám bo 14px: dòng trên tên đậm + 2 nút icon nhỏ (✎ bút, 🗑 thùng rác), dòng badge cảm xúc (emoji + chữ, ví dụ "😊 Hài lòng"), dòng "Nhiệm vụ: ...".
17. **Bong bóng phân khúc**: hình tròn màu, chữ emoji ở trên + `%` trắng đậm ở dưới; ngoài ra khi được chọn có viền trắng + vòng sáng.
18. **Footer**: nền `#0F172A`, 3 cột (logo + mô tả; KHÁM PHÁ: Trang chủ, Case study, Mô phỏng 4P; HỌC TẬP: Dashboard sinh viên, Studio 4P, Bài tập thực hành), dòng dưới: `© 2026 MarCompass · Nhóm 13` | `Học phần CSE122 – Phát triển ứng dụng Web cơ bản`.

## 2. Trang 00 · Sơ đồ luồng — frame 1600×1000

Vẽ các khối hình chữ nhật bo góc, mũi tên nối, có thể kèm ảnh thu nhỏ từng màn hình (thumbnail):

```
[KHÁCH]
 (1) Trang chủ index.html ──► (2) Case study gallery ──► lật thẻ xem 4P
        │  │
        │  └──────────────► (3) Mô phỏng 4P xem trước (?campaign=)
        ▼
 (4) Đăng nhập login.html
        │  sai → báo lỗi đỏ tại chỗ
        │  đúng (hoặc bấm tài khoản demo)
        ▼
[ SINH VIÊN — vùng nét đứt "yêu cầu đăng nhập" ]
 (5) Dashboard ──► (6) Studio 4P ──► (7) Journey
      │                │  tạo/sửa chiến dịch → hoàn thành → "Đang chạy"
      │                ├──► (8) Phân khúc (chọn bong bóng xem chân dung)
      │                └──► (9) Bài tập (làm → nộp → chờ chấm / đã chấm / bị từ chối → làm lại)
      └── Đăng xuất ──► về (1) Trang chủ
```

Ghi chú trên sơ đồ:
- Mũi tên từ (1) tới (6)(7)(8)(9) khi chưa đăng nhập: "Tự chuyển về `login.html?redirect=<trang muốn vào>`".
- Ở (6): vòng lặp "Lưu nháp" và "Hoàn thành chiến dịch".
- Ở (9): vòng "Bị từ chối → Nộp lại".
- Chú thích nhỏ: "Màn hình 6–9 dùng chung header/footer; 1–3 dùng header khách".

## 3. Trang 01 · Desktop (1440px rộng)

Mọi frame đều bắt đầu bằng **Header** và kết thúc bằng **Footer** như trang 03. Chỉ ghi phần thân khác nhau.

### Frame `SV1-01 · Trang chủ` — 1440×3000

1. **Hero** cao ~540px, nền gradient `#1E1B4B → #4338CA → #9D174D`, 2 cột (trái 55%, phải 45%):
   - Trái: pill nhỏ "🧭 Học phần CSE122 · Nhóm 13 · BTL-13"; H1 trắng 52px "Học Marketing trực quan cùng **MarCompass**" ("MarCompass" màu hồng nhạt `#FBCFE8`); đoạn 18px "Khám phá chiến lược 4P qua case study thật, tự tay xây dựng chiến dịch, vẽ hành trình khách hàng và luyện phân tích cùng giảng viên — tất cả trong một la bàn Marketing."; 2 nút "Khám phá case study →" (trắng) và "Đăng nhập sinh viên" (viền trắng mờ); 4 gạch đầu dòng ✓: "6 case study 4P", "Mô phỏng 4P tương tác", "Customer Journey 5 giai đoạn", "Bản đồ phân khúc trực quan" (xếp 2 cột).
   - Phải: minh hoạ "la bàn": 2 vòng tròn đồng tâm viền trắng mờ, giữa là đĩa tròn gradient có 🧭 + chữ "4P Compass"; 4 chip trắng nổi quanh quỹ đạo: "📦 Product", "💰 Price", "🚚 Place", "📣 Promotion".
2. **Thanh thống kê** (4 thẻ trắng nổi chồng nhẹ lên đáy hero, cao ~94px): 🃏 **6** "Case study 4P" · 📚 **5** "Chương học trực quan" · 🫧 **5** "Phân khúc khách hàng" · 📝 **5** "Bài tập thực hành" (mỗi thẻ có ô icon màu nhạt riêng: tím, xanh lá, vàng, đỏ).
3. **Trực quan hoá kiến thức**: tiêu đề giữa (eyebrow "Trực quan hoá kiến thức", H2 "4 cách MarCompass biến lý thuyết thành trải nghiệm", mô tả "Mỗi khái niệm Marketing đều được thể hiện bằng hình ảnh, tương tác và dữ liệu thực tế thay vì chỉ đọc chữ.") + 4 thẻ tính năng 4 cột: 🃏 "Thẻ lật 4P (Flip card)" / 🧪 "Phòng mô phỏng 4P" / 🗺️ "Bản đồ hành trình khách hàng" / 🫧 "Bản đồ phân khúc bong bóng" — mỗi thẻ có đoạn mô tả và link "Xem ... →".
4. **Case study nổi bật**: tiêu đề trái "Case study nổi bật" + phụ "Chọn một thương hiệu và xem cách họ làm 4P", link phải "Xem tất cả case study →"; 3 thẻ chiến dịch: ☕ **Cà phê sạch Ecom** (Ecom Coffee · F&B · badge "Đang chạy"), 🧋 **Trà sữa Nhà Lá** (Nhà Lá Tea · F&B), 👟 **Giày chạy VeloRun** (VeloRun · Thể thao).
5. **Lộ trình học**: tiêu đề giữa "Lộ trình học" / "5 bước từ người xem đến nhà phân tích Marketing"; 5 bước đánh số 01–05: Khám phá case study · Mô phỏng 4P · Vẽ hành trình khách hàng · Nghiên cứu phân khúc · Luyện tập & nhận điểm (mỗi bước 1 dòng mô tả như text đang có trên web).
6. **CTA cuối**: dải gradient bo tròn 28px: H2 trắng "Sẵn sàng mở la bàn Marketing của bạn?", mô tả, 2 nút "Vào Dashboard sinh viên" (trắng) + "Trang đăng nhập" (ghost).
7. Footer.

*Ý nói khi quay OBS:* hero trả lời "đây là gì – dành cho ai" và đặt 2 CTA; thanh thống kê ngay dưới chứng minh dữ liệu thật; thẻ chiến dịch dẫn sang trang xem trước 4P.

### Frame `SV1-02 · Case study` — 1440×1900

1. Header khách, mục "Case study" active.
2. Đầu trang: eyebrow "Case study", H1 "Bộ thư viện Case study 4P", mô tả 1 dòng.
3. **Thanh lọc** (thẻ trắng bo 18px, viền xám): ô tìm kiếm có 🔍 placeholder "Tìm theo tên chiến dịch, thương hiệu…" (chiếm 1/3 trái); dưới là hàng chip ngành: **Tất cả** (đang chọn, tím) · F&B · Thể thao · EdTech · Làm đẹp · FMCG · Khác; dưới cùng dòng chữ nhỏ "Hiển thị 6 / 6 chiến dịch công khai".
4. **Lưới 6 thẻ lật** (3 cột × 2 hàng, mỗi thẻ ~370×330):
   - ☕ Cà phê sạch Ecom — Ecom Coffee (F&B, tone vàng hổ phách)
   - 🧋 Trà sữa Nhà Lá — Nhà Lá Tea (F&B, tone xanh lá)
   - 👟 Giày chạy VeloRun — VeloRun (Thể thao, tone tím indigo)
   - 💻 Ứng dụng FluentGo — FluentGo (EdTech, tone tím violet)
   - ✨ Mỹ phẩm Mộc An — Mộc An (Làm đẹp, tone hồng)
   - 🌾 Gạo thơm Hương Việt — Hương Việt (FMCG, tone xanh ngọc)
   - Vẽ 5 thẻ mặt trước + **1 thẻ (Trà sữa Nhà Lá) đang ở mặt sau** để thấy hiệu ứng lật: tiêu đề "Chiến lược 4P của Nhà Lá Tea", 4 dòng có icon: 📦 Sản phẩm / 💰 Giá / 🚚 Phân phối / 📣 Truyền thông, mỗi dòng 1–2 câu rút gọn, chân thẻ "↻ Lật lại".
5. **Variant trạng thái rỗng** (khung nhỏ đặt cạnh lưới, ghi chú "khi không có kết quả"): khung nét đứt giữa trang có 🔍, "Không tìm thấy chiến dịch phù hợp", mô tả "Thử từ khoá khác hoặc xoá bộ lọc ngành.", nút tím "Xoá bộ lọc".
6. Footer.

*Ý nói khi quay OBS:* thẻ lật giúp tiết kiệm không gian mà vẫn thấy đủ 4P; lọc theo ngành + tìm kiếm theo tên/thương hiệu.

### Frame `SV1-03 · Mô phỏng 4P` — 1440×1800

1. Header khách, mục "Mô phỏng 4P" active.
2. Đầu trang: eyebrow "Mô phỏng 4P · Chế độ xem trước", H1 "Xem trước phòng mô phỏng 4P", mô tả 1 dòng.
3. **Thanh chọn chiến dịch**: label "Chọn chiến dịch" + ô select lớn "☕ Cà phê sạch Ecom – Ecom Coffee" (mũi tên ▾) + nút viền tím "Đăng nhập để tự xây chiến dịch →".
4. **Banner chiến dịch** (card gradient bo 22px, chữ trắng): emoji ☕ lớn trong ô bo góc, H2 "Cà phê sạch Ecom", dòng "Ecom Coffee · F&B · 🎒 Sinh viên năng động", badge trắng-xanh "Đang chạy", đoạn mô tả ngắn của chiến dịch.
5. **4 thẻ 4P** (lưới 4 cột hoặc 2×2): mỗi thẻ có vạch màu trên đầu + ô icon + tên Việt (đậm) + tên Anh nhỏ:
   - 📦 Sản phẩm — Product (tím `#4F46E5`)
   - 💰 Giá — Price (hồng `#EC4899`/tím hồng)
   - 🚚 Phân phối — Place (xanh dương)
   - 📣 Truyền thông — Promotion (cam/vàng)
   Nội dung trong thẻ: 2–4 dòng text lấy từ chiến dịch mẫu (có thể chép từ file `assets/data/seed.js`, mục `mktMixes` id 1).
6. **Hành trình khách hàng mẫu**: H3 + 5 thẻ giai đoạn nằm ngang (cùng hàng, mũi tên › giữa):
   1. 👀 Nhận biết `#6366F1` — "Khách hàng lần đầu biết đến thương hiệu"
   2. 🤔 Cân nhắc `#0EA5E9` — "So sánh, tìm hiểu thông tin trước khi quyết định"
   3. 🛒 Mua `#F59E0B` — "Thực hiện giao dịch mua hàng"
   4. ⭐ Dùng `#10B981` — "Trải nghiệm và cảm nhận sau khi mua"
   5. 🤝 Trung thành `#EC4899` — "Quay lại, giới thiệu và gắn bó lâu dài"
   Mỗi thẻ có vạch màu, số thứ tự, tên, mô tả và 1–2 dòng "điểm chạm tiêu biểu".
7. **CTA cuối**: dải tím nhạt bo tròn: "Muốn tự tay xây chiến dịch 4P của riêng bạn?" + nút "Đăng nhập sinh viên".
8. Footer.

*Ý nói khi quay OBS:* đổi select sẽ đổi toàn bộ banner + 4P + journey và cập nhật `?campaign=` trên URL; khách xem được nhưng muốn sửa phải đăng nhập.

### Frame `SV1-04 · Đăng nhập` — 1440×900

1. Không có menu điều hướng đầy đủ: chỉ logo góc trái trên (header gọn) để người dùng tập trung vào form.
2. **Thẻ đăng nhập** giữa trang, 940×620, bo 28px, bóng lớn, chia 2 cột bằng nhau:
   - **Cột trái** (nền gradient `#1E1B4B → #4338CA → #9D174D`, chữ trắng): logo trắng trên cùng; giữa: H2 "Mở la bàn Marketing của bạn", đoạn "Đăng nhập để bước vào khu vực sinh viên và tiếp tục hành trình học Marketing trực quan.", 3 gạch đầu dòng (khu vực sinh viên: Dashboard – Studio 4P – Journey – Phân khúc – Bài tập; tiến độ lưu theo tài khoản; tài khoản demo dùng chung nhóm); đáy: đường kẻ mờ + "MarCompass · BTL-13 · Học phần CSE122 – Nhóm 13".
   - **Cột phải** (nền trắng, padding 40px): H1 "Đăng nhập" (26px), phụ "Dùng email trường và mật khẩu demo để vào khu vực sinh viên."; label "Email" + input placeholder `vd: khanh.nam@e.tlu.edu.vn`; label "Mật khẩu" + input placeholder "Nhập mật khẩu" kèm chữ "Hiện" bên phải trong ô; dòng chú thích nhỏ "Mật khẩu demo cho mọi tài khoản: **123456**"; nút chính full-width "Đăng nhập"; đường kẻ đôi có chữ "hoặc"; tiêu đề nhỏ in hoa, giãn chữ "TÀI KHOẢN SINH VIÊN DEMO – ĐĂNG NHẬP NHANH"; 2 nút demo xếp dọc, mỗi nút: avatar tròn gradient chữ "NK" (hoặc "TB"), tên đậm "Nguyễn Nam Khánh", dòng nhỏ `khanh.nam@e.tlu.edu.vn · MSSV 2551271167`, bên phải chữ tím "Đăng nhập →"; đoạn chân nhỏ: "Giảng viên và Quản trị viên cũng dùng mật khẩu demo 123456 với email trường (vd: dung.pham@e.tlu.edu.vn). Màn hình giảng viên/quản trị do thành viên khác trong nhóm phụ trách."
3. **Frame phụ `SV1-04b · Trạng thái lỗi`** (đặt cạnh bên phải, cùng kích thước thẻ): ô Email và Mật khẩu viền đỏ, dưới mỗi ô dòng chữ đỏ ("Vui lòng nhập email trường.", "Vui lòng nhập mật khẩu."); phiên bản thứ hai: banner đỏ nhạt đầu form "Email hoặc mật khẩu không đúng. Vui lòng thử lại (gợi ý: mật khẩu demo là 123456)."

*Ý nói khi quay OBS:* chia 2 cột để vừa giới thiệu thương hiệu vừa gọn form; nút tài khoản demo giúp giảng viên vào nhanh khi chấm; validate ngay tại ô.

### Frame `SV1-05 · Dashboard sinh viên` — 1440×1700

1. Header sinh viên, mục "Dashboard" active, chip người dùng "NK Nguyễn Nam Khánh" + "Đăng xuất".
2. **Thẻ chào** (card bo 22px, nền gradient nhạt tím–hồng hoặc trắng có vòng trang trí): avatar lớn "NK" trong ô gradient, H1 "Xin chào, Nam Khánh!" (24–28px), phụ "Hôm nay bạn muốn tiếp tục việc gì? Chiến dịch 4P, hành trình khách hàng hay bài tập?" + nút chính "Tiếp tục Studio 4P →".
3. **4 thẻ KPI** (hàng ngang, mỗi thẻ: ô icon màu + nhãn nhỏ + số lớn đậm + dòng ghi chú):
   - 📝 "Bài đã nộp" — **4** — ghi chú số bài đã chấm/đang chờ
   - 🎯 "Điểm trung bình" — **7,8/10** — ghi chú "trên 2 bài đã chấm"
   - 📚 "Chương hoàn thành" — **x/5** — ghi chú theo tiến độ
   - 🚀 "Chiến dịch của tôi" — **1** — ghi chú "1 đang chạy"
4. **Lưới 2 cột** (trái 1.2fr, phải 1fr):
   - Trái trên — **"Tiến độ theo chương"**: 5 hàng chủ đề (tên chương + badge trạng thái nhỏ + thanh tiến độ nền xám, phần đã xong tô màu + `%` bên phải). 5 chương mẫu lấy theo `topics` trong seed.
   - Trái dưới — **"Mức thành thạo 4P"**: 4 hàng 📦 Sản phẩm / 💰 Giá / 🚚 Phân phối / 📣 Truyền thông, mỗi hàng thanh tiến độ màu riêng cho từng nhánh + `%`.
   - Phải — **"Chiến dịch đã lưu"**: danh sách thẻ nhỏ: 🧭 Sổ tay học tập Nota (bản nháp) + nút "Mở Studio 4P →"; dưới là "Hành trình gần đây" (nếu muốn thêm) hoặc khung CTA nhỏ "Làm bài tập tiếp theo →".
5. Footer.

*Ý nói khi quay OBS:* dashboard trả lời 4 câu hỏi của sinh viên: đã nộp bao nhiêu bài, điểm bao nhiêu, học tới đâu, 4P yếu nhánh nào.

### Frame `SV1-06 · Studio 4P` — 1440×1400 (+ 2 frame phụ)

1. Header sinh viên, mục "Studio 4P" active.
2. **Bố cục 2 cột**:
   - **Cột trái 330px — "Chiến dịch của tôi"**: tiêu đề nhỏ in hoa + nút chính "+ Tạo chiến dịch" full-width. Danh sách 2 thẻ chiến dịch:
     - Thẻ đang chọn (viền tím, nền tím rất nhạt, badge "Đang mở"): emoji 📒 trong ô màu xanh dương nhạt, "Sổ tay học tập Nota", "Nota Studio · 🎒 Sinh viên năng động", 4 ô tiến độ mini theo nhánh (📦 Sản phẩm ✓, 💰 Giá ✓, 🚚 Phân phối chưa xong, 📣 Truyền thông trống), nút "Đang mở", link "Sửa thông tin", link "Journey →".
     - Thẻ thứ hai (bản nháp): "Chiến dịch mới của tôi" với 4 ô tiến độ trống, nút "Mở chiến dịch".
   - **Cột phải — vùng làm việc**:
     - Hàng đầu: H1 "Studio 4P" + tên chiến dịch "Sổ tay học tập Nota" + badge "Bản nháp" (hoặc "Đang chạy").
     - **Thanh stepper 5 bước** (pill nối tiếp): `✓ 1 Sản phẩm` · `✓ 2 Giá` · `● 3 Phân phối` (đang chọn, tím đậm) · `4 Truyền thông` · `5 Tổng kết`.
     - **Thẻ soạn nhánh** (trái, rộng ~62%): ô icon 🚚 trong khối màu, eyebrow "Bước 3/4 · Place", H2 "Phân phối", đoạn vai trò nhánh; textarea lớn chứa đoạn văn mẫu về phân phối; dưới textarea: bộ đếm ký tự bên phải; dòng nút: "← Trước" (viền), "Lưu nháp" (viền tím), "Tiếp tục →" (chính); vẽ kèm 1 bản có trạng thái lỗi (textarea viền đỏ + dòng đỏ "Nhánh này cần tối thiểu 20 ký tự.").
     - **Thẻ hướng dẫn** (phải, ~38%): tiêu đề "🎓 Hướng dẫn nhánh Phân phối", các mục: "Khái niệm", "Câu hỏi gợi ý" (3 gạch đầu dòng), "Ví dụ", "Lưu ý cho phân khúc mục tiêu".
3. **Frame phụ `SV1-06b · Hộp thoại Tạo chiến dịch mới`** (đặt bên phải frame chính): dialog 520px trên nền mờ tối:
   - Tiêu đề "Tạo chiến dịch mới" + nút ×.
   - Field: "Tên chiến dịch *" (placeholder "vd: Sổ tay học tập Nota"), "Thương hiệu *" ("vd: Nota"), "Ngành" (select "Chọn ngành…"), "Phân khúc khách hàng" (select "Chọn phân khúc…"), "Mô tả ngắn (không bắt buộc)" (textarea, "Tối đa 240 ký tự").
   - Vẽ 2 ô đang lỗi (viền đỏ + chữ đỏ "Tên chiến dịch cần tối thiểu 5 ký tự." / "Vui lòng chọn ngành.").
   - Chân: "Huỷ" (viền) + "Tạo chiến dịch" (chính).
4. **Frame phụ `SV1-06c · Tổng kết 4P`** (đặt dưới dialog): stepper ở bước 5; lưới 2×2 — 4 ô tóm tắt 📦 Sản phẩm / 💰 Giá / 🚚 Phân phối / 📣 Truyền thông, mỗi ô có nút chữ tím "Sửa"; hộp checklist xanh lá "✓ Đã đủ 4 nhánh 4P" (4 dòng: Sản phẩm ✓, Giá ✓, Phân phối ✓, Truyền thông ✓); nút chính "Hoàn thành chiến dịch ✓" (hoặc trạng thái đã hoàn thành: banner xanh "Chiến dịch đang chạy").
5. Ghi chú dưới frame: "Khi hoàn thành: badge đổi sang **Đang chạy** (xanh lá)".

*Ý nói khi quay OBS:* studio là trái tim của sản phẩm — chia cột trái để chuyển chiến dịch nhanh, stepper cho biết đang ở nhánh nào, cột phải là lý thuyết ngay cạnh chỗ viết để "học tới đâu viết tới đó".

### Frame `SV1-07 · Customer Journey` — 1440×1300 (+ 2 dialog)

1. Header sinh viên, mục "Journey" active.
2. Đầu trang: eyebrow "Customer Journey Map", H1 "Bản đồ hành trình khách hàng", mô tả.
3. **Thanh công cụ** (card trắng): label "Chiến dịch" + select "Sổ tay học tập Nota"; bên phải: 2 ô thống kê nhỏ "5 giai đoạn" · "x điểm chạm"; link "← Studio 4P".
4. **Bảng hành trình 5 cột** (mỗi cột là 1 thẻ nền trắng bo 18px, có vạch màu trên đầu):
   | Cột | Màu | Tiêu đề | Mô tả dưới tiêu đề |
   |---|---|---|---|
   | 1 | `#6366F1` | 1. 👀 Nhận biết | Khách hàng lần đầu biết đến thương hiệu |
   | 2 | `#0EA5E9` | 2. 🤔 Cân nhắc | So sánh, tìm hiểu thông tin trước khi quyết định |
   | 3 | `#F59E0B` | 3. 🛒 Mua | Thực hiện giao dịch mua hàng |
   | 4 | `#10B981` | 4. ⭐ Dùng | Trải nghiệm và cảm nhận sau khi mua |
   | 5 | `#EC4899` | 5. 🤝 Trung thành | Quay lại, giới thiệu và gắn bó lâu dài |
   Mỗi đầu cột có chấm tròn màu + tên + badge số điểm chạm. Thân cột:
   - Cột 1, 3: 1–2 thẻ điểm chạm (xem mục 3.16): ví dụ cột 1 có "Fanpage trường – bài giới thiệu sổ tay" (😊 Hài lòng, "Nhiệm vụ: Đăng bài giới thiệu...").
   - Cột 2: cột trống có khung nét đứt "Chưa có điểm chạm" + nút nhạt "+ Thêm điểm chạm".
   - Cột 4, 5: có thẻ điểm chạm như cột 1.
   - Cuối mỗi cột: nút viền nét đứt "+ Thêm điểm chạm".
5. **Frame phụ `SV1-07b · Hộp thoại Thêm/ Sửa điểm chạm`**: dialog 540px:
   - Tiêu đề "Thêm điểm chạm" (hoặc "Sửa điểm chạm"), nút ×.
   - "Giai đoạn *" (select "1. 👀 Nhận biết" có các lựa chọn 1–5).
   - "Tên điểm chạm *" (input, placeholder "vd: Fanpage Facebook, Cửa hàng, Email nhắc lại…", "Tối đa 80 ký tự").
   - "Cảm xúc của khách hàng *" (select "😊 Hài lòng" — các lựa chọn: 😍 Rất thích, 😊 Hài lòng, 😐 Bình thường, 😕 Phân vân, 😟 Lo lắng, 😤 Thất vọng, 🤩 Tin tưởng).
   - "Nhiệm vụ marketing *" (textarea, placeholder "vd: Chạy quảng cáo video ngắn giới thiệu sản phẩm để thu hút sự chú ý…", "Tối đa 200 ký tự").
   - Trạng thái lỗi: 2 dòng đỏ dưới ô trống.
   - Chân: "Huỷ" + "Lưu điểm chạm".
6. **Frame phụ `SV1-07c · Hộp thoại Xoá`**: dialog nhỏ hơn (~440px): tiêu đề "Xoá điểm chạm?", đoạn "Điểm chạm "Fanpage trường – bài giới thiệu sổ tay" sẽ bị xoá khỏi hành trình. Hành động này không thể hoàn tác.", chân: "Huỷ" + "Xoá điểm chạm" (nút đỏ).

*Ý nói khi quay OBS:* 5 cột là 5 giai đoạn chuẩn của customer journey, mỗi thẻ là một điểm chạm gắn cảm xúc + nhiệm vụ marketing; thêm/sửa/xoá cập nhật ngay số đếm.

### Frame `SV1-08 · Phân khúc khách hàng` — 1440×1250

1. Header sinh viên, mục "Phân khúc" active.
2. Đầu trang: eyebrow "Phân khúc khách hàng", H1 "Bản đồ phân khúc khách hàng", mô tả "Mỗi bong bóng là một nhóm khách hàng với thị phần, độ tuổi và thu nhập riêng. Nhấn vào bong bóng (hoặc dùng phím Tab + Enter) để xem chân dung khách hàng chi tiết."
3. **Bố cục 2 cột** (trái 55%, phải 45%, gap 24px):
   - **Trái — thẻ "🗺️ Bản đồ định vị phân khúc"**: phụ "Kích thước bong bóng = thị phần. Chọn một bong bóng để xem chân dung khách hàng bên cạnh."; vùng SVG 600×440 nền trắng ngà, lưới chấm mờ 4×4, trục dọc chữ xoay "Khả năng chi trả ↑" bên trái, trục ngang "Phong cách sống năng động →" dưới đáy. 5 bong bóng (bán kính lớn dần theo thị phần):
     | Phân khúc | Emoji | Thị phần | Màu | Vị trí gợi ý (trục hoành, trục tung 0–1) |
     |---|---|---|---|---|
     | Sinh viên năng động | 🎒 | 28% | `#6366F1` | thấp–giữa, chi trả thấp |
     | Gen Z sống ảo | 📱 | 22% | `#EC4899` | giữa–cao, chi trả trung bình (đang chọn: có vòng sáng) |
     | Nhân viên văn phòng trẻ | 💼 | 20% | `#0EA5E9` | giữa, chi trả khá |
     | Mẹ nội trợ hiện đại | 🏠 | 18% | `#F59E0B` | thấp, chi trả trung bình |
     | Người yêu thể thao | 🏃 | 12% | `#10B981` | cao, chi trả khá |
     Mỗi bong bóng: emoji + `28%` chữ trắng đậm; nhãn tên phân khúc 2 dòng đặt ngoài bong bóng, không đè lên bong bóng khác.
     **Tooltip** nổi cạnh bong bóng "Gen Z sống ảo" (nền tối `#0F172A` bo 14px, chữ trắng): tiêu đề "📱 Gen Z sống ảo", "22% thị phần · 16–24 tuổi", "Thu nhập: Phụ thuộc gia đình".
   - **Phải — thẻ chân dung** (viền trái nhấn màu hồng): đầu thẻ: ô vuông bo góc có 📱 + H2 "Gen Z sống ảo" + "Phân khúc #2 · 16–24 tuổi"; khối trích dẫn nền hồng rất nhạt, chữ nghiêng, vạch hồng bên trái: ""Mua vì câu chuyện và phong cách sống mà thương hiệu mang lại.""; 3 ô thống kê ngang: **16–24** Độ tuổi · **22%** Thị phần · **Phụ thuộc gia đình** Thu nhập; các mục (tiêu đề in hoa nhỏ, gạch đầu dòng chấm màu):
     - NHU CẦU CHÍNH (2–3 gạch đầu dòng)
     - NỖI ĐAU & RÀO CẢN (2–3 gạch)
     - HÀNH VI (2–3 gạch)
     - KÊNH TIẾP CẬN ƯU TIÊN: chip tím nhạt `TikTok` `Instagram` `Shopee` `KOL/KOC`
     - CASE STUDY NHẮM TỚI PHÂN KHÚC NÀY: dòng có viền bo 14px: 🌿 "Trà sữa Nhà Lá" — "Nhà Lá Tea" + "→".
4. Footer.

*Ý nói khi quay OBS:* bong bóng lớn = thị phần lớn; hai trục thể hiện khả năng chi trả và phong cách sống; chọn bong bóng bằng chuột hoặc Tab + Enter để đảm bảo tiếp cận; panel phải là chân dung để làm marketing.

### Frame `SV1-09 · Bài tập thực hành` — 1440×1500 (+ 4 biến thể + dialog)

1. Header sinh viên, mục "Bài tập" active.
2. Đầu trang: breadcrumb ngữ cảnh "Dashboard › Bài tập › Bài #4" (chữ nhỏ xám, phân cách bằng dấu ›; "Dashboard" → `student-dashboard.html`, "Bài tập" → `student-exercise.html` là liên kết quay về; mục cuối đậm, `aria-current="page"`, đổi theo bài đang mở — bài #4 chỉ là ví dụ; danh sách rỗng thì ẩn mục cuối, "Bài tập" thành mục hiện tại). Dưới đó: eyebrow "Bài tập thực hành", H1 "Bài tập phân tích chiến dịch", mô tả 1 dòng tự đổi theo bài đang mở: khi mở bài cụ thể (chọn trong danh sách hoặc vào thẳng `?id=`) là "Đang mở bài “…” — N câu hỏi. Trả lời từng câu hỏi theo yêu cầu của đề…"; khi chưa có bài (đang tải / danh sách rỗng) là "Làm bài phân tích chiến dịch: trả lời từng câu hỏi theo yêu cầu của đề…". Đề có thể hỏi về 4P, hành trình khách hàng, phân khúc thị trường, thương hiệu… — form sinh ra theo danh sách câu hỏi `questions` của từng đề; 5 bài mẫu đều là 4P.
3. **Bố cục 2 cột**:
   - **Trái 380px — danh sách**:
     - Hàng chip lọc (pill, đang chọn tím): `Tất cả 5` · `Chưa làm 1` · `Đang chờ chấm 1` · `Đã chấm 2` · `Bị từ chối 1`.
     - Dòng nhỏ "Hiển thị 5/5".
     - 5 thẻ bài (thẻ đang chọn viền tím nền tím nhạt): tên bài (đậm, 2 dòng tối đa), hàng dưới: badge trạng thái (+ "· 8,5/10" nếu đã chấm) + "Hạn 20/12/2026".
   - **Phải — chi tiết bài** (thẻ trắng bo 22px):
     - Đầu: badge trạng thái + H2 tên bài + dòng meta (📚 Chủ đề · 📅 Hạn · 🔗 Case study liên quan · 🎯 Phân khúc · Điểm tối đa 10) + đoạn đề bài.
     - **Biến thể A — Chưa làm (form)**: mỗi câu hỏi của đề (bài mẫu: 4 nhánh 4P) là một khối xếp dọc, mỗi khối: vạch màu trái + ô icon + "📦 Sản phẩm — Product" + dòng gợi ý (hint) + textarea + bộ đếm "82 / 30 ký tự tối thiểu"; khối 2 vẽ trạng thái lỗi viền đỏ để thấy validate; cuối: dòng "Mỗi câu cần tối thiểu 30 ký tự" + nút chính "Nộp bài ✓". Câu hỏi về hành trình khách hàng / phân khúc thị trường / thương hiệu dùng cùng bố cục, icon 🗺️ / 🎯 / 🏷️.
     - **Biến thể B — Đã chấm**: banner điểm nền xanh lá nhạt bo 18px: số lớn "8,5/10" + "Đề: Phân tích 4P cho Cà phê sạch Ecom" + "Chấm ngày ..."; mục "Điểm từng phần": 4 hàng — 📦 Sản phẩm `9,0` (thanh 90%), 💰 Giá `8,0` (80%), 🚚 Phân phối `8,5` (85%), 📣 Truyền thông `8,0` (80%) — thanh màu theo phần + số bên phải; hộp nhận xét nền xám nhạt viền trái tím: "**Nhận xét của giảng viên**" + 2–3 câu; mục "Bài làm của bạn": các khối tương ứng từng câu hỏi; khối gập `<details>` mở sẵn: "📖 Đáp án tham khảo từ case study Cà phê sạch Ecom" + ghi chú + từng câu hỏi kèm dữ liệu gốc (4P từ mô tả chiến dịch, hành trình từ Customer Journey, phân khúc từ Bản đồ phân khúc).
     - **Biến thể C — Đang chờ chấm** (vẽ thay thế phần đầu hoặc đặt frame riêng): banner xanh dương nhạt "⏳ Bài đã nộp — đang chờ giảng viên chấm" + thời điểm nộp + mục "📝 Bài làm đã nộp" các khối câu trả lời.
     - **Biến thể D — Bị từ chối**: banner đỏ nhạt "Bài làm bị từ chối" + nhận xét giảng viên + form các câu hỏi điền sẵn + nút "Nộp lại bài ✓".
4. **Frame phụ `SV1-09b · Hộp thoại xác nhận nộp`**: dialog 480px: tiêu đề "Nộp bài tập?", đoạn "Sau khi nộp, bài làm sẽ được gửi tới giảng viên và chuyển sang trạng thái Đang chờ chấm. Bạn có thể xem lại bài làm đã nộp.", chân: "Xem lại bài" (viền) + "Nộp bài" (chính).
5. Footer.

*Ý nói khi quay OBS:* cột trái lọc theo trạng thái để biết bài nào cần làm; bên phải là 4 trạng thái nghiệp vụ: làm → chờ chấm → đã chấm (kèm điểm từng phần + nhận xét + đáp án tham khảo) → bị từ chối thì làm lại; form làm bài sinh động theo câu hỏi của đề nên đề về hành trình khách hàng hay phân khúc cũng hiển thị đúng.

## 4. Trang 02 · Mobile (375×812)

Vẽ 4 frame chính (có thể thêm frame menu mở):

### `SV1-M1 · Trang chủ mobile` (375×812)
- Header 64px: logo trái, nút ☰ phải. Vẽ thêm 1 bản "menu đang mở": bảng trắng kéo xuống dưới header gồm 3 link dọc (Trang chủ — đang active nền tím nhạt; Case study; Mô phỏng 4P) + nút tím "Đăng nhập".
- Hero 1 cột: pill eyebrow, H1 32px, lead 15px, nút trắng full-width "Khám phá case study →", nút ghost full-width "Đăng nhập sinh viên", 4 gạch ✓ xếp 2 cột; dưới là minh hoạ la bàn thu nhỏ.
- Bên dưới: 4 thẻ thống kê thành lưới 2×2; các section khác 1 cột.

### `SV1-M2 · Đăng nhập mobile` (375×812)
- Header logo + ☰.
- Thẻ đăng nhập 1 cột (rộng 351px, lề 12px): trên là khối gradient đã rút gọn (logo trắng, "Mở la bàn Marketing của bạn", mô tả, dòng "MarCompass · BTL-13 · Học phần CSE122 – Nhóm 13"; ẩn 3 gạch lợi ích); dưới là form Email, Mật khẩu + "Hiện", chú thích 123456, nút "Đăng nhập", mục "TÀI KHOẢN SINH VIÊN DEMO – ĐĂNG NHẬP NHANH" xuống 2 dòng, 2 nút demo (email rút gọn có dấu … + "Đăng nhập →" bên phải), ghi chú cuối.

### `SV1-M3 · Studio 4P mobile` (375×812)
- Header sinh viên thu gọn (logo + ☰; trong menu mở có 5 mục + Đăng xuất).
- Nội dung 1 cột: tên chiến dịch + badge; stepper thu gọn (hiện "Bước 3/5 · Phân phối" kèm 5 chấm tròn có màu); thẻ soạn nhánh (textarea + bộ đếm + 3 nút xếp ngang hoặc 2 hàng); thẻ hướng dẫn nằm dưới.
- Vẽ thêm: hộp thoại "Tạo chiến dịch mới" full-width (351px, lề 12px), các field xếp dọc, nút chân full-width.

### `SV1-M4 · Bài tập mobile` (375×812)
- Header + ☰.
- Danh sách bài chuyển thành dải thẻ cuộn ngang hoặc xếp trên cùng (chip lọc + 2 thẻ bài nhìn thấy), bên dưới là chi tiết bài "Đã chấm" thu gọn 1 cột: banner điểm, 4 hàng điểm nhánh, nhận xét, 4 khối bài làm xếp dọc.
- (Tuỳ chọn thêm `SV1-M5 · Journey mobile`: 5 cột thành 5 khối dọc xếp chồng, mỗi khối có đầu cột màu + thẻ điểm chạm + nút "+ Thêm điểm chạm".)

## 5. Trạng thái bắt buộc phải thể hiện (đề mục 09/19)

| Trạng thái | Vẽ ở đâu | Chi tiết |
|---|---|---|
| Đang tải | Trang chủ (4 ô stats + lưới case study), Dashboard, Bài tập | Khung xám skeleton bo góc thay cho nội dung |
| Rỗng | Gallery (không tìm thấy kết quả + nút "Xoá bộ lọc"); Journey cột trống "Chưa có điểm chạm"; Studio chưa có chiến dịch ("Bạn chưa có chiến dịch nào" + nút "Tạo chiến dịch đầu tiên") | Icon lớn + tiêu đề + mô tả + nút hành động |
| Lỗi | Đăng nhập (lỗi từng ô + banner sai thông tin); form chiến dịch / điểm chạm / bài tập (viền đỏ + dòng đỏ); lỗi tải dữ liệu (icon 📡, "Không tải được dữ liệu", nút "Thử lại") | Màu đỏ `#E11D48` |
| Đang chờ | Bài tập trạng thái "Đang chờ chấm" | Notice xanh dương nhạt |
| Bị từ chối | Bài tập trạng thái "Bị từ chối" + form nộp lại | Notice đỏ nhạt |
| Thành công | Toast xanh "Đã lưu nháp nhánh Phân phối.", "Nộp bài thành công."; badge "Đang chạy" sau khi hoàn thành chiến dịch | Toast + badge |

## 6. Checklist trước khi nộp link

- [ ] Đủ 4 trang: Luồng, Desktop (9 frame chính + các frame phụ dialog/biến thể), Mobile (≥4 frame), Thành phần.
- [ ] Tên frame đúng: `SV1-01 · Trang chủ` … `SV1-09 · Bài tập`, `SV1-M1` … `SV1-M4`.
- [ ] Chữ Việt có dấu đầy đủ, không còn chữ tiếng Anh ngoài tên nhánh 4P (Product/Price/Place/Promotion), tên phần bổ sung (Customer Journey/Segmentation/Brand) và nhãn phụ.
- [ ] Màu dùng đúng bảng màu ở mục 0 (ít nhất: nút chính tím, gradient thương hiệu, nền `#F5F7FB`, footer tối).
- [ ] Bật chia sẻ **Anyone with the link → Viewer**, dán link vào `design/figma-link.txt` (thay dòng "Chua co -> ...").
- [ ] (Tuỳ chọn) Xuất PNG từng frame vào `design/mockups/` để minh chứng kép.
- [ ] Commit `docs: add SV1 Figma mockup link`, push lên nhánh `feature/sv1-khach-sinh-vien` (PR #1 tự cập nhật).

## 7. Gợi ý lời mở đầu video OBS (dùng chung mỗi màn hình)

1. Mở mockup Figma → nói 20–30 giây: "Màn hình này dành cho ai, mục tiêu gì, vì sao bố cục chia như vậy" (dùng phần *Ý nói khi quay OBS* ở trên).
2. Mở đúng file HTML/CSS/JS → chỉ vào 2–3 phần chính: header/footer dùng chung ở `js/main.js`, CSS biến màu ở `css/style.css`, logic ở `js/modules/<tên>.js`.
3. Thực hiện 1 thay đổi nhỏ tại chỗ (ví dụ đổi màu nút, thêm 1 chip lọc, đổi số ký tự tối thiểu) → lưu → tải lại trang cho thấy kết quả.
4. Commit thay đổi với message rõ ràng (`feat:` / `style:`) và nói tên nhánh + mã commit.
5. Sẵn sàng làm lại 1 thao tác nếu giảng viên yêu cầu.
