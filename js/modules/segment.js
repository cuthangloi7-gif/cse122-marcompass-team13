import { list } from "../api.js";
import { initLayout, pageUrl, escapeHtml } from "../main.js";

initLayout({ active: "segment", requireAuth: true });

const content = document.getElementById("segmentContent");

const VB_W = 600;
const VB_H = 440;
const PLOT = { left: 60, right: 560, top: 30, bottom: 350 };

const state = {
  segments: [],
  campaigns: [],
  geo: new Map(),
  selectedId: null,
  loaded: false
};

/* ---------- Toạ độ bong bóng ---------- */
function rawBubbleGeo(seg) {
  return {
    cx: PLOT.left + seg.x * (PLOT.right - PLOT.left),
    cy: PLOT.bottom - seg.y * (PLOT.bottom - PLOT.top),
    r: 24 + seg.share * 1.15
  };
}

/* Đẩy nhẹ các bong bóng sát/chồng nhau ra xa để viền không dính vào nhau */
const BUBBLE_GAP = 4;

function resolveBubbleGeo(segments) {
  const list = segments.map((seg) => rawBubbleGeo(seg));
  for (let pass = 0; pass < 8; pass += 1) {
    let moved = false;
    for (let i = 0; i < list.length; i += 1) {
      for (let j = i + 1; j < list.length; j += 1) {
        const a = list[i];
        const b = list[j];
        const dx = b.cx - a.cx;
        const dy = b.cy - a.cy;
        const dist = Math.hypot(dx, dy) || 0.01;
        const min = a.r + b.r + BUBBLE_GAP;
        if (dist < min) {
          const push = (min - dist) / 2;
          const ux = dx / dist;
          const uy = dy / dist;
          a.cx -= ux * push;
          a.cy -= uy * push;
          b.cx += ux * push;
          b.cy += uy * push;
          moved = true;
        }
      }
    }
    if (!moved) break;
  }
  list.forEach((g) => {
    g.cx = Math.min(VB_W - g.r - 8, Math.max(g.r + 8, g.cx));
    g.cy = Math.min(PLOT.bottom - 6, Math.max(g.r + 8, g.cy));
  });
  return new Map(segments.map((seg, idx) => [seg.id, list[idx]]));
}

function bubbleGeo(seg) {
  return state.geo.get(seg.id) || rawBubbleGeo(seg);
}

