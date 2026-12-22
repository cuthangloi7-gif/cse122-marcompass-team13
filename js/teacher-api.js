/* ============================================================
   js/api.js - Tang lam viec voi du lieu (CRUD) cho MarCompass
   - Tu dong uu tien goi JSON Server: http://localhost:3000
   - Neu chua bat JSON Server thi tu dong dung LocalStorage
     (khoi tao tu window.SEED_DATA trong js/seed-data.js)
   => Mo file HTML truc tiep hay chay server deu hoat dong 100%!
   ============================================================ */

(function () {
  const API_BASE = "http://localhost:3000";
  const STORAGE_KEY = "marcompass_sv2_db_v1";

  let detectedMode = null; // "server" | "local"

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadLocalDb() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (err) {
        console.warn("Du lieu LocalStorage loi, khoi phuc du lieu mau.", err);
      }
    }
    const seed = clone(window.SEED_DATA || {});
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  function saveLocalDb(db) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }

  // JSON Server chi co khi chay local. Ban deploy khong co :3000, ma trinh
  // duyet van in loi console cho fetch that bai (khong chan duoc bang
  // try/catch) va moi lan tai trang phai cho het timeout 700ms, nen bo qua
  // viec do khi origin khong phai localhost/file.
  function canProbeServer() {
    const host = location.hostname;
    return host === "localhost" || host === "127.0.0.1" || host === "";
  }

  // Kiem tra nhanh xem JSON Server co dang chay khong (timeout 700ms)
  async function checkServer() {
    if (detectedMode) return detectedMode;
    if (!canProbeServer()) {
      detectedMode = "local";
      return detectedMode;
    }
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 700);
      const res = await fetch(`${API_BASE}/campaigns`, { signal: controller.signal });
      clearTimeout(timer);
      detectedMode = res.ok ? "server" : "local";
    } catch {
      detectedMode = "local";
    }
    return detectedMode;
  }

  async function list(resource) {
    const mode = await checkServer();
    if (mode === "server") {
      const res = await fetch(`${API_BASE}/${resource}`);
      if (!res.ok) throw new Error(`Không tải được dữ liệu ${resource}`);
      return res.json();
    }
    const db = loadLocalDb();
    return clone(db[resource] || []);
  }

  async function create(resource, payload) {
    const mode = await checkServer();
    if (mode === "server") {
      const res = await fetch(`${API_BASE}/${resource}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`Không tạo được bản ghi ${resource}`);
      return res.json();
    }
    const db = loadLocalDb();
    const items = db[resource] || [];
    const maxId = items.reduce((m, item) => Math.max(m, Number(item.id) || 0), 0);
    const created = { ...clone(payload), id: maxId + 1 };
    items.push(created);
    db[resource] = items;
    saveLocalDb(db);
    return clone(created);
  }

  async function update(resource, id, changes) {
    const mode = await checkServer();
    if (mode === "server") {
      const res = await fetch(`${API_BASE}/${resource}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes)
      });
      if (!res.ok) throw new Error(`Không cập nhật được bản ghi ${resource}/${id}`);
      return res.json();
    }
    const db = loadLocalDb();
    const items = db[resource] || [];
    const idx = items.findIndex((item) => String(item.id) === String(id));
    if (idx === -1) throw new Error("Không tìm thấy bản ghi cần cập nhật.");
    items[idx] = { ...items[idx], ...clone(changes) };
    db[resource] = items;
    saveLocalDb(db);
    return clone(items[idx]);
  }

  async function remove(resource, id) {
    const mode = await checkServer();
    if (mode === "server") {
      const res = await fetch(`${API_BASE}/${resource}/${id}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error(`Không xóa được bản ghi ${resource}/${id}`);
      return true;
    }
    const db = loadLocalDb();
    const items = db[resource] || [];
    db[resource] = items.filter((item) => String(item.id) !== String(id));
    saveLocalDb(db);
    return true;
  }

  function resetDemoData() {
    const seed = clone(window.SEED_DATA || {});
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    detectedMode = null;
  }

  function getModeLabel() {
    if (detectedMode === "server") return "Nguồn: JSON Server (:3000)";
    if (detectedMode === "local") return "Nguồn: LocalStorage (Offline)";
    return "Nguồn: Đang kiểm tra...";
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
