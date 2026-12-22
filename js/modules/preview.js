import { list } from "../api.js";
import { initLayout, escapeHtml, pageUrl, icon } from "../main.js";
import { P_GUIDES, P_KEYS, STAGES, CAMPAIGN_STATUS, emotionEmoji } from "../constants.js";

const user = initLayout({ active: "preview" });

const select = document.getElementById("campaignSelect");
const pickerHint = document.getElementById("pickerHint");
const content = document.getElementById("previewContent");
const loginUrl = `${pageUrl("login.html")}?redirect=${encodeURIComponent("student-campaign-sim.html")}`;

const state = {
  campaigns: [],
  mixes: [],
  journeys: [],
  segments: [],
  selectedId: null
};

function renderNotice() {
  return `<div class="mc-notice mc-notice-info mc-mb-3">
    <span class="mc-notice-icon" aria-hidden="true">👀</span>
    <div class="mc-notice-body">
      <p><strong>Chế độ khách — chỉ xem.</strong> Bạn không thể chỉnh sửa nội dung ở đây. Đăng nhập để tự tay viết 4P, lưu nháp và hoàn thành chiến dịch của riêng bạn.</p>
    </div>
    ${user ? "" : `<a class="mc-btn mc-btn-sm mc-btn-primary mc-notice-action" href="${loginUrl}">Đăng nhập để thực hành</a>`}
  </div>`;
}

function renderJourney(campaign) {
  return STAGES.map((stage, idx) => {
    const entries = state.journeys
      .filter((j) => j.campaignId === campaign.id && j.stage === stage.name)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    const first = entries[0];
    let body = `<p class="mc-mini-empty">Chưa có điểm chạm cho giai đoạn này.</p>`;
    if (first) {
      body = `<p class="mc-mini-touch">${escapeHtml(first.touchpoint)}</p>
        <span class="mc-emotion"><span aria-hidden="true">${emotionEmoji(first.emotion)}</span>${escapeHtml(first.emotion)}</span>
        ${first.marketingTask ? `<p class="mc-mini-task"><b>Nhiệm vụ:</b> ${escapeHtml(first.marketingTask)}</p>` : ""}
        ${entries.length > 1 ? `<p class="mc-mini-task">+${entries.length - 1} điểm chạm khác</p>` : ""}`;
    }
    return `<article class="mc-mini-stage" style="--stage-color: ${stage.color};">
      <div class="mc-mini-stage-head">
        <span class="mc-stage-dot" aria-hidden="true">${stage.icon}</span>
        <span>${idx + 1}. ${stage.name}</span>
      </div>
      ${body}
    </article>`;
  }).join("");
}