function splitName(name) {
  const words = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [name];
  const mid = Math.max(1, Math.floor(words.length / 2));
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

/* Đặt nhãn tên bong bóng ở vị trí ít đè lên bong bóng/nhãn khác nhất */
const LABEL_CHAR_W = 6.4;
const LABEL_LINE_H = 14;

function placeLabels() {
  const geo = new Map(state.segments.map((s) => [s.id, bubbleGeo(s)]));
  const order = [...state.segments].sort((a, b) => b.share - a.share);
  const placed = [];
  const result = new Map();

  order.forEach((seg) => {
    const { cx, cy, r } = geo.get(seg.id);
    const lines = splitName(seg.name);
    const w = Math.max(...lines.map((l) => l.length)) * LABEL_CHAR_W + 4;
    const h = lines.length * LABEL_LINE_H;
    const candidates = [
      { ax: cx, top: cy + r + 7 },
      { ax: cx, top: cy - r - 7 - h },
      { ax: cx + r + 8 + w / 2, top: cy - h / 2 },
      { ax: cx - r - 8 - w / 2, top: cy - h / 2 }
    ];

    let best = null;
    candidates.forEach((cand, idx) => {
      const rect = { x0: cand.ax - w / 2, x1: cand.ax + w / 2, y0: cand.top, y1: cand.top + h };
      let score = idx * 0.5;
      if (rect.x0 < 2) score += (2 - rect.x0) * 10;
      if (rect.x1 > VB_W - 2) score += (rect.x1 - (VB_W - 2)) * 10;
      if (rect.y0 < 2) score += (2 - rect.y0) * 10;
      if (rect.y1 > VB_H - 4) score += (rect.y1 - (VB_H - 4)) * 10;
      state.segments.forEach((other) => {
        if (other.id === seg.id) return;
        const g = geo.get(other.id);
        const nx = Math.max(rect.x0, Math.min(g.cx, rect.x1));
        const ny = Math.max(rect.y0, Math.min(g.cy, rect.y1));
        const d = Math.hypot(g.cx - nx, g.cy - ny);
        const pad = g.r + 3;
        if (d < pad) score += (pad - d) * 6;
      });
      placed.forEach((p) => {
        const ox = Math.min(rect.x1, p.x1) - Math.max(rect.x0, p.x0);
        const oy = Math.min(rect.y1, p.y1) - Math.max(rect.y0, p.y0);
        if (ox > -3 && oy > -2) score += (ox + 3) * (oy + 2) * 0.6;
      });
      if (!best || score < best.score) best = { cand, rect, score };
    });

    placed.push(best.rect);
    result.set(seg.id, { lines, ax: best.cand.ax, top: best.cand.top });
  });

  return result;
}

/* ---------- Render ---------- */
function bubbleMarkup(seg, lab) {
  const { cx, cy, r } = bubbleGeo(seg);
  const active = seg.id === state.selectedId;
  const nameLines = lab.lines
    .map(
      (line, i) =>
        `<text class="mc-bubble-name" x="${lab.ax.toFixed(1)}" y="${(lab.top + 11 + i * LABEL_LINE_H).toFixed(1)}" aria-hidden="true">${escapeHtml(line)}</text>`
    )
    .join("");
  const label = `${seg.name}: ${seg.share}% thị phần, ${seg.age} tuổi, thu nhập ${seg.income}`;
  return `<g class="mc-bubble${active ? " is-active" : ""}" data-seg-id="${seg.id}" tabindex="0" role="button" aria-pressed="${active}" aria-label="${escapeHtml(label)}">
    <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${escapeHtml(seg.color)}"></circle>
    <text class="mc-bubble-emoji" x="${cx.toFixed(1)}" y="${(cy - 9).toFixed(1)}" aria-hidden="true">${escapeHtml(seg.emoji)}</text>
    <text class="mc-bubble-share" x="${cx.toFixed(1)}" y="${(cy + 15).toFixed(1)}" aria-hidden="true">${seg.share}%</text>
    ${nameLines}
  </g>`;
}

function mapMarkup() {
  const vLines = [0, 0.25, 0.5, 0.75, 1]
    .map((t) => {
      const x = PLOT.left + t * (PLOT.right - PLOT.left);
      return `<line class="mc-seg-grid" x1="${x}" y1="${PLOT.top}" x2="${x}" y2="${PLOT.bottom}"></line>`;
    })
    .join("");
  const hLines = [0, 0.25, 0.5, 0.75, 1]
    .map((t) => {
      const y = PLOT.bottom - t * (PLOT.bottom - PLOT.top);
      return `<line class="mc-seg-grid" x1="${PLOT.left}" y1="${y}" x2="${PLOT.right}" y2="${y}"></line>`;
    })
    .join("");

  const labels = placeLabels();

  return `<div class="mc-map-card">
    <div class="mc-map-head">
      <div>
        <h2>🗺️ Bản đồ định vị phân khúc</h2>
        <p>Kích thước bong bóng = thị phần. Chọn một bong bóng để xem chân dung khách hàng bên cạnh.</p>
      </div>
    </div>
    <div class="mc-seg-map" id="segMap">
      <svg viewBox="0 0 ${VB_W} ${VB_H}" role="group" aria-label="Bản đồ phân khúc khách hàng theo khả năng chi trả và phong cách sống">
        ${vLines}
        ${hLines}
        <line class="mc-seg-axis" x1="${PLOT.left}" y1="${PLOT.top - 4}" x2="${PLOT.left}" y2="${PLOT.bottom + 6}"></line>
        <line class="mc-seg-axis" x1="${PLOT.left - 6}" y1="${PLOT.bottom}" x2="${PLOT.right + 4}" y2="${PLOT.bottom}"></line>
        <text class="mc-seg-axis-label" x="22" y="${(PLOT.top + PLOT.bottom) / 2}" text-anchor="middle" transform="rotate(-90 22 ${(PLOT.top + PLOT.bottom) / 2})">Khả năng chi trả ↑</text>
        <text class="mc-seg-axis-label" x="${(PLOT.left + PLOT.right) / 2}" y="${VB_H - 12}" text-anchor="middle">Phong cách sống năng động →</text>
        ${state.segments.map((s) => bubbleMarkup(s, labels.get(s.id))).join("")}
      </svg>
      <div class="mc-seg-tip" id="segTip" role="tooltip" aria-hidden="true"></div>
    </div>
  </div>`;
}

function cleanChannel(raw) {
  const text = String(raw || "")
    .replace(/[.;]+$/g, "")
    .trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
}

function personaMarkup(seg) {
  if (!seg) {
    return `<div class="mc-inline-empty">Chọn một phân khúc trên bản đồ để xem chân dung khách hàng.</div>`;
  }
  const linked = state.campaigns.filter((c) => c.segmentId === seg.id);
  const channels = String(seg.channels || "")
    .split(/[,;]/)
    .map(cleanChannel)
    .filter(Boolean);

  const linkedHtml = linked.length
    ? linked
        .map(
          (c) => `<a class="mc-linked-item" href="${pageUrl("visitor-sim-preview.html")}?campaign=${c.id}">
            <span aria-hidden="true">${escapeHtml(c.icon || "🚀")}</span>
            <span>${escapeHtml(c.name)}</span>
            <span class="mc-linked-brand">${escapeHtml(c.brand)}</span>
          </a>`
        )
        .join("")
    : `<p class="mc-panel-sub mc-mb-0">Chưa có case study nào nhắm tới phân khúc này.</p>`;

  return `<div class="mc-persona-head">
      <span class="mc-persona-emoji" aria-hidden="true">${escapeHtml(seg.emoji)}</span>
      <div>
        <h2>${escapeHtml(seg.name)}</h2>
        <p>Phân khúc #${seg.id} · ${escapeHtml(seg.age)} tuổi</p>
      </div>
    </div>
    <p class="mc-persona-quote">“${escapeHtml(seg.quote)}”</p>
    <div class="mc-persona-stats">
      <div class="mc-persona-stat"><b>${escapeHtml(seg.age)}</b><span>Độ tuổi</span></div>
      <div class="mc-persona-stat"><b>${seg.share}%</b><span>Thị phần</span></div>
      <div class="mc-persona-stat"><b class="mc-persona-income">${escapeHtml(seg.income)}</b><span>Thu nhập</span></div>
    </div>
    <div class="mc-persona-section">
      <p class="mc-persona-label">Nhu cầu chính</p>
      <ul class="mc-dot-list"><li>${escapeHtml(seg.needs)}</li></ul>
    </div>
    <div class="mc-persona-section">
      <p class="mc-persona-label">Nỗi đau &amp; rào cản</p>
      <ul class="mc-dot-list"><li>${escapeHtml(seg.painPoints)}</li></ul>
    </div>
    <div class="mc-persona-section">
      <p class="mc-persona-label">Hành vi</p>
      <ul class="mc-dot-list"><li>${escapeHtml(seg.behavior)}</li></ul>
    </div>
    <div class="mc-persona-section">
      <p class="mc-persona-label">Kênh tiếp cận ưu tiên</p>
      <div class="mc-tag-list">${channels.map((ch) => `<span class="mc-tag">${escapeHtml(ch)}</span>`).join("")}</div>
    </div>
    <div class="mc-persona-section">
      <p class="mc-persona-label">Case study nhắm tới phân khúc này</p>
      <div class="mc-linked-list">${linkedHtml}</div>
    </div>`;
}

/* ---------- Tooltip ---------- */
function showTip(seg) {
  const tip = document.getElementById("segTip");
  if (!tip) return;
  const { cx, cy, r } = bubbleGeo(seg);
  const above = cy + r > PLOT.bottom - 30;
  tip.innerHTML = `<strong>${escapeHtml(seg.emoji)} ${escapeHtml(seg.name)}</strong>
    <span>${seg.share}% thị phần · ${escapeHtml(seg.age)} tuổi</span>
    <span>Thu nhập: ${escapeHtml(seg.income)}</span>`;
  tip.style.left = `${(cx / VB_W) * 100}%`;
  tip.style.top = `${((above ? cy - r : cy + r) / VB_H) * 100}%`;
  tip.classList.toggle("is-above", above);
  tip.classList.add("is-visible");
  tip.setAttribute("aria-hidden", "false");
}

function hideTip() {
  const tip = document.getElementById("segTip");
  if (!tip) return;
  tip.classList.remove("is-visible");
  tip.setAttribute("aria-hidden", "true");
}

/* ---------- Chọn phân khúc ---------- */
function selectSegment(id) {
  const seg = state.segments.find((s) => s.id === id);
  if (!seg) return;
  state.selectedId = id;
  content.querySelectorAll(".mc-bubble").forEach((g) => {
    const active = Number(g.dataset.segId) === id;
    g.classList.toggle("is-active", active);
    g.setAttribute("aria-pressed", String(active));
  });
  const panel = document.getElementById("personaPanel");
  if (panel) {
    panel.style.setProperty("--seg-color", seg.color);
    panel.innerHTML = personaMarkup(seg);
  }
}

function bindMap() {
  content.querySelectorAll(".mc-bubble").forEach((g) => {
    const seg = state.segments.find((s) => s.id === Number(g.dataset.segId));
    if (!seg) return;
    g.addEventListener("click", () => selectSegment(seg.id));
    g.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectSegment(seg.id);
      }
    });
    g.addEventListener("mouseenter", () => showTip(seg));
    g.addEventListener("mouseleave", hideTip);
    g.addEventListener("focus", () => showTip(seg));
    g.addEventListener("blur", hideTip);
  });
}

