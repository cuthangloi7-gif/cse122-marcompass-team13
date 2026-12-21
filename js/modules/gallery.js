import { list } from "../api.js";
import { initLayout, escapeHtml, pageUrl, debounce, icon, qsa } from "../main.js";
import { CAMPAIGN_STATUS, P_GUIDES, P_KEYS } from "../constants.js";

initLayout({ active: "gallery" });

const ALL = "Tất cả";
const grid = document.getElementById("galleryGrid");
const chipsHost = document.getElementById("industryChips");
const infoHost = document.getElementById("galleryInfo");
const searchInput = document.getElementById("gallerySearch");

const state = {
  campaigns: [],
  mixes: [],
  segments: [],
  industry: ALL,
  query: "",
  loaded: false
};

function norm(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

function mixOf(campaignId) {
  return state.mixes.find((m) => m.campaignId === campaignId) || null;
}

function segmentOf(segmentId) {
  return state.segments.find((s) => s.id === segmentId) || null;
}

function cardMarkup(c) {
  const status = CAMPAIGN_STATUS[c.status] || { label: c.status, theme: "secondary" };
  const seg = segmentOf(c.segmentId);
  const mix = mixOf(c.id) || {};
  const name = escapeHtml(c.name);

  const pItems = P_KEYS.map((key) => {
    const guide = P_GUIDES[key];
    const text = String(mix[key] || "").trim();
    return `<li class="mc-p-item mc-p-${key}">
      <span class="mc-p-badge" aria-hidden="true">${guide.icon}</span>
      <div>
        <div class="mc-p-label">${guide.name} <span>${guide.en}</span></div>
        <p class="mc-p-text${text ? "" : " is-empty"}">${text ? escapeHtml(text) : "Chưa cập nhật nội dung cho nhánh này."}</p>
      </div>
    </li>`;
  }).join("");

  return `<article class="mc-flip" data-id="${c.id}">
    <div class="mc-flip-inner">
      <div class="mc-flip-face mc-flip-front">
        <div class="mc-campaign-cover mc-cover-${escapeHtml(c.color || "indigo")}">
          <span class="mc-cover-emoji" aria-hidden="true">${escapeHtml(c.icon || "🧭")}</span>
          <span class="mc-cover-tag">${escapeHtml(c.industry)}</span>
        </div>
        <div class="mc-flip-front-body">
          <div class="d-flex align-items-center flex-wrap" style="gap: 0.45rem;">
            <span class="badge badge-subtle theme-${status.theme}">${status.label}</span>
            <span class="mc-campaign-brand">${seg ? `${escapeHtml(seg.emoji)} ${escapeHtml(seg.name)}` : "Chưa gắn phân khúc"}</span>
          </div>
          <h3 class="mc-campaign-name">${name}</h3>
          <div class="mc-campaign-brand">${escapeHtml(c.brand)}</div>
          <p class="mc-campaign-summary">${escapeHtml(c.summary)}</p>
          <button type="button" class="mc-btn mc-btn-soft mc-flip-btn" data-flip aria-pressed="false" aria-label="Lật thẻ xem chiến lược 4P của ${name}">
            <span>Xem chiến lược 4P</span>
            <span aria-hidden="true">🔄</span>
          </button>
        </div>
      </div>

      <div class="mc-flip-face mc-flip-back" inert>
        <div class="mc-flip-back-head">
          <h3 class="mc-flip-back-title">${escapeHtml(c.icon || "🧭")} ${name}<small>${escapeHtml(c.brand)} · ${escapeHtml(c.industry)}</small></h3>
          <button type="button" class="mc-btn mc-btn-sm mc-btn-outline" data-flip aria-pressed="true" aria-label="Lật lại mặt trước của thẻ ${name}">↩ Lật lại</button>
        </div>
        <ul class="mc-p-list">${pItems}</ul>
        <div class="mc-flip-back-foot">
          <a class="mc-link-more" href="${pageUrl("visitor-sim-preview.html")}?campaign=${c.id}">Xem mô phỏng đầy đủ ${icon("arrow-right", 14)}</a>
        </div>
      </div>
    </div>
  </article>`;
}

function renderChips() {
  const industries = [];
  state.campaigns.forEach((c) => {
    if (!industries.includes(c.industry)) industries.push(c.industry);
  });
  const counts = { [ALL]: state.campaigns.length };
  industries.forEach((ind) => {
    counts[ind] = state.campaigns.filter((c) => c.industry === ind).length;
  });
  if (state.industry !== ALL && !industries.includes(state.industry)) state.industry = ALL;

  chipsHost.innerHTML = [ALL, ...industries]
    .map((ind) => {
      const active = ind === state.industry;
      return `<button type="button" class="mc-chip${active ? " is-active" : ""}" data-industry="${escapeHtml(ind)}" aria-pressed="${active}">
        ${escapeHtml(ind)} <span class="mc-chip-count">${counts[ind]}</span>
      </button>`;
    })
    .join("");
}

function applyFilters() {
  const q = norm(state.query);
  return state.campaigns.filter((c) => {
    if (state.industry !== ALL && c.industry !== state.industry) return false;
    if (!q) return true;
    const seg = segmentOf(c.segmentId);
    const haystack = norm([c.name, c.brand, c.industry, c.summary, seg ? seg.name : ""].join(" "));
    return haystack.includes(q);
  });
}

function renderGrid() {
  const filtered = applyFilters();

  let info = `Hiển thị <b>${filtered.length}</b> / ${state.campaigns.length} chiến dịch công khai`;
  if (state.industry !== ALL) info += ` · Ngành: <b>${escapeHtml(state.industry)}</b>`;
  if (state.query.trim()) info += ` · Từ khoá: “<b>${escapeHtml(state.query.trim())}</b>”`;
  infoHost.innerHTML = info;

  if (!filtered.length) {
    grid.innerHTML = `<div class="mc-state" style="grid-column: 1 / -1;">
      <div class="mc-state-icon" aria-hidden="true">🔍</div>
      <h3>Không tìm thấy case study phù hợp</h3>
      <p>Thử chọn ngành hàng khác hoặc xoá từ khoá tìm kiếm để xem toàn bộ bộ thư viện.</p>
      <div class="mc-state-actions">
        <button type="button" class="mc-btn mc-btn-primary" data-clear-filters>Xoá bộ lọc</button>
      </div>
    </div>`;
    return;
  }

  grid.innerHTML = filtered.map(cardMarkup).join("");
}

function setFlipped(card, flipped, moveFocus = true) {
  card.classList.toggle("is-flipped", flipped);
  const front = card.querySelector(".mc-flip-front");
  const back = card.querySelector(".mc-flip-back");
  front.inert = flipped;
  back.inert = !flipped;
  qsa("[data-flip]", card).forEach((btn) => btn.setAttribute("aria-pressed", String(flipped)));
  if (moveFocus) {
    const target = (flipped ? back : front).querySelector("[data-flip]");
    if (target) target.focus({ preventScroll: true });
  }
}

chipsHost.addEventListener("click", (event) => {
  const chip = event.target.closest(".mc-chip");
  if (!chip || !state.loaded) return;
  state.industry = chip.dataset.industry;
  renderChips();
  renderGrid();
});

searchInput.addEventListener(
  "input",
  debounce(() => {
    if (!state.loaded) return;
    state.query = searchInput.value;
    renderGrid();
  }, 180)
);

grid.addEventListener("click", (event) => {
  const flipBtn = event.target.closest("[data-flip]");
  if (flipBtn) {
    const card = flipBtn.closest(".mc-flip");
    if (card) setFlipped(card, !card.classList.contains("is-flipped"));
    return;
  }
  const clearBtn = event.target.closest("[data-clear-filters]");
  if (clearBtn) {
    state.industry = ALL;
    state.query = "";
    searchInput.value = "";
    renderChips();
    renderGrid();
    searchInput.focus();
  }
});

function renderFatalError() {
  chipsHost.innerHTML = "";
  infoHost.textContent = "Không tải được dữ liệu case study.";
  grid.innerHTML = `<div class="mc-state" style="grid-column: 1 / -1;">
    <div class="mc-state-icon" aria-hidden="true">📡</div>
    <h3>Chưa tải được dữ liệu</h3>
    <p>Không thể đọc danh sách case study lúc này. Hãy thử lại sau ít giây.</p>
    <div class="mc-state-actions"><button type="button" class="mc-btn mc-btn-primary" data-retry>Thử lại</button></div>
  </div>`;
  const btn = grid.querySelector("[data-retry]");
  if (btn) btn.addEventListener("click", loadGallery);
}

async function loadGallery() {
  try {
    const [campaigns, mixes, segments] = await Promise.all([list("campaigns"), list("mktMixes"), list("segments")]);
    state.campaigns = campaigns.filter((c) => c.isPublic);
    state.mixes = mixes;
    state.segments = segments;
    state.loaded = true;
    renderChips();
    renderGrid();
  } catch (err) {
    state.loaded = false;
    renderFatalError();
    console.error(err);
  }
}

loadGallery();
