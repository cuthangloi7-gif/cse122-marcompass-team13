import { SEED } from "../assets/data/seed.js";

const DB_KEY = "marcompass_db_v1";
const SESSION_KEY = "marcompass_session_v1";
const DB_VERSION = 1;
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
const LATENCY_MIN = 160;
const LATENCY_MAX = 260;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomLatency() {
  return wait(LATENCY_MIN + Math.random() * (LATENCY_MAX - LATENCY_MIN));
}

function isValidDb(data) {
  return (
    data &&
    typeof data === "object" &&
    data.version === DB_VERSION &&
    COLLECTIONS.every((name) => Array.isArray(data[name]))
  );
}

function buildSeedDb() {
  const db = { version: DB_VERSION };
  COLLECTIONS.forEach((name) => {
    db[name] = structuredClone(SEED[name] || []);
  });
  return db;
}

function loadDb() {
  let db = null;
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) db = JSON.parse(raw);
  } catch {
    db = null;
  }
  if (!isValidDb(db)) {
    db = buildSeedDb();
    saveDb(db);
  }
  return db;
}

function saveDb(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    throw new Error("Không thể lưu dữ liệu vào trình duyệt. Hãy kiểm tra dung lượng lưu trữ và thử lại.");
  }
}

function readSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeSession(session) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
}

function requireCollection(db, collection) {
  if (!COLLECTIONS.includes(collection)) {
    throw new Error(`Bộ sưu tập dữ liệu không hợp lệ: ${collection}`);
  }
  return db[collection];
}

function toId(id) {
  const num = Number(id);
  return Number.isFinite(num) ? num : id;
}

export async function list(collection, filter) {
  await randomLatency();
  const db = loadDb();
  let rows = requireCollection(db, collection);
  if (filter && typeof filter === "object") {
    const entries = Object.entries(filter).filter(([, value]) => value !== undefined);
    rows = rows.filter((row) => entries.every(([key, value]) => row[key] === value));
  }
  return structuredClone(rows);
}

export async function get(collection, id) {
  await randomLatency();
  const db = loadDb();
  const row = requireCollection(db, collection).find((item) => item.id === toId(id));
  return row ? structuredClone(row) : null;
}

export async function create(collection, data) {
  await randomLatency();
  const db = loadDb();
  const rows = requireCollection(db, collection);
  const nextId = rows.reduce((max, row) => Math.max(max, Number(row.id) || 0), 0) + 1;
  const now = new Date().toISOString();
  const row = { ...structuredClone(data), id: nextId, createdAt: now, updatedAt: now };
  rows.push(row);
  saveDb(db);
  return structuredClone(row);
}

export async function update(collection, id, patch) {
  await randomLatency();
  const db = loadDb();
  const rows = requireCollection(db, collection);
  const row = rows.find((item) => item.id === toId(id));
  if (!row) throw new Error("Không tìm thấy dữ liệu cần cập nhật.");
  Object.assign(row, structuredClone(patch), { updatedAt: new Date().toISOString() });
  saveDb(db);
  return structuredClone(row);
}

export async function remove(collection, id) {
  await randomLatency();
  const db = loadDb();
  const rows = requireCollection(db, collection);
  const index = rows.findIndex((item) => item.id === toId(id));
  if (index === -1) throw new Error("Không tìm thấy dữ liệu cần xoá.");
  rows.splice(index, 1);
  saveDb(db);
  return true;
}

export function getSessionUser() {
  const session = readSession();
  if (!session || session.userId == null) return null;
  const db = loadDb();
  const user = db.users.find((item) => item.id === toId(session.userId));
  return user ? structuredClone(user) : null;
}

export async function login(email, password) {
  await randomLatency();
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanEmail) throw new Error("Vui lòng nhập email.");
  if (!password) throw new Error("Vui lòng nhập mật khẩu.");
  const db = loadDb();
  const user = db.users.find((item) => String(item.email).toLowerCase() === cleanEmail);
  if (!user || user.password !== password) {
    throw new Error("Email hoặc mật khẩu không đúng. Hãy thử lại hoặc dùng tài khoản demo.");
  }
  writeSession({ userId: user.id, loggedInAt: new Date().toISOString() });
  return structuredClone(user);
}

export async function loginAs(userId) {
  await randomLatency();
  const db = loadDb();
  const user = db.users.find((item) => item.id === toId(userId));
  if (!user) throw new Error("Tài khoản demo không tồn tại.");
  writeSession({ userId: user.id, loggedInAt: new Date().toISOString() });
  return structuredClone(user);
}

export function logout() {
  writeSession(null);
}

export function resetDb() {
  localStorage.removeItem(DB_KEY);
  writeSession(null);
  return loadDb();
}
