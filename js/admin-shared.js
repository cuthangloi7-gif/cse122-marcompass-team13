import { escapeHtml, icon, initials, pageUrl, qsa, showToast } from "./main.js";

/* ==========================================================================
   MarCompass – Tầng dùng riêng cho khu vực Quản trị viên (SV3)
   Không sửa js/api.js hay js/main.js của SV1; chỉ bổ sung helper.
   ========================================================================== */

export const ADMIN_HOME = "admin-dashboard.html";

export const ROLE_LABELS = {
  student: "Sinh viên",
  teacher: "Giảng viên",
  admin: "Quản trị viên"
};

export const ROLE_TONE = {
  student: "primary",
  teacher: "success",
  admin: "danger"
};

/** Seed không có trường `status`; `undefined` được hiểu là đang hoạt động. */
export const USER_STATUS = {
  active: { label: "Đang hoạt động", tone: "success", icon: "🟢" },
  locked: { label: "Bị khoá", tone: "danger", icon: "🔒" }
};

export const CAMPAIGN_TONE = {
  draft: "info",
  running: "success",
  completed: "primary",
  archived: "warning"
};

export function userStatus(user) {
  return user && user.status === "locked" ? "locked" : "active";
}

export function roleLabel(role) {
  return ROLE_LABELS[role] || role || "Không rõ";
}

export function statusLabel(status) {
  return (USER_STATUS[status] || USER_STATUS.active).label;
}

export function tag(text, tone = "neutral") {
  const cls = tone === "neutral" ? "mc-tag mc-tag-neutral" : `mc-tag mc-tone-${tone}`;
  return `<span class="${cls}">${escapeHtml(text)}</span>`;
}

/** Chặn truy cập nếu tài khoản hiện tại không phải quản trị viên. */
export function requireAdmin(user) {
  if (user && user.role === "admin") return true;
  location.replace(pageUrl("403.html"));
  return false;
}

/* ---------- Trạng thái màn hình ---------- */

export function skeletonRows(rows = 4) {
  return Array.from({ length: rows }, () => '<div class="mc-skeleton" style="height:52px;border-radius:12px;"></div>').join("");
}

export function stateBlock({ icon: emoji = "🧭", title, desc = "", actions = "", tone = "primary" }) {
  return `<div class="mc-state" role="status">
    <div class="mc-state-icon mc-tone-${tone}" aria-hidden="true">${emoji}</div>
    <h3>${escapeHtml(title)}</h3>
    ${desc ? `<p>${escapeHtml(desc)}</p>` : ""}
    ${actions ? `<div class="mc-state-actions">${actions}</div>` : ""}
  </div>`;
}

export function errorState(message, onRetryId = "") {
  return stateBlock({
    icon: "⚠️",
    title: "Không tải được dữ liệu",
    desc: message || "Đã xảy ra lỗi khi truy vấn mock API.",
    tone: "danger",
    actions: onRetryId
      ? `<button type="button" class="mc-btn mc-btn-outline mc-btn-sm" id="${onRetryId}">Thử lại</button>`
      : ""
  });
}

/* ---------- Điều hướng phụ ---------- */

const ADMIN_NAV = [
  { id: "admin-dashboard", label: "Giám sát hệ thống", href: pageUrl("admin-dashboard.html") },
  { id: "admin-user", label: "Quản lý người dùng", href: pageUrl("admin-user.html") },
  { id: "admin-config", label: "Kho case study & cấu hình", href: pageUrl("admin-config.html") }
];

export function adminSubnav(activeId) {
  return `<nav class="mc-admin-subnav" aria-label="Điều hướng khu vực quản trị">
    ${ADMIN_NAV.map((item) => {
      const current = item.id === activeId;
      return `<a class="mc-chip" href="${item.href}"${current ? ' aria-current="page"' : ""}>${escapeHtml(item.label)}</a>`;
    }).join("")}
  </nav>`;
}

/* ---------- Biểu đồ cột thuần CSS ---------- */

/**
 * @param {{label:string, value:number, tone?:string}[]} rows
 * @param {{suffix?:string}} [opts]
 */
