import { list } from "../api.js";
import { initLayout, showToast, escapeHtml, pageUrl, ROLE_HOME, roleLabel } from "../main.js";
import { CAMPAIGN_STATUS } from "../constants.js";

const user = initLayout({ active: "home" });

const DASHBOARD_LABELS = {
  student: "Vào Dashboard sinh viên",
  teacher: "Vào Dashboard giảng viên",
  admin: "Vào trang quản trị"
};

function applyLoggedInCtas(sessionUser) {
  if (!sessionUser) return;
  const roleHome = pageUrl(ROLE_HOME[sessionUser.role] || ROLE_HOME.student);
  const label = DASHBOARD_LABELS[sessionUser.role] || DASHBOARD_LABELS.student;

  const heroCta = document.querySelector("[data-home-hero-cta]");
  if (heroCta) {
    heroCta.href = roleHome;
    heroCta.textContent = label;
  }

  const ctaTitle = document.querySelector("[data-home-cta-title]");
  if (ctaTitle) ctaTitle.textContent = `Chào ${sessionUser.name}, tiếp tục hành trình của bạn!`;
  const ctaText = document.querySelector("[data-home-cta-text]");
  if (ctaText) {
    ctaText.textContent = `Bạn đang đăng nhập với vai trò ${roleLabel(sessionUser.role)}. Mở lại Dashboard để xem tiến độ, hoặc ghé bộ case study để ôn nhanh 4P.`;
  }
  const ctaActions = document.querySelector("[data-home-cta-actions]");
  if (ctaActions) {
    ctaActions.innerHTML = `<a class="mc-btn mc-btn-light mc-btn-lg" href="${roleHome}">${escapeHtml(label)}</a>
      <a class="mc-btn mc-btn-ghost mc-btn-lg" href="${pageUrl("visitor-campaign-gallery.html")}">Xem bộ case study</a>`;
  }
}

applyLoggedInCtas(user);

const params = new URLSearchParams(location.search);
if (params.get("logout")) {
  showToast("Bạn đã đăng xuất khỏi MarCompass.", "info", "Hẹn gặp lại!");
  history.replaceState(null, "", location.pathname);
}

const statsHost = document.getElementById("homeStats");
const campaignsHost = document.getElementById("homeCampaigns");

function renderError(host, retryLabel = "Thử lại") {
  host.innerHTML = `<div class="mc-state" style="grid-column: 1 / -1;">
    <div class="mc-state-icon" aria-hidden="true">📡</div>
    <h3>Chưa tải được dữ liệu</h3>
    <p>Không thể đọc dữ liệu MarCompass lúc này. Hãy kiểm tra kết nối và thử tải lại trang.</p>
    <div class="mc-state-actions"><button type="button" class="mc-btn mc-btn-primary" data-retry>${retryLabel}</button></div>
  </div>`;
  const btn = host.querySelector("[data-retry]");
  if (btn) btn.addEventListener("click", () => loadHome());
}

function renderStats(stats) {
  statsHost.innerHTML = stats
    .map(
      (item) => `<div class="mc-stat">
      <span class="mc-stat-icon mc-tone-${item.tone}" aria-hidden="true">${item.icon}</span>
      <div>
        <div class="mc-stat-value">${item.value}</div>
        <div class="mc-stat-label">${item.label}</div>
      </div>
    </div>`
    )
    .join("");
}

function renderCampaigns(campaigns, segments) {
  if (!campaigns.length) {
    campaignsHost.innerHTML = `<div class="mc-state" style="grid-column: 1 / -1;">
      <div class="mc-state-icon" aria-hidden="true">🧭</div>
      <h3>Chưa có case study nào</h3>
      <p>Các chiến dịch mẫu sẽ sớm được giảng viên chia sẻ tại đây.</p>
    </div>`;
    return;
  }
  campaignsHost.innerHTML = campaigns
    .map((c) => {
      const status = CAMPAIGN_STATUS[c.status] || { label: c.status, theme: "secondary" };
      const seg = segments.find((s) => s.id === c.segmentId);
      const segText = seg ? `${seg.emoji} ${seg.name}` : "Chưa gắn phân khúc";
      return `<a class="mc-campaign-card" href="${pageUrl("visitor-sim-preview.html")}?campaign=${c.id}">
        <div class="mc-campaign-cover mc-cover-${escapeHtml(c.color || "indigo")}">
          <span class="mc-cover-emoji" aria-hidden="true">${escapeHtml(c.icon || "🧭")}</span>
          <span class="mc-cover-tag">${escapeHtml(c.industry)}</span>
        </div>
        <div class="mc-campaign-body">
          <h3 class="mc-campaign-name">${escapeHtml(c.name)}</h3>
          <div class="mc-campaign-brand">${escapeHtml(c.brand)} · ${escapeHtml(segText)}</div>
          <p class="mc-campaign-summary">${escapeHtml(c.summary)}</p>
          <div class="mc-campaign-foot">
            <span class="badge badge-subtle theme-${status.theme}">${status.label}</span>
            <span>Xem 4P →</span>
          </div>
        </div>
      </a>`;
    })
    .join("");
}

async function loadHome() {
  try {
    const [campaigns, segs, topics, exercises] = await Promise.all([
      list("campaigns", { isPublic: true }),
      list("segments"),
      list("topics"),
      list("exercises")
    ]);

    renderStats([
      { icon: "🃏", tone: "primary", value: campaigns.length, label: "Case study 4P" },
      { icon: "📚", tone: "success", value: topics.length, label: "Chương học trực quan" },
      { icon: "🫧", tone: "warning", value: segs.length, label: "Phân khúc khách hàng" },
      { icon: "📝", tone: "danger", value: exercises.length, label: "Bài tập thực hành" }
    ]);

    const featured = [...campaigns]
      .sort((a, b) => (a.status === "running" ? -1 : 0) - (b.status === "running" ? -1 : 0) || a.id - b.id)
      .slice(0, 3);
    renderCampaigns(featured, segs);
  } catch (err) {
    renderError(statsHost);
    renderError(campaignsHost);
    console.error(err);
  }
}

loadHome();
