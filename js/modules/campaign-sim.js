import { list, create, update } from "../api.js";
import { initLayout, showToast, escapeHtml, pageUrl, icon } from "../main.js";
import { P_GUIDES, P_KEYS, CAMPAIGN_STATUS } from "../constants.js";

const user = initLayout({ active: "sim", requireAuth: true });

const MIN_BRANCH = 20;
const STEP_KEYS = [...P_KEYS, "summary"];
const INDUSTRY_META = {
  "F&B": { icon: "🍽️", color: "amber" },
  "Thể thao": { icon: "👟", color: "indigo" },
  "EdTech": { icon: "💻", color: "violet" },
  "Giáo dục": { icon: "📒", color: "sky" },
  "Làm đẹp": { icon: "✨", color: "rose" },
  "FMCG": { icon: "🛒", color: "emerald" },
  "Khác": { icon: "🚀", color: "orange" }
};

const content = document.getElementById("simContent");
const btnNew = document.getElementById("btnNewCampaign");
const dialog = document.getElementById("campaignDialog");
const dialogTitle = document.getElementById("campaignDialogTitle");
const form = document.getElementById("campaignForm");
const submitBtn = document.getElementById("campaignFormSubmit");
const cName = document.getElementById("cName");
const cBrand = document.getElementById("cBrand");
const cIndustry = document.getElementById("cIndustry");
const cSegment = document.getElementById("cSegment");
const cSummary = document.getElementById("cSummary");
const errName = document.getElementById("cNameError");
const errBrand = document.getElementById("cBrandError");
const errIndustry = document.getElementById("cIndustryError");
const errSegment = document.getElementById("cSegmentError");
const errSummary = document.getElementById("cSummaryError");

const state = {
  campaigns: [],
  mixes: [],
  segments: [],
  selectedId: null,
  step: "product",
  loaded: false
};

let dialogMode = "create";
let editingId = null;

/* ---------- Helpers dữ liệu ---------- */
function myCampaigns() {
  return state.campaigns.filter((c) => c.createdBy === user.id).sort((a, b) => b.id - a.id);
}

function current() {
  return state.campaigns.find((c) => c.id === state.selectedId) || null;
}

function mixOf(campaignId) {
  return state.mixes.find((m) => m.campaignId === campaignId) || null;
}

function currentMix() {
  return state.selectedId ? mixOf(state.selectedId) : null;
}

function segOf(segmentId) {
  return state.segments.find((s) => s.id === segmentId) || null;
}

function isBranchDone(value) {
  return String(value || "").trim().length >= MIN_BRANCH;
}

function allDone(mix) {
  return P_KEYS.every((key) => isBranchDone(mix[key]));
}

function defaultStep(c) {
  const mix = mixOf(c.id);
  if (!mix) return "product";
  return P_KEYS.find((key) => !isBranchDone(mix[key])) || "summary";
}

function scrollBehavior() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

function syncUrl() {
  const url = new URL(location.href);
  if (state.selectedId) url.searchParams.set("campaign", String(state.selectedId));
  else url.searchParams.delete("campaign");
  history.replaceState(null, "", url);
}

/* ---------- Lưu mix ---------- */
async function saveMixField(key, value) {
  const c = current();
  if (!c) return;
  let mix = currentMix();
  if (!mix) {
    mix = await create("mktMixes", { campaignId: c.id, product: "", price: "", place: "", promotion: "" });
    state.mixes.push(mix);
  }
  const updated = await update("mktMixes", mix.id, { [key]: value });
  const idx = state.mixes.findIndex((m) => m.id === mix.id);
  if (idx >= 0) state.mixes[idx] = updated;
}

async function persistCurrent({ force = false } = {}) {
  if (!P_KEYS.includes(state.step)) return { changed: false, ok: true };
  const ta = document.getElementById("answerInput");
  if (!ta) return { changed: false, ok: true };
  const key = state.step;
  const value = ta.value.trim();
  const mix = currentMix();
  const saved = mix ? String(mix[key] || "").trim() : "";
  const ok = value.length >= MIN_BRANCH;
  if (value === saved) return { changed: false, ok };
  if (!force && value.length === 0) return { changed: false, ok: saved.length >= MIN_BRANCH };
  await saveMixField(key, value);
  return { changed: true, ok };
}

