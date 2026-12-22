import { initLayout, escapeHtml, formatDate, showToast, debounce, icon, pageUrl } from "../main.js";
import { list, create, update, remove, resetDb } from "../api.js";
import { CAMPAIGN_STATUS, MIN_ANSWER_LENGTH, DEMO_PASSWORD } from "../constants.js";
import {
  adminSubnav,
  barChart,
  confirmDialog,
  errorState,
  groupCount,
  requireAdmin,
  stateBlock,
  tag,
  validateForm,
  CAMPAIGN_TONE
} from "../admin-shared.js";

const user = initLayout({ active: "admin-config", requireAuth: true });
if (!user || !requireAdmin(user)) throw new Error("redirect");

const screen = document.getElementById("configScreen");
const caseHost = document.getElementById("caseTableHost");
const normHost = document.getElementById("normHost");
const systemHost = document.getElementById("systemHost");
const industryFilterHost = document.getElementById("caseIndustryFilter");
const publicFilterHost = document.getElementById("casePublicFilter");
const searchInput = document.getElementById("caseSearch");
const caseDialog = document.getElementById("caseDialog");
const caseForm = document.getElementById("caseForm");
const caseTitle = document.getElementById("caseDialogTitle");
const caseInfo = document.getElementById("caseDialogInfo");
const countCase = document.getElementById("countCase");
const summaryCount = document.getElementById("caseSummaryCount");

const COLLECTIONS = ["users", "courses", "topics", "segments", "campaigns", "mktMixes", "journeys", "exercises", "submissions"];
const SUMMARY_MIN_LENGTH = 20;

const state = {
  db: {},
  query: "",
  industry: "all",
  public: "all",
  editingId: null
};

/* ---------- Tabs ---------- */

const panels = {
  case: document.getElementById("panel-case"),
  norm: document.getElementById("panel-norm"),
  system: document.getElementById("panel-system")
};
const tabs = {
  case: document.getElementById("tab-case"),
  norm: document.getElementById("tab-norm"),
  system: document.getElementById("tab-system")
};

function activateTab(key) {
  Object.entries(panels).forEach(([id, panel]) => {
    const active = id === key;
    panel.hidden = !active;
    tabs[id].setAttribute("aria-selected", String(active));
    tabs[id].classList.toggle("is-active", active);
    tabs[id].tabIndex = active ? 0 : -1;
  });
}

document.getElementById("configTabs").addEventListener("click", (event) => {
  const btn = event.target.closest("[data-mc-tab]");
  if (btn) activateTab(btn.dataset.mcTab);
});

document.getElementById("configTabs").addEventListener("keydown", (event) => {
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  const order = ["case", "norm", "system"];
  const current = order.find((key) => tabs[key].getAttribute("aria-selected") === "true") || "case";
  const next = order[(order.indexOf(current) + (event.key === "ArrowRight" ? 1 : order.length - 1)) % order.length];
  activateTab(next);
  tabs[next].focus();
});

/* ---------- Nạp dữ liệu ---------- */

async function loadAll() {
  const results = await Promise.all(COLLECTIONS.map((c) => list(c)));
  state.db = Object.fromEntries(COLLECTIONS.map((c, i) => [c, results[i]]));
  countCase.textContent = String(state.db.campaigns.length);
}

/* ---------- Kho case study ---------- */

function renderIndustryFilter() {
  const counts = groupCount(state.db.campaigns, (c) => c.industry);
  const items = [{ key: "all", label: "Mọi ngành", value: state.db.campaigns.length }];
  [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .forEach(([key, value]) => items.push({ key, label: key, value }));

  industryFilterHost.innerHTML = items
    .map(
      (item) =>
        `<button type="button" class="mc-chip${state.industry === item.key ? " is-active" : ""}" data-industry="${escapeHtml(item.key)}" aria-pressed="${state.industry === item.key}">
          ${escapeHtml(item.label)} <span class="mc-chip-count">${item.value}</span>
        </button>`
    )
    .join("");
}

function filteredCases() {
  const q = state.query.trim().toLowerCase();
  return state.db.campaigns.filter((c) => {
    if (state.industry !== "all" && c.industry !== state.industry) return false;
    if (state.public === "true" && !c.isPublic) return false;
    if (state.public === "false" && c.isPublic) return false;
    if (!q) return true;
    return [c.name, c.brand, c.industry, c.summary]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(q));
  });
}

