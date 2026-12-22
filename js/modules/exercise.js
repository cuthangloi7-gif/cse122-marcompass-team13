import { list, create } from "../api.js";
import { initLayout, showToast, escapeHtml, pageUrl, formatDate } from "../main.js";
import { P_GUIDES, P_KEYS, SUBMISSION_STATUS, MIN_ANSWER_LENGTH } from "../constants.js";

const user = initLayout({ active: "exercise", requireAuth: true });

const content = document.getElementById("exerciseContent");
const submitDialog = document.getElementById("submitDialog");
const submitDialogText = document.getElementById("submitDialogText");
const submitConfirmBtn = document.getElementById("submitConfirmBtn");

const FILTERS = [
  { key: "all", label: "Tất cả" },
  { key: "todo", label: "Chưa làm" },
  { key: "pending", label: "Đang chờ chấm" },
  { key: "graded", label: "Đã chấm" },
  { key: "rejected", label: "Bị từ chối" }
];

const state = {
  topics: [],
  exercises: [],
  submissions: [],
  campaigns: [],
  mixes: [],
  segments: [],
  filter: "all",
  selectedId: null,
  pendingSubmit: null,
  loaded: false
};

/* ---------- Helpers ---------- */
function fmtNum(n, digits = 1) {
  return Number(n || 0).toFixed(digits).replace(".", ",");
}

function latestSub(exerciseId) {
  const listSubs = state.submissions.filter((s) => s.exerciseId === exerciseId && s.studentId === user.id);
  if (!listSubs.length) return null;
  return listSubs.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt) || b.id - a.id)[0];
}

function exStatus(sub) {
  if (!sub) return { key: "todo", label: "Chưa làm", theme: "secondary" };
  const st = SUBMISSION_STATUS[sub.status] || { label: sub.status, theme: "secondary" };
  return { key: sub.status, label: st.label, theme: st.theme };
}

function syncUrl() {
  const url = new URL(location.href);
  if (state.selectedId) url.searchParams.set("id", String(state.selectedId));
  else url.searchParams.delete("id");
  history.replaceState(null, "", url);
}

/* ---------- Markup ---------- */
function itemMarkup(ex, sub) {
  const st = exStatus(sub);
  const active = ex.id === state.selectedId;
  const badgeText = sub && sub.status === "graded" && sub.score != null ? `${st.label} · ${fmtNum(sub.score)}` : st.label;
  return `<button type="button" class="mc-ex-item${active ? " is-active" : ""}" data-ex-id="${ex.id}" aria-pressed="${active}">
    <p class="mc-ex-item-title">${escapeHtml(ex.title)}</p>
    <div class="mc-ex-item-meta">
      <span class="badge badge-subtle theme-${st.theme}">${badgeText}</span>
      <span>Hạn ${formatDate(ex.dueDate)}</span>
    </div>
  </button>`;
}

function answerViewsMarkup(answers) {
  return P_KEYS.map((key) => {
    const g = P_GUIDES[key];
    const text = String(answers?.[key] || "").trim();
    return `<div class="mc-answer-view mc-p-${key}">
      <div class="mc-answer-view-head">${g.icon} ${g.name} <small>${g.en}</small></div>
      <p>${text ? escapeHtml(text) : "—"}</p>
    </div>`;
  }).join("");
}

