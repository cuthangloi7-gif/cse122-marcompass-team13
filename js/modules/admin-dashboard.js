import { initLayout, escapeHtml, formatDate, pageUrl, initials, showToast, icon } from "../main.js";
import { list } from "../api.js";
import { CAMPAIGN_STATUS, SUBMISSION_STATUS } from "../constants.js";
import {
  adminSubnav,
  barChart,
  errorState,
  groupCount,
  requireAdmin,
  roleLabel,
  ROLE_TONE,
  CAMPAIGN_TONE
} from "../admin-shared.js";

const user = initLayout({ active: "admin-dashboard", requireAuth: true, role: "admin" });
if (!user || !requireAdmin(user)) throw new Error("redirect");

const content = document.getElementById("adminContent");
const avatar = document.getElementById("adminAvatar");
const sub = document.getElementById("adminSub");

if (avatar) avatar.textContent = initials(user.name);

async function loadAll() {
  const collections = ["users", "campaigns", "exercises", "submissions", "segments", "topics", "courses", "mktMixes", "journeys"];
  const results = await Promise.all(collections.map((c) => list(c)));
  return Object.fromEntries(collections.map((c, i) => [c, results[i]]));
}

function buildKpis(db) {
  const pending = db.submissions.filter((s) => s.status === "pending");
  const graded = db.submissions.filter((s) => s.status === "graded" && typeof s.score === "number");
  const avg = graded.length
    ? (graded.reduce((sum, s) => sum + s.score, 0) / graded.length).toFixed(1)
    : "—";
  const students = db.users.filter((u) => u.role === "student");
  const publicCases = db.campaigns.filter((c) => c.isPublic);

  return [
    {
      icon: "👥",
      tone: "primary",
      label: "Người dùng hệ thống",
      value: db.users.length,
      note: `${students.length} sinh viên · ${db.users.filter((u) => u.role === "teacher").length} giảng viên`
    },
    {
      icon: "📚",
      tone: "info",
      label: "Case study trong kho",
      value: db.campaigns.length,
      note: `${publicCases.length} đã công khai · ${db.campaigns.length - publicCases.length} chờ duyệt`
    },
    {
      icon: "⏳",
      tone: "warning",
      label: "Bài nộp chờ chấm",
      value: pending.length,
      note: `Trên tổng ${db.submissions.length} bài đã nộp`
    },
    {
      icon: "🎯",
      tone: "success",
      label: "Điểm trung bình",
      value: avg,
      note: graded.length ? `Tính trên ${graded.length} bài đã chấm` : "Chưa có bài nào được chấm"
    }
  ];
}

function kpiCard(k) {
  return `<div class="mc-kpi">
    <div class="mc-kpi-top">
      <span class="mc-kpi-icon mc-tone-${k.tone}" aria-hidden="true">${k.icon}</span>
      <span class="mc-kpi-label">${escapeHtml(k.label)}</span>
    </div>
    <div class="mc-kpi-value">${escapeHtml(String(k.value))}</div>
    <div class="mc-kpi-note">${escapeHtml(k.note)}</div>
  </div>`;
}

function recentActivity(db) {
  const events = [];

  db.submissions.forEach((s) => {
    const student = db.users.find((u) => u.id === s.studentId);
    const exercise = db.exercises.find((e) => e.id === s.exerciseId);
    events.push({
      at: s.updatedAt || s.submittedAt,
      icon: s.status === "graded" ? "✅" : s.status === "rejected" ? "↩️" : "📥",
      text: `${student ? student.name : "Sinh viên #"} ${s.studentId} nộp bài “${exercise ? exercise.title : s.exerciseId}”`,
      meta: SUBMISSION_STATUS[s.status] ? SUBMISSION_STATUS[s.status].label : s.status
    });
  });

  db.campaigns.forEach((c) => {
    events.push({
      at: c.updatedAt || c.createdAt,
      icon: "📚",
      text: `Case study “${c.name}” được ${c.isPublic ? "công khai" : "lưu nội bộ"}`,
      meta: CAMPAIGN_STATUS[c.status] ? CAMPAIGN_STATUS[c.status].label : c.status
    });
  });

  db.users.forEach((u) => {
    events.push({
      at: u.updatedAt || u.createdAt,
      icon: "👤",
      text: `Tài khoản ${roleLabel(u.role).toLowerCase()} “${u.name}” được cập nhật`,
      meta: u.status === "locked" ? "Bị khoá" : "Đang hoạt động"
    });
  });

  return events
    .filter((e) => Boolean(e.at))
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 8);
}

