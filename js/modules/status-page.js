import { initLayout, escapeHtml, pageUrl } from "../main.js";

/**
 * Dùng chung cho 403.html và 404.html.
 * Hai trang này công khai nên không bật requireAuth.
 */
const user = initLayout({ active: "" });

const ROLE_HOME = {
  admin: "admin-dashboard.html",
  teacher: "teacher-dashboard.html",
  student: "student-dashboard.html"
};

const host = document.querySelector("[data-mc-status]");
const actions = document.querySelector("[data-mc-actions]");
const code = host ? host.dataset.mcStatus : "404";

const links = [
  { href: pageUrl("index.html"), label: "Về trang chủ", primary: true },
  { href: pageUrl("visitor-campaign-gallery.html"), label: "Xem thư viện case study", primary: false }
];

if (user) {
  links.splice(1, 0, {
    href: pageUrl(ROLE_HOME[user.role] || ROLE_HOME.student),
    label: `Dashboard ${user.role === "admin" ? "quản trị" : user.role === "teacher" ? "giảng viên" : "sinh viên"}`,
    primary: false
  });
} else {
  links.splice(1, 0, { href: pageUrl("login.html"), label: "Đăng nhập tài khoản khác", primary: false });
}

if (actions) {
  actions.innerHTML = links
    .map(
      (link) =>
        `<a class="mc-btn ${link.primary ? "mc-btn-primary" : "mc-btn-outline"} mc-btn-sm" href="${link.href}">${escapeHtml(link.label)}</a>`
    )
    .join("");
}

const requested = decodeURIComponent(location.pathname.split("/").pop() || "");
if (host && code === "404" && requested && requested !== "404.html") {
  const hint = document.createElement("p");
  hint.className = "mc-mini-empty";
  hint.textContent = `Đường dẫn đã yêu cầu: ${requested}`;
  host.appendChild(hint);
}

document.title = `${code} – ${code === "403" ? "Không có quyền truy cập" : "Không tìm thấy trang"} | MarCompass`;
