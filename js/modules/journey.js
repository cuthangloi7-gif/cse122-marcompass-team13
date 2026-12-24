import { list, create, update, remove } from "../api.js";
import { initLayout, showToast, escapeHtml, pageUrl, icon } from "../main.js";
import { STAGES, EMOTIONS, EMOTION_OPTIONS, emotionEmoji } from "../constants.js";

const user = initLayout({ active: "journey", requireAuth: true });

const content = document.getElementById("journeyContent");

const touchDialog = document.getElementById("touchDialog");
const touchDialogTitle = document.getElementById("touchDialogTitle");
const touchForm = document.getElementById("touchForm");
const touchSubmit = document.getElementById("touchFormSubmit");
const tStage = document.getElementById("tStage");
const tTouchpoint = document.getElementById("tTouchpoint");
const tEmotion = document.getElementById("tEmotion");
const tTask = document.getElementById("tTask");
const errStage = document.getElementById("tStageError");
const errTouchpoint = document.getElementById("tTouchpointError");
const errEmotion = document.getElementById("tEmotionError");
const errTask = document.getElementById("tTaskError");

const deleteDialog = document.getElementById("deleteDialog");
const deleteDialogText = document.getElementById("deleteDialogText");
const deleteConfirmBtn = document.getElementById("deleteConfirmBtn");

const state = {
  campaigns: [],
  journeys: [],
  selectedId: null,
  editingTouchId: null,
  deletingTouchId: null,
  loaded: false
};

/* ---------- Helpers ---------- */
function current() {
  return state.campaigns.find((c) => c.id === state.selectedId) || null;
}

function touchesOf(campaignId) {
  return state.journeys.filter((j) => j.campaignId === campaignId);
}

function nextOrder(campaignId, stageName, excludeId = null) {
  const orders = state.journeys
    .filter((j) => j.campaignId === campaignId && j.stage === stageName && j.id !== excludeId)
    .map((j) => Number(j.order) || 0);
  return orders.length ? Math.max(...orders) + 1 : 1;
}

function syncUrl() {
  const url = new URL(location.href);
  if (state.selectedId) url.searchParams.set("campaign", String(state.selectedId));
  else url.searchParams.delete("campaign");
  history.replaceState(null, "", url);
}

/* ---------- Render ---------- */
function stageMarkup(stage, idx, listTouches) {
  const stageName = stage.name;
  const items = listTouches
    .filter((t) => t.stage === stageName)
    .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0) || a.id - b.id);

  const body = items.length
    ? items.map(touchMarkup).join("")
    : `<p class="mc-stage-empty">Chưa có điểm chạm nào. Hãy thêm trải nghiệm đầu tiên của khách hàng ở giai đoạn này.</p>`;

  return `<section class="mc-stage" style="--stage-color: ${stage.color};" aria-label="Giai đoạn ${idx + 1}: ${stage.name}">
    <div class="mc-stage-head">
      <span class="mc-stage-dot" aria-hidden="true">${stage.icon}</span>
      <div>
        <h2 class="mc-stage-name">${idx + 1}. ${stage.name}</h2>
        <div class="mc-stage-desc">${stage.desc}</div>
      </div>
      <span class="mc-stage-count" title="Số điểm chạm">${items.length}</span>
    </div>
    <div class="mc-stage-body">${body}</div>
    <button type="button" class="mc-add-inline" data-add-stage="${idx}" aria-label="Thêm điểm chạm cho giai đoạn ${stage.name}">${icon("plus", 14)} Thêm điểm chạm</button>
  </section>`;
}

function touchMarkup(t) {
  const title = escapeHtml(t.touchpoint);
  return `<article class="mc-touch" data-touch-id="${t.id}">
    <div class="mc-touch-top">
      <h3 class="mc-touch-title">${title}</h3>
      <div class="mc-touch-actions">
        <button type="button" class="mc-icon-btn" data-edit-touch="${t.id}" aria-label="Sửa điểm chạm ${title}" title="Sửa điểm chạm">${icon("edit", 14)}</button>
        <button type="button" class="mc-icon-btn is-danger" data-delete-touch="${t.id}" aria-label="Xoá điểm chạm ${title}" title="Xoá điểm chạm">${icon("trash", 14)}</button>
      </div>
    </div>
    <span class="mc-emotion">${emotionEmoji(t.emotion)} ${escapeHtml(t.emotion)}</span>
    <p class="mc-touch-task"><b>Nhiệm vụ:</b> ${escapeHtml(t.marketingTask)}</p>
  </article>`;
}

