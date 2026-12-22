import { initLayout, pageUrl, escapeHtml, formatDate, initials, showToast } from "../main.js";
import { getSessionUser, list, update } from "../api.js";
import { validateForm, stateBlock, roleLabel, tag, userStatus } from "../admin-shared.js";
import { applyPrefs, accountSubnav } from "../account-shared.js";

applyPrefs();

const user = initLayout({ active: "", requireAuth: true });
if (!user) throw new Error("redirect");

const ROLE_HOME = {
  admin: "admin-dashboard.html",
  teacher: "teacher-dashboard.html",
  student: "student-dashboard.html"
};

document.querySelector("[data-mc-subnav]").innerHTML = accountSubnav("profile");
const homeLink = document.querySelector("[data-mc-home]");
homeLink.href = pageUrl(ROLE_HOME[user.role] || ROLE_HOME.student);

const card = document.querySelector("[data-mc-profile-card]");
const form = document.getElementById("mcProfileForm");
const pwForm = document.getElementById("mcPasswordForm");
const studentFields = document.querySelector("[data-mc-student-fields]");
const teacherFields = document.querySelector("[data-mc-teacher-fields]");
const activityHost = document.querySelector("[data-mc-activity]");

let current = user;

function renderCard(profile) {
  const status = userStatus(profile);
  const rows = [
    ["Vai trò", tag(roleLabel(profile.role), profile.role === "admin" ? "primary" : profile.role === "teacher" ? "info" : "success")],
    ["Trạng thái", tag(status === "locked" ? "Bị khoá" : "Đang hoạt động", status === "locked" ? "danger" : "success")],
    ["Email", escapeHtml(profile.email)],
    profile.studentCode ? ["MSSV", escapeHtml(profile.studentCode)] : null,
    profile.className ? ["Lớp", escapeHtml(profile.className)] : null,
    profile.title ? ["Chức danh", escapeHtml(profile.title)] : null,
    ["Tham gia", escapeHtml(formatDate(profile.createdAt || "2026-12-21"))],
    ["Cập nhật gần nhất", escapeHtml(formatDate(profile.updatedAt || profile.createdAt || "2026-12-21", true))]
  ].filter(Boolean);

  card.innerHTML = `
    <div class="mc-profile-id-top">
      <span class="mc-avatar mc-avatar--lg" aria-hidden="true">${escapeHtml(initials(profile.name))}</span>
      <div>
        <h2>${escapeHtml(profile.name)}</h2>
        <p class="mc-muted">${escapeHtml(profile.email)}</p>
      </div>
    </div>
    <dl class="mc-dl">${rows
      .map(([label, value]) => `<div class="mc-dl-row"><dt>${label}</dt><dd>${value}</dd></div>`)
      .join("")}</dl>
    <p class="mc-mini-note">Hồ sơ đọc từ kho <code>users</code> qua mock API, sửa xong là các bảng khác đổi theo.</p>`;
}

function fillForm(profile) {
  document.getElementById("pfName").value = profile.name || "";
  document.getElementById("pfEmail").value = profile.email || "";
  document.getElementById("pfCode").value = profile.studentCode || "";
  document.getElementById("pfClass").value = profile.className || "";
  document.getElementById("pfDept").value = profile.department || "Khoa Marketing";
  document.getElementById("pfTaught").value = profile.teaches || "";
  const isStudent = profile.role === "student";
  studentFields.hidden = !isStudent;
  teacherFields.hidden = profile.role !== "teacher";
}