export function barChart(rows, opts = {}) {
  const suffix = opts.suffix || "";
  const max = Math.max(1, ...rows.map((r) => Number(r.value) || 0));
  return `<div class="mc-bar-chart">
    ${rows
      .map(
        (r) => `<div class="mc-bar-row">
          <span class="mc-bar-label" title="${escapeHtml(r.label)}">${escapeHtml(r.label)}</span>
          <span class="mc-bar-track"><span class="mc-bar-fill${r.tone ? ` mc-tone-${r.tone}` : ""}" style="width:${Math.round(((Number(r.value) || 0) / max) * 100)}%"></span></span>
          <span class="mc-bar-value">${escapeHtml(String(r.value))}${suffix}</span>
        </div>`
      )
      .join("")}
  </div>`;
}

export function groupCount(rows, keyFn) {
  const map = new Map();
  rows.forEach((row) => {
    const key = keyFn(row);
    if (key === undefined || key === null || key === "") return;
    map.set(key, (map.get(key) || 0) + 1);
  });
  return map;
}

/* ---------- Phân trang ---------- */

export function paginate(rows, page, perPage) {
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * perPage;
  return { slice: rows.slice(start, start + perPage), total, totalPages, page: current };
}

export function pagination({ page, totalPages, total, perPage }, onPageAttr = "data-mc-page") {
  if (totalPages <= 1) {
    return `<div class="mc-pagination"><span>Tổng cộng <b>${total}</b> bản ghi</span></div>`;
  }
  const from = (page - 1) * perPage + 1;
  const to = Math.min(total, page * perPage);
  const btns = [];
  btns.push(`<button type="button" class="mc-page-btn" ${onPageAttr}="${page - 1}"${page <= 1 ? " disabled" : ""} aria-label="Trang trước">‹</button>`);
  for (let i = 1; i <= totalPages; i += 1) {
    btns.push(
      `<button type="button" class="mc-page-btn${i === page ? " is-active" : ""}" ${onPageAttr}="${i}"${i === page ? ' aria-current="page"' : ""}>${i}</button>`
    );
  }
  btns.push(`<button type="button" class="mc-page-btn" ${onPageAttr}="${page + 1}"${page >= totalPages ? " disabled" : ""} aria-label="Trang sau">›</button>`);
  return `<div class="mc-pagination">
    <span>Hiển thị <b>${from}–${to}</b> / <b>${total}</b> bản ghi</span>
    <span class="mc-pagination-btns">${btns.join("")}</span>
  </div>`;
}

/* ---------- Hộp thoại xác nhận (Promise) ---------- */

let confirmHost = null;

/**
 * @param {{title:string, message?:string, confirmText?:string, cancelText?:string, tone?:string, danger?:boolean}} opts
 * @returns {Promise<boolean>}
 */
export function confirmDialog(opts) {
  const {
    title,
    message = "",
    confirmText = "Xác nhận",
    cancelText = "Huỷ",
    tone = "primary",
    danger = false
  } = opts || {};

  return new Promise((resolve) => {
    if (!confirmHost) {
      confirmHost = document.createElement("dialog");
      confirmHost.className = "mc-dialog mc-dialog--sm";
      document.body.appendChild(confirmHost);
    }
    confirmHost.innerHTML = `
      <div class="mc-dialog-head">
        <h2 class="dialog-title">${escapeHtml(title)}</h2>
        <button type="button" class="mc-icon-btn" data-mc-cancel aria-label="Đóng hộp thoại">${icon("close", 16)}</button>
      </div>
      <div class="dialog-body">
        ${message ? `<p style="margin:0;color:var(--mc-muted);font-size:.92rem;">${message}</p>` : ""}
      </div>
      <div class="mc-dialog-foot">
        <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" data-mc-cancel>${escapeHtml(cancelText)}</button>
        <button type="button" class="mc-btn ${danger ? "mc-btn-danger-soft" : "mc-btn-primary"} mc-btn-sm" data-mc-ok>${escapeHtml(confirmText)}</button>
      </div>`;

    const cleanup = (result) => {
      confirmHost.removeEventListener("close", onClose);
      confirmHost.removeEventListener("cancel", onCancel);
      resolve(result);
    };
    const onClose = () => cleanup(confirmHost.returnValue === "ok");
    const onCancel = (event) => {
      event.preventDefault();
      confirmHost.close("");
    };

    confirmHost.addEventListener("close", onClose);
    confirmHost.addEventListener("cancel", onCancel);
    confirmHost.querySelector("[data-mc-ok]").addEventListener("click", () => confirmHost.close("ok"));
    qsa("[data-mc-cancel]", confirmHost).forEach((btn) =>
      btn.addEventListener("click", () => confirmHost.close(""))
    );

    if (typeof confirmHost.showModal === "function") confirmHost.showModal();
    else {
      confirmHost.setAttribute("open", "");
      showToast("Trình duyệt không hỗ trợ <dialog>, hộp thoại hiển thị dạng thường.", "warning");
    }
  });
}