function renderCaseTable() {
  const rows = filteredCases();

  if (!rows.length) {
    caseHost.innerHTML = stateBlock({
      icon: state.db.campaigns.length ? "🔍" : "📚",
      title: state.db.campaigns.length ? "Không có case study phù hợp bộ lọc" : "Kho case study đang trống",
      desc: state.db.campaigns.length
        ? "Đổi từ khoá, ngành hoặc trạng thái duyệt để thấy kết quả."
        : "Thêm case study đầu tiên để sinh viên có dữ liệu thực hành mô phỏng 4P.",
      actions: `<button type="button" class="mc-btn mc-btn-primary mc-btn-sm" data-mc-add>+ Thêm case study</button>`,
      tone: "info"
    });
    caseHost.querySelector("[data-mc-add]")?.addEventListener("click", () => openCaseDialog(null));
    return;
  }

  const body = rows
    .map((c) => {
      const segment = state.db.segments.find((s) => s.id === c.segmentId);
      const status = CAMPAIGN_STATUS[c.status] || { label: c.status, theme: "secondary" };
      const hasMix = state.db.mktMixes.some((m) => m.campaignId === c.id);
      const hasJourney = state.db.journeys.some((j) => j.campaignId === c.id);
      return `<tr>
        <th scope="row">
          <div class="mc-user-cell">
            <span class="mc-avatar" aria-hidden="true">${escapeHtml(c.icon || "📚")}</span>
            <span style="min-width:0;">
              <span class="mc-user-cell-name">${escapeHtml(c.name)}</span>
              <span class="mc-user-cell-sub">${escapeHtml(c.brand || "Không rõ thương hiệu")}</span>
            </span>
          </div>
        </th>
        <td>${escapeHtml(c.industry || "—")}</td>
        <td>${escapeHtml(segment ? segment.name : "Chưa gắn phân khúc")}</td>
        <td>${tag(status.label, CAMPAIGN_TONE[c.status] || "neutral")}</td>
        <td>${tag(hasMix && hasJourney ? "Đủ 4P + Journey" : hasMix ? "Thiếu Journey" : "Thiếu Marketing Mix", hasMix && hasJourney ? "success" : "warning")}</td>
        <td>${c.isPublic ? tag("Công khai", "success") : tag("Chờ duyệt", "info")}</td>
        <td>${formatDate(c.updatedAt || c.createdAt)}</td>
        <td class="mc-cell-actions">
          <button type="button" class="mc-icon-btn" data-case-public="${c.id}" aria-label="${c.isPublic ? "Gỡ công khai" : "Duyệt công khai"} ${escapeHtml(c.name)}" title="${c.isPublic ? "Gỡ công khai" : "Duyệt công khai"}">${c.isPublic ? "🌐" : "🔍"}</button>
          <button type="button" class="mc-icon-btn" data-case-edit="${c.id}" aria-label="Sửa ${escapeHtml(c.name)}" title="Sửa">${icon("edit", 15)}</button>
          <button type="button" class="mc-icon-btn is-danger" data-case-delete="${c.id}" aria-label="Xoá ${escapeHtml(c.name)}" title="Xoá">${icon("trash", 15)}</button>
        </td>
      </tr>`;
    })
    .join("");

  caseHost.innerHTML = `
    <p class="mc-result-info">Hiển thị <b>${rows.length}</b> / ${state.db.campaigns.length} case study</p>
    <div class="mc-table-wrap">
      <table class="mc-table">
        <caption class="visually-hidden">Kho case study Marketing dùng cho mô phỏng 4P</caption>
        <thead>
          <tr>
            <th scope="col">Chiến dịch</th>
            <th scope="col">Ngành</th>
            <th scope="col">Phân khúc</th>
            <th scope="col">Trạng thái</th>
            <th scope="col">Độ đầy đủ</th>
            <th scope="col">Duyệt</th>
            <th scope="col">Cập nhật</th>
            <th scope="col"><span class="visually-hidden">Thao tác</span></th>
          </tr>
        </thead>
        <tbody>${body}</tbody>
      </table>
    </div>
  `;
}