function formMarkup(ex, draft, isResubmit) {
  const qMap = new Map((ex.questions || []).map((q) => [q.key, q]));
  const blocks = P_KEYS.map((key) => {
    const g = P_GUIDES[key];
    const hint = qMap.get(key)?.hint || g.prompts.join(" ");
    const value = String(draft?.[key] || "");
    const len = value.trim().length;
    return `<div class="mc-answer-block mc-p-${key}">
      <div class="mc-answer-head">
        <span class="mc-answer-icon" aria-hidden="true">${g.icon}</span>
        <h3 class="mc-answer-name">${g.name}<small>${g.en}</small></h3>
      </div>
      <p class="mc-answer-hint">${escapeHtml(hint)}</p>
      <textarea id="ans-${key}" class="form-control mc-textarea" data-answer="${key}" placeholder="${escapeHtml(g.placeholder)}" aria-describedby="ans-${key}-err ans-${key}-count">${escapeHtml(value)}</textarea>
      <p class="mc-error" id="ans-${key}-err" hidden></p>
      <div class="mc-answer-foot">
        <span>Nêu rõ quyết định marketing và lý do phù hợp với phân khúc mục tiêu.</span>
        <span class="mc-char-count${len >= MIN_ANSWER_LENGTH ? " is-ok" : ""}" id="ans-${key}-count">${len} ký tự · tối thiểu ${MIN_ANSWER_LENGTH}</span>
      </div>
    </div>`;
  }).join("");
  return `<form class="mc-ex-form" id="answerForm" novalidate>
    ${blocks}
    <div class="mc-ex-form-foot">
      <p>Mỗi nhánh cần tối thiểu ${MIN_ANSWER_LENGTH} ký tự. Sau khi nộp, bài làm chuyển sang trạng thái Đang chờ chấm và bạn chưa thể sửa cho đến khi có kết quả.</p>
      <button type="button" class="mc-btn mc-btn-primary" data-submit-ex>${isResubmit ? "Nộp lại bài ✓" : "Nộp bài ✓"}</button>
    </div>
  </form>`;
}

function gradedExtrasMarkup(ex, sub) {
  const score = Number(sub.score ?? 0);
  const banner = `<div class="mc-score-banner">
    <div class="mc-score-big">${fmtNum(score)}<small>/${ex.maxScore || 10}</small></div>
    <div class="mc-score-info">
      <h3>Bài làm đã được chấm${sub.gradedAt ? ` · ${formatDate(sub.gradedAt)}` : ""}</h3>
      <p>Nộp lúc ${formatDate(sub.submittedAt, true)}. Xem điểm từng nhánh và nhận xét của giảng viên bên dưới.</p>
    </div>
  </div>`;

  const rows = P_KEYS.map((key) => {
    const g = P_GUIDES[key];
    const val = Number(sub.pScores?.[key] ?? 0);
    const pct = Math.max(0, Math.min(100, val * 10));
    return `<div class="mc-score-row mc-p-${key}">
      <span class="mc-score-row-label">${g.icon} ${g.name}</span>
      <div class="mc-score-track" role="progressbar" aria-label="Điểm nhánh ${g.name}" aria-valuenow="${val}" aria-valuemin="0" aria-valuemax="10">
        <div class="mc-score-fill" style="width: ${pct}%"></div>
      </div>
      <span class="mc-score-val">${fmtNum(val)}</span>
    </div>`;
  }).join("");
  const pScores = `<div class="mc-p-scores"><h3>Điểm từng nhánh 4P</h3>${rows}</div>`;

  const feedback = `<div class="mc-feedback">
    <b>Nhận xét của giảng viên</b>
    ${sub.feedback ? escapeHtml(sub.feedback) : "Giảng viên chưa để lại nhận xét cho bài này."}
  </div>`;

  return `${banner}${pScores}${feedback}`;
}

function referenceMarkup(ex) {
  const camp = state.campaigns.find((c) => c.id === ex.campaignId);
  const mix = state.mixes.find((m) => m.campaignId === ex.campaignId);
  const contentHtml = mix
    ? P_KEYS.map((key) => {
        const g = P_GUIDES[key];
        const text = String(mix[key] || "").trim();
        return `<div class="mc-answer-view mc-p-${key}">
          <div class="mc-answer-view-head">${g.icon} ${g.name} <small>${g.en}</small></div>
          <p>${text ? escapeHtml(text) : "Case study chưa cập nhật nhánh này."}</p>
        </div>`;
      }).join("")
    : `<p class="mc-details-note">Case study chưa có mô tả 4P để đối chiếu.</p>`;
  return `<details class="mc-details">
    <summary>📖 Đáp án tham khảo từ case study ${escapeHtml(camp ? camp.name : "")}</summary>
    <p class="mc-details-note">Đây là mô tả 4P gốc của case study, dùng để đối chiếu với bài làm của bạn — không phải đáp án duy nhất.</p>
    ${contentHtml}
  </details>`;
}

