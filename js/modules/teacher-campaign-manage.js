/* ============================================================
   teacher-campaign-manage.js - Quan ly chien dich & case study (C/R/U/D)
   Ho tro them, sua, xem 4P, luu tru (Archive), xoa, tim kiem & loc.
   ============================================================ */

let campaignsData = [];
let mixesData = [];
let editingCampaignId = null;

document.addEventListener("DOMContentLoaded", () => {
  UI.initLayout(
    "campaign",
    "Quản lý chiến dịch & Case study",
    "Tạo, sửa, xem cấu trúc 4P và lưu trữ các chiến dịch marketing mẫu"
  );

  bindEvents();
  loadCampaigns();
});

function bindEvents() {
  document.getElementById("addCampaignBtn").addEventListener("click", () => openCampaignForm(null));
  document.getElementById("searchInput").addEventListener("input", renderTable);
  document.getElementById("segmentFilter").addEventListener("change", renderTable);
  document.getElementById("statusFilter").addEventListener("change", renderTable);
  document.getElementById("campaignForm").addEventListener("submit", handleSaveCampaign);

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => UI.closeModal(btn.dataset.closeModal));
  });
}

async function loadCampaigns() {
  const container = document.getElementById("campaignTableContainer");
  UI.renderLoading(container);

  try {
    const [campaigns, mixes] = await Promise.all([
      API.list("campaigns"),
      API.list("mktMixes")
    ]);
    campaignsData = campaigns;
    mixesData = mixes;
    populateSegmentFilter();
    renderTable();
  } catch (err) {
    UI.renderError(container, err.message);
  }
}

function populateSegmentFilter() {
  const select = document.getElementById("segmentFilter");
  const current = select.value;
  const segments = [...new Set(campaignsData.map((c) => c.segment).filter(Boolean))];
  select.innerHTML =
    `<option value="">Tất cả phân khúc</option>` +
    segments.map((s) => `<option value="${UI.escapeHtml(s)}">${UI.escapeHtml(s)}</option>`).join("");
  select.value = current;
}

