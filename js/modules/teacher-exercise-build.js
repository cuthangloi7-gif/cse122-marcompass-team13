/* ============================================================
   teacher-exercise-build.js - Soan de & Cham bai tap (C/R/U/D)
   Co 2 tab:
   1. Danh sach de bai tap (them, sua, dong/mo, xoa)
   2. Bai nop cua sinh vien (loc cho cham / da cham, cham diem & phan hoi)
   ============================================================ */

let exercisesData = [];
let submissionsData = [];
let editingExerciseId = null;
let gradingSubmissionId = null;

document.addEventListener("DOMContentLoaded", () => {
  UI.initLayout(
    "exercise",
    "Quản lý bài tập & Chấm điểm",
    "Soạn đề phân tích chiến dịch 4P, chấm điểm và phản hồi cho sinh viên"
  );

  // Chuyen tab
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.getElementById("addExerciseBtn").addEventListener("click", () => openExerciseForm(null));
  document.getElementById("filterP").addEventListener("change", renderExercises);
  document.getElementById("filterSubStatus").addEventListener("change", renderSubmissions);
  document.getElementById("exerciseForm").addEventListener("submit", handleSaveExercise);
  document.getElementById("gradeForm").addEventListener("submit", handleSaveGrade);

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => UI.closeModal(btn.dataset.closeModal));
  });

  // Neu mo tu Dashboard (?tab=submissions) thi mo thang tab bai nop
  const params = new URLSearchParams(location.search);
  if (params.get("tab") === "submissions") {
    switchTab("submissions");
  }

  loadAll();
});

function switchTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === tabName);
  });
  document.getElementById("tabExercises").style.display = tabName === "exercises" ? "block" : "none";
  document.getElementById("tabSubmissions").style.display = tabName === "submissions" ? "block" : "none";
}

async function loadAll() {
  const exContainer = document.getElementById("exerciseTableContainer");
  const subContainer = document.getElementById("submissionTableContainer");
  UI.renderLoading(exContainer);
  UI.renderLoading(subContainer);

  try {
    const [exercises, submissions] = await Promise.all([
      API.list("exercises"),
      API.list("submissions")
    ]);
    exercisesData = exercises;
    submissionsData = submissions;
    renderExercises();
    renderSubmissions();
  } catch (err) {
    UI.renderError(exContainer, err.message);
    UI.renderError(subContainer, err.message);
  }
}