function detailMarkup(ex, sub) {
  const topic = state.topics.find((t) => t.id === ex.topicId);
  const camp = state.campaigns.find((c) => c.id === ex.campaignId);
  const seg = camp ? state.segments.find((s) => s.id === camp.segmentId) : null;
  const st = exStatus(sub);
  const badgeText =
    sub && sub.status === "graded" && sub.score != null ? `${st.label} · ${fmtNum(sub.score)}/${ex.maxScore || 10}` : st.label;

  const head = `<div class="mc-ex-detail-head">
      <div>
        <span class="badge badge-subtle theme-${st.theme}">${badgeText}</span>
        <h2 class="mc-ex-title">${escapeHtml(ex.title)}</h2>
        <div class="mc-ex-meta">
          <span>📚 ${escapeHtml(topic ? topic.title : "Chung")}</span>
          <span>⏰ Hạn nộp: ${formatDate(ex.dueDate)}</span>
          ${camp ? `<span>🎯 Case study: <a href="${pageUrl("visitor-sim-preview.html")}?campaign=${camp.id}">${escapeHtml(camp.name)}</a></span>` : ""}
          ${seg ? `<span>🧩 Phân khúc: ${escapeHtml(seg.emoji)} ${escapeHtml(seg.name)}</span>` : ""}
          <span>🏆 Tối đa ${ex.maxScore || 10} điểm</span>
        </div>
      </div>
    </div>
    <div class="mc-ex-prompt"><p>${escapeHtml(ex.prompt)}</p></div>`;

  if (!sub) {
    return `${head}${formMarkup(ex, null, false)}`;
  }

  if (sub.status === "rejected") {
    const notice = `<div class="mc-notice mc-notice-danger mc-mt-3">
      <span class="mc-notice-icon" aria-hidden="true">❌</span>
      <div class="mc-notice-body">
        <p><strong>Bài nộp trước chưa đạt yêu cầu.</strong> ${sub.feedback ? escapeHtml(sub.feedback) : ""}</p>
        <p class="mc-mt-1">Hãy bổ sung theo nhận xét trên rồi nộp lại bên dưới.</p>
      </div>
    </div>`;
    return `${head}${notice}${formMarkup(ex, sub.answers, true)}`;
  }

  if (sub.status === "pending") {
    const notice = `<div class="mc-notice mc-notice-info mc-mt-3">
      <span class="mc-notice-icon" aria-hidden="true">⏳</span>
      <div class="mc-notice-body">
        <p><strong>Bài làm đã được nộp</strong> lúc ${formatDate(sub.submittedAt, true)} và đang chờ giảng viên chấm. Bạn sẽ thấy điểm và nhận xét tại đây khi có kết quả.</p>
      </div>
    </div>`;
    return `${head}${notice}
      <h3 style="font-size: 1rem; font-weight: 800; margin: 1.4rem 0 0;">📝 Bài làm đã nộp</h3>
      ${answerViewsMarkup(sub.answers)}`;
  }

  // graded
  return `${head}
    ${gradedExtrasMarkup(ex, sub)}
    <h3 style="font-size: 1rem; font-weight: 800; margin: 1.4rem 0 0;">📝 Bài làm của bạn</h3>
    ${answerViewsMarkup(sub.answers)}
    ${referenceMarkup(ex)}`;
}