function renderTable() {
  const container = document.getElementById("campaignTableContainer");
  const keyword = document.getElementById("searchInput").value.trim().toLowerCase();
  const segment = document.getElementById("segmentFilter").value;
  const status = document.getElementById("statusFilter").value;

  const filtered = campaignsData.filter((c) => {
    const matchText =
      !keyword ||
      c.name.toLowerCase().includes(keyword) ||
      (c.brand || "").toLowerCase().includes(keyword);
    const matchSeg = !segment || c.segment === segment;
    const matchStatus = !status || c.status === status;
    return matchText && matchSeg && matchStatus;
  });

  if (!filtered.length) {
    UI.renderEmpty(
      container,
      "Không tìm thấy chiến dịch phù hợp",
      "Hãy thử đổi bộ lọc hoặc bấm '+ Thêm chiến dịch' để tạo mới."
    );
    return;
  }

  container.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Chiến dịch / Thương hiệu</th>
            <th>Phân khúc</th>
            <th>Ngân sách</th>
            <th>Loại</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          ${filtered
            .map(
              (c) => `
                <tr>
                  <td>
                    <strong>${UI.escapeHtml(c.name)}</strong>
                    <div class="text-muted">${UI.escapeHtml(c.brand)}</div>
                  </td>
                  <td>${UI.escapeHtml(c.segment)}</td>
                  <td>${UI.formatMoney(c.budget)}</td>
                  <td>${c.isCaseStudy ? '<span class="badge badge-info">Case study</span>' : '<span class="badge badge-gray">Mẫu</span>'}</td>
                  <td>${UI.badgeStatus(c.status)}</td>
                  <td>
                    <div class="actions-group">
                      <button type="button" class="btn btn-outline btn-sm" onclick="viewMix(${c.id})">Xem 4P</button>
                      <button type="button" class="btn btn-outline btn-sm" onclick="editCampaign(${c.id})">Sửa</button>
                      ${
                        c.status !== "archived"
                          ? `<button type="button" class="btn btn-warning btn-sm" onclick="archiveCampaign(${c.id})">Lưu trữ</button>`
                          : `<button type="button" class="btn btn-outline btn-sm" onclick="restoreCampaign(${c.id})">Mở lại</button>`
                      }
                      <button type="button" class="btn btn-danger btn-sm" onclick="deleteCampaign(${c.id})">Xóa</button>
                    </div>
                  </td>
                </tr>
              `
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function openCampaignForm(campaign) {
  const form = document.getElementById("campaignForm");
  UI.clearFormErrors(form);
  form.reset();

  editingCampaignId = campaign ? campaign.id : null;
  document.getElementById("campaignModalTitle").textContent = campaign
    ? "Sửa chiến dịch & cấu trúc 4P"
    : "Thêm chiến dịch mới";

  if (campaign) {
    const mix = mixesData.find((m) => Number(m.campaignId) === Number(campaign.id)) || {};
    form.name.value = campaign.name || "";
    form.brand.value = campaign.brand || "";
    form.segment.value = campaign.segment || "";
    form.budget.value = campaign.budget || "";
    form.status.value = campaign.status || "draft";
    form.isCaseStudy.checked = Boolean(campaign.isCaseStudy);
    form.objective.value = campaign.objective || "";
    form.product.value = mix.product || "";
    form.price.value = mix.price || "";
    form.place.value = mix.place || "";
    form.promotion.value = mix.promotion || "";
  }

  UI.openModal("campaignModal");
}

window.editCampaign = function (id) {
  const item = campaignsData.find((c) => Number(c.id) === Number(id));
  if (item) openCampaignForm(item);
};

window.viewMix = function (id) {
  const campaign = campaignsData.find((c) => Number(c.id) === Number(id));
  const mix = mixesData.find((m) => Number(m.campaignId) === Number(id));
  if (!campaign) return;

  const body = document.getElementById("viewMixBody");
  document.getElementById("viewMixTitle").textContent = `Chi tiết 4P: ${campaign.name}`;
  body.innerHTML = `
    <p style="margin-bottom:12px;">
      <strong>Thương hiệu:</strong> ${UI.escapeHtml(campaign.brand)} ·
      <strong>Phân khúc:</strong> ${UI.escapeHtml(campaign.segment)} ·
      <strong>Ngân sách:</strong> ${UI.formatMoney(campaign.budget)}
    </p>
    <p class="text-muted" style="margin-bottom:14px;"><strong>Mục tiêu:</strong> ${UI.escapeHtml(campaign.objective || "Chưa cập nhật")}</p>
    <div class="mix-grid">
      <div class="mix-box">
        <h4>Product (Sản phẩm)</h4>
        <div>${UI.escapeHtml(mix ? mix.product : "Chưa nhập")}</div>
      </div>
      <div class="mix-box">
        <h4>Price (Giá)</h4>
        <div>${UI.escapeHtml(mix ? mix.price : "Chưa nhập")}</div>
      </div>
      <div class="mix-box">
        <h4>Place (Phân phối)</h4>
        <div>${UI.escapeHtml(mix ? mix.place : "Chưa nhập")}</div>
      </div>
      <div class="mix-box">
        <h4>Promotion (Truyền thông)</h4>
        <div>${UI.escapeHtml(mix ? mix.promotion : "Chưa nhập")}</div>
      </div>
    </div>
  `;
  UI.openModal("viewMixModal");
};

function validateCampaignForm(form) {
  UI.clearFormErrors(form);
  let valid = true;

  if (!form.name.value.trim()) {
    UI.setFieldError(form, "name", "Vui lòng nhập tên chiến dịch.");
    valid = false;
  }
  if (!form.brand.value.trim()) {
    UI.setFieldError(form, "brand", "Vui lòng nhập tên thương hiệu.");
    valid = false;
  }
  if (!form.segment.value.trim()) {
    UI.setFieldError(form, "segment", "Vui lòng nhập phân khúc mục tiêu.");
    valid = false;
  }
  const budgetVal = Number(form.budget.value);
  if (!form.budget.value || Number.isNaN(budgetVal) || budgetVal <= 0) {
    UI.setFieldError(form, "budget", "Ngân sách phải là số lớn hơn 0.");
    valid = false;
  }
  if (!form.product.value.trim() || !form.price.value.trim() || !form.place.value.trim() || !form.promotion.value.trim()) {
    UI.setFieldError(form, "product", "Vui lòng điền đủ cả 4 yếu tố 4P.");
    valid = false;
  }
  return valid;
}

async function handleSaveCampaign(e) {
  e.preventDefault();
  const form = e.target;
  if (!validateCampaignForm(form)) return;

  const campaignPayload = {
    name: form.name.value.trim(),
    brand: form.brand.value.trim(),
    segment: form.segment.value.trim(),
    budget: Number(form.budget.value),
    status: form.status.value,
    isCaseStudy: form.isCaseStudy.checked,
    objective: form.objective.value.trim(),
    summary: form.objective.value.trim()
  };

  const mixPayload = {
    product: form.product.value.trim(),
    price: form.price.value.trim(),
    place: form.place.value.trim(),
    promotion: form.promotion.value.trim()
  };

  try {
    if (editingCampaignId) {
      await API.update("campaigns", editingCampaignId, campaignPayload);
      const oldMix = mixesData.find((m) => Number(m.campaignId) === Number(editingCampaignId));
      if (oldMix) {
        await API.update("mktMixes", oldMix.id, mixPayload);
      } else {
        await API.create("mktMixes", { campaignId: editingCampaignId, ...mixPayload });
      }
      UI.showToast("Đã cập nhật chiến dịch!", "success");
    } else {
      const created = await API.create("campaigns", {
        ...campaignPayload,
        createdAt: UI.todayIso()
      });
      await API.create("mktMixes", { campaignId: created.id, ...mixPayload });
      UI.showToast("Đã tạo chiến dịch mới!", "success");
    }

    UI.closeModal("campaignModal");
    await loadCampaigns();
  } catch (err) {
    UI.showToast(err.message, "error");
  }
}

window.archiveCampaign = async function (id) {
  if (!(await UI.confirm("Chuyển chiến dịch này sang trạng thái Lưu trữ?", { title: "Lưu trữ chiến dịch", confirmText: "Lưu trữ" }))) return;
  try {
    await API.update("campaigns", id, { status: "archived" });
    UI.showToast("Đã lưu trữ chiến dịch.", "success");
    await loadCampaigns();
  } catch (err) {
    UI.showToast(err.message, "error");
  }
};

window.restoreCampaign = async function (id) {
  try {
    await API.update("campaigns", id, { status: "draft" });
    UI.showToast("Đã mở lại chiến dịch (Bản nháp).", "success");
    await loadCampaigns();
  } catch (err) {
    UI.showToast(err.message, "error");
  }
};

window.deleteCampaign = async function (id) {
  if (!(await UI.confirm("Xóa hẳn chiến dịch và bộ 4P đi kèm?", { title: "Xóa chiến dịch", confirmText: "Xóa", danger: true }))) return;
  try {
    const oldMix = mixesData.find((m) => Number(m.campaignId) === Number(id));
    if (oldMix) await API.remove("mktMixes", oldMix.id);
    await API.remove("campaigns", id);
    UI.showToast("Đã xóa chiến dịch.", "success");
    await loadCampaigns();
  } catch (err) {
    UI.showToast(err.message, "error");
  }
};