function fillCaseDialog(target) {
  state.editingId = target ? target.id : null;
  caseTitle.textContent = target ? `Sửa case study · ${target.name}` : "Thêm case study";
  caseInfo.textContent = target ? `Định danh #${target.id}` : "Case study mới sẽ ở trạng thái bản nháp.";

  document.getElementById("caseName").value = target ? target.name || "" : "";
  document.getElementById("caseBrand").value = target ? target.brand || "" : "";
  document.getElementById("caseIndustry").value = target ? target.industry || "" : "";
  document.getElementById("caseIcon").value = target ? target.icon || "" : "📚";
  document.getElementById("caseStatus").value = target ? target.status || "draft" : "draft";
  document.getElementById("caseSummary").value = target ? target.summary || "" : "";
  document.getElementById("casePublic").checked = target ? Boolean(target.isPublic) : false;

  const segmentSelect = document.getElementById("caseSegment");
  segmentSelect.innerHTML = state.db.segments
    .map((s) => `<option value="${s.id}">${escapeHtml(s.name)}</option>`)
    .join("");
  segmentSelect.value = target && target.segmentId ? String(target.segmentId) : segmentSelect.options[0]?.value || "";

  document.getElementById("industryList").innerHTML = [...groupCount(state.db.campaigns, (c) => c.industry).keys()]
    .map((name) => `<option value="${escapeHtml(name)}"></option>`)
    .join("");

  updateSummaryCount();
  ["caseName", "caseBrand", "caseIndustry", "caseSummary"].forEach((id) => {
    const field = document.getElementById(id);
    field.classList.remove("is-invalid");
    field.removeAttribute("aria-invalid");
    document.getElementById(`${id}-error`)?.remove();
  });

  if (typeof caseDialog.showModal === "function") caseDialog.showModal();
  else caseDialog.setAttribute("open", "");
}

function openCaseDialog(target) {
  fillCaseDialog(target);
}

function closeCaseDialog() {
  if (typeof caseDialog.close === "function") caseDialog.close();
  else caseDialog.removeAttribute("open");
}

function updateSummaryCount() {
  const value = document.getElementById("caseSummary").value.trim();
  summaryCount.textContent = `${value.length} / ${SUMMARY_MIN_LENGTH} ký tự tối thiểu`;
}

async function handleCaseSubmit(event) {
  event.preventDefault();
  const ok = validateForm(caseForm, {
    caseName: { required: true, minLength: 3 },
    caseBrand: { required: true, minLength: 2 },
    caseIndustry: { required: true, minLength: 2 },
    caseSummary: { required: true, minLength: 20 }
  });
  if (!ok) return;

  const payload = {
    name: document.getElementById("caseName").value.trim(),
    brand: document.getElementById("caseBrand").value.trim(),
    industry: document.getElementById("caseIndustry").value.trim(),
    icon: document.getElementById("caseIcon").value.trim() || "📚",
    color: "amber",
    segmentId: Number(document.getElementById("caseSegment").value) || null,
    status: document.getElementById("caseStatus").value,
    isPublic: document.getElementById("casePublic").checked,
    summary: document.getElementById("caseSummary").value.trim()
  };

  const saveBtn = document.getElementById("caseDialogSave");
  saveBtn.disabled = true;
  saveBtn.textContent = "Đang lưu…";

  try {
    if (state.editingId) {
      await update("campaigns", state.editingId, payload);
      showToast(`Đã cập nhật case study “${payload.name}”.`, "success", "Thành công");
    } else {
      await create("campaigns", { ...payload, createdBy: user.id });
      showToast(`Đã thêm case study “${payload.name}”.`, "success", "Thành công");
    }
    closeCaseDialog();
    await reload();
  } catch (error) {
    showToast(error.message, "danger", "Không lưu được");
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Lưu case study";
  }
}

async function togglePublic(target) {
  const next = !target.isPublic;
  try {
    await update("campaigns", target.id, { isPublic: next });
    showToast(
      next ? `“${target.name}” đã được công khai ra trang khách.` : `“${target.name}” đã bị gỡ khỏi trang khách.`,
      next ? "success" : "warning",
      next ? "Duyệt thành công" : "Đã gỡ công khai"
    );
    await reload();
  } catch (error) {
    showToast(error.message, "danger", "Thao tác thất bại");
  }
}

