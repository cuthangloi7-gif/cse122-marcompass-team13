import { initLayout, escapeHtml, formatDate, showToast } from "../main.js";
import { stateBlock, tag } from "../admin-shared.js";
import { applyPrefs, accountSubnav, buildNotifications, markNotifsRead } from "../account-shared.js";

applyPrefs();

const user = initLayout({ active: "", requireAuth: true });
if (!user) throw new Error("redirect");

document.querySelector("[data-mc-subnav]").innerHTML = accountSubnav("notifications");

const listHost = document.querySelector("[data-mc-list]");
const filterHost = document.querySelector("[data-mc-filters]");
const summary = document.querySelector("[data-mc-summary]");
let items = [];
let filter = "all";

const FILTERS = [
  { id: "all", label: "Tất cả" },
  { id: "unread", label: "Chưa đọc" },
  { id: "success", label: "Hoàn thành" },
  { id: "warning", label: "Chờ xử lý" },
  { id: "danger", label: "Cần chú ý" }
];

function matches(item) {
  if (filter === "all") return true;
  if (filter === "unread") return item.unread;
  return item.tone === filter;
}

function renderFilters() {
  filterHost.innerHTML = FILTERS.map((f) => {
    const count = items.filter((i) => (f.id === "all" ? true : f.id === "unread" ? i.unread : i.tone === f.id)).length;
    return `<button type="button" class="mc-chip${f.id === filter ? " is-active" : ""}" data-filter="${f.id}" aria-pressed="${f.id === filter}">${escapeHtml(f.label)} <span class="mc-chip-count">${count}</span></button>`;
  }).join("");
}

function render() {
  renderFilters();
  const rows = items.filter(matches);
  const unread = items.filter((i) => i.unread).length;
  summary.textContent = items.length
    ? `${items.length} thông báo · ${unread} chưa đọc · đang hiện ${rows.length}`
    : "Chưa có thông báo nào cho tài khoản này.";

  if (!rows.length) {
    listHost.innerHTML = stateBlock({
      icon: filter === "unread" ? "✅" : "📭",
      title: filter === "unread" ? "Không còn thông báo chưa đọc" : "Không có thông báo nào",
      desc: "Danh sách được suy ra từ dữ liệu thật, nên khi nghiệp vụ thay đổi thì nội dung ở đây đổi theo.",
      actions: `<button type="button" class="mc-btn mc-btn-outline mc-btn-sm" data-clear-filter>Xem tất cả</button>`,
      tone: "info"
    });
    return;
  }

  listHost.innerHTML = `<ul class="mc-notif-items">${rows
    .map(
      (item) =>
        `<li class="mc-notif${item.unread ? " is-unread" : ""}" data-id="${escapeHtml(item.id)}">
          <a class="mc-notif-main" href="${item.href}">
            <span class="mc-notif-icon mc-tone-${item.tone}" aria-hidden="true">${item.icon}</span>
            <span class="mc-notif-body">
              <b>${escapeHtml(item.title)}</b>
              <p>${escapeHtml(item.body)}</p>
              <small>${item.at ? escapeHtml(formatDate(item.at, true)) : "chưa rõ thời điểm"} · ${tag(labelFor(item.tone), item.tone)}</small>
            </span>
            ${item.unread ? '<span class="mc-notif-dot" aria-label="Chưa đọc"></span>' : ""}
          </a>
          ${item.unread ? '<button type="button" class="mc-icon-btn" data-read aria-label="Đánh dấu đã đọc">✓</button>' : ""}
        </li>`
    )
    .join("")}</ul>`;
}

function labelFor(tone) {
  return { success: "Hoàn thành", warning: "Đang chờ", danger: "Cần chú ý", info: "Gợi ý", neutral: "Chung", primary: "Hệ thống" }[tone] || "Chung";
}

async function load() {
  listHost.innerHTML = '<div class="mc-skeleton mc-skeleton--rows"></div>';
  try {
    items = await buildNotifications(user);
    render();
  } catch (error) {
    listHost.innerHTML = stateBlock({
      icon: "⚠️",
      title: "Không đọc được hộp thông báo",
      desc: String(error && error.message ? error.message : error),
      actions: '<button type="button" class="mc-btn mc-btn-primary mc-btn-sm" data-reload>Thử lại</button>',
      tone: "danger"
    });
  }
}

listHost.addEventListener("click", (event) => {
  if (event.target.closest("[data-clear-filter]")) {
    filter = "all";
    render();
    return;
  }
  if (event.target.closest("[data-reload]")) {
    load();
    return;
  }
  const readBtn = event.target.closest("[data-read]");
  if (readBtn) {
    const id = readBtn.closest(".mc-notif").dataset.id;
    markNotifsRead([id]);
    const item = items.find((i) => i.id === id);
    if (item) item.unread = false;
    render();
    return;
  }
  const link = event.target.closest(".mc-notif-main");
  if (link) markNotifsRead([link.closest(".mc-notif").dataset.id]);
});

filterHost.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-filter]");
  if (!btn) return;
  filter = btn.dataset.filter;
  render();
});

document.querySelector("[data-mc-read-all]").addEventListener("click", () => {
  markNotifsRead(items.map((i) => i.id));
  items.forEach((i) => (i.unread = false));
  render();
  showToast("Đã đánh dấu toàn bộ hộp thư là đã đọc.", "success", "Đã đọc hết");
});

document.querySelector("[data-mc-refresh]").addEventListener("click", () => {
  load();
  showToast("Đã dựng lại thông báo từ kho dữ liệu.", "info", "Đã làm mới");
});

load();
document.title = `Thông báo | MarCompass`;