/* ---------- Render ---------- */
function renderAll() {
  if (!state.loaded) return;
  if (!state.exercises.length) {
    content.innerHTML = `<div class="mc-state">
      <div class="mc-state-icon" aria-hidden="true">📝</div>
      <h3>Chưa có bài tập nào</h3>
      <p>Hiện chưa có bài tập thực hành nào được giao. Hãy quay lại sau khi giảng viên mở bài mới.</p>
      <div class="mc-state-actions"><a class="mc-btn mc-btn-primary" href="${pageUrl("student-dashboard.html")}">Về Dashboard</a></div>
    </div>`;
    return;
  }

  const subByEx = new Map(state.exercises.map((e) => [e.id, latestSub(e.id)]));
  const counts = { all: state.exercises.length, todo: 0, pending: 0, graded: 0, rejected: 0 };
  state.exercises.forEach((e) => {
    const k = exStatus(subByEx.get(e.id)).key;
    if (counts[k] != null) counts[k] += 1;
  });

  if (!state.exercises.some((e) => e.id === state.selectedId)) state.selectedId = state.exercises[0].id;
  const selectedEx = state.exercises.find((e) => e.id === state.selectedId);
  const selectedSub = subByEx.get(selectedEx.id);
  const filtered = state.exercises.filter((e) => state.filter === "all" || exStatus(subByEx.get(e.id)).key === state.filter);

  const chips = FILTERS.map(
    (f) =>
      `<button type="button" class="mc-chip${state.filter === f.key ? " is-active" : ""}" data-filter="${f.key}" aria-pressed="${state.filter === f.key}">${f.label} <span class="mc-chip-count">${counts[f.key]}</span></button>`
  ).join("");
  const listHtml = filtered.length
    ? filtered.map((e) => itemMarkup(e, subByEx.get(e.id))).join("")
    : `<p class="mc-inline-empty">Không có bài tập nào ở trạng thái này.</p>`;

  content.innerHTML = `<div class="mc-exercise-layout">
    <aside class="mc-ex-side" aria-label="Danh sách bài tập">
      <div class="mc-chips" role="group" aria-label="Lọc bài tập theo trạng thái">${chips}</div>
      <div class="mc-ex-side-head"><span>Danh sách bài tập</span><span>Hiển thị ${filtered.length}/${state.exercises.length}</span></div>
      <div class="mc-ex-list" id="exList">${listHtml}</div>
    </aside>
    <div id="exDetail" class="mc-ex-detail">${detailMarkup(selectedEx, selectedSub)}</div>
  </div>`;
}

function selectExercise(id) {
  if (!state.exercises.some((e) => e.id === id)) return;
  state.selectedId = id;
  syncUrl();
  renderAll();
  if (window.matchMedia("(max-width: 991.98px)").matches) {
    const detail = document.getElementById("exDetail");
    if (detail) detail.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

/* ---------- Nộp bài ---------- */
function openSubmitDialog() {
  const ex = state.exercises.find((e) => e.id === state.selectedId);
  if (!ex) return;
  const answers = {};
  let firstInvalid = null;
  let shortCount = 0;

  P_KEYS.forEach((key) => {
    const g = P_GUIDES[key];
    const ta = document.getElementById(`ans-${key}`);
    const errEl = document.getElementById(`ans-${key}-err`);
    const value = ta ? ta.value.trim() : "";
    answers[key] = value;
    if (!ta) return;
    if (value.length < MIN_ANSWER_LENGTH) {
      shortCount += 1;
      ta.classList.add("is-invalid");
      ta.setAttribute("aria-invalid", "true");
      if (errEl) {
        errEl.textContent = `Nhánh ${g.name} cần tối thiểu ${MIN_ANSWER_LENGTH} ký tự (hiện có ${value.length}). Hãy nêu thêm quyết định marketing và lý do.`;
        errEl.hidden = false;
      }
      if (!firstInvalid) firstInvalid = ta;
    }
  });

  if (firstInvalid) {
    showToast(`Còn ${shortCount} nhánh chưa đủ ${MIN_ANSWER_LENGTH} ký tự.`, "warning", "Chưa thể nộp bài");
    firstInvalid.focus();
    return;
  }

  const sub = latestSub(ex.id);
  const isResubmit = !!(sub && sub.status === "rejected");
  state.pendingSubmit = { exerciseId: ex.id, answers };
  submitDialogText.textContent = isResubmit
    ? `Bạn đang nộp lại bài “${ex.title}” sau khi bị từ chối. Sau khi nộp, bài làm sẽ chuyển sang trạng thái Đang chờ chấm.`
    : `Bạn có chắc muốn nộp bài “${ex.title}”? Sau khi nộp, bài làm sẽ chuyển sang trạng thái Đang chờ chấm và bạn chưa thể sửa.`;

  if (typeof submitDialog.showModal === "function") submitDialog.showModal();
  else submitDialog.setAttribute("open", "");
  setTimeout(() => submitConfirmBtn.focus(), 30);
}

submitDialog.querySelectorAll("[data-dialog-close]").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.pendingSubmit = null;
    submitDialog.close();
  });
});
submitDialog.addEventListener("click", (event) => {
  if (event.target === submitDialog) {
    state.pendingSubmit = null;
    submitDialog.close();
  }
});

