import { initLayout, escapeHtml, formatDate, showToast, debounce, icon } from "../main.js";
import { list, create, update, remove } from "../api.js";
import {
  adminSubnav,
  confirmDialog,
  errorState,
  paginate,
  pagination,
  requireAdmin,
  roleLabel,
  ROLE_LABELS,
  ROLE_TONE,
  sortRows,
  stateBlock,
  tag,
  userCell,
  userStatus,
  USER_STATUS,
  validateForm
} from "../admin-shared.js";

const user = initLayout({ active: "admin-user", requireAuth: true });
if (!user || !requireAdmin(user)) throw new Error("redirect");

const screen = document.getElementById("userScreen");
const tableHost = document.getElementById("userTableHost");
const roleFilterHost = document.getElementById("userRoleFilter");
const statusFilterHost = document.getElementById("userStatusFilter");
const searchInput = document.getElementById("userSearch");
const perPageSelect = document.getElementById("userPerPage");
const dialog = document.getElementById("userDialog");
const form = document.getElementById("userForm");
const dialogTitle = document.getElementById("userDialogTitle");
const dialogInfo = document.getElementById("userDialogInfo");

const state = {
  users: [],
  query: "",
  role: "all",
  status: "all",
  page: 1,
  perPage: Number(perPageSelect.value),
  sortKey: "id",
  sortDir: "asc",
  editingId: null
};

const FIELDS = ["userName", "userEmail", "userRole", "userPassword", "userStudentCode", "userClassName", "userTitle", "userStatus"];

/* ---------- Bộ lọc ---------- */

function renderFilters() {
  const counts = { all: state.users.length };
  Object.keys(ROLE_LABELS).forEach((role) => {
    counts[role] = state.users.filter((u) => u.role === role).length;
  });

  roleFilterHost.innerHTML = [
    { key: "all", label: "Tất cả vai trò" },
    ...Object.entries(ROLE_LABELS).map(([key, label]) => ({ key, label }))
  ]
    .map(
      (item) =>
        `<button type="button" class="mc-chip${state.role === item.key ? " is-active" : ""}" data-role="${item.key}" aria-pressed="${state.role === item.key}">
          ${escapeHtml(item.label)} <span class="mc-chip-count">${counts[item.key] || 0}</span>
        </button>`
    )
    .join("");

  const statusCounts = {
    all: state.users.length,
    active: state.users.filter((u) => userStatus(u) === "active").length,
    locked: state.users.filter((u) => userStatus(u) === "locked").length
  };

  statusFilterHost.innerHTML = [
    { key: "all", label: "Mọi trạng thái" },
    ...Object.entries(USER_STATUS).map(([key, meta]) => ({ key, label: meta.label }))
  ]
    .map(
      (item) =>
        `<button type="button" class="mc-chip${state.status === item.key ? " is-active" : ""}" data-status="${item.key}" aria-pressed="${state.status === item.key}">
          ${escapeHtml(item.label)} <span class="mc-chip-count">${statusCounts[item.key] || 0}</span>
        </button>`
    )
    .join("");
}

function filteredUsers() {
  const q = state.query.trim().toLowerCase();
  return state.users.filter((u) => {
    if (state.role !== "all" && u.role !== state.role) return false;
    if (state.status !== "all" && userStatus(u) !== state.status) return false;
    if (!q) return true;
    return [u.name, u.email, u.studentCode, u.className]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(q));
  });
}

/* ---------- Bảng ---------- */

function sortIndicator(key) {
  if (state.sortKey !== key) return "";
  return ` aria-sort="${state.sortDir === "asc" ? "ascending" : "descending"}"`;
}