function pendingQueue(db) {
  const queue = [];

  db.submissions
    .filter((s) => s.status === "pending")
    .forEach((s) => {
      const exercise = db.exercises.find((e) => e.id === s.exerciseId);
      const student = db.users.find((u) => u.id === s.studentId);
      queue.push({
        tone: "warning",
        icon: "⏳",
        title: `Chờ chấm: ${exercise ? exercise.title : `Bài tập #${s.exerciseId}`}`,
        sub: `${student ? student.name : `Sinh viên #${s.studentId}`} · nộp ${formatDate(s.submittedAt, true)}`,
        href: pageUrl("teacher-exercise-build.html"),
        linkLabel: "Chuyển giảng viên"
      });
    });

  db.campaigns
    .filter((c) => !c.isPublic)
    .forEach((c) => {
      queue.push({
        tone: "info",
        icon: "🔍",
        title: `Chờ duyệt công khai: ${c.name}`,
        sub: `${c.brand} · ngành ${c.industry || "chưa phân loại"}`,
        href: pageUrl("admin-config.html"),
        linkLabel: "Duyệt ngay"
      });
    });

  db.users
    .filter((u) => u.status === "locked")
    .forEach((u) => {
      queue.push({
        tone: "danger",
        icon: "🔒",
        title: `Tài khoản bị khoá: ${u.name}`,
        sub: `${u.email} · ${roleLabel(u.role)}`,
        href: pageUrl("admin-user.html"),
        linkLabel: "Mở khoá"
      });
    });

  return queue.slice(0, 6);
}