function renderExercises() {
  const container = document.getElementById("exerciseTableContainer");
  const focusP = document.getElementById("filterP").value;
  const filtered = exercisesData.filter((e) => !focusP || e.focusP === focusP);

  if (!filtered.length) {
    UI.renderEmpty(container, "Không có bài tập nào", "Bấm '+ Tạo bài tập' để giao bài mới cho lớp.");
    return;
  }

  container.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Tiêu đề bài tập</th>
            <th>Khâu 4P</th>
            <th>Hạn nộp</th>
            <th>Bài nộp</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          ${filtered
            .map((e) => {
              const count = submissionsData.filter((s) => Number(s.exerciseId) === Number(e.id)).length;
              return `
                <tr>
                  <td>
                    <strong>${UI.escapeHtml(e.title)}</strong>
                    <div class="text-muted">${UI.escapeHtml(e.prompt)}</div>
                  </td>
                  <td><span class="badge badge-info">${UI.escapeHtml(e.focusP)}</span></td>
                  <td>${UI.escapeHtml(e.dueDate)}</td>
                  <td>${count} bài</td>
                  <td>${UI.badgeStatus(e.status)}</td>
                  <td>
                    <div class="actions-group">
                      <button type="button" class="btn btn-outline btn-sm" onclick="editExercise(${e.id})">Sửa</button>
                      <button type="button" class="btn btn-danger btn-sm" onclick="deleteExercise(${e.id})">Xóa</button>
                    </div>
                  </td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderSubmissions() {
  const container = document.getElementById("submissionTableContainer");
  const status = document.getElementById("filterSubStatus").value;
  const filtered = submissionsData.filter((s) => !status || s.status === status);

  if (!filtered.length) {
    UI.renderEmpty(container, "Không có bài nộp phù hợp", "Chưa có sinh viên nộp bài ở trạng thái này.");
    return;
  }

  container.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Sinh viên</th>
            <th>Bài tập & Khâu 4P</th>
            <th>Ngày nộp</th>
            <th>Điểm</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          ${filtered
            .map((s) => {
              const ex = exercisesData.find((e) => Number(e.id) === Number(s.exerciseId));
              return `
                <tr>
                  <td><strong>${UI.escapeHtml(s.studentName)}</strong></td>
                  <td>
                    ${UI.escapeHtml(ex ? ex.title : "Bài tập #" + s.exerciseId)}
                    <div class="text-muted">${ex ? UI.escapeHtml(ex.focusP) : ""}</div>
                  </td>
                  <td>${UI.escapeHtml(s.submittedAt)}</td>
                  <td><strong>${s.score !== null && s.score !== undefined ? s.score + " / 10" : "—"}</strong></td>
                  <td>${UI.badgeStatus(s.status)}</td>
                  <td>
                    <button type="button" class="btn btn-primary btn-sm" onclick="openGradeModal(${s.id})">
                      ${s.status === "graded" ? "Sửa điểm" : "Chấm bài"}
                    </button>
                  </td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
}

function openExerciseForm(ex) {
  const form = document.getElementById("exerciseForm");
  UI.clearFormErrors(form);
  form.reset();
  editingExerciseId = ex ? ex.id : null;
  document.getElementById("exerciseModalTitle").textContent = ex ? "Sửa bài tập" : "Tạo bài tập mới";

  if (ex) {
    form.title.value = ex.title || "";
    form.focusP.value = ex.focusP || "Product";
    form.dueDate.value = ex.dueDate || "";
    form.status.value = ex.status || "open";
    form.prompt.value = ex.prompt || "";
  }
  UI.openModal("exerciseModal");
}

window.editExercise = function (id) {
  const item = exercisesData.find((e) => Number(e.id) === Number(id));
  if (item) openExerciseForm(item);
};

async function handleSaveExercise(e) {
  e.preventDefault();
  const form = e.target;
  UI.clearFormErrors(form);

  let valid = true;
  if (!form.title.value.trim()) {
    UI.setFieldError(form, "title", "Vui lòng nhập tiêu đề bài tập.");
    valid = false;
  }
  if (!form.dueDate.value) {
    UI.setFieldError(form, "dueDate", "Vui lòng chọn hạn nộp.");
    valid = false;
  }
  if (!form.prompt.value.trim()) {
    UI.setFieldError(form, "prompt", "Vui lòng nhập yêu cầu đề bài.");
    valid = false;
  }
  if (!valid) return;

  const payload = {
    title: form.title.value.trim(),
    focusP: form.focusP.value,
    dueDate: form.dueDate.value,
    maxScore: 10,
    status: form.status.value,
    prompt: form.prompt.value.trim(),
    topicId: 3
  };

  try {
    if (editingExerciseId) {
      await API.update("exercises", editingExerciseId, payload);
      UI.showToast("Đã cập nhật bài tập!", "success");
    } else {
      await API.create("exercises", { ...payload, createdAt: UI.todayIso() });
      UI.showToast("Đã tạo bài tập mới!", "success");
    }
    UI.closeModal("exerciseModal");
    await loadAll();
  } catch (err) {
    UI.showToast(err.message, "error");
  }
}

window.deleteExercise = async function (id) {
  if (!(await UI.confirm("Xóa bài tập này?", { title: "Xóa bài tập", confirmText: "Xóa", danger: true }))) return;
  try {
    await API.remove("exercises", id);
    UI.showToast("Đã xóa bài tập.", "success");
    await loadAll();
  } catch (err) {
    UI.showToast(err.message, "error");
  }
};

window.openGradeModal = function (id) {
  const sub = submissionsData.find((s) => Number(s.id) === Number(id));
  if (!sub) return;
  const ex = exercisesData.find((e) => Number(e.id) === Number(sub.exerciseId));
  const form = document.getElementById("gradeForm");
  UI.clearFormErrors(form);
  gradingSubmissionId = sub.id;

  document.getElementById("gradeStudentInfo").innerHTML = `
    <p><strong>Sinh viên:</strong> ${UI.escapeHtml(sub.studentName)} · <strong>Ngày nộp:</strong> ${UI.escapeHtml(sub.submittedAt)}</p>
    <p style="margin-top:6px;"><strong>Bài tập:</strong> ${UI.escapeHtml(ex ? ex.title : "#" + sub.exerciseId)}</p>
    <div class="mix-box" style="margin-top:10px;">
      <h4>Nội dung bài làm</h4>
      <div>${UI.escapeHtml(sub.content)}</div>
    </div>
  `;

  form.score.value = sub.score !== null && sub.score !== undefined ? sub.score : "";
  form.feedback.value = sub.feedback || "";
  UI.openModal("gradeModal");
};

async function handleSaveGrade(e) {
  e.preventDefault();
  const form = e.target;
  UI.clearFormErrors(form);

  const scoreVal = Number(form.score.value);
  if (form.score.value === "" || Number.isNaN(scoreVal) || scoreVal < 0 || scoreVal > 10) {
    UI.setFieldError(form, "score", "Điểm phải nằm trong khoảng từ 0 đến 10.");
    return;
  }
  if (!form.feedback.value.trim()) {
    UI.setFieldError(form, "feedback", "Vui lòng nhập nhận xét cho sinh viên.");
    return;
  }

  try {
    await API.update("submissions", gradingSubmissionId, {
      score: scoreVal,
      feedback: form.feedback.value.trim(),
      status: "graded"
    });
    UI.showToast("Đã lưu điểm và phản hồi!", "success");
    UI.closeModal("gradeModal");
    await loadAll();
  } catch (err) {
    UI.showToast(err.message, "error");
  }
}