submitConfirmBtn.addEventListener("click", async () => {
  const pending = state.pendingSubmit;
  if (!pending) return;
  submitConfirmBtn.disabled = true;
  const prevText = submitConfirmBtn.textContent;
  submitConfirmBtn.textContent = "Đang nộp…";
  try {
    const created = await create("submissions", {
      exerciseId: pending.exerciseId,
      studentId: user.id,
      answers: pending.answers,
      submittedAt: new Date().toISOString(),
      status: "pending",
      score: null,
      pScores: null,
      feedback: null,
      gradedAt: null,
      gradedBy: null
    });
    state.submissions.push(created);
    state.pendingSubmit = null;
    state.filter = "all";
    submitDialog.close();
    renderAll();
    const ex = state.exercises.find((e) => e.id === pending.exerciseId);
    showToast(
      `Bài “${ex ? ex.title : ""}” đã được nộp và đang chờ giảng viên chấm.`,
      "success",
      "Nộp bài thành công"
    );
  } catch (err) {
    showToast(err.message || "Không nộp được bài.", "danger", "Lỗi dữ liệu");
  } finally {
    submitConfirmBtn.disabled = false;
    submitConfirmBtn.textContent = prevText;
  }
});

/* ---------- Sự kiện trong #exerciseContent ---------- */
content.addEventListener("click", (event) => {
  const chip = event.target.closest("[data-filter]");
  if (chip) {
    state.filter = chip.dataset.filter;
    renderAll();
    const again = content.querySelector(`[data-filter="${state.filter}"]`);
    if (again) again.focus();
    return;
  }
  const item = event.target.closest("[data-ex-id]");
  if (item) {
    selectExercise(Number(item.dataset.exId));
    return;
  }
  if (event.target.closest("[data-submit-ex]")) {
    openSubmitDialog();
  }
});

content.addEventListener("input", (event) => {
  const ta = event.target.closest("[data-answer]");
  if (!ta) return;
  const key = ta.dataset.answer;
  const len = ta.value.trim().length;
  const countEl = document.getElementById(`ans-${key}-count`);
  if (countEl) {
    countEl.textContent = `${len} ký tự · tối thiểu ${MIN_ANSWER_LENGTH}`;
    countEl.classList.toggle("is-ok", len >= MIN_ANSWER_LENGTH);
  }
  if (ta.classList.contains("is-invalid") && len >= MIN_ANSWER_LENGTH) {
    ta.classList.remove("is-invalid");
    ta.removeAttribute("aria-invalid");
    const errEl = document.getElementById(`ans-${key}-err`);
    if (errEl) errEl.hidden = true;
  }
});

/* ---------- Khởi động ---------- */
function renderFatalError() {
  content.innerHTML = `<div class="mc-state">
    <div class="mc-state-icon" aria-hidden="true">📡</div>
    <h3>Chưa tải được dữ liệu bài tập</h3>
    <p>Không thể đọc dữ liệu bài tập lúc này. Hãy thử lại sau ít giây.</p>
    <div class="mc-state-actions"><button type="button" class="mc-btn mc-btn-primary" data-retry>Thử lại</button></div>
  </div>`;
  const btn = content.querySelector("[data-retry]");
  if (btn) btn.addEventListener("click", loadExercise);
}

async function loadExercise() {
  try {
    const [topics, exercises, submissions, campaigns, mixes, segments] = await Promise.all([
      list("topics"),
      list("exercises"),
      list("submissions", { studentId: user.id }),
      list("campaigns"),
      list("mktMixes"),
      list("segments")
    ]);
    state.topics = topics;
    state.exercises = exercises.sort((a, b) => a.id - b.id);
    state.submissions = submissions;
    state.campaigns = campaigns;
    state.mixes = mixes;
    state.segments = segments;
    state.loaded = true;

    const urlId = Number(new URLSearchParams(location.search).get("id"));
    if (state.exercises.some((e) => e.id === urlId)) state.selectedId = urlId;
    renderAll();
  } catch (err) {
    state.loaded = false;
    renderFatalError();
    console.error(err);
  }
}

loadExercise();