function renderAll() {
  const selected = state.segments.find((s) => s.id === state.selectedId) || state.segments[0] || null;
  state.selectedId = selected ? selected.id : null;

  content.innerHTML = `<div class="mc-segment-layout">
    ${mapMarkup()}
    <aside class="mc-persona" id="personaPanel" aria-label="Chân dung khách hàng" aria-live="polite"${selected ? ` style="--seg-color: ${escapeHtml(selected.color)};"` : ""}>
      ${personaMarkup(selected)}
    </aside>
  </div>`;
  bindMap();
}

/* ---------- Khởi động ---------- */
function renderFatalError() {
  content.innerHTML = `<div class="mc-state">
    <div class="mc-state-icon" aria-hidden="true">📡</div>
    <h3>Chưa tải được dữ liệu phân khúc</h3>
    <p>Không thể đọc dữ liệu phân khúc khách hàng lúc này. Hãy thử lại sau ít giây.</p>
    <div class="mc-state-actions"><button type="button" class="mc-btn mc-btn-primary" data-retry>Thử lại</button></div>
  </div>`;
  const btn = content.querySelector("[data-retry]");
  if (btn) btn.addEventListener("click", loadSegments);
}

async function loadSegments() {
  try {
    const [segments, campaigns] = await Promise.all([list("segments"), list("campaigns")]);
    state.segments = segments.sort((a, b) => a.id - b.id);
    state.geo = resolveBubbleGeo(state.segments);
    state.campaigns = campaigns.filter((c) => c.isPublic).sort((a, b) => a.id - b.id);
    state.loaded = true;
    if (!state.segments.length) {
      content.innerHTML = `<div class="mc-state">
        <div class="mc-state-icon" aria-hidden="true">🫧</div>
        <h3>Chưa có dữ liệu phân khúc</h3>
        <p>Hiện chưa có phân khúc khách hàng nào trong hệ thống.</p>
      </div>`;
      return;
    }
    renderAll();
  } catch (err) {
    state.loaded = false;
    renderFatalError();
    console.error(err);
  }
}

loadSegments();
