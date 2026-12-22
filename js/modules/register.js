import { initLayout, pageUrl, escapeHtml, showToast } from "../main.js";
import { list, create } from "../api.js";
import { validateForm, stateBlock, ROLE_LABELS } from "../admin-shared.js";
import { applyPrefs } from "../account-shared.js";

applyPrefs();

const user = initLayout({ active: "" });
if (user) {
  location.replace(pageUrl(user.role === "admin" ? "admin-dashboard.html" : user.role === "teacher" ? "teacher-dashboard.html" : "student-dashboard.html"));
  throw new Error("redirect");
}

const form = document.getElementById("mcRegisterForm");
const stateHost = document.querySelector("[data-mc-register-state]");
const submitBtn = document.getElementById("regSubmit");
const studentFields = document.querySelector("[data-mc-student-fields]");
let existing = [];

async function loadUsers() {
  existing = await list("users");
}
loadUsers();

document.getElementById("regRole").addEventListener("change", (event) => {
  const isStudent = event.target.value === "student";
  studentFields.hidden = !isStudent;
  studentFields.querySelectorAll("input").forEach((input) => {
    input.required = isStudent;
    if (!isStudent) input.value = "";
  });
});

function rules() {
  const isStudent = document.getElementById("regRole").value === "student";
  return {
    regName: { required: true, minLength: 4 },
    regEmail: {
      required: true,
      email: true,
      check: (value) =>
        existing.some((u) => String(u.email).toLowerCase() === value.toLowerCase())
          ? "Email này đã tồn tại trong hệ thống."
          : ""
    },
    regPassword: { required: true, minLength: 6 },
    regConfirm: {
      required: true,
      check: (value) => (value === document.getElementById("regPassword").value ? "" : "Mật khẩu nhập lại chưa khớp.")
    }
  };
}

function studentRules() {
  return {
    regCode: { required: true, pattern: /^\d{8,12}$/, check: (value) => (existing.some((u) => u.studentCode === value) ? "MSSV đã được sử dụng." : "") },
    regClass: { required: true, minLength: 3 }
  };
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const isStudent = document.getElementById("regRole").value === "student";
  const ruleMap = isStudent ? { ...rules(), ...studentRules() } : rules();
  if (!validateForm(form, ruleMap)) return;
  if (!document.getElementById("regTerms").checked) {
    showToast("Bạn cần xác nhận đã hiểu phạm vi dữ liệu giả lập của đề tài.", "warning", "Thiếu xác nhận");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Đang tạo tài khoản…";
  try {
    const payload = {
      name: document.getElementById("regName").value.trim(),
      email: document.getElementById("regEmail").value.trim().toLowerCase(),
      role: document.getElementById("regRole").value,
      password: document.getElementById("regPassword").value,
      status: "active"
    };
    if (isStudent) {
      payload.studentCode = document.getElementById("regCode").value.trim();
      payload.className = document.getElementById("regClass").value.trim();
    } else {
      payload.title = ROLE_LABELS.teacher || "Giảng viên";
    }
    const created = await create("users", payload);
    await loadUsers();
    form.reset();
    studentFields.hidden = false;
    document.querySelectorAll(".mc-error").forEach((el) => (el.hidden = true));
    document.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
    stateHost.innerHTML = stateBlock({
      icon: "🎉",
      title: `Đã tạo tài khoản ${created.name}`,
      desc: "Tài khoản đã nằm trong kho users. Đăng nhập để bắt đầu với Studio 4P.",
      actions: `<a class="mc-btn mc-btn-primary mc-btn-sm" href="${pageUrl("login.html")}">Đến trang đăng nhập</a>`,
      tone: "success"
    });
    showToast(`Tài khoản ${created.email} đã sẵn sàng.`, "success", "Đăng ký thành công");
  } catch (error) {
    stateHost.innerHTML = stateBlock({
      icon: "⚠️",
      title: "Không tạo được tài khoản",
      desc: String(error && error.message ? error.message : error),
      tone: "danger"
    });
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Tạo tài khoản";
  }
});

document.getElementById("regName").value = "";
document.title = `Đăng ký tài khoản | ${escapeHtml("MarCompass")}`;
