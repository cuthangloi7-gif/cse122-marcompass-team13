/**
 * Cổng đăng nhập cho 5 màn hình Giảng viên.
 *
 * Nạp bằng thẻ <script> thường trong <head> để chạy trước khi trang kịp render.
 * Không import từ js/api.js được vì module thì bị hoãn (defer) tới sau khi parse
 * xong HTML, nên đọc trực tiếp hai khoá lưu trữ mà tầng chia sẻ đang dùng.
 */
(function () {
  var SESSION_KEY = "marcompass_session_v1";
  var DB_KEY = "marcompass_db_v1";
  var PREFS_KEY = "marcompass_prefs_v1";

  function readJson(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch (err) {
      return null;
    }
  }

  // Đồng bộ chế độ tối/sáng + màu nhấn từ trang Cài đặt (lỗi B11).
  // Chạy trong <head>, trước khi trang kịp render nên không nháy màu.
  (function applyTheme() {
    var prefs = readJson(PREFS_KEY) || {};
    var theme = prefs.theme || "system";
    if (theme === "system") {
      theme =
        window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    }
    var root = document.documentElement;
    root.setAttribute("data-mc-theme", theme);
    root.setAttribute("data-bs-theme", theme);
    if (prefs.accent) root.setAttribute("data-mc-accent", prefs.accent);
  })();

  var page = location.pathname.split("/").pop() || "teacher-dashboard.html";
  var session = readJson(SESSION_KEY);
  var db = readJson(DB_KEY);
  var users = db && Array.isArray(db.users) ? db.users : [];
  var user = session && session.userId != null
    ? users.filter(function (item) { return item.id === session.userId; })[0]
    : null;

  if (!user) {
    location.replace("login.html?redirect=" + encodeURIComponent(page + location.search));
    return;
  }

  if (user.role !== "teacher") {
    location.replace("403.html");
    return;
  }

  window.MC_TEACHER_USER = user;
})();
