import { getSessionUser, logout } from "./api.js";
import { applyPrefs, paintNotifBadge } from "./account-shared.js";

export const ROOT = new URL("../", import.meta.url).href;

export function pageUrl(name) {
  if (name === "index.html") return `${ROOT}index.html`;
  return `${ROOT}pages/${name}`;
}

const ICON_PATHS = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M4 12h11"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4l10-10-4-4L4 16v4zM13.5 6.5l4 4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  "arrow-left": '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  "arrow-right": '<path d="M5 12h14M13 6l6 6-6 6"/>',
  "chevron-left": '<path d="M15 6l-6 6 6 6"/>',
  "chevron-right": '<path d="M9 6l6 6-6 6"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  "chevron-down": '<path d="M6 9l6 6 6-6"/>'
};

export function icon(name, size = 16) {
  const paths = ICON_PATHS[name];
  if (!paths) return "";
  return `<svg class="mc-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      default: return "&#39;";
    }
  });
}

export function formatDate(iso, withTime = false) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const pad = (n) => String(n).padStart(2, "0");
  const date = `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
  return withTime ? `${date} ${pad(d.getHours())}:${pad(d.getMinutes())}` : date;
}

export function initials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function qs(selector, root = document) {
  return root.querySelector(selector);
}

export function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

export function debounce(fn, delay = 250) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

const NAV_VISITOR = [
  { id: "home", label: "Trang chủ", href: pageUrl("index.html") },
  { id: "gallery", label: "Case study", href: pageUrl("visitor-campaign-gallery.html") },
  { id: "preview", label: "Mô phỏng 4P", href: pageUrl("visitor-sim-preview.html") }
];

const NAV_STUDENT = [
  { id: "dashboard", label: "Dashboard", href: pageUrl("student-dashboard.html") },
  { id: "sim", label: "Studio 4P", href: pageUrl("student-campaign-sim.html") },
  { id: "journey", label: "Journey", href: pageUrl("student-journey.html") },
  { id: "segment", label: "Phân khúc", href: pageUrl("student-segment.html") },
  { id: "exercise", label: "Bài tập", href: pageUrl("student-exercise.html") }
];

const NAV_TEACHER = [
  { id: "teacher-dashboard", label: "Dashboard", href: pageUrl("teacher-dashboard.html") },
  { id: "teacher-campaign", label: "Chiến dịch 4P", href: pageUrl("teacher-campaign-manage.html") },
  { id: "teacher-topic", label: "Chủ đề", href: pageUrl("teacher-topic-manage.html") },
  { id: "teacher-exercise", label: "Bài tập & chấm", href: pageUrl("teacher-exercise-build.html") },
  { id: "teacher-analysis", label: "Phân tích lớp", href: pageUrl("teacher-analysis.html") }
];

const NAV_ADMIN = [
  { id: "admin-dashboard", label: "Dashboard", href: pageUrl("admin-dashboard.html") },
  { id: "admin-user", label: "Người dùng", href: pageUrl("admin-user.html") },
  { id: "admin-config", label: "Case study & cấu hình", href: pageUrl("admin-config.html") }
];

export const ROLE_LABELS = {
  student: "Sinh viên",
  teacher: "Giảng viên",
  admin: "Quản trị viên"
};

export function roleLabel(role) {
  return ROLE_LABELS[role] || role || "Không rõ";
}

/**
 * Đích sau đăng nhập theo vai trò. Nhánh chưa merge khu Giảng viên/Quản trị
 * sẽ trả về trang Hồ sơ thay vì dẫn người dùng vào trang 404.
 */
export async function resolveRoleHome(user) {
  const home = pageUrl(ROLE_HOME[user.role] || ROLE_HOME.student);
  if (home === pageUrl(ROLE_HOME.student)) return home;
  const available = await fetch(home, { method: "HEAD" })
    .then((res) => res.ok)
    .catch(() => false);
  if (available) return home;
  showToast(`Đăng nhập thành công nhưng khu vực ${roleLabel(user.role)} chưa có trên nhánh này. Mời bạn xem Hồ sơ trong khi chờ nhánh đó được merge.`, "warning", "Trang chưa sẵn sàng");
  return pageUrl("profile.html");
}