/* ---------- Render: danh sách chiến dịch ---------- */
function cardMarkup(c) {
  const st = CAMPAIGN_STATUS[c.status] || { label: c.status, theme: "secondary" };
  const mix = mixOf(c.id) || {};
  const selected = c.id === state.selectedId;
  const seg = segOf(c.segmentId);
  const progress = P_KEYS.map((key) => {
    const g = P_GUIDES[key];
    const done = isBranchDone(mix[key]);
    return `<div class="mc-mini-p${done ? " is-done" : ""}" title="${g.name}: ${done ? "đã điền" : "chưa điền"}">
      <span class="mc-mini-p-icon" aria-hidden="true">${done ? "✓" : g.icon}</span>
      <span class="mc-mini-p-label">${g.name}</span>
    </div>`;
  }).join("");

  const doneNames = P_KEYS.filter((key) => isBranchDone(mix[key])).map((key) => P_GUIDES[key].name);
  const todoNames = P_KEYS.filter((key) => !isBranchDone(mix[key])).map((key) => P_GUIDES[key].name);
  let progressLabel;
  if (!doneNames.length) {
    progressLabel = `Tiến độ 4 nhánh 4P của ${c.name}: chưa điền nhánh nào (${todoNames.join(", ")})`;
  } else if (!todoNames.length) {
    progressLabel = `Tiến độ 4 nhánh 4P của ${c.name}: đã điền đủ 4/4 nhánh (${doneNames.join(", ")})`;
  } else {
    progressLabel = `Tiến độ 4 nhánh 4P của ${c.name}: đã điền ${doneNames.length}/4 nhánh (${doneNames.join(", ")}); chưa điền ${todoNames.join(", ")}`;
  }

  return `<article class="mc-mine-card${selected ? " is-selected" : ""}" data-campaign-id="${c.id}">
    <div class="mc-mine-head">
      <span class="mc-mine-emoji mc-cover-${escapeHtml(c.color || "indigo")}" aria-hidden="true">${escapeHtml(c.icon || "🚀")}</span>
      <div class="mc-mine-info">
        <h3 class="mc-mine-name">${escapeHtml(c.name)}</h3>
        <p class="mc-mine-brand">${escapeHtml(c.brand)} · ${escapeHtml(c.industry)}${seg ? ` · ${escapeHtml(seg.emoji)} ${escapeHtml(seg.name)}` : ""}</p>
      </div>
      <span class="badge badge-subtle theme-${st.theme}">${st.label}</span>
    </div>
    <div class="mc-mini-progress" role="img" aria-label="${escapeHtml(progressLabel)}">${progress}</div>
    <div class="mc-mine-actions">
      <button type="button" class="mc-btn mc-btn-primary mc-btn-sm" data-select="${c.id}" aria-pressed="${selected}">${selected ? "Đang mở" : "Mở chiến dịch"}</button>
      <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" data-edit="${c.id}">Sửa thông tin</button>
      <a class="mc-btn mc-btn-soft mc-btn-sm" href="${pageUrl("student-journey.html")}?campaign=${c.id}">Journey →</a>
    </div>
  </article>`;
}

/* ---------- Render: workspace 4P ---------- */
function editorMarkup(c, mix) {
  const key = state.step;
  const g = P_GUIDES[key];
  const idx = P_KEYS.indexOf(key);
  const value = String(mix[key] || "");
  const len = value.trim().length;
  return `<div class="mc-editor-head mc-p-${key}">
      <span class="mc-editor-icon" aria-hidden="true">${g.icon}</span>
      <div>
        <span class="mc-editor-sub">Bước ${idx + 1}/4 · ${g.en}</span>
        <h3 class="mc-editor-title" id="editorTitle">${g.name}</h3>
      </div>
    </div>
    <div class="mc-editor-role">${g.desc}</div>
    <div class="form-group">
      <label class="form-label" for="answerInput">Mô tả nhánh <b>${g.name}</b> cho chiến dịch “${escapeHtml(c.name)}”</label>
      <textarea id="answerInput" class="form-control mc-textarea" placeholder="${escapeHtml(g.placeholder)}" aria-describedby="answerCount answerError">${escapeHtml(value)}</textarea>
      <p class="mc-error" id="answerError" hidden></p>
      <div class="mc-answer-foot">
        <span>Gợi ý: trả lời đủ các câu hỏi bên phải để nội dung thuyết phục hơn.</span>
        <span class="mc-char-count${len >= MIN_BRANCH ? " is-ok" : ""}" id="answerCount">${len} ký tự · tối thiểu ${MIN_BRANCH}</span>
      </div>
    </div>
    <div class="mc-wizard-actions">
      <button type="button" class="mc-btn mc-btn-outline" data-nav="prev"${idx === 0 ? " disabled" : ""}>← Bước trước</button>
      <div class="mc-wizard-actions-right">
        <button type="button" class="mc-btn mc-btn-soft" data-save>Lưu nháp</button>
        <button type="button" class="mc-btn mc-btn-primary" data-nav="next">${idx < P_KEYS.length - 1 ? "Bước tiếp →" : "Xem bản kế hoạch →"}</button>
      </div>
    </div>`;
}