function renderAll() {
  if (!state.loaded) return;
  if (!state.campaigns.length) {
    content.innerHTML = `<div class="mc-state">
      <div class="mc-state-icon" aria-hidden="true">🗺️</div>
      <h3>Chưa có chiến dịch nào để vẽ hành trình</h3>
      <p>Hãy quay lại trang chủ hoặc nhờ giảng viên công bố case study trước khi xây dựng bản đồ hành trình.</p>
      <div class="mc-state-actions"><a class="mc-btn mc-btn-primary" href="${pageUrl("index.html")}">Về trang chủ</a></div>
    </div>`;
    return;
  }
  if (!state.campaigns.some((c) => c.id === state.selectedId)) state.selectedId = state.campaigns[0].id;
  const c = current();
  const listTouches = touchesOf(c.id);
  const coveredStages = STAGES.filter((s) => listTouches.some((t) => t.stage === s.name)).length;
  const emotionCount = new Set(listTouches.map((t) => t.emotion).filter(Boolean)).size;

  const options = state.campaigns
    .map(
      (camp) =>
        `<option value="${camp.id}"${camp.id === c.id ? " selected" : ""}>${escapeHtml(camp.icon || "🚀")} ${escapeHtml(camp.name)} — ${escapeHtml(camp.brand)}</option>`
    )
    .join("");

  content.innerHTML = `
    <div class="mc-journey-toolbar">
      <div class="mc-picker">
        <label for="journeyCampaign">🎯 Chọn chiến dịch</label>
        <select id="journeyCampaign" class="form-control">${options}</select>
      </div>
      <div class="mc-journey-stats">
        <span><b>${listTouches.length}</b> điểm chạm</span>
        <span>·</span>
        <span><b>${coveredStages}/5</b> giai đoạn có dữ liệu</span>
        <span>·</span>
        <span><b>${emotionCount}</b> loại cảm xúc</span>
      </div>
      <a class="mc-btn mc-btn-soft mc-btn-sm" href="${pageUrl("student-campaign-sim.html")}?campaign=${c.id}">← Studio 4P</a>
    </div>
    ${c.createdBy !== user.id ? `<div class="mc-notice mc-notice-info mc-mb-3">
      <span class="mc-notice-icon" aria-hidden="true">ℹ️</span>
      <div class="mc-notice-body"><p><strong>Case study của giảng viên.</strong> Bạn có thể thêm, sửa, xoá điểm chạm để luyện tập; thay đổi chỉ lưu trên trình duyệt của bạn.</p></div>
    </div>` : ""}
    <div class="mc-journey-board" id="journeyBoard">
      ${STAGES.map((s, idx) => stageMarkup(s, idx, listTouches)).join("")}
    </div>
  `;
}

/* ---------- Dialog điểm chạm ---------- */
function setFieldError(input, errEl, message) {
  input.classList.add("is-invalid");
  input.setAttribute("aria-invalid", "true");
  errEl.textContent = message;
  errEl.hidden = false;
}

function clearFieldError(input, errEl) {
  input.classList.remove("is-invalid");
  input.removeAttribute("aria-invalid");
  errEl.textContent = "";
  errEl.hidden = true;
}

function clearTouchErrors() {
  clearFieldError(tStage, errStage);
  clearFieldError(tTouchpoint, errTouchpoint);
  clearFieldError(tEmotion, errEmotion);
  clearFieldError(tTask, errTask);
}