async function deleteCase(target) {
  const linkedExercises = state.db.exercises.filter((e) => e.campaignId === target.id).length;
  const ok = await confirmDialog({
    title: `Xoá case study “${target.name}”?`,
    message: linkedExercises
      ? `Case study này đang được ${linkedExercises} bài tập tham chiếu. Xoá sẽ làm các bài tập đó mất ngữ cảnh thực hành.`
      : "Hành động này không thể hoàn tác.",
    confirmText: "Xoá case study",
    danger: true
  });
  if (!ok) return;
  try {
    await remove("campaigns", target.id);
    showToast(`Đã xoá “${target.name}”.`, "success", "Hoàn tất");
    await reload();
  } catch (error) {
    showToast(error.message, "danger", "Không xoá được");
  }
}

/* ---------- Chuẩn hoá dữ liệu ---------- */

function integrityChecks() {
  const db = state.db;
  return [
    {
      label: "Người dùng thiếu trường trạng thái",
      detail: "Seed gốc không có `status`; hệ thống mặc định là đang hoạt động.",
      count: db.users.filter((u) => !u.status).length,
      tone: "info",
      fixable: true,
      fix: async () => {
        const targets = db.users.filter((u) => !u.status);
        await Promise.all(targets.map((u) => update("users", u.id, { status: "active" })));
        return targets.length;
      }
    },
    {
      label: "Chiến dịch thiếu phân khúc hợp lệ",
      detail: "segmentId rỗng hoặc trỏ tới phân khúc không tồn tại.",
      count: db.campaigns.filter((c) => !c.segmentId || !db.segments.some((s) => s.id === c.segmentId)).length,
      tone: "warning",
      fixable: false
    },
    {
      label: "Chiến dịch thiếu bộ Marketing Mix 4P",
      detail: "Không có bản ghi mktMixes tương ứng nên không thể mô phỏng.",
      count: db.campaigns.filter((c) => !db.mktMixes.some((m) => m.campaignId === c.id)).length,
      tone: "warning",
      fixable: false
    },
    {
      label: "Chiến dịch thiếu hành trình khách hàng",
      detail: "Không có điểm chạm journeys nào gắn với chiến dịch.",
      count: db.campaigns.filter((c) => !db.journeys.some((j) => j.campaignId === c.id)).length,
      tone: "info",
      fixable: false
    },
    {
      label: "Bài tập thiếu hạn nộp",
      detail: "dueDate rỗng khiến sinh viên không thấy thời gian còn lại.",
      count: db.exercises.filter((e) => !e.dueDate).length,
      tone: "warning",
      fixable: false
    },
    {
      label: "Bài nộp mồ côi",
      detail: "submissions trỏ tới exerciseId hoặc studentId không tồn tại.",
      count: db.submissions.filter(
        (s) => !db.exercises.some((e) => e.id === s.exerciseId) || !db.users.some((u) => u.id === s.studentId)
      ).length,
      tone: "danger",
      fixable: false
    },
    {
      label: "Email trùng lặp",
      detail: "Hai tài khoản dùng chung một địa chỉ email sẽ gây xung đột đăng nhập.",
      count: (() => {
        const seen = new Set();
        return db.users.filter((u) => {
          const key = String(u.email || "").toLowerCase();
          if (seen.has(key)) return true;
          seen.add(key);
          return false;
        }).length;
      })(),
      tone: "danger",
      fixable: false
    }
  ];
}