function summaryMarkup(c, mix) {
  const st = CAMPAIGN_STATUS[c.status] || { label: c.status, theme: "secondary" };
  const done4 = allDone(mix);
  const missing = P_KEYS.filter((key) => !isBranchDone(mix[key])).length;

  const items = P_KEYS.map((key) => {
    const g = P_GUIDES[key];
    const text = String(mix[key] || "").trim();
    return `<div class="mc-summary-item mc-p-${key}">
      <div class="mc-summary-head">
        <span class="mc-summary-label">${g.icon} ${g.name}</span>
        <button type="button" class="mc-btn mc-btn-sm mc-btn-soft" data-goto="${key}">Sửa</button>
      </div>
      <p class="mc-summary-text${text ? "" : " is-empty"}">${text ? escapeHtml(text) : "Chưa có nội dung — hãy quay lại bước này để điền."}</p>
    </div>`;
  }).join("");

  const checks = P_KEYS.map((key) => {
    const ok = isBranchDone(mix[key]);
    return `<li class="${ok ? "is-done" : ""}">
      <span class="mc-check-mark" aria-hidden="true">${ok ? "✓" : "○"}</span>
      ${P_GUIDES[key].name}: ${ok ? "đã đủ nội dung" : `còn thiếu (tối thiểu ${MIN_BRANCH} ký tự)`}
    </li>`;
  }).join("");

  let footNotice = "";
  if (c.status !== "draft") {
    footNotice = `<div class="mc-notice mc-notice-success mc-mt-3">
      <span class="mc-notice-icon" aria-hidden="true">✅</span>
      <div class="mc-notice-body"><p>Chiến dịch đang ở trạng thái <strong>${st.label}</strong>. Bạn vẫn có thể chỉnh sửa từng nhánh — nội dung được lưu khi bấm “Bước tiếp” hoặc “Lưu nháp”.</p></div>
    </div>`;
  } else if (missing > 0) {
    footNotice = `<div class="mc-notice mc-notice-warning mc-mt-3">
      <span class="mc-notice-icon" aria-hidden="true">⚠️</span>
      <div class="mc-notice-body"><p>Còn <strong>${missing}</strong> nhánh chưa đủ nội dung. Hãy điền đủ 4 nhánh để có thể hoàn thành chiến dịch.</p></div>
    </div>`;
  }

  return `<div class="mc-editor-head">
      <span class="mc-editor-icon" aria-hidden="true">🧭</span>
      <div>
        <span class="mc-editor-sub">Bước 5/5 · Tổng hợp</span>
        <h3 class="mc-editor-title" id="editorTitle">Bản kế hoạch 4P</h3>
      </div>
    </div>
    <div class="mc-editor-role">Rà soát lại 4 nhánh trước khi hoàn thành chiến dịch. Nhấn “Sửa” ở từng nhánh để quay lại bước tương ứng.</div>
    <div class="mc-summary-grid">${items}</div>
    <ul class="mc-check-list">${checks}</ul>
    ${footNotice}
    <div class="mc-wizard-actions">
      <button type="button" class="mc-btn mc-btn-outline" data-nav="prev">← Bước trước</button>
      <div class="mc-wizard-actions-right">
        ${
          c.status === "draft"
            ? `<button type="button" class="mc-btn mc-btn-primary" id="btnComplete"${done4 ? "" : " disabled"}>Hoàn thành chiến dịch ✓</button>`
            : `<button type="button" class="mc-btn mc-btn-primary" data-goto="product">Tiếp tục chỉnh sửa</button>`
        }
      </div>
    </div>`;
}

