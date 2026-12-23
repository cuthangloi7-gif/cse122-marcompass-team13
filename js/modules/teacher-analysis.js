/* ============================================================
   teacher-analysis.js - Phan tich lop & khau 4P hay yeu (R)
   Tinh diem trung binh theo tung P (Product, Price, Place, Promotion)
   va liet ke sinh vien can ho tro them.
   ============================================================ */

const P_GROUPS = [
  { key: "Product", label: "Product (Sản phẩm)" },
  { key: "Price", label: "Price (Giá)" },
  { key: "Place", label: "Place (Phân phối)" },
  { key: "Promotion", label: "Promotion (Truyền thông)" }
];

document.addEventListener("DOMContentLoaded", () => {
  UI.initLayout(
    "analysis",
    "Phân tích lớp học",
    "Theo dõi mức nắm bài và phát hiện khâu 4P sinh viên đang yếu"
  );
  loadAnalysis();
});

async function loadAnalysis() {
  const statsEl = document.getElementById("analysisStats");
  const chartEl = document.getElementById("fourPChart");
  const weakestEl = document.getElementById("weakestAdvice");
  const tableEl = document.getElementById("studentScoreTable");

  UI.renderLoading(chartEl);
  UI.renderLoading(tableEl);

  try {
    const [users, exercises, submissions] = await Promise.all([
      API.list("users"),
      API.list("exercises"),
      API.list("submissions")
    ]);

    const students = users.filter((u) => u.role === "student");
    const graded = submissions.filter((s) => s.status === "graded" && s.score !== null);

    if (!graded.length) {
      UI.renderEmpty(chartEl, "Chưa có dữ liệu điểm", "Hãy chấm ít nhất 1 bài nộp ở trang Bài tập & Chấm điểm.");
      UI.renderEmpty(tableEl, "Chưa có bảng điểm", "Khi có bài được chấm, bảng tổng hợp sẽ tự hiện tại đây.");
      weakestEl.innerHTML = `<div class="text-muted">Chưa đủ dữ liệu để gợi ý.</div>`;
      return;
    }

    const overallAvg = (graded.reduce((sum, s) => sum + Number(s.score), 0) / graded.length).toFixed(1);
    const passRate = Math.round((graded.filter((s) => Number(s.score) >= 5).length / graded.length) * 100);
    const pendingCount = submissions.filter((s) => s.status === "pending").length;

    // Tinh diem TB cho tung khau trong 4P
    const pStats = P_GROUPS.map((group) => {
      // Khu Sinh viên ghi pScores theo khóa viết thường (product/price/...)
      const pKey = group.key.toLowerCase();
      // Ưu tiên điểm từng nhánh P của bài nộp chuẩn hoá (khu Sinh viên ghi pScores)
      const withP = graded.filter((s) => s.pScores && s.pScores[pKey] != null);
      if (withP.length) {
        const avgP = withP.reduce((sum, s) => sum + Number(s.pScores[pKey]), 0) / withP.length;
        return { ...group, count: withP.length, avg: Number(avgP.toFixed(1)) };
      }
      const exIds = exercises
        .filter((e) => e.focusP && String(e.focusP).toLowerCase() === pKey)
        .map((e) => Number(e.id));
      const matched = graded.filter((s) => exIds.includes(Number(s.exerciseId)));
      const avg = matched.length
        ? matched.reduce((sum, s) => sum + Number(s.score), 0) / matched.length
        : 0;
      return { ...group, count: matched.length, avg: Number(avg.toFixed(1)) };
    });

    const withData = pStats.filter((p) => p.count > 0);
    const weakest = withData.length
      ? withData.reduce((min, cur) => (cur.avg < min.avg ? cur : min))
      : null;

    statsEl.innerHTML = `
      <div class="stat-card">
        <div class="stat-label">Điểm trung bình lớp</div>
        <div class="stat-value">${overallAvg}</div>
        <div class="stat-note">Thang điểm 10</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Tỷ lệ đạt (>= 5 điểm)</div>
        <div class="stat-value">${passRate}%</div>
        <div class="stat-note">${graded.length} bài đã chấm</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Khâu 4P yếu nhất</div>
        <div class="stat-value">${weakest ? weakest.key : "—"}</div>
        <div class="stat-note">${weakest ? "TB " + weakest.avg + " điểm" : "Chưa có dữ liệu"}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Bài chưa chấm</div>
        <div class="stat-value">${pendingCount}</div>
        <div class="stat-note">Cần xử lý sớm</div>
      </div>
    `;

    // Bieu do thanh ngang 4P
    chartEl.innerHTML = `
      <div class="bar-list">
        ${pStats
          .map((p) => {
            const pct = Math.max(0, Math.min(100, p.avg * 10));
            const colorCls = p.avg >= 7.5 ? "good" : p.avg >= 6 ? "mid" : "weak";
            return `
              <div class="bar-row">
                <div class="bar-meta">
                  <span>${UI.escapeHtml(p.label)} (${p.count} bài)</span>
                  <span>${p.count ? p.avg + " / 10" : "Chưa có"}</span>
                </div>
                <div class="bar-track">
                  <div class="bar-fill ${p.count ? colorCls : ""}" style="width:${pct}%"></div>
                </div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    // Goi y cho giang vien
    if (weakest) {
      weakestEl.innerHTML = `
        <div class="mix-box" style="background:var(--danger-soft);border-color:#fecaca;">
          <h4 style="color:var(--danger);">Khâu cần ôn tập lại: ${UI.escapeHtml(weakest.label)}</h4>
          <p style="margin-top:6px;">
            Điểm trung bình hiện tại chỉ <strong>${weakest.avg} / 10</strong> (${weakest.count} bài đã chấm).
            Giảng viên nên dành thêm 15 phút đầu buổi tới để chữa ví dụ thực tế và cho bài luyện ngắn về phần này.
          </p>
        </div>
        <div class="mix-box" style="margin-top:12px;">
          <h4>Hành động nhanh</h4>
          <div class="actions-group" style="margin-top:8px;">
            <a class="btn btn-outline btn-sm" href="teacher-topic-manage.html">Bổ sung ví dụ lý thuyết</a>
            <a class="btn btn-primary btn-sm" href="teacher-exercise-build.html">Giao thêm bài tập</a>
          </div>
        </div>
      `;
    }

    // Bang diem trung binh theo tung sinh vien
    tableEl.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Sinh viên</th>
              <th>Email</th>
              <th>Số bài đã chấm</th>
              <th>Điểm TB</th>
              <th>Đánh giá</th>
            </tr>
          </thead>
          <tbody>
            ${students
              .map((st) => {
                const stSubs = graded.filter((s) => Number(s.studentId) === Number(st.id));
                const avg = stSubs.length
                  ? (stSubs.reduce((sum, s) => sum + Number(s.score), 0) / stSubs.length).toFixed(1)
                  : null;
                const badge =
                  avg === null
                    ? '<span class="badge badge-gray">Chưa có điểm</span>'
                    : Number(avg) >= 8
                    ? '<span class="badge badge-success">Nắm tốt</span>'
                    : Number(avg) >= 6.5
                    ? '<span class="badge badge-info">Khá ổn</span>'
                    : '<span class="badge badge-warning">Cần hỗ trợ</span>';
                return `
                  <tr>
                    <td><strong>${UI.escapeHtml(st.name)}</strong></td>
                    <td class="text-muted">${UI.escapeHtml(st.email)}</td>
                    <td>${stSubs.length} bài</td>
                    <td><strong>${avg !== null ? avg : "—"}</strong></td>
                    <td>${badge}</td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  } catch (err) {
    UI.renderError(chartEl, err.message);
    UI.renderError(tableEl, err.message);
  }
}