function openTouchDialog(stageIdx, touchId = null) {
  state.editingTouchId = touchId;
  touchForm.reset();
  clearTouchErrors();

  if (touchId != null) {
    const t = state.journeys.find((j) => j.id === touchId);
    if (!t) return;
    const idx = STAGES.findIndex((s) => s.name === t.stage);
    touchDialogTitle.textContent = "Sửa điểm chạm";
    touchSubmit.textContent = "Lưu thay đổi";
    tStage.value = String(idx >= 0 ? idx : 0);
    tTouchpoint.value = t.touchpoint || "";
    tEmotion.value = t.emotion || EMOTION_OPTIONS[0];
    tTask.value = t.marketingTask || "";
  } else {
    touchDialogTitle.textContent = "Thêm điểm chạm";
    touchSubmit.textContent = "Lưu điểm chạm";
    tStage.value = String(stageIdx);
    tEmotion.value = EMOTION_OPTIONS[0];
  }

  if (typeof touchDialog.showModal === "function") touchDialog.showModal();
  else touchDialog.setAttribute("open", "");
  setTimeout(() => tTouchpoint.focus(), 30);
}

function validateTouchForm() {
  let ok = true;
  clearTouchErrors();

  const stageIdx = Number(tStage.value);
  if (!Number.isInteger(stageIdx) || stageIdx < 0 || stageIdx >= STAGES.length) {
    setFieldError(tStage, errStage, "Vui lòng chọn giai đoạn.");
    ok = false;
  }

  const touchpoint = tTouchpoint.value.trim();
  if (!touchpoint) {
    setFieldError(tTouchpoint, errTouchpoint, "Vui lòng nhập điểm chạm.");
    ok = false;
  } else if (touchpoint.length < 2) {
    setFieldError(tTouchpoint, errTouchpoint, "Điểm chạm cần tối thiểu 2 ký tự.");
    ok = false;
  }

  if (!tEmotion.value || !EMOTIONS[tEmotion.value]) {
    setFieldError(tEmotion, errEmotion, "Vui lòng chọn cảm xúc.");
    ok = false;
  }

  const task = tTask.value.trim();
  if (!task) {
    setFieldError(tTask, errTask, "Vui lòng nhập nhiệm vụ marketing.");
    ok = false;
  } else if (task.length < 5) {
    setFieldError(tTask, errTask, "Nhiệm vụ marketing cần tối thiểu 5 ký tự.");
    ok = false;
  }

  if (!ok) {
    const first = touchDialog.querySelector(".is-invalid");
    if (first) first.focus();
  }
  return ok;
}

touchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!validateTouchForm()) return;

  const stageName = STAGES[Number(tStage.value)].name;
  const touchpoint = tTouchpoint.value.trim();
  const emotion = tEmotion.value;
  const marketingTask = tTask.value.trim();
  const campaignId = state.selectedId;

  const prevText = touchSubmit.textContent;
  touchSubmit.disabled = true;
  touchSubmit.textContent = "Đang lưu…";

  try {
    if (state.editingTouchId != null) {
      const existing = state.journeys.find((j) => j.id === state.editingTouchId);
      if (!existing) throw new Error("Không tìm thấy điểm chạm cần sửa.");
      const stageChanged = existing.stage !== stageName;
      const order = stageChanged
        ? nextOrder(campaignId, stageName, existing.id)
        : Number(existing.order) || 1;
      const updated = await update("journeys", existing.id, { stage: stageName, touchpoint, emotion, marketingTask, order });
      const idx = state.journeys.findIndex((j) => j.id === existing.id);
      if (idx >= 0) state.journeys[idx] = updated;
      touchDialog.close();
      renderAll();
      showToast(`Đã cập nhật điểm chạm “${touchpoint}”.`, "success");
    } else {
      const created = await create("journeys", {
        campaignId,
        stage: stageName,
        touchpoint,
        emotion,
        marketingTask,
        order: nextOrder(campaignId, stageName)
      });
      state.journeys.push(created);
      touchDialog.close();
      renderAll();
      showToast(`Đã thêm điểm chạm “${touchpoint}” vào giai đoạn ${stageName}.`, "success");
    }
  } catch (err) {
    showToast(err.message || "Không lưu được điểm chạm.", "danger", "Lỗi lưu dữ liệu");
  } finally {
    touchSubmit.disabled = false;
    touchSubmit.textContent = prevText;
  }
});

touchDialog.querySelectorAll("[data-dialog-close]").forEach((btn) => {
  btn.addEventListener("click", () => touchDialog.close());
});
touchDialog.addEventListener("click", (event) => {
  if (event.target === touchDialog) touchDialog.close();
});