function guideMarkup(c, seg) {
  const segText = seg ? `${seg.emoji} ${seg.name} (${seg.age}, ${seg.income})` : "mục tiêu";
  if (state.step === "summary") {
    return `<h3>💡 Trước khi hoàn thành</h3>
      <ul class="mc-guide-list">
        <li>Đọc lại từng nhánh: nêu rõ quyết định marketing và lý do phù hợp với phân khúc.</li>
        <li>Nhánh nào chưa đủ ${MIN_BRANCH} ký tự sẽ bị đánh dấu ○ — nhấn “Sửa” để bổ sung.</li>
        <li>Bấm “Hoàn thành chiến dịch” để chuyển trạng thái sang Đang chạy; bạn vẫn sửa được sau đó.</li>
      </ul>
      <p class="mc-guide-tip">Chiến dịch: <b>${escapeHtml(c.name)}</b> · Phân khúc mục tiêu: ${escapeHtml(segText)}.</p>`;
  }
  const g = P_GUIDES[state.step];
  return `<h3>💡 Câu hỏi gợi ý · ${g.name}</h3>
    <ul class="mc-guide-list">${g.prompts.map((p) => `<li>${p}</li>`).join("")}</ul>
    <p class="mc-guide-tip">Tối thiểu ${MIN_BRANCH} ký tự cho mỗi nhánh. Nên viết 2–4 câu, bám sát phân khúc ${escapeHtml(segText)} của chiến dịch “${escapeHtml(c.name)}”.</p>`;
}

function workspaceMarkup() {
  const c = current();
  if (!c) return "";
  const mix = currentMix() || { product: "", price: "", place: "", promotion: "" };
  const st = CAMPAIGN_STATUS[c.status] || { label: c.status, theme: "secondary" };
  const seg = segOf(c.segmentId);
  const done4 = allDone(mix);

  const stepsHtml = STEP_KEYS.map((key, idx) => {
    const isSummary = key === "summary";
    const done = isSummary ? done4 : isBranchDone(mix[key]);
    const active = key === state.step;
    const label = isSummary ? "Bản kế hoạch" : P_GUIDES[key].name;
    return `<button type="button" class="mc-step${active ? " is-active" : ""}${done && !active ? " is-done" : ""}" data-step="${key}" aria-current="${active ? "step" : "false"}">
      <span class="mc-step-num" aria-hidden="true">${done && !active ? "✓" : idx + 1}</span>
      <span class="mc-step-name">${label}</span>
    </button>`;
  }).join("");

  return `<section id="studioWorkspace" aria-label="Khu vực xây dựng chiến dịch 4P">
    <div class="mc-studio-top">
      <div class="mc-studio-title">
        <span class="mc-mine-emoji mc-cover-${escapeHtml(c.color || "indigo")}" aria-hidden="true">${escapeHtml(c.icon || "🚀")}</span>
        <div>
          <h2>${escapeHtml(c.name)}</h2>
          <p>${escapeHtml(c.brand)} · ${escapeHtml(c.industry)} · Phân khúc: ${seg ? `${escapeHtml(seg.emoji)} ${escapeHtml(seg.name)}` : "—"}</p>
        </div>
      </div>
      <div class="d-flex gap-2 flex-wrap align-items-center">
        <span class="badge badge-subtle theme-${st.theme}">${st.label}</span>
        <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" data-edit="${c.id}">Sửa thông tin</button>
        <a class="mc-btn mc-btn-soft mc-btn-sm" href="${pageUrl("student-journey.html")}?campaign=${c.id}">Xem Journey →</a>
      </div>
    </div>
    <div class="mc-stepper" role="group" aria-label="Các bước xây dựng chiến lược 4P">${stepsHtml}</div>
    <div class="mc-wizard-grid">
      <div class="mc-editor-card" id="editorCard" role="region" aria-label="Nội dung bước hiện tại">
        ${state.step === "summary" ? summaryMarkup(c, mix) : editorMarkup(c, mix)}
      </div>
      <aside class="mc-guide-card" aria-label="Gợi ý cho bước hiện tại">${guideMarkup(c, seg)}</aside>
    </div>
  </section>`;
}

