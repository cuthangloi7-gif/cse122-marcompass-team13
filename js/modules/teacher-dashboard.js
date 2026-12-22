/* ============================================================
   teacher-dashboard.js - Tong quan cho Giang vien (R)
   Hien thi so lieu nhanh: lop, chien dich, bai tap, diem TB
   va danh sach bai nop dang cho cham.
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  UI.initLayout("dashboard", "Dashboard giảng viên", "Tổng quan lớp học, học liệu và tiến độ chấm bài");
  loadDashboard();
});

async function loadDashboard() {
  const statsEl = document.getElementById("statsGrid");
  const pendingEl = document.getElementById("pendingList");
  const campaignEl = document.getElementById("recentCampaigns");

  UI.renderLoading(pendingEl);
  UI.renderLoading(campaignEl);

  try {
    const [users, campaigns, topics, exercises, submissions] = await Promise.all([
      API.list("users"),
      API.list("campaigns"),
      API.list("topics"),
      API.list("exercises"),
      API.list("submissions")
    ]);

    const students = users.filter((u) => u.role === "student");
    const activeCampaigns = campaigns.filter((c) => c.status !== "archived");
    const pendingSubs = submissions.filter((s) => s.status === "pending");
    const gradedSubs = submissions.filter((s) => s.status === "graded" && s.score !== null);
    const avgScore = gradedSubs.length
      ? (gradedSubs.reduce((sum, s) => sum + Number(s.score), 0) / gradedSubs.length).toFixed(1)
      : "—";

    // 4 the thong ke KPI
    statsEl.innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Sinh viên trong lớp</div>
        <div class="stat-value">${students.length}</div>
        <div class="stat-note">Môn Nguyên lý Marketing</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Chiến dịch & Case study</div>
        <div class="stat-value">${activeCampaigns.length}</div>
        <div class="stat-note">${topics.length} chủ đề lý thuyết</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Bài nộp chờ chấm</div>
        <div class="stat-value">${pendingSubs.length}</div>
        <div class="stat-note">Tổng ${exercises.length} bài tập đã tạo</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Điểm trung bình lớp</div>
        <div class="stat-value">${avgScore}</div>
        <div class="stat-note">Trên ${gradedSubs.length} bài đã chấm</div>
      </div>
    `;

    // Danh sach bai nop cho cham
    if (!pendingSubs.length) {
      UI.renderEmpty(pendingEl, "Không có bài chờ chấm", "Tuyệt vời! Bạn đã chấm hết các bài sinh viên nộp.");
    } else {
      pendingEl.innerHTML = `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Sinh viên</th>
                <th>Bài tập</th>
                <th>Ngày nộp</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              ${pendingSubs
                .map((sub) => {
                  const ex = exercises.find((e) => Number(e.id) === Number(sub.exerciseId));
                  return `
                    <tr>
                      <td><strong>${UI.escapeHtml(sub.studentName)}</strong></td>
                      <td>${UI.escapeHtml(ex ? ex.title : "Bài tập #" + sub.exerciseId)}</td>
                      <td>${UI.escapeHtml(sub.submittedAt)}</td>
                      <td><a class="btn btn-primary btn-sm" href="teacher-exercise-build.html?tab=submissions">Chấm ngay</a></td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      `;
    }

    // Chien dich moi nhat
    if (!activeCampaigns.length) {
      UI.renderEmpty(campaignEl, "Chưa có chiến dịch nào", "Hãy sang trang Chiến dịch & Case study để tạo mới.");
    } else {
      campaignEl.innerHTML = `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tên chiến dịch</th>
                <th>Phân khúc</th>
                <th>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              ${activeCampaigns
                .slice(0, 5)
                .map(
                  (c) => `
                    <tr>
                      <td>
                        <strong>${UI.escapeHtml(c.name)}</strong>
                        <div class="text-muted">${UI.escapeHtml(c.brand)} ${c.isCaseStudy ? "· Case study" : ""}</div>
                      </td>
                      <td>${UI.escapeHtml(c.segment)}</td>
                      <td>${UI.badgeStatus(c.status)}</td>
                    </tr>
                  `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      `;
    }
  } catch (err) {
    UI.renderError(pendingEl, err.message);
    UI.renderError(campaignEl, err.message);
  }
}