function renderTable() {
  const rows = sortRows(
    filteredUsers().map((u) => ({ ...u, status: userStatus(u) })),
    state.sortKey,
    state.sortDir
  );
  const { slice, total, totalPages, page } = paginate(rows, state.page, state.perPage);

  if (!rows.length) {
    tableHost.innerHTML = stateBlock({
      icon: state.users.length ? "🔍" : "🗂️",
      title: state.users.length ? "Không tìm thấy người dùng phù hợp" : "Chưa có người dùng nào",
      desc: state.users.length
        ? "Thử đổi từ khoá tìm kiếm hoặc bỏ bớt bộ lọc vai trò / trạng thái."
        : "Thêm tài khoản đầu tiên để bắt đầu chuẩn hoá dữ liệu người dùng.",
      actions: state.users.length
        ? `<button type="button" class="mc-btn mc-btn-outline mc-btn-sm" data-mc-clear-filter>Bỏ toàn bộ bộ lọc</button>`
        : `<button type="button" class="mc-btn mc-btn-primary mc-btn-sm" data-mc-add>+ Thêm người dùng</button>`
    });
    const clear = tableHost.querySelector("[data-mc-clear-filter]");
    if (clear) {
      clear.addEventListener("click", () => {
        state.query = "";
        state.role = "all";
        state.status = "all";
        state.page = 1;
        searchInput.value = "";
        renderFilters();
        renderTable();
      });
    }
    const add = tableHost.querySelector("[data-mc-add]");
    if (add) add.addEventListener("click", () => openDialog(null));
    return;
  }

  const body = slice
    .map((u) => {
      const status = userStatus(u);
      const meta = USER_STATUS[status];
      const isSelf = u.id === user.id;
      const detail =
        u.role === "student"
          ? `${u.studentCode || "Chưa có MSSV"}${u.className ? ` · ${u.className}` : ""}`
          : u.title || roleLabel(u.role);
      return `<tr>
        <th scope="row">${userCell(u)}</th>
        <td>${tag(roleLabel(u.role), ROLE_TONE[u.role])}</td>
        <td>${escapeHtml(detail)}</td>
        <td>${tag(meta.label, meta.tone)}</td>
        <td>${u.updatedAt || u.createdAt ? formatDate(u.updatedAt || u.createdAt) : tag("Seed gốc", "neutral")}</td>
        <td class="mc-cell-actions">
          <button type="button" class="mc-icon-btn" data-edit="${u.id}" aria-label="Sửa ${escapeHtml(u.name)}" title="Sửa">${icon("edit", 15)}</button>
          <button type="button" class="mc-icon-btn${status === "locked" ? "" : " is-danger"}" data-toggle="${u.id}" ${isSelf ? "disabled" : ""}
            aria-label="${status === "locked" ? "Mở khoá" : "Khoá"} ${escapeHtml(u.name)}" title="${status === "locked" ? "Mở khoá" : "Khoá tài khoản"}">
            ${status === "locked" ? "🔓" : "🔒"}
          </button>
          <button type="button" class="mc-icon-btn is-danger" data-delete="${u.id}" ${isSelf ? "disabled" : ""} aria-label="Xoá ${escapeHtml(u.name)}" title="Xoá">${icon("trash", 15)}</button>
        </td>
      </tr>`;
    })
    .join("");

  tableHost.innerHTML = `
    <p class="mc-result-info">Tìm thấy <b>${total}</b> người dùng${state.query ? ` khớp với “${escapeHtml(state.query)}”` : ""}</p>
    <div class="mc-table-wrap">
      <table class="mc-table">
        <caption class="visually-hidden">Danh sách người dùng hệ thống MarCompass</caption>
        <thead>
          <tr>
            <th class="mc-sortable" data-sort="name"${sortIndicator("name")} scope="col">Người dùng</th>
            <th class="mc-sortable" data-sort="role"${sortIndicator("role")} scope="col">Vai trò</th>
            <th scope="col">Thông tin</th>
            <th class="mc-sortable" data-sort="status"${sortIndicator("status")} scope="col">Trạng thái</th>
            <th class="mc-sortable" data-sort="createdAt"${sortIndicator("createdAt")} scope="col">Cập nhật</th>
            <th scope="col"><span class="visually-hidden">Thao tác</span></th>
          </tr>
        </thead>
        <tbody>${body}</tbody>
      </table>
    </div>
    ${pagination({ page, totalPages, total, perPage: state.perPage })}
  `;
}

/* ---------- Hộp thoại thêm / sửa ---------- */

function setRoleFields(role) {
  const isStudent = role === "student";
  document.getElementById("wrapStudentCode").hidden = !isStudent;
  document.getElementById("wrapClassName").hidden = !isStudent;
  document.getElementById("wrapTitle").hidden = isStudent;
}