export const ROLE_HOME = {
  admin: "admin-dashboard.html",
  teacher: "teacher-dashboard.html",
  student: "student-dashboard.html"
};

function navForRole(user, isStudentPage) {
  if (!user) return NAV_VISITOR;
  if (user.role === "admin") return NAV_ADMIN;
  if (user.role === "teacher") return NAV_TEACHER;
  return isStudentPage ? NAV_STUDENT : NAV_VISITOR;
}

function brandMarkup(homeHref) {
  return `<a class="mc-brand" href="${homeHref}" aria-label="MarCompass – Trang chủ">
    <span class="mc-brand-mark" aria-hidden="true">M</span>
    <span class="mc-brand-text">Mar<b>Compass</b></span>
  </a>`;
}

function renderHeader(user, active, isStudentPage) {
  const nav = navForRole(user, isStudentPage);
  const links = nav
    .map(
      (item) =>
        `<li><a class="mc-nav-link${item.id === active ? " is-active" : ""}" href="${item.href}"${
          item.id === active ? ' aria-current="page"' : ""
        }>${item.label}</a></li>`
    )
    .join("");

  let actions = "";
  if (user) {
    actions += `<a class="mc-user-chip" href="${pageUrl("profile.html")}" aria-label="Hồ sơ của ${escapeHtml(user.name)}">
      <span class="mc-avatar" aria-hidden="true">${escapeHtml(initials(user.name))}</span>
      <span class="mc-user-name">${escapeHtml(user.name)}</span>
    </a>`;
    actions += `<a class="mc-bell" href="${pageUrl("notifications.html")}" data-mc-bell aria-label="Thông báo">
      <span aria-hidden="true">🔔</span>
      <span class="mc-bell-count" data-mc-bell-count hidden>0</span>
    </a>`;
    if (!isStudentPage) {
      const home = pageUrl(ROLE_HOME[user.role] || ROLE_HOME.student);
      actions += `<a class="mc-btn mc-btn-primary mc-btn-sm" href="${home}">Vào Dashboard</a>`;
    }
    actions += `<button type="button" class="mc-btn mc-btn-outline mc-btn-sm" data-mc-logout>${icon("logout", 15)}<span>Đăng xuất</span></button>`;
  } else {
    actions += `<a class="mc-btn mc-btn-primary mc-btn-sm" href="${pageUrl("login.html")}">Đăng nhập</a>`;
  }

  return `<header class="mc-navbar">
    <div class="container mc-navbar-inner">
      ${brandMarkup(pageUrl("index.html"))}
      <button type="button" class="mc-nav-toggle" id="mcNavToggle" aria-expanded="false" aria-controls="mcNavMenu" aria-label="Mở menu điều hướng">
        <span class="mc-nav-toggle-open">${icon("menu", 22)}</span>
        <span class="mc-nav-toggle-close">${icon("close", 22)}</span>
      </button>
      <div class="mc-nav-menu" id="mcNavMenu">
        <ul class="mc-nav-links">${links}</ul>
        <div class="mc-nav-actions">${actions}</div>
      </div>
    </div>
  </header>`;
}