tStage.addEventListener("change", () => clearFieldError(tStage, errStage));
tTouchpoint.addEventListener("input", () => clearFieldError(tTouchpoint, errTouchpoint));
tEmotion.addEventListener("change", () => clearFieldError(tEmotion, errEmotion));
tTask.addEventListener("input", () => clearFieldError(tTask, errTask));

/* ---------- Dialog xoá ---------- */
function openDeleteDialog(touchId) {
  const t = state.journeys.find((j) => j.id === touchId);
  if (!t) return;
  state.deletingTouchId = touchId;
  deleteDialogText.textContent = `Bạn có chắc muốn xoá điểm chạm “${t.touchpoint}” khỏi giai đoạn ${t.stage}? Hành động này không thể hoàn tác.`;
  if (typeof deleteDialog.showModal === "function") deleteDialog.showModal();
  else deleteDialog.setAttribute("open", "");
  setTimeout(() => deleteConfirmBtn.focus(), 30);
}

deleteDialog.querySelectorAll("[data-dialog-close]").forEach((btn) => {
  btn.addEventListener("click", () => deleteDialog.close());
});
deleteDialog.addEventListener("click", (event) => {
  if (event.target === deleteDialog) deleteDialog.close();
});

deleteConfirmBtn.addEventListener("click", async () => {
  const id = state.deletingTouchId;
  if (id == null) return;
  const t = state.journeys.find((j) => j.id === id);
  deleteConfirmBtn.disabled = true;
  try {
    await remove("journeys", id);
    state.journeys = state.journeys.filter((j) => j.id !== id);
    state.deletingTouchId = null;
    deleteDialog.close();
    renderAll();
    showToast(`Đã xoá điểm chạm “${t ? t.touchpoint : ""}”.`, "success");
  } catch (err) {
    showToast(err.message || "Không xoá được điểm chạm.", "danger", "Lỗi dữ liệu");
  } finally {
    deleteConfirmBtn.disabled = false;
  }
});

/* ---------- Sự kiện trong #journeyContent ---------- */
content.addEventListener("change", (event) => {
  const select = event.target.closest("#journeyCampaign");
  if (!select) return;
  state.selectedId = Number(select.value);
  syncUrl();
  renderAll();
});

content.addEventListener("click", (event) => {
  const addBtn = event.target.closest("[data-add-stage]");
  if (addBtn) {
    openTouchDialog(Number(addBtn.dataset.addStage));
    return;
  }
  const editBtn = event.target.closest("[data-edit-touch]");
  if (editBtn) {
    openTouchDialog(Number(tStage.value) || 0, Number(editBtn.dataset.editTouch));
    return;
  }
  const delBtn = event.target.closest("[data-delete-touch]");
  if (delBtn) {
    openDeleteDialog(Number(delBtn.dataset.deleteTouch));
  }
});

/* ---------- Khởi động ---------- */
function renderFatalError() {
  content.innerHTML = `<div class="mc-state">
    <div class="mc-state-icon" aria-hidden="true">📡</div>
    <h3>Chưa tải được dữ liệu hành trình</h3>
    <p>Không thể đọc dữ liệu Customer Journey lúc này. Hãy thử lại sau ít giây.</p>
    <div class="mc-state-actions"><button type="button" class="mc-btn mc-btn-primary" data-retry>Thử lại</button></div>
  </div>`;
  const btn = content.querySelector("[data-retry]");
  if (btn) btn.addEventListener("click", loadJourney);
}

async function loadJourney() {
  if (!user) return;
  try {
    const [campaigns, journeys] = await Promise.all([list("campaigns"), list("journeys")]);
    state.campaigns = campaigns
      .filter((c) => c.isPublic || c.createdBy === user.id)
      .sort((a, b) => a.id - b.id);
    state.journeys = journeys;
    state.loaded = true;

    const urlId = Number(new URLSearchParams(location.search).get("campaign"));
    if (state.campaigns.some((c) => c.id === urlId)) state.selectedId = urlId;
    else if (!state.campaigns.some((c) => c.id === state.selectedId)) state.selectedId = state.campaigns[0]?.id ?? null;

    renderAll();
  } catch (err) {
    state.loaded = false;
    renderFatalError();
    console.error(err);
  }
}

loadJourney();