function openDialog(target) {
  state.editingId = target ? target.id : null;
  dialogTitle.textContent = target ? `Sửa người dùng · ${target.name}` : "Thêm người dùng";
  dialogInfo.textContent = target
    ? `Định danh #${target.id} · tạo ${formatDate(target.createdAt)}`
    : "Hệ thống sẽ tự sinh định danh và thời điểm tạo.";

  document.getElementById("userName").value = target ? target.name || "" : "";
  document.getElementById("userEmail").value = target ? target.email || "" : "";
  document.getElementById("userRole").value = target ? target.role || "student" : "student";
  document.getElementById("userPassword").value = target ? target.password || "" : "";
  document.getElementById("userStudentCode").value = target ? target.studentCode || "" : "";
  document.getElementById("userClassName").value = target ? target.className || "" : "";
  document.getElementById("userTitle").value = target ? target.title || "" : "";
  document.getElementById("userStatus").value = target ? userStatus(target) : "active";

  const selfLocked = target && target.id === user.id;
  document.getElementById("userStatus").disabled = Boolean(selfLocked);
  if (selfLocked) dialogInfo.textContent += " · Bạn không thể tự khoá tài khoản của mình.";

  setRoleFields(document.getElementById("userRole").value);
  FIELDS.forEach((id) => {
    const field = document.getElementById(id);
    field.classList.remove("is-invalid");
    field.removeAttribute("aria-invalid");
    const err = document.getElementById(`${id}-error`);
    if (err) err.remove();
  });

  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function closeDialog() {
  if (typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

function collectForm() {
  const role = document.getElementById("userRole").value;
  const payload = {
    name: document.getElementById("userName").value.trim(),
    email: document.getElementById("userEmail").value.trim().toLowerCase(),
    role,
    password: document.getElementById("userPassword").value,
    status: document.getElementById("userStatus").value
  };
  if (role === "student") {
    payload.studentCode = document.getElementById("userStudentCode").value.trim();
    payload.className = document.getElementById("userClassName").value.trim();
    delete payload.title;
  } else {
    payload.title = document.getElementById("userTitle").value.trim() || roleLabel(role);
    delete payload.studentCode;
    delete payload.className;
  }
  return payload;
}

async function handleSubmit(event) {
  event.preventDefault();

  const role = document.getElementById("userRole").value;
  const rules = {
    userName: { required: true, minLength: 2 },
    userEmail: {
      required: true,
      email: true,
      check: (value) => {
        const taken = state.users.find(
          (u) => u.email.toLowerCase() === value.toLowerCase() && u.id !== state.editingId
        );
        return taken ? `Email đã được dùng bởi ${taken.name}.` : "";
      }
    },
    userPassword: { required: true, minLength: 6 },
    userStudentCode:
      role === "student" ? { pattern: /^\d{6,12}$/, check: () => "" } : {},
    userClassName: role === "student" ? { minLength: 3 } : {},
    userTitle: role === "student" ? {} : { minLength: 2 }
  };

  if (!validateForm(form, rules)) return;

  const payload = collectForm();
  const saveBtn = document.getElementById("userDialogSave");
  saveBtn.disabled = true;
  saveBtn.textContent = "Đang lưu…";

  try {
    if (state.editingId) {
      if (state.editingId === user.id && payload.role !== "admin") {
        throw new Error("Bạn không thể tự hạ vai trò quản trị viên của chính mình.");
      }
      await update("users", state.editingId, payload);
      showToast(`Đã cập nhật tài khoản ${payload.name}.`, "success", "Thành công");
    } else {
      await create("users", payload);
      showToast(`Đã tạo tài khoản ${payload.name}.`, "success", "Thành công");
    }
    closeDialog();
    await reload();
  } catch (error) {
    showToast(error.message, "danger", "Không lưu được");
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Lưu thay đổi";
  }
}

/* ---------- Hành động trên bảng ---------- */

async function toggleLock(target) {
  const status = userStatus(target);
  const next = status === "locked" ? "active" : "locked";
  const ok = await confirmDialog({
    title: next === "locked" ? `Khoá tài khoản ${target.name}?` : `Mở khoá tài khoản ${target.name}?`,
    message:
      next === "locked"
        ? "Người dùng sẽ không thể đăng nhập cho tới khi được mở khoá. Dữ liệu bài làm vẫn được giữ nguyên."
        : "Người dùng sẽ đăng nhập lại được ngay lập tức.",
    confirmText: next === "locked" ? "Khoá tài khoản" : "Mở khoá",
    danger: next === "locked"
  });
  if (!ok) return;
  try {
    await update("users", target.id, { status: next });
    showToast(
      next === "locked" ? `Đã khoá ${target.name}.` : `Đã mở khoá ${target.name}.`,
      next === "locked" ? "warning" : "success",
      "Cập nhật trạng thái"
    );
    await reload();
  } catch (error) {
    showToast(error.message, "danger", "Thao tác thất bại");
  }
}

async function deleteUser(target) {
  const ok = await confirmDialog({
    title: `Xoá vĩnh viễn ${target.name}?`,
    message: `Hành động này không thể hoàn tác. Tài khoản ${target.email} sẽ bị gỡ khỏi danh sách người dùng của hệ thống.`,
    confirmText: "Xoá người dùng",
    danger: true
  });
  if (!ok) return;
  try {
    await remove("users", target.id);
    showToast(`Đã xoá tài khoản ${target.name}.`, "success", "Hoàn tất");
    await reload();
  } catch (error) {
    showToast(error.message, "danger", "Không xoá được");
  }
}

function exportUsers() {
  const payload = state.users.map((u) => ({ ...u, password: "******" }));
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "marcompass-users.json";
  link.click();
  URL.revokeObjectURL(url);
  showToast(`Đã xuất ${payload.length} người dùng (đã che mật khẩu).`, "success", "Xuất JSON");
}

/* ---------- Nạp dữ liệu ---------- */

async function reload() {
  try {
    state.users = await list("users");
    const totalPages = Math.max(1, Math.ceil(filteredUsers().length / state.perPage));
    if (state.page > totalPages) state.page = totalPages;
    renderFilters();
    renderTable();
  } catch (error) {
    tableHost.innerHTML = errorState(error.message, "btnRetryUsers");
    document.getElementById("btnRetryUsers")?.addEventListener("click", reload);
  }
}

/* ---------- Gắn sự kiện ---------- */

screen.insertAdjacentHTML("afterbegin", adminSubnav("admin-user"));

roleFilterHost.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-role]");
  if (!btn) return;
  state.role = btn.dataset.role;
  state.page = 1;
  renderFilters();
  renderTable();
});

