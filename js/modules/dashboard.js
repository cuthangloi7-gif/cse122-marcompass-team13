import { list } from "../api.js";
import { initLayout, escapeHtml, pageUrl, formatDate, initials } from "../main.js";
import { P_GUIDES, P_KEYS, CAMPAIGN_STATUS, SUBMISSION_STATUS } from "../constants.js";

const user = initLayout({ active: "dashboard", requireAuth: true });

const content = document.getElementById("dashContent");
const greetingEl = document.getElementById("dashGreeting");
const subEl = document.getElementById("dashSub");
const avatarEl = document.getElementById("dashAvatar");

function fmtNum(n, digits = 1) {
  return Number(n).toFixed(digits).replace(".", ",");
}

function latestByExercise(submissions) {
  const map = new Map();
  [...submissions]
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt) || b.id - a.id)
    .forEach((s) => {
      if (!map.has(s.exerciseId)) map.set(s.exerciseId, s);
    });
  return map;
}

function topicProgress(topic, exercises, latestMap) {
  const exs = exercises.filter((e) => e.topicId === topic.id);
  if (!exs.length) return { pct: 0, status: "Chưa có bài tập" };
  const total = exs.reduce((sum, e) => {
    const s = latestMap.get(e.id);
    if (!s) return sum;
    if (s.status === "graded") return sum + 1;
    if (s.status === "pending") return sum + 0.6;
    return sum + 0.3;
  }, 0);
  const pct = Math.round((total / exs.length) * 100);
  return { pct, status: pct >= 100 ? "Hoàn thành" : pct > 0 ? "Đang học" : "Chưa bắt đầu" };
}

function renderError() {
  content.innerHTML = `<div class="mc-state">
    <div class="mc-state-icon" aria-hidden="true">📡</div>
    <h3>Chưa tải được dữ liệu học tập</h3>
    <p>Không thể đọc dữ liệu Dashboard lúc này. Hãy thử lại sau ít giây.</p>
    <div class="mc-state-actions"><button type="button" class="mc-btn mc-btn-primary" data-retry>Thử lại</button></div>
  </div>`;
  const btn = content.querySelector("[data-retry]");
  if (btn) btn.addEventListener("click", loadDashboard);
}