function render(db) {
  const kpis = buildKpis(db);

  const roleRows = ["student", "teacher", "admin"].map((role) => ({
    label: roleLabel(role),
    value: db.users.filter((u) => u.role === role).length,
    tone: ROLE_TONE[role]
  }));

  const statusRows = Object.entries(CAMPAIGN_STATUS).map(([key, meta]) => ({
    label: meta.label,
    value: db.campaigns.filter((c) => c.status === key).length,
    tone: CAMPAIGN_TONE[key] || "primary"
  }));

  const industryMap = groupCount(db.campaigns, (c) => c.industry);
  const industryRows = [...industryMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([label, value]) => ({ label, value, tone: "info" }));

  const subRows = Object.entries(SUBMISSION_STATUS).map(([key, meta]) => ({
    label: meta.label,
    value: db.submissions.filter((s) => s.status === key).length,
    tone: key === "pending" ? "warning" : key === "graded" ? "success" : "danger"
  }));

  const queue = pendingQueue(db);
  const activity = recentActivity(db);

  const queueHtml = queue.length
    ? `<div class="mc-queue">
        ${queue
          .map(
            (q) => `<div class="mc-queue-item">
              <span class="mc-queue-icon mc-tone-${q.tone}" aria-hidden="true">${q.icon}</span>
              <div class="mc-queue-body">
                <p class="mc-queue-title">${escapeHtml(q.title)}</p>
                <p class="mc-queue-sub">${escapeHtml(q.sub)}</p>
              </div>
              <a class="mc-btn mc-btn-soft mc-btn-sm" href="${q.href}">${escapeHtml(q.linkLabel)}</a>
            </div>`
          )
          .join("")}
      </div>`
    : `<div class="mc-inline-empty">Không còn việc nào chờ xử lý. Hệ thống đang sạch.</div>`;

  const activityHtml = activity.length
    ? `<ul class="mc-activity">
        ${activity
          .map(
            (e) => `<li>
              <span class="mc-activity-icon" aria-hidden="true">${e.icon}</span>
              <span class="mc-activity-text">${escapeHtml(e.text)}</span>
              <span class="mc-activity-date">${formatDate(e.at)}</span>
              <span class="mc-activity-meta">${escapeHtml(e.meta)}</span>
            </li>`
          )
          .join("")}
      </ul>`
    : `<div class="mc-inline-empty">Chưa có hoạt động nào được ghi nhận.</div>`;

  const integrity = [
    { label: "Chiến dịch thiếu phân khúc", value: db.campaigns.filter((c) => !c.segmentId || !db.segments.some((s) => s.id === c.segmentId)).length },
    { label: "Chiến dịch thiếu Marketing Mix", value: db.campaigns.filter((c) => !db.mktMixes.some((m) => m.campaignId === c.id)).length },
    { label: "Bài nộp mồ côi (không có bài tập)", value: db.submissions.filter((s) => !db.exercises.some((e) => e.id === s.exerciseId)).length },
    { label: "Bài tập mồ côi (không có chủ đề)", value: db.exercises.filter((e) => !db.topics.some((t) => t.id === e.topicId)).length },
    { label: "Tài khoản bị khoá", value: db.users.filter((u) => u.status === "locked").length }
  ];

  content.innerHTML = `
    ${adminSubnav("admin-dashboard")}

    <div class="mc-kpi-grid">
      ${kpis.map(kpiCard).join("")}
    </div>

    <div class="mc-admin-grid mc-admin-grid--wide mc-mb-3">
      <section class="mc-panel" aria-labelledby="panelQueueTitle">
        <div class="mc-panel-head">
          <div>
            <h2 class="mc-panel-title" id="panelQueueTitle">Hàng đợi cần xử lý</h2>
            <p class="mc-panel-sub">${queue.length} mục đang chờ quản trị viên hoặc giảng viên</p>
          </div>
          <a class="mc-link-more" href="${pageUrl("admin-config.html")}">Tới kho case study →</a>
        </div>
        ${queueHtml}
      </section>

      <section class="mc-panel" aria-labelledby="panelIntegrityTitle">
        <div class="mc-panel-head">
          <div>
            <h2 class="mc-panel-title" id="panelIntegrityTitle">Rà soát toàn vẹn dữ liệu</h2>
            <p class="mc-panel-sub">Phát hiện bản ghi thiếu khoá ngoại</p>
          </div>
        </div>
        <ul class="mc-check-list mc-check-list--stack">
          ${integrity
            .map(
              (item) => `<li class="${item.value ? "is-bad" : "is-done"}">
                <span class="mc-check-mark" aria-hidden="true">${item.value ? "!" : "✓"}</span>
                <span>${escapeHtml(item.label)}</span>
                <b style="margin-left:auto;">${item.value}</b>
              </li>`
            )
            .join("")}
        </ul>
        <p class="mc-mini-empty mc-mt-2">
          Nguồn dữ liệu: <code>marcompass_db_v1</code> (localStorage) · ${db.courses.length} học phần · ${db.topics.length} chủ đề · ${db.journeys.length} điểm chạm hành trình
        </p>
      </section>
    </div>

    <div class="mc-admin-grid mc-admin-grid--3 mc-mb-3">
      <section class="mc-panel" aria-labelledby="panelRoleTitle">
        <div class="mc-panel-head">
          <div>
            <h2 class="mc-panel-title" id="panelRoleTitle">Người dùng theo vai trò</h2>
            <p class="mc-panel-sub">Tổng ${db.users.length} tài khoản</p>
          </div>
        </div>
        ${barChart(roleRows)}
      </section>

      <section class="mc-panel" aria-labelledby="panelStatusTitle">
        <div class="mc-panel-head">
          <div>
            <h2 class="mc-panel-title" id="panelStatusTitle">Case study theo trạng thái</h2>
            <p class="mc-panel-sub">Vòng đời bản nháp → đang chạy → hoàn thành</p>
          </div>
        </div>
        ${barChart(statusRows)}
      </section>

      <section class="mc-panel" aria-labelledby="panelSubTitle">
        <div class="mc-panel-head">
          <div>
            <h2 class="mc-panel-title" id="panelSubTitle">Bài nộp theo trạng thái</h2>
            <p class="mc-panel-sub">Tiến trình chấm điểm của giảng viên</p>
          </div>
        </div>
        ${barChart(subRows)}
      </section>
    </div>

    <div class="mc-admin-grid mc-mb-2">
      <section class="mc-panel" aria-labelledby="panelIndustryTitle">
        <div class="mc-panel-head">
          <div>
            <h2 class="mc-panel-title" id="panelIndustryTitle">Phân bổ kho case study theo ngành</h2>
            <p class="mc-panel-sub">Giúp cân bằng nội dung giảng dạy giữa các lĩnh vực</p>
          </div>
          <a class="mc-link-more" href="${pageUrl("admin-config.html")}">Thêm case study →</a>
        </div>
        ${industryRows.length ? barChart(industryRows) : '<div class="mc-inline-empty">Chưa có dữ liệu ngành.</div>'}
      </section>

      <section class="mc-panel" aria-labelledby="panelActivityTitle">
        <div class="mc-panel-head">
          <div>
            <h2 class="mc-panel-title" id="panelActivityTitle">Hoạt động gần đây</h2>
            <p class="mc-panel-sub">Suy ra từ thời điểm cập nhật của các bản ghi</p>
          </div>
          <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" id="btnRefresh">${icon("check", 14)}<span>Làm mới</span></button>
        </div>
        ${activityHtml}
      </section>
    </div>
  `;

  const refresh = document.getElementById("btnRefresh");
  if (refresh) {
    refresh.addEventListener("click", async () => {
      refresh.disabled = true;
      await run();
      showToast("Đã làm mới số liệu giám sát.", "success");
    });
  }

  if (sub) {
    sub.textContent = `${db.users.length} người dùng · ${db.campaigns.length} case study · ${queue.length} việc đang chờ`;
  }
}

async function run() {
  try {
    const db = await loadAll();
    render(db);
  } catch (error) {
    content.innerHTML = errorState(error.message, "btnRetryDash");
    const retry = document.getElementById("btnRetryDash");
    if (retry) retry.addEventListener("click", run);
    if (sub) sub.textContent = "Không tải được số liệu vận hành.";
  }
}

run();
