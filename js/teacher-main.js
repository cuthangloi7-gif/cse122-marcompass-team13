/* ============================================================
   js/main.js - Ham dung chung cho ca 5 man hinh Giang vien (SV2)
   - Render menu Sidebar & Topbar nhat quan
   - Thong bao Toast, hop thoai trang thai Loading/Empty/Error
   - Chong loi XSS (escapeHtml), dinh dang tien/ngay
   - Ham validate form don gian, de hieu
   ============================================================ */

(function () {
  const NAV_ITEMS = [
    { href: "teacher-dashboard.html", label: "Dashboard giảng viên", key: "dashboard" },
    { href: "teacher-campaign-manage.html", label: "Chiến dịch & Case study", key: "campaign" },
    { href: "teacher-topic-manage.html", label: "Quản lý lý thuyết", key: "topic" },
    { href: "teacher-exercise-build.html", label: "Bài tập & Chấm điểm", key: "exercise" },
    { href: "teacher-analysis.html", label: "Phân tích lớp", key: "analysis" }
  ];

  // Lien ket man hinh chung de khu giang vien den duoc duoc 24 man yeu cau
  const COMMON_LINKS = [
    { href: "profile.html", label: "Hồ sơ cá nhân" },
    { href: "notifications.html", label: "Thông báo" },
    { href: "settings.html", label: "Cài đặt & Giao diện" }
  ];

  // Khoi tao khung trang (Sidebar + Topbar) cho tung man hinh
  function initLayout(activeKey, pageTitle, pageSubtitle) {
    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("sidebarBackdrop");
    const topbar = document.getElementById("topbar");

    if (sidebar) {
      const linksHtml = NAV_ITEMS.map(
        (item) => `
          <li>
            <a class="nav-link ${item.key === activeKey ? "active" : ""}" href="${item.href}">
              <span>${escapeHtml(item.label)}</span>
            </a>
          </li>
        `
      ).join("");

      const commonLinksHtml = COMMON_LINKS.map(
        (item) => `
          <li>
            <a class="nav-link" href="${item.href}">
              <span>${escapeHtml(item.label)}</span>
            </a>
          </li>
        `
      ).join("");

      const teacher = window.MC_TEACHER_USER || { name: "Giảng viên" };

      sidebar.innerHTML = `
        <div class="brand">
          <div class="brand-logo">MC</div>
          <div>
            <div class="brand-title">MarCompass</div>
            <div class="brand-sub">Khu giảng viên</div>
          </div>
        </div>
        <ul class="nav-list">${linksHtml}</ul>
        <div class="nav-section-title" style="padding:10px 16px 4px;font-size:12px;text-transform:uppercase;opacity:0.65;">Tài khoản chung</div>
        <ul class="nav-list">${commonLinksHtml}</ul>
        <div class="sidebar-footer">
          <span class="data-source-pill" id="dataSourcePill">${escapeHtml(API.getModeLabel())}</span>
          <button type="button" class="btn btn-outline btn-sm" id="resetDemoBtn" style="color:#fff;background:transparent;border-color:rgba(255,255,255,0.25);">
            Khôi phục dữ liệu mẫu
          </button>
          <button type="button" class="btn btn-outline btn-sm" id="teacherLogoutBtn" style="color:#fff;background:transparent;border-color:rgba(255,255,255,0.25);">
            Đăng xuất
          </button>
          <div>GV: ${escapeHtml(teacher.name)}</div>
        </div>
      `;

      const logoutBtn = document.getElementById("teacherLogoutBtn");
      if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
          localStorage.removeItem("marcompass_session_v1");
          location.href = "../index.html?logout=1";
        });
      }

      const resetBtn = document.getElementById("resetDemoBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", async () => {
          const ok = await confirmDialog("Khôi phục dữ liệu LocalStorage về trạng thái mẫu ban đầu?", {
            title: "Khôi phục dữ liệu mẫu",
            confirmText: "Khôi phục"
          });
          if (!ok) return;
          API.resetDemoData();
          showToast("Đã khôi phục dữ liệu mẫu!", "success");
          setTimeout(() => location.reload(), 450);
        });
      }
    }

    // <h1>, phụ đề và nút menu đã nằm sẵn trong HTML của từng trang để trang
    // vẫn đúng thứ tự heading khi JavaScript chưa chạy; ở đây chỉ đồng bộ chữ.
    const titleEl = topbar && topbar.querySelector("#topbarTitle");
    const subEl = topbar && topbar.querySelector("#topbarSub");
    if (titleEl) titleEl.textContent = pageTitle;
    if (subEl) subEl.textContent = pageSubtitle || "";

    const toggleBtn = document.getElementById("menuToggleBtn");
    if (toggleBtn && sidebar && backdrop) {
      toggleBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
        backdrop.classList.toggle("open");
      });
      backdrop.addEventListener("click", () => {
        sidebar.classList.remove("open");
        backdrop.classList.remove("open");
      });
    }

    // Cap nhat nhan nguon du lieu sau khi api.js kiem tra server xong
    API.checkServer().then(() => {
      const pill = document.getElementById("dataSourcePill");
      if (pill) pill.textContent = API.getModeLabel();
    });
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMoney(amount) {
    const num = Number(amount) || 0;
    return num.toLocaleString("vi-VN") + " đ";
  }

  function todayIso() {
    return new Date().toISOString().slice(0, 10);
  }

  function showToast(message, type = "info") {
    let container = document.getElementById("toastContainer");
    if (!container) {
      container = document.createElement("div");
      container.id = "toastContainer";
      container.className = "toast-container";
      container.setAttribute("role", "status");
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function renderLoading(container, text = "Đang tải dữ liệu...") {
    container.innerHTML = `<div class="state-box"><strong>Đang tải</strong>${escapeHtml(text)}</div>`;
  }

  function renderEmpty(container, title, text) {
    container.innerHTML = `<div class="state-box"><strong>${escapeHtml(title)}</strong>${escapeHtml(text)}</div>`;
  }

  function renderError(container, text) {
    container.innerHTML = `<div class="state-box error"><strong>Có lỗi xảy ra</strong>${escapeHtml(text)}</div>`;
  }

  const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let modalReturnFocus = null;

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    modalReturnFocus = document.activeElement;
    el.classList.add("open");
    const first = el.querySelectorAll(FOCUSABLE)[0];
    if (first) first.focus();
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove("open");
    if (modalReturnFocus && modalReturnFocus.isConnected) modalReturnFocus.focus();
    modalReturnFocus = null;
  }

  document.addEventListener("keydown", (event) => {
    const open = document.querySelector(".modal-backdrop.open");
    if (!open) return;
    if (event.key === "Escape") {
      closeModal(open.id);
      return;
    }
    if (event.key !== "Tab") return;
    const items = Array.from(open.querySelectorAll(FOCUSABLE)).filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  // Xoa het thong bao loi cu trong form
  function clearFormErrors(form) {
    form.querySelectorAll(".field-error").forEach((el) => (el.textContent = ""));
    form.querySelectorAll(".input-error").forEach((el) => el.classList.remove("input-error"));
  }

  // Hien loi duoi dung o nhap
  function setFieldError(form, fieldName, message) {
    const input = form.querySelector(`[name="${fieldName}"]`);
    const errEl = form.querySelector(`[data-error="${fieldName}"]`);
    if (input) input.classList.add("input-error");
    if (errEl) errEl.textContent = message;
  }

  function badgeStatus(status) {
    const map = {
      running: { text: "Đang chạy", cls: "badge-info" },
      completed: { text: "Hoàn thành", cls: "badge-success" },
      draft: { text: "Bản nháp", cls: "badge-warning" },
      archived: { text: "Lưu trữ", cls: "badge-gray" },
      published: { text: "Đã xuất bản", cls: "badge-success" },
      open: { text: "Đang mở", cls: "badge-info" },
      closed: { text: "Đã đóng", cls: "badge-gray" },
      graded: { text: "Đã chấm", cls: "badge-success" },
      pending: { text: "Chờ chấm", cls: "badge-warning" }
    };
    const info = map[status] || { text: status || "Khác", cls: "badge-gray" };
    return `<span class="badge ${info.cls}">${escapeHtml(info.text)}</span>`;
  }

  let confirmSeq = 0;

  // Thay cho confirm() goc cua trinh duyet: dung lai .modal-backdrop/.modal
  // cua khu giang vien, ho tro ESC, focus trap va tra ve Promise<boolean>.
  function confirmDialog(message, options = {}) {
    const { title = "Xác nhận", confirmText = "Đồng ý", cancelText = "Hủy", danger = false } = options;
    const id = `mcConfirm${++confirmSeq}`;
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.id = id;
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", `${id}Title`);
    backdrop.innerHTML = `<div class="modal" style="max-width:440px">
        <div class="modal-header">
          <h2 class="card-title" id="${id}Title">${escapeHtml(title)}</h2>
          <button type="button" class="modal-close" data-confirm="cancel" aria-label="Đóng">&times;</button>
        </div>
        <p>${escapeHtml(message)}</p>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline" data-confirm="cancel">${escapeHtml(cancelText)}</button>
          <button type="button" class="btn ${danger ? "btn-danger" : "btn-primary"}" data-confirm="ok">${escapeHtml(confirmText)}</button>
        </div>
      </div>`;
    document.body.appendChild(backdrop);
    openModal(id);

    return new Promise((resolve) => {
      let settled = false;
      const finish = (value) => {
        if (settled) return;
        settled = true;
        observer.disconnect();
        closeModal(id);
        backdrop.remove();
        resolve(value);
      };
      // ESC va nut dong cua he modal chi bo class "open", nen phai theo doi
      // class de biet nguoi dung da huy.
      const observer = new MutationObserver(() => {
        if (!backdrop.classList.contains("open")) finish(false);
      });
      observer.observe(backdrop, { attributes: true, attributeFilter: ["class"] });
      backdrop.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-confirm]");
        if (btn) finish(btn.dataset.confirm === "ok");
        else if (event.target === backdrop) finish(false);
      });
    });
  }

  window.UI = {
    initLayout,
    escapeHtml,
    formatMoney,
    todayIso,
    showToast,
    renderLoading,
    renderEmpty,
    renderError,
    openModal,
    closeModal,
    confirm: confirmDialog,
    clearFormErrors,
    setFieldError,
    badgeStatus
  };
})();