function renderDashboard({ topics, exercises, submissions, campaigns, mixes, courses }) {
  const latestMap = latestByExercise(submissions);
  const latestList = [...latestMap.values()];

  const graded = latestList.filter((s) => s.status === "graded" && s.pScores);
  const pendingCount = latestList.filter((s) => s.status === "pending").length;
  const rejectedCount = latestList.filter((s) => s.status === "rejected").length;
  const submittedCount = latestList.filter((s) => ["graded", "pending", "rejected"].includes(s.status)).length;

  const avgScore = graded.length
    ? graded.reduce((sum, s) => sum + Number(s.score || 0), 0) / graded.length
    : null;

  const progressList = topics.map((t) => ({ topic: t, ...topicProgress(t, exercises, latestMap) }));
  const doneTopics = progressList.filter((p) => p.pct >= 100).length;

  const myCampaigns = campaigns.filter((c) => c.createdBy === user.id).sort((a, b) => b.id - a.id);
  const draftCount = myCampaigns.filter((c) => c.status === "draft").length;

  /* ---------- KPI ---------- */
  const kpis = [
    {
      icon: "📝",
      tone: "primary",
      label: "Bài đã nộp",
      value: `${submittedCount}<small>/${exercises.length}</small>`,
      note: `${graded.length} đã chấm · ${pendingCount} chờ chấm${rejectedCount ? ` · ${rejectedCount} cần nộp lại` : ""}`
    },
    {
      icon: "🏅",
      tone: "success",
      label: "Điểm trung bình",
      value: avgScore == null ? "—" : `${fmtNum(avgScore)}<small>/10</small>`,
      note: graded.length ? `Tính từ ${graded.length} bài đã chấm` : "Chưa có bài nào được chấm"
    },
    {
      icon: "📚",
      tone: "warning",
      label: "Chương hoàn thành",
      value: `${doneTopics}<small>/${topics.length}</small>`,
      note: "Chương đạt tiến độ 100%"
    },
    {
      icon: "🚀",
      tone: "info",
      label: "Chiến dịch của tôi",
      value: `${myCampaigns.length}`,
      note: myCampaigns.length
        ? draftCount
          ? `${draftCount} bản nháp đang xây dựng`
          : "Mở Studio 4P để tiếp tục"
        : "Chưa có chiến dịch nào"
    }
  ];

  const kpiHtml = kpis
    .map(
      (k) => `<div class="mc-kpi">
        <div class="mc-kpi-top">
          <span class="mc-kpi-icon mc-tone-${k.tone}" aria-hidden="true">${k.icon}</span>
          <span class="mc-kpi-label">${k.label}</span>
        </div>
        <div class="mc-kpi-value">${k.value}</div>
        <div class="mc-kpi-note">${escapeHtml(k.note)}</div>
      </div>`
    )
    .join("");

  /* ---------- Tiến độ theo chương ---------- */
  const topicHtml = progressList.length
    ? progressList
        .map(({ topic: t, pct, status }) => {
          const title = escapeHtml(t.title);
          return `<div class="mc-topic-row">
            <span class="mc-topic-emoji" aria-hidden="true">${escapeHtml(t.icon || "📘")}</span>
            <div class="mc-topic-body">
              <div class="mc-topic-top">
                <span class="mc-topic-name" title="${title}">${title}</span>
                <span class="mc-topic-pct">${pct}%</span>
              </div>
              <div class="mc-topic-track" role="progressbar" aria-label="Tiến độ ${title}" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
                <div class="mc-topic-fill" style="width: ${pct}%"></div>
              </div>
              <div class="mc-topic-sub">${t.lessons} bài học · ${status}</div>
            </div>
          </div>`;
        })
        .join("")
    : `<p class="mc-inline-empty">Chưa có chương học nào.</p>`;

  /* ---------- Bài nộp gần đây ---------- */
  const recentRows = latestList
    .map((s) => ({ sub: s, ex: exercises.find((e) => e.id === s.exerciseId) }))
    .filter((row) => row.ex)
    .sort((a, b) => new Date(b.sub.submittedAt) - new Date(a.sub.submittedAt) || b.sub.id - a.sub.id)
    .slice(0, 5)
    .map(({ sub, ex }) => {
      const st = SUBMISSION_STATUS[sub.status] || { label: sub.status, theme: "secondary" };
      return `<tr>
        <td class="mc-table-title"><a href="${pageUrl("student-exercise.html")}?id=${ex.id}">${escapeHtml(ex.title)}</a></td>
        <td><span class="badge badge-subtle theme-${st.theme}">${st.label}</span></td>
        <td class="mc-nowrap">${sub.score != null ? `${fmtNum(sub.score)}/10` : "—"}</td>
        <td class="mc-nowrap">${formatDate(sub.submittedAt)}</td>
      </tr>`;
    })
    .join("");

  const recentHtml = recentRows
    ? `<div class="mc-table-wrap">
        <table class="mc-table">
          <thead>
            <tr><th>Bài tập</th><th>Trạng thái</th><th>Điểm</th><th>Ngày nộp</th></tr>
          </thead>
          <tbody>${recentRows}</tbody>
        </table>
      </div>`
    : `<div class="mc-inline-empty">
        <p class="mc-mb-2">Bạn chưa nộp bài tập nào. Hãy bắt đầu với bài đầu tiên để thấy điểm và nhận xét tại đây.</p>
        <a class="mc-btn mc-btn-primary mc-btn-sm" href="${pageUrl("student-exercise.html")}">Làm bài tập đầu tiên</a>
      </div>`;

  /* ---------- Thành thạo 4P ---------- */
  const mastery = P_KEYS.map((key) => {
    const vals = graded.map((s) => Number(s.pScores[key])).filter((n) => Number.isFinite(n));
    const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
    return { key, avg, pct: avg == null ? 0 : Math.round(avg * 10) };
  });
  const withScore = mastery.filter((m) => m.avg != null);
  let weakest = [];
  if (withScore.length) {
    const minAvg = Math.min(...withScore.map((m) => m.avg));
    weakest = withScore.filter((m) => Math.abs(m.avg - minAvg) < 1e-9);
  }

  const joinNames = (names) =>
    names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} và ${names[names.length - 1]}`;

  const masteryHtml = mastery
    .map((m) => {
      const g = P_GUIDES[m.key];
      return `<div class="mc-mastery-row mc-p-${m.key}">
        <span class="mc-mastery-name"><span aria-hidden="true">${g.icon}</span>${g.name}</span>
        <div class="mc-mastery-track" role="progressbar" aria-label="Mức thành thạo nhánh ${g.name}" aria-valuenow="${m.pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="mc-mastery-fill" style="width: ${m.pct}%"></div>
        </div>
        <span class="mc-mastery-val">${m.avg == null ? "—" : `${m.pct}%`}</span>
      </div>`;
    })
    .join("");

  let recoHtml = `<div class="mc-inline-empty">Chưa có bài đã chấm để phân tích điểm mạnh – điểm yếu của 4 nhánh.</div>`;
  if (weakest.length) {
    const names = joinNames(weakest.map((m) => P_GUIDES[m.key].name));
    const lead = weakest[0];
    const scored = graded.filter((s) => Number.isFinite(Number(s.pScores?.[lead.key])));
    const weakestSub = scored.reduce(
      (best, s) => (!best || Number(s.pScores[lead.key]) < Number(best.pScores[lead.key]) ? s : best),
      null
    );
    recoHtml = `<div class="mc-reco">
      <span aria-hidden="true">🎯</span>
      <div>${weakest.length > 1 ? "Các nhánh yếu nhất hiện tại là" : "Nhánh yếu nhất hiện tại là"} <b>${names} (${lead.pct}%)</b>.
        <a href="${pageUrl("student-exercise.html")}?id=${weakestSub.exerciseId}">Xem lại bài đã chấm</a>
        và thử viết lại ${weakest.length > 1 ? "các nhánh này" : "nhánh này"} trong <a href="${pageUrl("student-campaign-sim.html")}">Studio 4P</a>.
      </div>
    </div>`;
  }

  /* ---------- Chiến dịch của tôi ---------- */
  const myCampaignsHtml = myCampaigns.length
    ? myCampaigns
        .map((c) => {
          const st = CAMPAIGN_STATUS[c.status] || { label: c.status, theme: "secondary" };
          const mix = mixes.find((m) => m.campaignId === c.id) || {};
          const filled = P_KEYS.filter((k) => String(mix[k] || "").trim()).length;
          return `<div class="mc-saved-row">
            <span class="mc-saved-emoji mc-cover-${escapeHtml(c.color || "indigo")}" aria-hidden="true">${escapeHtml(c.icon || "🚀")}</span>
            <div class="mc-saved-body">
              <p class="mc-saved-name">${escapeHtml(c.name)}</p>
              <p class="mc-saved-meta">${escapeHtml(c.brand)} · ${filled}/4 nhánh 4P đã điền</p>
            </div>
            <span class="badge badge-subtle theme-${st.theme}">${st.label}</span>
            <a class="mc-btn mc-btn-sm mc-btn-outline" href="${pageUrl("student-campaign-sim.html")}?campaign=${c.id}">Mở</a>
          </div>`;
        })
        .join("")
    : `<div class="mc-inline-empty">
        <p class="mc-mb-2">Bạn chưa có chiến dịch nào. Tạo chiến dịch đầu tiên và điền dần 4 nhánh theo hướng dẫn.</p>
        <a class="mc-btn mc-btn-primary mc-btn-sm" href="${pageUrl("student-campaign-sim.html")}">Tạo chiến dịch đầu tiên</a>
      </div>`;

  content.innerHTML = `
    <div class="mc-kpi-grid">${kpiHtml}</div>

    <div class="mc-dash-grid">
      <div class="mc-dash-col">
        <section class="mc-panel" aria-labelledby="panelTopics">
          <div class="mc-panel-head">
            <div>
              <h2 class="mc-panel-title" id="panelTopics">Tiến độ theo chương</h2>
              <p class="mc-panel-sub">Đã chấm = 100% · Đang chờ chấm = 60% · Bị từ chối = 30%</p>
            </div>
            <a class="mc-link-more" href="${pageUrl("student-exercise.html")}">Làm bài tập →</a>
          </div>
          <div class="mc-topic-list">${topicHtml}</div>
        </section>

        <section class="mc-panel" aria-labelledby="panelRecent">
          <div class="mc-panel-head">
            <div>
              <h2 class="mc-panel-title" id="panelRecent">Bài nộp gần đây</h2>
              <p class="mc-panel-sub">Nhấn vào tên bài tập để xem chi tiết, điểm và nhận xét.</p>
            </div>
            <a class="mc-link-more" href="${pageUrl("student-exercise.html")}">Tất cả bài tập →</a>
          </div>
          ${recentHtml}
        </section>
      </div>

      <div class="mc-dash-col">
        <section class="mc-panel" aria-labelledby="panelMastery">
          <div class="mc-panel-head">
            <div>
              <h2 class="mc-panel-title" id="panelMastery">Thành thạo 4P</h2>
              <p class="mc-panel-sub">Điểm trung bình từng nhánh từ các bài đã chấm${graded.length ? ` (${graded.length} bài)` : ""}.</p>
            </div>
          </div>
          <div class="mc-mastery-list">${masteryHtml}</div>
          ${recoHtml}
        </section>

        <section class="mc-panel" aria-labelledby="panelCampaigns">
          <div class="mc-panel-head">
            <div>
              <h2 class="mc-panel-title" id="panelCampaigns">Chiến dịch của tôi</h2>
              <p class="mc-panel-sub">Các chiến dịch bạn tự tạo trong Studio 4P.</p>
            </div>
            <a class="mc-link-more" href="${pageUrl("student-campaign-sim.html")}">Studio 4P →</a>
          </div>
          ${myCampaignsHtml}
        </section>
      </div>
    </div>
  `;
}

function renderHeaderInfo(courses) {
  const parts = user.name.trim().split(/\s+/);
  const shortName = parts.slice(-2).join(" ");
  greetingEl.textContent = `Xin chào, ${shortName}!`;
  avatarEl.textContent = initials(user.name);
  const course = courses[0];
  const pieces = [];
  if (user.className) pieces.push(`Lớp ${user.className}`);
  if (user.studentCode) pieces.push(`MSSV ${user.studentCode}`);
  if (course) pieces.push(`${course.name}${course.semester ? ` · ${course.semester}` : ""}`);
  subEl.textContent = pieces.length
    ? `${pieces.join(" · ")}. Đây là tổng quan tiến độ học tập của bạn.`
    : "Đây là tổng quan tiến độ học tập của bạn.";
}

async function loadDashboard() {
  if (!user) return;
  try {
    const [topics, exercises, submissions, campaigns, mixes, courses] = await Promise.all([
      list("topics"),
      list("exercises"),
      list("submissions", { studentId: user.id }),
      list("campaigns"),
      list("mktMixes"),
      list("courses")
    ]);
    topics.sort((a, b) => (a.order || 0) - (b.order || 0) || a.id - b.id);
    exercises.sort((a, b) => a.id - b.id);
    renderHeaderInfo(courses);
    renderDashboard({ topics, exercises, submissions, campaigns, mixes, courses });
  } catch (err) {
    subEl.textContent = "Không tải được dữ liệu học tập.";
    renderError();
    console.error(err);
  }
}

loadDashboard();