function emptyStateMarkup() {
  return `<div class="mc-state">
    <div class="mc-state-icon" aria-hidden="true">🚀</div>
    <h3>Bạn chưa có chiến dịch nào</h3>
    <p>Tạo chiến dịch đầu tiên để bắt đầu mô phỏng 4P: đặt tên, chọn thương hiệu và phân khúc mục tiêu, sau đó điền lần lượt Sản phẩm → Giá → Phân phối → Truyền thông.</p>
    <div class="mc-state-actions">
      <button type="button" class="mc-btn mc-btn-primary" data-new-campaign>+ Tạo chiến dịch đầu tiên</button>
    </div>
  </div>`;
}

function renderAll() {
  if (!state.loaded) return;
  const mine = myCampaigns();
  if (!mine.length) {
    content.innerHTML = emptyStateMarkup();
    return;
  }
  if (!mine.some((c) => c.id === state.selectedId)) {
    state.selectedId = mine[0].id;
    state.step = defaultStep(mine[0]);
  }
  if (!STEP_KEYS.includes(state.step)) state.step = "product";

  content.innerHTML = `
    <div class="mc-studio-top">
      <div>
        <h2 class="mc-section-title mc-studio-heading">Chiến dịch của tôi <span class="badge badge-subtle theme-primary">${mine.length}</span></h2>
        <p class="mc-panel-sub">Chọn một chiến dịch bên dưới để tiếp tục xây dựng 4 nhánh.</p>
      </div>
    </div>
    <div class="mc-mine-grid" id="mineGrid">${mine.map(cardMarkup).join("")}</div>
    ${workspaceMarkup()}
  `;
}

function focusEditor() {
  if (state.step === "summary") {
    const btn = document.getElementById("btnComplete");
    if (btn && !btn.disabled) {
      btn.focus({ preventScroll: true });
      return;
    }
    const heading = document.getElementById("editorTitle");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
    return;
  }
  const ta = document.getElementById("answerInput");
  if (ta) {
    ta.focus({ preventScroll: true });
    const len = ta.value.length;
    try {
      ta.setSelectionRange(len, len);
    } catch {
      /* ignore */
    }
  }
}

function updateCounter(ta) {
  const countEl = document.getElementById("answerCount");
  if (!ta || !countEl) return;
  const len = ta.value.trim().length;
  countEl.textContent = `${len} ký tự · tối thiểu ${MIN_BRANCH}`;
  countEl.classList.toggle("is-ok", len >= MIN_BRANCH);
}

/* ---------- Hành động wizard ---------- */
async function goToStep(stepKey) {
  if (!STEP_KEYS.includes(stepKey)) return;
  try {
    await persistCurrent({ force: false });
  } catch (err) {
    showToast(err.message || "Không lưu được nội dung.", "danger", "Lỗi lưu dữ liệu");
    return;
  }
  state.step = stepKey;
  renderAll();
  focusEditor();
}

async function doPrev() {
  const idx = STEP_KEYS.indexOf(state.step);
  if (idx <= 0) return;
  await goToStep(STEP_KEYS[idx - 1]);
}

async function doSaveDraft() {
  if (!P_KEYS.includes(state.step)) return;
  const key = state.step;
  const ta = document.getElementById("answerInput");
  if (!ta) return;
  try {
    const value = ta.value.trim();
    const before = String(currentMix()?.[key] || "").trim();
    if (value !== before) await saveMixField(key, value);
    showToast(`Đã lưu nháp nhánh ${P_GUIDES[key].name}.`, "success");
    renderAll();
    focusEditor();
  } catch (err) {
    showToast(err.message || "Không lưu được nội dung.", "danger", "Lỗi lưu dữ liệu");
  }
}

