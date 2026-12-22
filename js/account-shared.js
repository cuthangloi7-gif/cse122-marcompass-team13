/**
 * Tầng tuỳ chọn & thông báo dùng chung cho các màn hình tài khoản (SV3).
 * Không sửa css/style.css của SV1: toàn bộ theme được nạp động qua <style id="mc-theme-style">
 * nên có tác dụng trên mọi trang đã nạp js/main.js.
 */
import { list } from "./api.js";
import { escapeHtml, pageUrl, initials } from "./main.js";

const PREFS_KEY = "marcompass_prefs_v1";
const READ_KEY = "marcompass_read_notif_v1";

export const THEMES = {
  light: "Sáng",
  dark: "Tối",
  system: "Theo hệ thống"
};

export const ACCENTS = {
  violet: { label: "Tím than", primary: "#4f46e5", strong: "#4338ca", soft: "#eef2ff", gradient: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 45%, #db2777 100%)" },
  teal: { label: "Xanh ngọc", primary: "#0d9488", strong: "#0f766e", soft: "#ccfbf1", gradient: "linear-gradient(135deg, #0d9488 0%, #0284c7 50%, #4f46e5 100%)" },
  amber: { label: "Hổ phách", primary: "#d97706", strong: "#b45309", soft: "#fef3c7", gradient: "linear-gradient(135deg, #d97706 0%, #ea580c 50%, #db2777 100%)" },
  rose: { label: "Hồng đào", primary: "#e11d48", strong: "#be123c", soft: "#ffe4e6", gradient: "linear-gradient(135deg, #e11d48 0%, #db2777 50%, #7c3aed 100%)" }
};

export const MOTION = {
  full: "Đầy đủ",
  reduced: "Giảm thiểu"
};

const DEFAULTS = { theme: "light", accent: "violet", motion: "full", digest: true };

export function getPrefs() {
  try {
    const stored = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
    return {
      theme: THEMES[stored.theme] ? stored.theme : DEFAULTS.theme,
      accent: ACCENTS[stored.accent] ? stored.accent : DEFAULTS.accent,
      motion: MOTION[stored.motion] ? stored.motion : DEFAULTS.motion,
      digest: typeof stored.digest === "boolean" ? stored.digest : DEFAULTS.digest
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function setPrefs(patch) {
  const next = { ...getPrefs(), ...patch };
  localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  applyPrefs();
  return next;
}

export function resetPrefs() {
  localStorage.removeItem(PREFS_KEY);
  applyPrefs();
  return getPrefs();
}

function resolvedTheme(prefs) {
  if (prefs.theme !== "system") return prefs.theme;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function themeCss() {
  const prefs = getPrefs();
  const accent = ACCENTS[prefs.accent] || ACCENTS.violet;
  return `
:root[data-mc-accent="${prefs.accent}"] {
  --mc-primary: ${accent.primary};
  --mc-primary-strong: ${accent.strong};
  --mc-primary-soft: ${accent.soft};
  --mc-gradient: ${accent.gradient};
}
:root[data-mc-accent="${prefs.accent}"] .mc-btn-primary:hover {
  box-shadow: 0 14px 30px -10px ${accent.primary}c4;
}
:root[data-mc-motion="reduced"] *,
:root[data-mc-motion="reduced"] *::before,
:root[data-mc-motion="reduced"] *::after {
  transition-duration: 0.01ms !important;
  animation-duration: 0.01ms !important;
  animation-iteration-count: 1 !important;
  scroll-behavior: auto !important;
}
:root[data-mc-theme="dark"] {
  --mc-ink: #e5e9f2;
  --mc-ink-soft: #cbd5e1;
  --mc-muted: #94a3b8;
  --mc-line: #2b3547;
  --mc-surface: #131a28;
  --mc-surface-soft: #0e1420;
  --mc-bg: #0a0f1a;
  --mc-shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.5), 0 1px 3px rgba(0, 0, 0, 0.4);
  --mc-shadow: 0 12px 32px -14px rgba(0, 0, 0, 0.75);
  color-scheme: dark;
}
:root[data-mc-theme="dark"] body { background: var(--mc-bg); color: var(--mc-ink); }
:root[data-mc-theme="dark"] .mc-card,
:root[data-mc-theme="dark"] .mc-panel,
:root[data-mc-theme="dark"] .mc-kpi,
:root[data-mc-theme="dark"] .mc-stat,
:root[data-mc-theme="dark"] .mc-state,
:root[data-mc-theme="dark"] .mc-details,
:root[data-mc-theme="dark"] .mc-page,
:root[data-mc-theme="dark"] .mc-editor-card,
:root[data-mc-theme="dark"] .mc-campaign-card,
:root[data-mc-theme="dark"] .mc-feature-card,
:root[data-mc-theme="dark"] .mc-persona,
:root[data-mc-theme="dark"] .mc-stage,
:root[data-mc-theme="dark"] .mc-timeline-item,
:root[data-mc-theme="dark"] .mc-auth-card,
:root[data-mc-theme="dark"] .mc-answer-block,
:root[data-mc-theme="dark"] .mc-answer-view,
:root[data-mc-theme="dark"] .mc-ex-detail,
:root[data-mc-theme="dark"] .mc-mine-card,
:root[data-mc-theme="dark"] .mc-p-card,
:root[data-mc-theme="dark"] .mc-mini-stage,
:root[data-mc-theme="dark"] .mc-chip,
:root[data-mc-theme="dark"] .mc-dialog,
:root[data-mc-theme="dark"] .mc-table tbody tr,
:root[data-mc-theme="dark"] .mc-table thead { background: var(--mc-surface); border-color: var(--mc-line); color: var(--mc-ink); }
:root[data-mc-theme="dark"] .mc-section-alt { background: var(--mc-surface-soft); }
:root[data-mc-theme="dark"] .mc-page-head {
  background: linear-gradient(135deg, #16203a 0%, #1b1730 55%, #2a1524 100%);
  border-color: var(--mc-line);
}
:root[data-mc-theme="dark"] .mc-page-head .mc-muted,
:root[data-mc-theme="dark"] .mc-page-head p { color: #b9c3d6; }
:root[data-mc-theme="dark"] .mc-notice { background: #16203a; border-color: var(--mc-line); color: var(--mc-ink); }
:root[data-mc-theme="dark"] .mc-table th,
:root[data-mc-theme="dark"] .mc-table td { color: var(--mc-ink); border-color: var(--mc-line); }
:root[data-mc-theme="dark"] .mc-table tbody tr:hover { background: #182133; }
:root[data-mc-theme="dark"] input,
:root[data-mc-theme="dark"] select,
:root[data-mc-theme="dark"] textarea { background: var(--mc-surface-soft); border-color: var(--mc-line); color: var(--mc-ink); }
:root[data-mc-theme="dark"] input::placeholder,
:root[data-mc-theme="dark"] textarea::placeholder { color: #64748b; }
:root[data-mc-theme="dark"] .mc-btn-outline,
:root[data-mc-theme="dark"] .mc-btn-light { background: var(--mc-surface); border-color: var(--mc-line); color: var(--mc-ink); }
:root[data-mc-theme="dark"] .mc-btn-soft { background: #1e293b; color: var(--mc-ink); }
:root[data-mc-theme="dark"] .mc-navbar { background: rgba(10, 15, 26, 0.86); }
:root[data-mc-theme="dark"] .mc-nav-menu { background: #101827; }
:root[data-mc-theme="dark"] .mc-nav-link { color: var(--mc-ink-soft); }
:root[data-mc-theme="dark"] .mc-nav-link:hover,
:root[data-mc-theme="dark"] .mc-nav-link.is-active { color: #fff; }
:root[data-mc-theme="dark"] .mc-dialog { color: var(--mc-ink); }
:root[data-mc-theme="dark"] .mc-error { color: #fda4af; }
`;
}

/** Áp tuỳ chọn đang lưu lên tài liệu. Gọi một lần từ initLayout. */
export function applyPrefs() {
  const prefs = getPrefs();
  const root = document.documentElement;
  const dark = resolvedTheme(prefs) === "dark";
  root.dataset.mcTheme = dark ? "dark" : "light";
  root.dataset.mcAccent = prefs.accent;
  root.dataset.mcMotion = prefs.motion;
  root.setAttribute("data-bs-theme", dark ? "dark" : "light");
  let style = document.getElementById("mc-theme-style");
  if (!style) {
    style = document.createElement("style");
    style.id = "mc-theme-style";
    document.head.appendChild(style);
  }
  style.textContent = themeCss();
  return prefs;
}

if (window.matchMedia) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => {
    if (getPrefs().theme === "system") applyPrefs();
  };
  if (mq.addEventListener) mq.addEventListener("change", onChange);
  else if (mq.addListener) mq.addListener(onChange);
}

/* ------------------------------------------------------------------ */
/* Điều hướng khu vực tài khoản                                        */
/* ------------------------------------------------------------------ */

export const ACCOUNT_SCREENS = [
  { id: "profile", label: "Hồ sơ", page: "profile.html", icon: "👤" },
  { id: "notifications", label: "Thông báo", page: "notifications.html", icon: "🔔" },
  { id: "settings", label: "Cài đặt", page: "settings.html", icon: "⚙️" }
];

export function accountSubnav(activeId) {
  return `<nav class="mc-admin-subnav" aria-label="Chuyển giữa các màn hình tài khoản">${ACCOUNT_SCREENS.map(
    (item) =>
      `<a class="mc-chip${item.id === activeId ? " is-active" : ""}" href="${pageUrl(item.page)}"${
        item.id === activeId ? ' aria-current="page"' : ""
      }>${item.icon} ${item.label}</a>`
  ).join("")}</nav>`;
}

/* ------------------------------------------------------------------ */
/* Thông báo suy ra từ dữ liệu thật của kho                            */
/* ------------------------------------------------------------------ */

function readIds() {
  try {
    return new Set(JSON.parse(localStorage.getItem(READ_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

export function markNotifsRead(ids) {
  const next = new Set([...readIds(), ...(Array.isArray(ids) ? ids : [ids])]);
  localStorage.setItem(READ_KEY, JSON.stringify([...next]));
}

export function clearNotifsRead() {
  localStorage.removeItem(READ_KEY);
}

/**
 * Tạo danh sách thông báo từ chính dữ liệu trong kho, không dùng bản ghi giả.
 * Mỗi mục: id, icon, title, body, tone, href, at.
 */
export async function buildNotifications(user) {
  if (!user) return [];
  const [users, campaigns, exercises, submissions, courses] = await Promise.all([
    list("users"),
    list("campaigns"),
    list("exercises"),
    list("submissions"),
    list("courses")
  ]);
  const read = readIds();
  const items = [];
  const push = (id, icon, title, body, tone, href, at) =>
    items.push({ id, icon, title, body, tone, href, at, unread: !read.has(id) });

  if (user.role === "student") {
    const mine = submissions.filter((s) => s.studentId === user.id);
    mine
      .filter((s) => s.status === "graded")
      .forEach((s) =>
        push(`graded-${s.id}`, "🎯", `Bài “${(exercises.find((e) => e.id === s.exerciseId) || {}).title || s.exerciseId}” đã có điểm`, `Điểm ${s.score}/10 — xem nhận xét chi tiết từng nhánh 4P.`, "success", pageUrl("student-exercise.html"), s.gradedAt || s.updatedAt)
      );
    mine
      .filter((s) => s.status === "pending")
      .forEach((s) =>
        push(`pending-${s.id}`, "⏳", `Bài nộp đang chờ giảng viên chấm`, "Giảng viên sẽ phản hồi trong 48 giờ kể từ lúc nộp.", "warning", pageUrl("student-exercise.html"), s.submittedAt || s.createdAt)
      );
    mine
      .filter((s) => s.status === "rejected")
      .forEach((s) =>
        push(`rejected-${s.id}`, "📝", `Bài cần làm lại`, "Giảng viên từ chối vì thiếu lập luận ở ít nhất một nhánh 4P.", "danger", pageUrl("student-exercise.html"), s.updatedAt)
      );
    const own = campaigns.filter((c) => c.ownerId === user.id && c.status === "draft");
    if (own.length) {
      push("draft-campaign", "🧭", `${own.length} chiến dịch còn ở bản nháp`, "Hoàn thiện đủ 4 nhánh để hệ thống tổng hợp kế hoạch chiến dịch.", "info", pageUrl("student-campaign-sim.html"), own[0].updatedAt);
    }
    exercises
      .filter((e) => e.dueDate && new Date(e.dueDate) >= new Date("2026-12-22") && !mine.some((s) => s.exerciseId === e.id))
      .slice(0, 3)
      .forEach((e) =>
        push(`due-${e.id}`, "⏰", `Sắp đến hạn: ${e.title}`, `Hạn nộp ${e.dueDate} — chưa có bài nộp cho bài này.`, "warning", pageUrl("student-exercise.html"), e.dueDate)
      );
  }

  if (user.role === "teacher") {
    const waiting = submissions.filter((s) => s.status === "pending");
    if (waiting.length) {
      push("to-grade", "📚", `${waiting.length} bài chờ chấm`, "Vào màn hình soạn & chấm bài để cho điểm từng nhánh 4P.", "warning", pageUrl("teacher-exercise-build.html"), waiting[0].submittedAt);
    }
    const drafts = campaigns.filter((c) => c.status === "draft");
    if (drafts.length) {
      push("campaign-draft", "🗂️", `${drafts.length} chiến dịch chưa hoàn thiện 4P`, "Học liệu cần đủ 4 nhánh trước khi đưa vào gallery.", "info", pageUrl("teacher-campaign-manage.html"), drafts[0].updatedAt);
    }
    (courses || []).forEach((c) =>
      push(`course-${c.id}`, "🏫", `Lớp ${c.name || c.title || c.id}`, "Nhắc sinh viên nộp bài trước hạn.", "neutral", pageUrl("teacher-dashboard.html"), c.createdAt)
    );
  }

  if (user.role === "admin") {
    const awaiting = campaigns.filter((c) => !c.isPublic);
    if (awaiting.length) {
      push("awaiting-approval", "🔍", `${awaiting.length} case study chờ duyệt`, "Vào kho case study để duyệt công khai hoặc trả lại giảng viên.", "warning", pageUrl("admin-config.html"), awaiting[0].updatedAt);
    }
    const locked = users.filter((u) => u.status === "locked");
    if (locked.length) {
      push("locked-users", "🔒", `${locked.length} tài khoản đang bị khoá`, "Kiểm tra lại trước khi mở khoá để tránh truy cập ngoài ý muốn.", "danger", pageUrl("admin-user.html"), locked[0].updatedAt);
    }
    const noStatus = users.filter((u) => !u.status);
    if (noStatus.length) {
      push("normalize", "🧹", `${noStatus.length} bản ghi thiếu trường trạng thái`, "Dùng nút Chuẩn hoá ở tab “Chuẩn hoá dữ liệu”.", "info", pageUrl("admin-config.html"), null);
    }
    push("welcome-admin", "🛡️", `Xin chào ${user.name}`, "Bảng điều khiển quản trị đã sẵn sàng với dữ liệu mẫu của Nhóm 13.", "success", pageUrl("admin-dashboard.html"), user.createdAt);
  }

  const digestAt = new Date().toISOString();
  if (getPrefs().digest) {
    push(`digest-${user.id}`, "🧾", "Bản tin học tập của bạn", `Bạn đang đăng nhập với vai trò ${user.role}. Tài khoản: ${user.email}.`, "neutral", pageUrl("profile.html"), digestAt);
  }

  return items.sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")));
}

export async function unreadCount(user) {
  const items = await buildNotifications(user);
  return items.filter((i) => i.unread).length;
}

/** Gắn số thông báo chưa đọc lên chuông ở header (header render đồng bộ nên bổ sung bất đồng bộ). */
export async function paintNotifBadge(user) {
  const bell = document.querySelector("[data-mc-bell]");
  if (!bell || !user) return;
  const count = await unreadCount(user);
  const badge = bell.querySelector("[data-mc-bell-count]");
  if (!badge) return;
  badge.textContent = count > 9 ? "9+" : String(count);
  badge.hidden = count === 0;
  bell.setAttribute("aria-label", count ? `${count} thông báo chưa đọc` : "Thông báo");
}

export function accountChip(user) {
  return `<span class="mc-avatar" aria-hidden="true">${escapeHtml(initials(user.name))}</span>`;
}