function renderFooter() {
  return `<footer class="mc-footer">
    <div class="container mc-footer-inner">
      <div class="mc-footer-brand">
        ${brandMarkup(pageUrl("index.html"))}
        <p>Hệ thống hỗ trợ giảng dạy và học tập môn Marketing – Bài tập lớn CSE122, Nhóm 13.</p>
      </div>
      <div class="mc-footer-col">
        <h3>Khám phá</h3>
        <ul>
          <li><a href="${pageUrl("index.html")}">Trang chủ</a></li>
          <li><a href="${pageUrl("visitor-campaign-gallery.html")}">Case study</a></li>
          <li><a href="${pageUrl("visitor-sim-preview.html")}">Mô phỏng 4P</a></li>
        </ul>
      </div>
      <div class="mc-footer-col">
        <h3>T&agrave;i khoản</h3>
        <ul>
          <li><a href="${pageUrl("profile.html")}">Hồ sơ của tôi</a></li>
          <li><a href="${pageUrl("notifications.html")}">Thông báo</a></li>
          <li><a href="${pageUrl("settings.html")}">C&agrave;i đặt</a></li>
          <li><a href="${pageUrl("register.html")}">Đăng k&yacute;</a></li>
          <li><a href="${pageUrl("forgot-password.html")}">Qu&ecirc;n mật khẩu</a></li>
        </ul>
      </div>
      <div class="mc-footer-col">
        <h3>Học tập</h3>
        <ul>
          <li><a href="${pageUrl("student-dashboard.html")}">Dashboard sinh viên</a></li>
          <li><a href="${pageUrl("student-campaign-sim.html")}">Studio 4P</a></li>
          <li><a href="${pageUrl("student-exercise.html")}">Bài tập thực hành</a></li>
        </ul>
      </div>
    </div>
    <div class="container mc-footer-bottom">
      <span>© 2026 MarCompass · Nhóm 13</span>
      <span>Học phần CSE122 – Phát triển ứng dụng Web cơ bản</span>
    </div>
  </footer>`;
}

export function showToast(message, theme = "success", title = "") {
  let stack = document.getElementById("mc-toast-stack");
  if (!stack) {
    stack = document.createElement("div");
    stack.id = "mc-toast-stack";
    stack.className = "mc-toast-stack";
    stack.setAttribute("aria-live", "polite");
    document.body.appendChild(stack);
  }
  const el = document.createElement("div");
  el.className = `mc-toast mc-toast-${theme}`;
  el.setAttribute("role", "status");
  const toastIcon = theme === "success" ? "✓" : theme === "danger" ? "!" : theme === "warning" ? "!" : "i";
  el.innerHTML = `<span class="mc-toast-icon" aria-hidden="true">${toastIcon}</span>
    <div class="mc-toast-body">${title ? `<strong>${escapeHtml(title)}</strong>` : ""}<span>${escapeHtml(message)}</span></div>
    <button type="button" class="mc-toast-close" aria-label="Đóng thông báo">&times;</button>`;
  const close = () => {
    if (!el.isConnected) return;
    el.classList.add("is-leaving");
    setTimeout(() => el.remove(), 220);
  };
  el.querySelector(".mc-toast-close").addEventListener("click", close);
  stack.appendChild(el);
  setTimeout(close, 4200);
}

export function initLayout({ active = "", requireAuth = false, role = "" } = {}) {
  applyPrefs();
  const user = getSessionUser();
  if (requireAuth && !user) {
    const next = location.pathname.split("/").pop() + location.search;
    location.replace(`${pageUrl("login.html")}?redirect=${encodeURIComponent(next)}`);
    return null;
  }
  const pageName = location.pathname.split("/").pop() || "";
  const requiredRole = role || (pageName.startsWith("student-") ? "student" : pageName.startsWith("teacher-") ? "teacher" : pageName.startsWith("admin-") ? "admin" : "");
  if (requiredRole && user && user.role !== requiredRole) {
    showToast(`Trang này chỉ dành cho ${roleLabel(requiredRole).toLowerCase()}. Tài khoản của bạn là ${roleLabel(user.role).toLowerCase()}.`, "warning", "Không đủ quyền");
    location.replace(pageUrl("profile.html"));
    return null;
  }

  const headerHost = document.getElementById("mc-header");
  const footerHost = document.getElementById("mc-footer");
  if (headerHost) headerHost.innerHTML = renderHeader(user, active, requireAuth);
  if (footerHost) footerHost.innerHTML = renderFooter();

  const toggle = document.getElementById("mcNavToggle");
  const menu = document.getElementById("mcNavMenu");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Đóng menu điều hướng" : "Mở menu điều hướng");
    });
    menu.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        menu.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Mở menu điều hướng");
      }
    });
  }

  if (user) paintNotifBadge(user);

  qsa("[data-mc-logout]").forEach((btn) => {
    btn.addEventListener("click", () => {
      logout();
      location.href = `${pageUrl("index.html")}?logout=1`;
    });
  });

  return user;
}