async function doNext() {
  const key = state.step;
  if (!P_KEYS.includes(key)) return;
  const ta = document.getElementById("answerInput");
  const errEl = document.getElementById("answerError");
  if (!ta) return;
  const value = ta.value.trim();
  if (value.length < MIN_BRANCH) {
    ta.classList.add("is-invalid");
    ta.setAttribute("aria-invalid", "true");
    if (errEl) {
      errEl.textContent = `Nội dung cần tối thiểu ${MIN_BRANCH} ký tự (hiện có ${value.length}). Hãy trả lời thêm các câu hỏi gợi ý bên phải.`;
      errEl.hidden = false;
    }
    updateCounter(ta);
    ta.focus();
    return;
  }
  try {
    const before = String(currentMix()?.[key] || "").trim();
    const changed = value !== before;
    if (changed) await saveMixField(key, value);
    const idx = P_KEYS.indexOf(key);
    state.step = idx < P_KEYS.length - 1 ? P_KEYS[idx + 1] : "summary";
    if (changed) showToast(`Đã lưu nhánh ${P_GUIDES[key].name}.`, "success");
    renderAll();
    focusEditor();
  } catch (err) {
    showToast(err.message || "Không lưu được nội dung.", "danger", "Lỗi lưu dữ liệu");
  }
}

async function completeCampaign() {
  const c = current();
  if (!c) return;
  const mix = currentMix() || {};
  if (!allDone(mix)) {
    showToast(`Cần điền đủ 4 nhánh (tối thiểu ${MIN_BRANCH} ký tự mỗi nhánh) trước khi hoàn thành.`, "warning");
    return;
  }
  const btn = document.getElementById("btnComplete");
  if (btn) btn.disabled = true;
  try {
    const updated = await update("campaigns", c.id, { status: "running" });
    const idx = state.campaigns.findIndex((x) => x.id === c.id);
    if (idx >= 0) state.campaigns[idx] = updated;
    renderAll();
    showToast(
      `Chiến dịch “${updated.name}” đã chuyển sang trạng thái Đang chạy!`,
      "success",
      "Hoàn thành chiến dịch"
    );
    const heading = document.getElementById("editorTitle");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  } catch (err) {
    if (btn) btn.disabled = false;
    showToast(err.message || "Không hoàn thành được chiến dịch.", "danger", "Lỗi lưu dữ liệu");
  }
}

async function selectCampaign(id) {
  if (id === state.selectedId) {
    const ws = document.getElementById("studioWorkspace");
    if (ws) ws.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
    return;
  }
  try {
    await persistCurrent({ force: false });
  } catch (err) {
    showToast(err.message || "Không lưu được nội dung.", "danger", "Lỗi lưu dữ liệu");
    return;
  }
  state.selectedId = id;
  const c = current();
  state.step = c ? defaultStep(c) : "product";
  syncUrl();
  renderAll();
  const ws = document.getElementById("studioWorkspace");
  if (ws) ws.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
}

/* ---------- Sự kiện trong #simContent ---------- */
content.addEventListener("click", (event) => {
  const newBtn = event.target.closest("[data-new-campaign]");
  if (newBtn) {
    openCampaignDialog("create");
    return;
  }
  const editBtn = event.target.closest("[data-edit]");
  if (editBtn) {
    openCampaignDialog("edit", Number(editBtn.dataset.edit));
    return;
  }
  const selectBtn = event.target.closest("[data-select]");
  if (selectBtn) {
    selectCampaign(Number(selectBtn.dataset.select));
    return;
  }
  const card = event.target.closest(".mc-mine-card");
  if (card && !event.target.closest("a, button")) {
    selectCampaign(Number(card.dataset.campaignId));
    return;
  }
  const stepBtn = event.target.closest("[data-step]");
  if (stepBtn) {
    goToStep(stepBtn.dataset.step);
    return;
  }
  const gotoBtn = event.target.closest("[data-goto]");
  if (gotoBtn) {
    goToStep(gotoBtn.dataset.goto);
    return;
  }
  const navBtn = event.target.closest("[data-nav]");
  if (navBtn) {
    if (navBtn.dataset.nav === "prev") doPrev();
    else if (navBtn.dataset.nav === "next") doNext();
    return;
  }
  if (event.target.closest("[data-save]")) {
    doSaveDraft();
    return;
  }
  if (event.target.closest("#btnComplete")) {
    completeCampaign();
  }
});