async function renderActivity() {
  const [campaigns, submissions, exercises] = await Promise.all([list("campaigns"), list("submissions"), list("exercises")]);
  const mine = campaigns.filter((c) => c.createdBy === current.id);
  const mySubs = current.role === "student" ? submissions.filter((s) => s.studentId === current.id) : [];
  const items = [];
  mine.slice(0, 4).forEach((c) =>
    items.push({ icon: "🧭", title: c.name, meta: `${c.status === "draft" ? "Bản nháp" : "Đã hoàn thành"} · ${formatDate(c.updatedAt || c.createdAt)}`, href: pageUrl(current.role === "admin" ? "admin-config.html" : "student-campaign-sim.html") })
  );
  mySubs.slice(0, 4).forEach((s) => {
    const exercise = exercises.find((e) => e.id === s.exerciseId);
    items.push({
      icon: s.status === "graded" ? "🎯" : s.status === "rejected" ? "📝" : "⏳",
      title: exercise ? exercise.title : `Bài tập #${s.exerciseId}`,
      meta: s.status === "graded" ? `Điểm ${s.score}/10 · ${formatDate(s.gradedAt || s.updatedAt)}` : `${s.status === "rejected" ? "Cần làm lại" : "Đang chờ chấm"} · ${formatDate(s.submittedAt || s.createdAt)}`,
      href: pageUrl("student-exercise.html")
    });
  });

  if (!items.length) {
    activityHost.innerHTML = stateBlock({
      icon: "🌱",
      title: "Chưa có hoạt động nào",
      desc: "Tạo chiến dịch đầu tiên ở Studio 4P hoặc nộp một bài tập để danh sách này có dữ liệu.",
      actions: `<a class="mc-btn mc-btn-primary mc-btn-sm" href="${pageUrl("student-campaign-sim.html")}">Đến Studio 4P</a>`,
      tone: "info"
    });
    return;
  }
  activityHost.innerHTML = `<ul class="mc-activity">${items
    .map(
      (item) =>
        `<li><a class="mc-activity-link" href="${item.href}"><span class="mc-activity-icon" aria-hidden="true">${item.icon}</span><span><b>${escapeHtml(item.title)}</b><small>${escapeHtml(item.meta)}</small></span></a></li>`
    )
    .join("")}</ul>`;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const ruleMap = { pfName: { required: true, minLength: 4 } };
  if (current.role === "student") {
    ruleMap.pfCode = { required: true, pattern: /^\d{8,12}$/ };
    ruleMap.pfClass = { required: true, minLength: 3 };
  }
  if (!validateForm(form, ruleMap)) return;
  const patch = { name: document.getElementById("pfName").value.trim() };
  if (current.role === "student") {
    patch.studentCode = document.getElementById("pfCode").value.trim();
    patch.className = document.getElementById("pfClass").value.trim();
  }
  if (current.role === "teacher") {
    patch.department = document.getElementById("pfDept").value.trim();
    patch.teaches = document.getElementById("pfTaught").value.trim();
  }
  const btn = document.querySelector("[data-mc-save-profile]");
  btn.disabled = true;
  try {
    await update("users", current.id, patch);
    current = getSessionUser() || { ...current, ...patch };
    renderCard(current);
    fillForm(current);
    showToast("Hồ sơ đã được lưu vào kho dữ liệu.", "success", "Đã lưu");
  } catch (error) {
    showToast(String(error && error.message ? error.message : error), "danger", "Lỗi khi lưu");
  } finally {
    btn.disabled = false;
  }
});

form.addEventListener("reset", () => {
  fillForm(current);
});

pwForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (
    !validateForm(pwForm, {
      pfCurrent: { required: true, check: (value) => (value === current.password ? "" : "Mật khẩu hiện tại không đúng.") },
      pfNew: { required: true, minLength: 6, check: (value) => (value === current.password ? "Mật khẩu mới phải khác mật khẩu cũ." : "") }
    })
  )
    return;
  const btn = document.querySelector("[data-mc-save-password]");
  btn.disabled = true;
  try {
    await update("users", current.id, { password: document.getElementById("pfNew").value });
    current = getSessionUser() || current;
    pwForm.reset();
    showToast("Đổi mật khẩu thành công trong dữ liệu giả lập.", "success", "Đã lưu");
  } catch (error) {
    showToast(String(error && error.message ? error.message : error), "danger", "Lỗi khi lưu");
  } finally {
    btn.disabled = false;
  }
});

renderCard(current);
fillForm(current);
renderActivity();
document.title = `Hồ sơ của ${current.name} | MarCompass`;
