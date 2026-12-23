/* ============================================================
   js/teacher-api.js - Tang du lieu khu Giang vien (SV2)
   Dung KHO CHUNG marcompass_db_v1 voi js/api.js (mot nguồn sự thật):
   - Lan dau mo khu giang vien: nap du lieu mau cua SV2
     (window.SEED_DATA trong js/teacher-seed-data.js) vao kho chung
     theo schema canonical (id doi xung +20, email ve mien chuan).
   - Khi DOC: chuan hoa ban ghi sang dang ma 5 module giang viên can
     (submissions.content/studentName, exercises.focusP,
      topics.chapter/durationMinutes, campaigns.segment/budget...).
   - Khi GHI: điền thêm trường chia sẻ (questions[], segmentId,
      isPublic, gradedAt/gradedBy...) để khu Sinh viên / Quản trị
      đọc được ngay lập tức.
   JSON Server chỉ còn là tuỳ chọn lúc dev; mock API LocalStorage đáp
   ứng đúng mục 13 đề cương.
   ============================================================ */

(function () {
  const DB_KEY = "marcompass_db_v1";
  const SESSION_KEY = "marcompass_session_v1";
  const PREFS_KEY = "marcompass_prefs_v1";
  const SV2_MERGED = "sv2MergedV1";
  const COLLECTIONS = [
    "users",
    "courses",
    "topics",
    "segments",
    "campaigns",
    "mktMixes",
    "journeys",
    "exercises",
    "submissions"
  ];
  const P_KEYS = ["product", "price", "place", "promotion"];
  const P_LABELS = {
    product: "Sản phẩm (Product)",
    price: "Giá (Price)",
    place: "Phân phối (Place)",
    promotion: "Truyền thông (Promotion)"
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function readJson(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  }

  function saveDb(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  function isValidDb(db) {
    return (
      db &&
      db.version === 1 &&
      COLLECTIONS.every((name) => Array.isArray(db[name]))
    );
  }

  // Nap seed SV1 (module ES) roi merge seed SV2, tra ve kho chung.
  async function loadDb() {
    let db = readJson(DB_KEY);
    if (!isValidDb(db)) {
      const seedUrl = new URL("../assets/data/seed.js", document.baseURI).href;
      const mod = await import(seedUrl);
      db = { version: 1 };
      COLLECTIONS.forEach((name) => {
        db[name] = clone(mod.SEED[name] || []);
      });
      db[SV2_MERGED] = false;
    }
    if (!db[SV2_MERGED]) {
      mergeSv2Seed(db);
      db[SV2_MERGED] = true;
      saveDb(db);
    }
    return db;
  }

  // SV2 seed chỉ bổ sung người dùng / khóa / chủ đề vào kho chung.
  // Bài tập, bài nộp, chiến dịch lấy theo schema SV1 (nguồn duy nhất)
  // để chuỗi SV nộp -> GV chấm -> Admin xem được xuyên suốt.
  function mergeSv2Seed(db) {
    const extra = clone(window.SEED_DATA || {});
    const exists = (coll, id) => (db[coll] || []).some((r) => Number(r.id) === id);

    (extra.users || []).forEach((u) => {
      if (u.role === "admin") return; // vai tro quan tri da co ben SV1
      u.id = Number(u.id) + 20;
      u.email = String(u.email).replace("@tlus.edu.vn", "@e.tlu.edu.vn");
      if (!u.password) u.password = "123456";
      u.createdAt = u.createdAt || "2026-09-01";
      if (!exists("users", u.id)) db.users.push(u);
    });

    (extra.courses || []).forEach((c) => {
      c.id = Number(c.id) + 20;
      if (c.teacherId != null) c.teacherId = Number(c.teacherId) + 20;
      if (!exists("courses", c.id)) db.courses.push(c);
    });

    (extra.topics || []).forEach((t, i) => {
      t.id = Number(t.id) + 20;
      if (t.courseId != null) t.courseId = Number(t.courseId) + 20;
      const m = String(t.chapter || "").match(/\d+/);
      t.order = Number(t.order) || (m ? Number(m[0]) : i + 1);
      t.lessons = Number(t.lessons) || Math.max(1, Math.round((Number(t.durationMinutes) || 45) / 15));
      t.icon = t.icon || "📚";
      if (!exists("topics", t.id)) db.topics.push(t);
    });
  }

  // ----- DOC: chuan hoa ve dang khu giang vien can -----
  function normalize(resource, rows, db) {
    if (resource === "campaigns") {
      const segById = {};
      (db.segments || []).forEach((s) => (segById[s.id] = s.name));
      return rows.map((c) => ({
        ...c,
        segment: c.segment || segById[c.segmentId] || "",
        isCaseStudy: c.isCaseStudy != null ? c.isCaseStudy : Boolean(c.isPublic),
        objective: c.objective || c.summary || "",
        budget: c.budget != null ? c.budget : null
      }));
    }
    if (resource === "exercises") {
      return rows.map((e) => ({
        ...e,
        focusP: e.focusP || "Tổng hợp 4P",
        status: e.status || "open"
      }));
    }
    if (resource === "topics") {
      return rows.map((t) => ({
        ...t,
        chapter: t.chapter || "Chương " + (t.order || 1),
        durationMinutes: t.durationMinutes || (Number(t.lessons) || 4) * 15,
        example: t.example || t.summary || "",
        status: t.status || "published",
        updatedAt: t.updatedAt || t.createdAt || ""
      }));
    }
    if (resource === "submissions") {
      const nameById = {};
      db.users.forEach((u) => (nameById[u.id] = u.name));
      return rows.map((s) => ({
        ...s,
        studentName: s.studentName || nameById[s.studentId] || "Sinh viên #" + s.studentId,
        content:
          s.content ||
          (s.answers ? P_KEYS.map((k) => s.answers[k]).filter(Boolean).join("\n\n") : "")
      }));
    }
    return rows;
  }

  // ----- GHI: dien truong chia se de vai khac doc duoc -----
  function decorateCreate(resource, payload, db) {
    const row = clone(payload);
    if (resource === "campaigns") {
      const seg = (db.segments || []).find((s) => s.name === row.segment);
      row.segmentId = seg ? seg.id : row.segmentId || null;
      row.isPublic = row.isCaseStudy != null ? Boolean(row.isCaseStudy) : Boolean(row.isPublic);
      row.isCaseStudy = row.isPublic;
      row.summary = row.summary || row.objective || "";
      row.industry = row.industry || "Khác";
      row.icon = row.icon || "📣";
      row.color = row.color || "indigo";
      row.createdBy = row.createdBy || currentUserId() || null;
    }
    if (resource === "exercises") {
      if (!Array.isArray(row.questions) || !row.questions.length) {
        row.questions = P_KEYS.map((k) => ({
          key: k,
          label: P_LABELS[k],
          hint: row.prompt || "Phân tích nhánh " + P_LABELS[k] + " của chiến dịch."
        }));
      }
      if (row.campaignId == null) {
        const camp = (db.campaigns || []).find((c) => c.status !== "archived");
        row.campaignId = camp ? camp.id : null;
      }
      if (row.courseId == null) row.courseId = 1;
    }
    if (resource === "topics") {
      const m = String(row.chapter || "").match(/\d+/);
      row.order = Number(row.order) || (m ? Number(m[0]) : 1);
      row.lessons = Number(row.lessons) || Math.max(1, Math.round((Number(row.durationMinutes) || 45) / 15));
      row.icon = row.icon || "📚";
      row.courseId = row.courseId || 1;
    }
    return row;
  }

  function decorateUpdate(resource, patch) {
    const p = clone(patch);
    if (resource === "submissions" && p.status === "graded") {
      p.gradedAt = p.gradedAt || new Date().toISOString();
      p.gradedBy = p.gradedBy || currentUserId() || 4;
    }
    return p;
  }

  function currentUserId() {
    const sess = readJson(SESSION_KEY);
    return sess && sess.userId != null ? Number(sess.userId) : null;
  }

  function nextId(rows) {
    return rows.reduce((max, row) => Math.max(max, Number(row.id) || 0), 0) + 1;
  }

  async function list(resource) {
    const db = await loadDb();
    return clone(normalize(resource, db[resource] || [], db));
  }

  async function create(resource, payload) {
    const db = await loadDb();
    const row = decorateCreate(resource, payload, db);
    row.id = nextId(db[resource] || []);
    row.createdAt = row.createdAt || new Date().toISOString();
    row.updatedAt = new Date().toISOString();
    db[resource].push(row);
    saveDb(db);
    return clone(row);
  }

  async function update(resource, id, changes) {
    const db = await loadDb();
    const row = (db[resource] || []).find((item) => String(item.id) === String(id));
    if (!row) throw new Error("Không tìm thấy bản ghi cần cập nhật.");
    Object.assign(row, decorateUpdate(resource, changes), { updatedAt: new Date().toISOString() });
    saveDb(db);
    return clone(row);
  }

  async function remove(resource, id) {
    const db = await loadDb();
    const before = (db[resource] || []).length;
    db[resource] = (db[resource] || []).filter((item) => String(item.id) !== String(id));
    if ((db[resource] || []).length === before) {
      throw new Error("Không tìm thấy bản ghi cần xóa.");
    }
    saveDb(db);
    return true;
  }

  async function resetDemoData() {
    localStorage.removeItem(DB_KEY);
    const db = await loadDb();
    return clone(db);
  }

  // Giu tinh thoai mai voi cac goi cu.
  async function checkServer() {
    return "local";
  }

  function getModeLabel() {
    return "Nguồn: LocalStorage (kho chung marcompass_db_v1)";
  }

  window.API = {
    list,
    create,
    update,
    remove,
    checkServer,
    resetDemoData,
    getModeLabel
  };
})();