content.addEventListener("input", (event) => {
  const ta = event.target;
  if (ta && ta.id === "answerInput") {
    updateCounter(ta);
    const errEl = document.getElementById("answerError");
    if (ta.classList.contains("is-invalid") && ta.value.trim().length >= MIN_BRANCH) {
      ta.classList.remove("is-invalid");
      ta.removeAttribute("aria-invalid");
      if (errEl) errEl.hidden = true;
    }
  }
});

/* ---------- Dialog tạo / sửa chiến dịch ---------- */
function populateSegmentSelect() {
  cSegment.innerHTML =
    `<option value="">Chọn phân khúc…</option>` +
    state.segments
      .map(
        (s) =>
          `<option value="${s.id}">${escapeHtml(s.emoji)} ${escapeHtml(s.name)} — ${s.share}% thị phần</option>`
      )
      .join("");
}

function setDialogError(input, errEl, message) {
  input.classList.add("is-invalid");
  input.setAttribute("aria-invalid", "true");
  errEl.textContent = message;
  errEl.hidden = false;
}

function clearDialogError(input, errEl) {
  input.classList.remove("is-invalid");
  input.removeAttribute("aria-invalid");
  errEl.textContent = "";
  errEl.hidden = true;
}

function clearDialogErrors() {
  [
    [cName, errName],
    [cBrand, errBrand],
    [cIndustry, errIndustry],
    [cSegment, errSegment],
    [cSummary, errSummary]
  ].forEach(([input, errEl]) => clearDialogError(input, errEl));
}

function openCampaignDialog(mode, id = null) {
  dialogMode = mode;
  editingId = id;
  form.reset();
  clearDialogErrors();
  populateSegmentSelect();
  cSegment.value = "";

  if (mode === "edit") {
    const c = state.campaigns.find((x) => x.id === id);
    if (!c) return;
    dialogTitle.textContent = "Sửa thông tin chiến dịch";
    submitBtn.textContent = "Lưu thay đổi";
    cName.value = c.name || "";
    cBrand.value = c.brand || "";
    if ([...cIndustry.options].some((o) => o.value === c.industry)) cIndustry.value = c.industry;
    else cIndustry.value = "";
    cSegment.value = String(c.segmentId || "");
    cSummary.value = c.summary || "";
  } else {
    dialogTitle.textContent = "Tạo chiến dịch mới";
    submitBtn.textContent = "Tạo chiến dịch";
    cIndustry.value = "";
  }

  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
  setTimeout(() => cName.focus(), 30);
}

function validateCampaignForm() {
  let ok = true;
  clearDialogErrors();

  const name = cName.value.trim();
  if (!name) {
    setDialogError(cName, errName, "Vui lòng nhập tên chiến dịch.");
    ok = false;
  } else if (name.length < 5) {
    setDialogError(cName, errName, "Tên chiến dịch cần tối thiểu 5 ký tự.");
    ok = false;
  }

  const brand = cBrand.value.trim();
  if (!brand) {
    setDialogError(cBrand, errBrand, "Vui lòng nhập tên thương hiệu.");
    ok = false;
  } else if (brand.length < 2) {
    setDialogError(cBrand, errBrand, "Tên thương hiệu cần tối thiểu 2 ký tự.");
    ok = false;
  }

  if (!cIndustry.value) {
    setDialogError(cIndustry, errIndustry, "Vui lòng chọn ngành hàng.");
    ok = false;
  }

  if (!cSegment.value) {
    setDialogError(cSegment, errSegment, "Vui lòng chọn phân khúc mục tiêu.");
    ok = false;
  }

  const summary = cSummary.value.trim();
  if (summary.length > 240) {
    setDialogError(cSummary, errSummary, "Mô tả ngắn tối đa 240 ký tự.");
    ok = false;
  }

  if (!ok) {
    const first = dialog.querySelector(".is-invalid");
    if (first) first.focus();
  }
  return ok;
}

btnNew.addEventListener("click", () => {
  if (!state.loaded) return;
  openCampaignDialog("create");
});