function renderNorm() {
  const db = state.db;
  const checks = integrityChecks();
  const totalIssues = checks.reduce((sum, c) => sum + c.count, 0);

  const collectionRows = COLLECTIONS.map((name) => ({
    label: name,
    value: db[name].length,
    tone: db[name].length ? "primary" : "warning"
  }));

  normHost.innerHTML = `
    <div class="mc-admin-grid mc-admin-grid--wide">
      <div>
        <h2 class="mc-panel-title">Kết quả rà soát chuẩn hoá</h2>
        <p class="mc-panel-sub">${totalIssues ? `Phát hiện ${totalIssues} điểm cần xử lý` : "Toàn bộ dữ liệu đã đạt chuẩn"}</p>
        ${checks
          .map(
            (c, index) => `<div class="mc-queue-item" style="margin-bottom:.6rem;">
              <span class="mc-queue-icon mc-tone-${c.count ? c.tone : "success"}" aria-hidden="true">${c.count ? "!" : "✓"}</span>
              <div class="mc-queue-body">
                <p class="mc-queue-title">${escapeHtml(c.label)} <b>(${c.count})</b></p>
                <p class="mc-queue-sub">${escapeHtml(c.detail)}</p>
              </div>
              ${
                c.fixable && c.count
                  ? `<button type="button" class="mc-btn mc-btn-soft mc-btn-sm" data-fix="${index}">Chuẩn hoá</button>`
                  : c.count
                    ? `<span class="mc-tag mc-tag-neutral">Cần xử lý thủ công</span>`
                    : `<span class="mc-tag mc-tone-success">Đạt</span>`
              }
            </div>`
          )
          .join("")}
      </div>
      <div>
        <h2 class="mc-panel-title">Số bản ghi mỗi nhóm dữ liệu</h2>
        <p class="mc-panel-sub">Kho <code>marcompass_db_v1</code> trong localStorage</p>
        ${barChart(collectionRows)}
      </div>
    </div>
  `;

  normHost.querySelectorAll("[data-fix]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const check = checks[Number(btn.dataset.fix)];
      btn.disabled = true;
      btn.textContent = "Đang xử lý…";
      try {
        const affected = await check.fix();
        showToast(`Đã chuẩn hoá ${affected} bản ghi.`, "success", "Hoàn tất");
        await reload();
      } catch (error) {
        showToast(error.message, "danger", "Chuẩn hoá thất bại");
        btn.disabled = false;
        btn.textContent = "Chuẩn hoá";
      }
    });
  });
}

/* ---------- Cấu hình hệ thống ---------- */

function renderSystem() {
  const db = state.db;
  const totalRecords = COLLECTIONS.reduce((sum, name) => sum + db[name].length, 0);
  const storageBytes = new Blob([JSON.stringify(db)]).size;

  systemHost.innerHTML = `
    <div class="mc-admin-grid">
      <div>
        <h2 class="mc-panel-title">Tham số nền tảng</h2>
        <p class="mc-panel-sub">Các giá trị dùng chung lấy từ <code>js/constants.js</code></p>
        <div class="mc-switch-row">
          <div><strong>Độ dài câu trả lời tối thiểu</strong><p>Áp dụng cho bài tập 4 nhánh của sinh viên.</p></div>
          <span class="mc-tag">${MIN_ANSWER_LENGTH} ký tự</span>
        </div>
        <div class="mc-switch-row">
          <div><strong>Mật khẩu tài khoản mẫu</strong><p>Dùng cho toàn bộ dữ liệu seed khi demo.</p></div>
          <span class="mc-tag mc-tag-neutral">${DEMO_PASSWORD.replace(/./g, "•")}</span>
        </div>
        <div class="mc-switch-row">
          <div><strong>Phiên đăng nhập hiện tại</strong><p>${escapeHtml(user.name)} · ${escapeHtml(user.email)}</p></div>
          <span class="mc-tag mc-tone-danger">Quản trị viên</span>
        </div>
      </div>
      <div>
        <h2 class="mc-panel-title">Kho dữ liệu</h2>
        <p class="mc-panel-sub">Toàn bộ hệ thống chạy trên mock API, không có backend thật.</p>
        <ul class="mc-check-list mc-check-list--stack">
          <li class="is-done"><span class="mc-check-mark" aria-hidden="true">✓</span><span>Tổng bản ghi</span><b style="margin-left:auto;">${totalRecords}</b></li>
          <li class="is-done"><span class="mc-check-mark" aria-hidden="true">✓</span><span>Nhóm dữ liệu</span><b style="margin-left:auto;">${COLLECTIONS.length}</b></li>
          <li class="is-done"><span class="mc-check-mark" aria-hidden="true">✓</span><span>Dung lượng chiếm dụng</span><b style="margin-left:auto;">${(storageBytes / 1024).toFixed(1)} KB</b></li>
          <li class="is-done"><span class="mc-check-mark" aria-hidden="true">✓</span><span>Độ trễ mô phỏng</span><b style="margin-left:auto;">160–260 ms</b></li>
        </ul>
        <div class="d-flex gap-2 flex-wrap mc-mt-3">
          <button type="button" class="mc-btn mc-btn-outline mc-btn-sm" id="btnExportAll">${icon("check", 14)}<span>Xuất toàn bộ JSON</span></button>
          <button type="button" class="mc-btn mc-btn-danger-soft mc-btn-sm" id="btnResetDb">Khôi phục dữ liệu gốc</button>
        </div>
        <div class="mc-notice mc-notice-info mc-mt-3">
          <span class="mc-notice-icon" aria-hidden="true">ℹ️</span>
          <div class="mc-notice-body">
            “Khôi phục dữ liệu gốc” gọi <code>resetDb()</code> trong <code>js/api.js</code>, xoá mọi thay đổi
            đã tạo trong phiên demo và nạp lại <code>assets/data/seed.js</code>.
            <a class="mc-link-more" href="${pageUrl("admin-dashboard.html")}">Về trang giám sát →</a>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById("btnExportAll").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "marcompass-db-export.json";
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Đã xuất ${totalRecords} bản ghi.`, "success", "Xuất JSON");
  });

  document.getElementById("btnResetDb").addEventListener("click", async () => {
    const ok = await confirmDialog({
      title: "Khôi phục dữ liệu gốc?",
      message: "Mọi người dùng, case study và bài nộp đã tạo trong phiên này sẽ bị xoá. Trang sẽ tải lại ngay sau đó.",
      confirmText: "Khôi phục và tải lại",
      danger: true
    });
    if (!ok) return;
    resetDb();
    showToast("Đã khôi phục dữ liệu gốc.", "success", "Hoàn tất");
    setTimeout(() => location.reload(), 700);
  });
}