/* ---------- Validate biểu mẫu ---------- */

const RULE_MESSAGES = {
  required: "Trường này bắt buộc nhập.",
  email: "Email không hợp lệ (ví dụ: ten@e.tlu.edu.vn).",
  minLength: (n) => `Cần tối thiểu ${n} ký tự.`,
  pattern: "Giá trị không đúng định dạng.",
  custom: "Giá trị không hợp lệ."
};

/**
 * @param {HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement} field
 * @param {{required?:boolean, email?:boolean, minLength?:number, pattern?:RegExp, check?:Function}} rules
 * @returns {boolean}
 */
export function validateField(field, rules = {}) {
  const value = String(field.value ?? "").trim();
  let message = "";

  if (rules.required && !value) message = RULE_MESSAGES.required;
  else if (value) {
    if (rules.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) message = RULE_MESSAGES.email;
    else if (rules.minLength && value.length < rules.minLength) message = RULE_MESSAGES.minLength(rules.minLength);
    else if (rules.pattern && !rules.pattern.test(value)) message = RULE_MESSAGES.pattern;
    else if (typeof rules.check === "function") message = rules.check(value) || "";
  }

  const errorId = `${field.id}-error`;
  let errorEl = document.getElementById(errorId);
  if (!errorEl && message) {
    errorEl = document.createElement("div");
    errorEl.id = errorId;
    errorEl.className = "mc-error";
    field.insertAdjacentElement("afterend", errorEl);
  }
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.hidden = !message;
  }
  field.classList.toggle("is-invalid", Boolean(message));
  field.setAttribute("aria-invalid", message ? "true" : "false");
  if (message) field.setAttribute("aria-describedby", errorId);
  else field.removeAttribute("aria-describedby");
  return !message;
}

export function validateForm(form, ruleMap) {
  let firstInvalid = null;
  Object.entries(ruleMap).forEach(([id, rules]) => {
    const field = document.getElementById(id);
    if (!field) return;
    const ok = validateField(field, rules);
    if (!ok && !firstInvalid) firstInvalid = field;
  });
  if (firstInvalid) {
    firstInvalid.focus();
    showToast("Vui lòng kiểm tra lại các trường được đánh dấu đỏ.", "danger", "Dữ liệu chưa hợp lệ");
    return false;
  }
  return true;
}

/* ---------- Tiện ích bảng ---------- */

export function userCell(user) {
  return `<div class="mc-user-cell">
    <span class="mc-avatar" aria-hidden="true">${escapeHtml(initials(user.name))}</span>
    <span style="min-width:0;">
      <span class="mc-user-cell-name">${escapeHtml(user.name)}</span>
      <span class="mc-user-cell-sub">${escapeHtml(user.email)}</span>
    </span>
  </div>`;
}

export function sortRows(rows, key, dir) {
  const sign = dir === "desc" ? -1 : 1;
  return [...rows].sort((a, b) => {
    const av = a[key];
    const bv = b[key];
    if (typeof av === "number" && typeof bv === "number") return (av - bv) * sign;
    return String(av ?? "").localeCompare(String(bv ?? ""), "vi") * sign;
  });
}

export function highlight(text, query) {
  const safe = escapeHtml(text);
  const q = String(query || "").trim();
  if (!q) return safe;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return safe.replace(new RegExp(`(${escaped})`, "gi"), "<mark>$1</mark>");
}