function renderContent() {
  const c = state.campaigns.find((item) => item.id === state.selectedId);
  if (!c) {
    content.innerHTML = `<div class="mc-state">
      <div class="mc-state-icon" aria-hidden="true">🧭</div>
      <h3>Chưa có chiến dịch công khai</h3>
      <p>Giảng viên chưa chia sẻ chiến dịch nào cho khách xem trước. Hãy quay lại bộ thư viện case study.</p>
      <div class="mc-state-actions"><a class="mc-btn mc-btn-primary" href="${pageUrl("visitor-campaign-gallery.html")}">Xem bộ thư viện</a></div>
    </div>`;
    return;
  }

  const status = CAMPAIGN_STATUS[c.status] || { label: c.status, theme: "secondary" };
  const seg = state.segments.find((s) => s.id === c.segmentId);
  const mix = state.mixes.find((m) => m.campaignId === c.id) || {};
  const filled = P_KEYS.filter((key) => String(mix[key] || "").trim()).length;

  const pCards = P_KEYS.map((key) => {
    const guide = P_GUIDES[key];
    const text = String(mix[key] || "").trim();
    return `<article class="mc-p-card mc-p-${key}">
      <div class="mc-p-card-head">
        <span class="mc-p-card-icon" aria-hidden="true">${guide.icon}</span>
        <div>
          <span class="mc-p-card-en">${guide.en}</span>
          <h3>${guide.name}</h3>
        </div>
      </div>
      <p class="mc-p-role">${guide.desc}</p>
      <p class="mc-p-content${text ? "" : " is-empty"}">${text ? escapeHtml(text) : `Chiến dịch này chưa cập nhật nội dung cho nhánh ${guide.name}.`}</p>
    </article>`;
  }).join("");

  content.innerHTML = `
    ${renderNotice()}

    <div class="mc-banner mc-cover-${escapeHtml(c.color || "indigo")}">
      <span class="mc-banner-emoji" aria-hidden="true">${escapeHtml(c.icon || "🧭")}</span>
      <div class="mc-banner-body">
        <h2>${escapeHtml(c.name)}</h2>
        <p class="mc-banner-industry">${escapeHtml(c.brand)} · ${escapeHtml(c.industry)}</p>
        <p class="mc-banner-desc">${escapeHtml(c.summary)}</p>
        <div class="mc-banner-meta">
          <span class="mc-banner-chip">🎯 ${seg ? `${escapeHtml(seg.emoji)} ${escapeHtml(seg.name)} (${seg.share}%)` : "Chưa gắn phân khúc"}</span>
          <span class="mc-banner-chip">📌 ${status.label}</span>
          <span class="mc-banner-chip">🧩 ${filled}/4 nhánh 4P đã có nội dung</span>
        </div>
      </div>
    </div>

    <div class="mc-section-head mc-mt-4 mc-mb-3">
      <span class="mc-eyebrow">Chiến lược 4P</span>
      <h2 class="mc-section-title">Bốn nhánh chiến lược của ${escapeHtml(c.name)}</h2>
      <p class="mc-section-desc">Mỗi nhánh nêu rõ vai trò trong Marketing mix và cách thương hiệu triển khai trên thực tế.</p>
    </div>
    <div class="mc-p-grid">${pCards}</div>

    <div class="mc-section-head mc-mt-5 mc-mb-3">
      <span class="mc-eyebrow">Customer Journey</span>
      <h2 class="mc-section-title">Hành trình khách hàng qua 5 giai đoạn</h2>
      <p class="mc-section-desc">Từ lúc khách hàng lần đầu biết đến thương hiệu cho tới khi trở thành khách hàng trung thành.</p>
    </div>
    <div class="mc-mini-journey">${renderJourney(c)}</div>

    <div class="mc-cta-band mc-mt-5">
      <div>
        <h2>Sẵn sàng tự tay xây chiến dịch 4P?</h2>
        <p>Mở Studio 4P để điền từng nhánh theo hướng dẫn, lưu nháp và hoàn thành chiến dịch của riêng bạn.</p>
      </div>
      <div class="mc-cta-actions">
        ${
          user
            ? `<a class="mc-btn mc-btn-light mc-btn-lg" href="${pageUrl("student-campaign-sim.html")}">Vào Studio 4P ${icon("arrow-right", 16)}</a>`
            : `<a class="mc-btn mc-btn-light mc-btn-lg" href="${loginUrl}">Đăng nhập &amp; thực hành</a>`
        }
        <a class="mc-btn mc-btn-ghost mc-btn-lg" href="${pageUrl("visitor-campaign-gallery.html")}">Xem tất cả case study</a>
      </div>
    </div>
  `;
}

function syncUrl() {
  const url = new URL(location.href);
  if (state.selectedId) url.searchParams.set("campaign", String(state.selectedId));
  else url.searchParams.delete("campaign");
  history.replaceState(null, "", url);
}

function populateSelect() {
  select.innerHTML = state.campaigns
    .map(
      (c) =>
        `<option value="${c.id}">${escapeHtml(c.icon || "")} ${escapeHtml(c.name)} — ${escapeHtml(c.industry)}</option>`
    )
    .join("");
  select.disabled = !state.campaigns.length;
  if (state.selectedId) select.value = String(state.selectedId);
  pickerHint.textContent = `${state.campaigns.length} chiến dịch công khai`;
}

select.addEventListener("change", () => {
  state.selectedId = Number(select.value);
  syncUrl();
  renderContent();
});

function renderFatalError() {
  select.innerHTML = `<option>Không tải được dữ liệu</option>`;
  select.disabled = true;
  pickerHint.textContent = "";
  content.innerHTML = `<div class="mc-state">
    <div class="mc-state-icon" aria-hidden="true">📡</div>
    <h3>Chưa tải được dữ liệu</h3>
    <p>Không thể đọc dữ liệu chiến dịch lúc này. Hãy thử lại sau ít giây.</p>
    <div class="mc-state-actions"><button type="button" class="mc-btn mc-btn-primary" data-retry>Thử lại</button></div>
  </div>`;
  const btn = content.querySelector("[data-retry]");
  if (btn) btn.addEventListener("click", loadPreview);
}

async function loadPreview() {
  try {
    const [campaigns, mixes, journeys, segments] = await Promise.all([
      list("campaigns"),
      list("mktMixes"),
      list("journeys"),
      list("segments")
    ]);
    state.campaigns = campaigns.filter((c) => c.isPublic).sort((a, b) => a.id - b.id);
    state.mixes = mixes;
    state.journeys = journeys;
    state.segments = segments;

    const requested = Number(new URLSearchParams(location.search).get("campaign"));
    const found = state.campaigns.find((c) => c.id === requested);
    state.selectedId = found ? found.id : state.campaigns[0] ? state.campaigns[0].id : null;

    populateSelect();
    renderContent();
  } catch (err) {
    renderFatalError();
    console.error(err);
  }
}

loadPreview();
