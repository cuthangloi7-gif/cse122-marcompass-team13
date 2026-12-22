import { list, login, loginAs, logout } from "../api.js";
import { initLayout, showToast, escapeHtml, pageUrl, initials, icon } from "../main.js";

const currentUser = initLayout({ active: "" });

const REDIRECT_PAGES = [
  "student-dashboard.html",
  "student-campaign-sim.html",
  "student-journey.html",
  "student-segment.html",
  "student-exercise.html"
];

const form = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");
const loginAlert = document.getElementById("loginAlert");
const loginAlertText = document.getElementById("loginAlertText");
const loginSubmit = document.getElementById("loginSubmit");
const alreadyLogged = document.getElementById("alreadyLogged");
const demoAccounts = document.getElementById("demoAccounts");
const togglePassword = document.getElementById("togglePassword");

function safeRedirect(raw) {
  const fallback = pageUrl("student-dashboard.html");
  if (!raw) return fallback;
  const match = /^([a-z0-9-]+\.html)(\?[A-Za-z0-9=&%_.-]*)?$/.exec(raw.trim());
  if (!match || !REDIRECT_PAGES.includes(match[1])) return fallback;
  return pageUrl(match[1]) + (match[2] || "");
}

const redirectTarget = safeRedirect(new URLSearchParams(location.search).get("redirect"));

function showAlert(message, tone = "danger") {
  loginAlert.classList.remove("mc-notice-danger", "mc-notice-info", "mc-notice-warning");
  loginAlert.classList.add(tone === "info" ? "mc-notice-info" : tone === "warning" ? "mc-notice-warning" : "mc-notice-danger");
  loginAlert.querySelector(".mc-notice-icon").textContent = tone === "danger" ? "⚠️" : "ℹ️";
  loginAlertText.textContent = message;
  loginAlert.hidden = false;
}

function hideAlert() {
  loginAlert.hidden = true;
}

function setFieldError(input, errorEl, message) {
  input.classList.add("is-invalid");
  input.setAttribute("aria-invalid", "true");
  errorEl.textContent = message;
  errorEl.hidden = false;
}

function clearFieldError(input, errorEl) {
  input.classList.remove("is-invalid");
  input.removeAttribute("aria-invalid");
  errorEl.textContent = "";
  errorEl.hidden = true;
}

function validate() {
  let ok = true;
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  clearFieldError(emailInput, emailError);
  clearFieldError(passwordInput, passwordError);
  hideAlert();

  if (!email) {
    setFieldError(emailInput, emailError, "Vui lòng nhập email.");
    ok = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setFieldError(emailInput, emailError, "Email không đúng định dạng (vd: khanh.nam@e.tlu.edu.vn).");
    ok = false;
  }

  if (!password) {
    setFieldError(passwordInput, passwordError, "Vui lòng nhập mật khẩu.");
    ok = false;
  } else if (password.length < 6) {
    setFieldError(passwordInput, passwordError, "Mật khẩu tối thiểu 6 ký tự.");
    ok = false;
  }

  if (!ok) {
    const firstInvalid = form.querySelector(".is-invalid");
    if (firstInvalid) firstInvalid.focus();
  }
  return ok;
}

function setBusy(busy) {
  loginSubmit.disabled = busy;
  loginSubmit.textContent = busy ? "Đang đăng nhập…" : "Đăng nhập";
  demoAccounts.querySelectorAll("button").forEach((b) => (b.disabled = busy));
}

function goAfterLogin(user) {
  showToast(`Xin chào ${user.name}!`, "success", "Đăng nhập thành công");
  setTimeout(() => {
    location.href = redirectTarget;
  }, 350);
}

emailInput.addEventListener("input", () => clearFieldError(emailInput, emailError));
passwordInput.addEventListener("input", () => clearFieldError(passwordInput, passwordError));

togglePassword.addEventListener("click", () => {
  const showing = passwordInput.type === "text";
  passwordInput.type = showing ? "password" : "text";
  togglePassword.textContent = showing ? "Hiện" : "Ẩn";
  togglePassword.setAttribute("aria-label", showing ? "Hiện mật khẩu" : "Ẩn mật khẩu");
  togglePassword.setAttribute("aria-pressed", String(!showing));
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validate()) return;
  setBusy(true);
  try {
    const user = await login(emailInput.value.trim(), passwordInput.value);
    if (user.role !== "student") {
      logout();
      const roleLabel = user.role === "teacher" ? "Giảng viên" : "Quản trị viên";
      showAlert(
        `Tài khoản ${roleLabel} hợp lệ nhưng khu vực ${roleLabel.toLowerCase()} chưa nằm trong phạm vi SV1 (Khách + Sinh viên). Vui lòng đăng nhập bằng tài khoản sinh viên demo để trải nghiệm.`,
        "info"
      );
      setBusy(false);
      return;
    }
    goAfterLogin(user);
  } catch (err) {
    showAlert(err.message || "Đăng nhập thất bại. Vui lòng thử lại.");
    passwordInput.classList.add("is-invalid");
    passwordInput.focus();
    setBusy(false);
  }
});

function renderDemoAccounts(students) {
  if (!students.length) {
    demoAccounts.innerHTML = `<p class="mc-demo-note">Chưa có tài khoản sinh viên demo.</p>`;
    return;
  }
  demoAccounts.innerHTML = students
    .map(
      (u) => `<button type="button" class="mc-demo-btn" data-demo-id="${u.id}">
        <span class="mc-avatar" aria-hidden="true">${escapeHtml(initials(u.name))}</span>
        <span class="mc-demo-info">
          <span class="mc-demo-name">${escapeHtml(u.name)}</span>
          <span class="mc-demo-email">${escapeHtml(u.email)}${u.studentCode ? ` · MSSV ${escapeHtml(u.studentCode)}` : ""}</span>
        </span>
        <span class="mc-demo-go">Đăng nhập ${icon("arrow-right", 14)}</span>
      </button>`
    )
    .join("");

  demoAccounts.querySelectorAll("[data-demo-id]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      setBusy(true);
      hideAlert();
      try {
        const user = await loginAs(Number(btn.dataset.demoId));
        goAfterLogin(user);
      } catch (err) {
        showAlert(err.message || "Không thể đăng nhập nhanh. Vui lòng thử lại.");
        setBusy(false);
      }
    });
  });
}

if (currentUser) {
  alreadyLogged.innerHTML = `<span class="mc-notice-icon" aria-hidden="true">👋</span>
    <div class="mc-notice-body">
      <p>Bạn đang đăng nhập với tư cách <strong>${escapeHtml(currentUser.name)}</strong>. Bạn có thể tiếp tục vào Dashboard hoặc đăng nhập tài khoản khác bên dưới.</p>
    </div>
    <a class="mc-btn mc-btn-sm mc-btn-primary mc-notice-action" href="${redirectTarget}">Tiếp tục →</a>`;
  alreadyLogged.hidden = false;
}

async function loadStudents() {
  try {
    const students = await list("users", { role: "student" });
    students.sort((a, b) => a.id - b.id);
    renderDemoAccounts(students.slice(0, 2));
  } catch (err) {
    demoAccounts.innerHTML = `<div class="mc-notice mc-notice-danger"><span class="mc-notice-icon" aria-hidden="true">⚠️</span><div class="mc-notice-body"><p>Không tải được tài khoản demo. Bạn vẫn có thể đăng nhập bằng email và mật khẩu 123456.</p></div></div>`;
    console.error(err);
  }
}

loadStudents();
