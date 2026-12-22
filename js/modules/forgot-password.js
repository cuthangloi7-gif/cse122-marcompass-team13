import { initLayout, pageUrl, showToast } from "../main.js";
import { list, update } from "../api.js";
import { validateForm, stateBlock } from "../admin-shared.js";
import { applyPrefs } from "../account-shared.js";

applyPrefs();

if (initLayout({ active: "" })) {
  /* Trang công khai: người đã đăng nhập vẫn được phép đổi lại mật khẩu. */
}

const steps = [document.getElementById("mcStep1"), document.getElementById("mcStep2"), document.getElementById("mcStep3")];
const marks = document.querySelectorAll(".mc-flow-step");
const stateHost = document.querySelector("[data-mc-forgot-state]");
let users = [];
let target = null;
let code = "";
let expiresAt = 0;

list("users").then((rows) => {
  users = rows;
});

function goto(index) {
  steps.forEach((step, i) => {
    step.hidden = i !== index;
  });
  marks.forEach((mark, i) => {
    mark.classList.toggle("is-active", i === index);
    mark.classList.toggle("is-done", i < index);
  });
}
goto(0);

function newCode() {
  code = String(Math.floor(100000 + Math.random() * 900000));
  expiresAt = Date.now() + 5 * 60 * 1000;
  document.querySelector("[data-mc-code]").textContent = code;
}

steps[0].addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateForm(steps[0], { fpEmail: { required: true, email: true } })) return;
  const email = document.getElementById("fpEmail").value.trim().toLowerCase();
  target = users.find((u) => String(u.email).toLowerCase() === email);
  if (!target) {
    stateHost.innerHTML = stateBlock({
      icon: "🔎",
      title: "Không tìm thấy email này",
      desc: "Kiểm tra lại địa chỉ hoặc tạo tài khoản mới. Tài khoản mẫu: khanh.nam@e.tlu.edu.vn",
      actions: `<a class="mc-btn mc-btn-outline mc-btn-sm" href="${pageUrl("register.html")}">Tạo tài khoản</a>`,
      tone: "danger"
    });
    return;
  }
  stateHost.innerHTML = "";
  document.querySelector("[data-mc-target]").textContent = target.email;
  newCode();
  goto(1);
});

document.getElementById("fpBack").addEventListener("click", () => goto(0));
document.getElementById("fpResend").addEventListener("click", () => {
  newCode();
  showToast("Đã phát hành mã xác minh mới.", "info", "Gửi lại mã");
});

steps[1].addEventListener("submit", (event) => {
  event.preventDefault();
  if (!validateForm(steps[1], { fpCode: { required: true, pattern: /^\d{6}$/ } })) return;
  if (Date.now() > expiresAt) {
    showToast("Mã đã hết hạn sau 5 phút, hãy gửi lại mã.", "warning", "Mã hết hạn");
    return;
  }
  if (document.getElementById("fpCode").value.trim() !== code) {
    showToast("Mã nhập không đúng với mã đã phát hành.", "danger", "Xác minh thất bại");
    return;
  }
  stateHost.innerHTML = "";
  goto(2);
});

const strengthLabel = document.querySelector("[data-mc-strength-label]");
const strengthBar = document.querySelector("[data-mc-strength]");
function score(value) {
  let score = 0;
  if (value.length >= 6) score += 1;
  if (value.length >= 10) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;
  return Math.min(score, 5);
}
document.getElementById("fpNew").addEventListener("input", (event) => {
  const value = event.target.value;
  const level = score(value);
  strengthBar.style.width = `${(level / 5) * 100}%`;
  strengthBar.dataset.level = String(level);
  const words = ["chưa nhập", "rất yếu", "yếu", "tạm", "tốt", "mạnh"];
  strengthLabel.textContent = `Độ mạnh mật khẩu: ${words[level]}`;
});

steps[2].addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validateForm(steps[2], {
    fpNew: { required: true, minLength: 6 },
    fpConfirm: { required: true, check: (value) => (value === document.getElementById("fpNew").value ? "" : "Mật khẩu nhập lại chưa khớp.") }
  })) return;
  try {
    await update("users", target.id, { password: document.getElementById("fpNew").value });
    stateHost.innerHTML = stateBlock({
      icon: "🔑",
      title: "Đã đổi mật khẩu",
      desc: `Mật khẩu mới của ${target.email} đã được ghi vào kho dữ liệu giả lập. Hãy đăng nhập lại để tiếp tục.`,
      actions: `<a class="mc-btn mc-btn-primary mc-btn-sm" href="${pageUrl("login.html")}">Đến trang đăng nhập</a>`,
      tone: "success"
    });
    steps[2].hidden = true;
    showToast("Mật khẩu đã được cập nhật.", "success", "Hoàn thành");
  } catch (error) {
    showToast(String(error && error.message ? error.message : error), "danger", "Lỗi dữ liệu");
  }
});