/* ---------- Vòng nạp / vẽ ---------- */

async function reload() {
  try {
    await loadAll();
    renderIndustryFilter();
    renderCaseTable();
    renderNorm();
    renderSystem();
  } catch (error) {
    caseHost.innerHTML = errorState(error.message, "btnRetryCase");
    document.getElementById("btnRetryCase")?.addEventListener("click", reload);
    normHost.innerHTML = "";
    systemHost.innerHTML = "";
  }
}

/* ---------- Sự kiện ---------- */

screen.insertAdjacentHTML("afterbegin", adminSubnav("admin-config"));

industryFilterHost.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-industry]");
  if (!btn) return;
  state.industry = btn.dataset.industry;
  renderIndustryFilter();
  renderCaseTable();
});

publicFilterHost.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-public]");
  if (!btn) return;
  state.public = btn.dataset.public;
  publicFilterHost.querySelectorAll("[data-public]").forEach((chip) => {
    const active = chip === btn;
    chip.classList.toggle("is-active", active);
    chip.setAttribute("aria-pressed", String(active));
  });
  renderCaseTable();
});

searchInput.addEventListener(
  "input",
  debounce(() => {
    state.query = searchInput.value;
    renderCaseTable();
  }, 220)
);

caseHost.addEventListener("click", (event) => {
  const publicBtn = event.target.closest("[data-case-public]");
  if (publicBtn) {
    togglePublic(state.db.campaigns.find((c) => c.id === Number(publicBtn.dataset.casePublic)));
    return;
  }
  const editBtn = event.target.closest("[data-case-edit]");
  if (editBtn) {
    fillCaseDialog(state.db.campaigns.find((c) => c.id === Number(editBtn.dataset.caseEdit)));
    return;
  }
  const deleteBtn = event.target.closest("[data-case-delete]");
  if (deleteBtn) {
    deleteCase(state.db.campaigns.find((c) => c.id === Number(deleteBtn.dataset.caseDelete)));
  }
});

document.getElementById("btnAddCase").addEventListener("click", () => fillCaseDialog(null));
document.getElementById("caseDialogClose").addEventListener("click", closeCaseDialog);
document.getElementById("caseDialogCancel").addEventListener("click", closeCaseDialog);
document.getElementById("caseSummary").addEventListener("input", updateSummaryCount);
caseForm.addEventListener("submit", handleCaseSubmit);

document.getElementById("btnExportDb").addEventListener("click", () => {
  activateTab("system");
  document.getElementById("btnExportAll")?.click();
});

activateTab("case");
reload();
