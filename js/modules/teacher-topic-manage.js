/* ============================================================
   teacher-topic-manage.js - Quan ly chu de ly thuyet (C/R/U/D)
   Soan bai giang, chuong, tom tat va vi du thuc te Marketing.
   ============================================================ */

let topicsData = [];
let editingTopicId = null;

document.addEventListener("DOMContentLoaded", () => {
  UI.initLayout(
    "topic",
    "Quản lý lý thuyết",
    "Soạn chương, chủ đề bài giảng và ví dụ Marketing minh họa"
  );

  document.getElementById("addTopicBtn").addEventListener("click", () => openTopicForm(null));
  document.getElementById("searchTopic").addEventListener("input", renderTopics);
  document.getElementById("statusTopicFilter").addEventListener("change", renderTopics);
  document.getElementById("topicForm").addEventListener("submit", handleSaveTopic);

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => UI.closeModal(btn.dataset.closeModal));
  });

  loadTopics();
});

async function loadTopics() {
  const container = document.getElementById("topicTableContainer");
  UI.renderLoading(container);
  try {
    topicsData = await API.list("topics");
    renderTopics();
  } catch (err) {
    UI.renderError(container, err.message);
  }
}

function renderTopics() {
  const container = document.getElementById("topicTableContainer");
  const keyword = document.getElementById("searchTopic").value.trim().toLowerCase();
  const status = document.getElementById("statusTopicFilter").value;

  const filtered = topicsData.filter((t) => {
    const matchText =
      !keyword ||
      t.title.toLowerCase().includes(keyword) ||
      (t.chapter || "").toLowerCase().includes(keyword) ||
      (t.example || "").toLowerCase().includes(keyword);
    const matchStatus = !status || t.status === status;
    return matchText && matchStatus;
  });

  if (!filtered.length) {
    UI.renderEmpty(container, "Chưa có chủ đề phù hợp", "Hãy bấm '+ Thêm chủ đề' để tạo nội dung bài giảng mới.");
    return;
  }

  container.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Chương</th>
            <th>Tiêu đề & tóm tắt</th>
            <th>Ví dụ minh họa</th>
            <th>Thời lượng</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          ${filtered
            .map(
              (t) => `
                <tr>
                  <td><strong>${UI.escapeHtml(t.chapter)}</strong></td>
                  <td>
                    <strong>${UI.escapeHtml(t.title)}</strong>
                    <div class="text-muted">${UI.escapeHtml(t.summary)}</div>
                  </td>
                  <td>${UI.escapeHtml(t.example || "—")}</td>
                  <td>${Number(t.durationMinutes) || 0} phút</td>
                  <td>${UI.badgeStatus(t.status)}</td>
                  <td>
                    <div class="actions-group">
                      <button type="button" class="btn btn-outline btn-sm" onclick="editTopic(${t.id})">Sửa</button>
                      <button type="button" class="btn btn-danger btn-sm" onclick="deleteTopic(${t.id})">Xóa</button>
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

function openTopicForm(topic) {
  const form = document.getElementById("topicForm");
  UI.clearFormErrors(form);
  form.reset();
  editingTopicId = topic ? topic.id : null;
  document.getElementById("topicModalTitle").textContent = topic ? "Sửa chủ đề lý thuyết" : "Thêm chủ đề lý thuyết";

  if (topic) {
    form.chapter.value = topic.chapter || "";
    form.title.value = topic.title || "";
    form.summary.value = topic.summary || "";
    form.example.value = topic.example || "";
    form.durationMinutes.value = topic.durationMinutes || 45;
    form.status.value = topic.status || "draft";
  }

  UI.openModal("topicModal");
}

window.editTopic = function (id) {
  const item = topicsData.find((t) => Number(t.id) === Number(id));
  if (item) openTopicForm(item);
};

async function handleSaveTopic(e) {
  e.preventDefault();
  const form = e.target;
  UI.clearFormErrors(form);

  let valid = true;
  if (!form.chapter.value.trim()) {
    UI.setFieldError(form, "chapter", "Vui lòng nhập tên chương (VD: Chương 6).");
    valid = false;
  }
  if (!form.title.value.trim()) {
    UI.setFieldError(form, "title", "Vui lòng nhập tiêu đề bài giảng.");
    valid = false;
  }
  const duration = Number(form.durationMinutes.value);
  if (!duration || duration <= 0) {
    UI.setFieldError(form, "durationMinutes", "Thời lượng phải lớn hơn 0 phút.");
    valid = false;
  }
  if (!valid) return;

  const payload = {
    courseId: 1,
    chapter: form.chapter.value.trim(),
    title: form.title.value.trim(),
    summary: form.summary.value.trim(),
    example: form.example.value.trim(),
    durationMinutes: duration,
    status: form.status.value,
    updatedAt: UI.todayIso()
  };

  try {
    if (editingTopicId) {
      await API.update("topics", editingTopicId, payload);
      UI.showToast("Đã cập nhật chủ đề!", "success");
    } else {
      await API.create("topics", payload);
      UI.showToast("Đã thêm chủ đề mới!", "success");
    }
    UI.closeModal("topicModal");
    await loadTopics();
  } catch (err) {
    UI.showToast(err.message, "error");
  }
}

window.deleteTopic = async function (id) {
  if (!(await UI.confirm("Xóa chủ đề lý thuyết này?", { title: "Xóa chủ đề", confirmText: "Xóa", danger: true }))) return;
  try {
    await API.remove("topics", id);
    UI.showToast("Đã xóa chủ đề.", "success");
    await loadTopics();
  } catch (err) {
    UI.showToast(err.message, "error");
  }
};