statusFilterHost.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-status]");
  if (!btn) return;
  state.status = btn.dataset.status;
  state.page = 1;
  renderFilters();
  renderTable();
});

searchInput.addEventListener(
  "input",
  debounce(() => {
    state.query = searchInput.value;
    state.page = 1;
    renderTable();
  }, 220)
);

perPageSelect.addEventListener("change", () => {
  state.perPage = Number(perPageSelect.value);
  state.page = 1;
  renderTable();
});

tableHost.addEventListener("click", (event) => {
  const sortBtn = event.target.closest("[data-sort]");
  if (sortBtn) {
    const key = sortBtn.dataset.sort;
    if (state.sortKey === key) state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
    else {
      state.sortKey = key;
      state.sortDir = "asc";
    }
    renderTable();
    return;
  }

  const pageBtn = event.target.closest("[data-mc-page]");
  if (pageBtn && !pageBtn.disabled) {
    state.page = Number(pageBtn.dataset.mcPage);
    renderTable();
    tableHost.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  const editBtn = event.target.closest("[data-edit]");
  if (editBtn) {
    openDialog(state.users.find((u) => u.id === Number(editBtn.dataset.edit)));
    return;
  }

  const toggleBtn = event.target.closest("[data-toggle]");
  if (toggleBtn && !toggleBtn.disabled) {
    toggleLock(state.users.find((u) => u.id === Number(toggleBtn.dataset.toggle)));
    return;
  }

  const deleteBtn = event.target.closest("[data-delete]");
  if (deleteBtn && !deleteBtn.disabled) {
    deleteUser(state.users.find((u) => u.id === Number(deleteBtn.dataset.delete)));
  }
});

document.getElementById("btnAddUser").addEventListener("click", () => openDialog(null));
document.getElementById("btnExportUsers").addEventListener("click", exportUsers);
document.getElementById("userDialogClose").addEventListener("click", closeDialog);
document.getElementById("userDialogCancel").addEventListener("click", closeDialog);
document.getElementById("userRole").addEventListener("change", (event) => setRoleFields(event.target.value));
form.addEventListener("submit", handleSubmit);

reload();