dialog.querySelectorAll("[data-dialog-close]").forEach((btn) => {
  btn.addEventListener("click", () => dialog.close());
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

cName.addEventListener("input", () => clearDialogError(cName, errName));
cBrand.addEventListener("input", () => clearDialogError(cBrand, errBrand));
cSummary.addEventListener("input", () => clearDialogError(cSummary, errSummary));
cIndustry.addEventListener("change", () => clearDialogError(cIndustry, errIndustry));
cSegment.addEventListener("change", () => clearDialogError(cSegment, errSegment));

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validateCampaignForm()) return;

  const name = cName.value.trim();
  const brand = cBrand.value.trim();
  const industry = cIndustry.value;
  const meta = INDUSTRY_META[industry] || INDUSTRY_META["Khác"];
  const segmentId = Number(cSegment.value);
  const seg = segOf(segmentId);
  const summaryInput = cSummary.value.trim();
  const summary = summaryInput || `${brand} – chiến dịch ${industry} hướng tới phân khúc ${seg ? seg.name : "mục tiêu"}.`;

  const prevText = submitBtn.textContent;
  submitBtn.disabled = true;
  submitBtn.textContent = "Đang lưu…";

  try {
    if (dialogMode === "edit") {
      const c = state.campaigns.find((x) => x.id === editingId);
      if (!c) throw new Error("Không tìm thấy chiến dịch cần sửa.");
      const updated = await update("campaigns", c.id, {
        name,
        brand,
        industry,
        icon: meta.icon,
        color: meta.color,
        segmentId,
        summary
      });
      const idx = state.campaigns.findIndex((x) => x.id === c.id);
      if (idx >= 0) state.campaigns[idx] = updated;
      dialog.close();
      renderAll();
      showToast("Đã cập nhật thông tin chiến dịch.", "success");
    } else {
      const created = await create("campaigns", {
        name,
        brand,
        industry,
        icon: meta.icon,
        color: meta.color,
        segmentId,
        status: "draft",
        isPublic: false,
        createdBy: user.id,
        summary
      });
      const mix = await create("mktMixes", {
        campaignId: created.id,
        product: "",
        price: "",
        place: "",
        promotion: ""
      });
      state.campaigns.push(created);
      state.mixes.push(mix);
      state.selectedId = created.id;
      state.step = "product";
      syncUrl();
      dialog.close();
      renderAll();
      showToast(
        `Đã tạo chiến dịch “${created.name}”. Hãy bắt đầu với nhánh Sản phẩm!`,
        "success",
        "Tạo chiến dịch thành công"
      );
      const ws = document.getElementById("studioWorkspace");
      if (ws) ws.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      focusEditor();
    }
  } catch (err) {
    showToast(err.message || "Không lưu được chiến dịch.", "danger", "Lỗi lưu dữ liệu");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = prevText;
  }
});

/* ---------- Khởi động ---------- */
function renderFatalError() {
  content.innerHTML = `<div class="mc-state">
    <div class="mc-state-icon" aria-hidden="true">📡</div>
    <h3>Chưa tải được dữ liệu Studio 4P</h3>
    <p>Không thể đọc dữ liệu chiến dịch lúc này. Hãy thử lại sau ít giây.</p>
    <div class="mc-state-actions"><button type="button" class="mc-btn mc-btn-primary" data-retry>Thử lại</button></div>
  </div>`;
  const btn = content.querySelector("[data-retry]");
  if (btn) btn.addEventListener("click", loadSim);
}

async function loadSim() {
  if (!user) return;
  try {
    const [campaigns, mixes, segments] = await Promise.all([list("campaigns"), list("mktMixes"), list("segments")]);
    state.campaigns = campaigns;
    state.mixes = mixes;
    state.segments = segments.sort((a, b) => a.id - b.id);
    state.loaded = true;
    btnNew.disabled = false;

    populateSegmentSelect();

    const mine = myCampaigns();
    const urlId = Number(new URLSearchParams(location.search).get("campaign"));
    const requested = mine.find((c) => c.id === urlId);
    if (requested) {
      state.selectedId = requested.id;
      state.step = defaultStep(requested);
    } else if (mine.length && !mine.some((c) => c.id === state.selectedId)) {
      state.selectedId = mine[0].id;
      state.step = defaultStep(mine[0]);
    } else if (!mine.length) {
      state.selectedId = null;
    }
    renderAll();
  } catch (err) {
    state.loaded = false;
    renderFatalError();
    console.error(err);
  }
}

loadSim();
