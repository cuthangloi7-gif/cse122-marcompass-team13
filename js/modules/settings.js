import { initLayout, escapeHtml, showToast } from "../main.js";
import {
  applyPrefs,
  accountSubnav,
  getPrefs,
  setPrefs,
  resetPrefs,
  THEMES,
  ACCENTS,
  MOTION
} from "../account-shared.js";

applyPrefs();

const user = initLayout({ active: "", requireAuth: true });
if (!user) throw new Error("redirect");

document.querySelector("[data-mc-subnav]").innerHTML = accountSubnav("settings");

const STORAGE_KEYS = {
  marcompass_db_v1: "Kho dữ liệu nghiệp vụ (SV1)",
  marcompass_session_v1: "Phiên đăng nhập hiện tại (SV1)",
  marcompass_sv2_db_v1: "Kho dữ liệu khu giảng viên (SV2)",
  marcompass_prefs_v1: "Tuỳ chọn giao diện (SV3)"
};

function seg(host, options, selected, onPick) {
  host.innerHTML = Object.entries(options)
    .map(
      ([key, label]) =>
        `<button type="button" class="mc-choice-btn${key === selected ? " is-active" : ""}" role="radio" aria-checked="${key === selected}" data-value="${key}">${escapeHtml(typeof label === "string" ? label : label.label)}</button>`
    )
    .join("");
  host.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-value]");
    if (!btn) return;
    onPick(btn.dataset.value);
    host.querySelectorAll(".mc-choice-btn").forEach((el) => {
      const active = el === btn;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-checked", String(active));
    });
  });
}

const prefs = getPrefs();

seg(document.querySelector('[data-mc-pref="theme"]'), THEMES, prefs.theme, (value) => {
  setPrefs({ theme: value });
  renderStorage();
  showToast(`Đã chuyển sang chế độ ${THEMES[value]}.`, "success", "Tuỳ chọn đã lưu");
});

seg(
  document.querySelector('[data-mc-pref="accent"]'),
  Object.fromEntries(Object.entries(ACCENTS).map(([key, val]) => [key, val.label])),
  prefs.accent,
  (value) => {
    setPrefs({ accent: value });
    renderStorage();
    showToast(`Màu nhấn: ${ACCENTS[value].label}.`, "success", "Tuỳ chọn đã lưu");
  }
);

seg(document.querySelector('[data-mc-pref="motion"]'), MOTION, prefs.motion, (value) => {
  setPrefs({ motion: value });
  renderStorage();
  showToast(value === "reduced" ? "Đã giảm hiệu ứng chuyển động." : "Đã bật lại hiệu ứng chuyển động.", "info", "Tuỳ chọn đã lưu");
});

const digestToggle = document.querySelector('[data-mc-pref-toggle="digest"]');
digestToggle.checked = prefs.digest;
digestToggle.addEventListener("change", () => {
  setPrefs({ digest: digestToggle.checked });
  renderStorage();
  showToast(digestToggle.checked ? "Sẽ có thêm bản tin tóm tắt tài khoản." : "Đã ẩn bản tin tóm tắt tài khoản.", "info", "Tuỳ chọn đã lưu");
});

function renderStorage() {
  const host = document.querySelector("[data-mc-storage]");
  const rows = Object.entries(STORAGE_KEYS).map(([key, label]) => {
    const raw = localStorage.getItem(key);
    const size = raw ? new Blob([raw]).size : 0;
    return `<div class="mc-dl-row"><dt><code>${escapeHtml(key)}</code><small>${escapeHtml(label)}</small></dt><dd>${
      raw ? `${(size / 1024).toFixed(1)} KB` : "chưa khởi tạo"
    }</dd></div>`;
  });
  const total = rows.reduce((sum, row) => sum + Number(String(row).match(/([\d.]+) KB/)?.[1] || 0), 0);
  host.innerHTML = `${rows.join("")}<div class="mc-dl-row mc-dl-row--total"><dt>Tổng dung lượng đã chiếm</dt><dd>${total.toFixed(1)} KB</dd></div>`;
}
renderStorage();

const A11Y = [
  ["Mọi màn hình có <code>&lt;h1&gt;</code> duy nhất, không nhảy cấp tiêu đề", true],
  ["Hộp thoại đóng được bằng <kbd>Esc</kbd>, nút đóng có <code>aria-label</code>", true],
  ["Chip lọc và tab điều hướng thao tác được bằng bàn phím", true],
  ["Bảng dài cuộn ngang trong wrapper, không làm tràn trang ở 390px", true],
  ["Chuông thông báo cập nhật số chưa đọc qua <code>aria-live</code>", true],
  ["Màu chữ trên nền thẻ đạt tỉ lệ tương phản 4.5:1 ở cả hai chế độ", false]
];
document.querySelector("[data-mc-a11y]").innerHTML = A11Y.map(
  ([text, done]) =>
    `<li class="${done ? "is-done" : "is-bad"}"><span class="mc-check-mark" aria-hidden="true">${done ? "✓" : "!"}</span><span>${text}</span></li>`
).join("");

document.querySelector("[data-mc-reset-prefs]").addEventListener("click", () => {
  resetPrefs();
  location.reload();
});

document.title = "Cài đặt | MarCompass";
