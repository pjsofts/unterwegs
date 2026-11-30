import crypto from "node:crypto";

const { APP_PASSWORD, SESSION_SECRET, GITHUB_TOKEN, DATA_REPO, DATA_BRANCH = "main" } = process.env;
const COOKIE = "life_s";
const MAX_AGE = 60 * 60 * 24 * 90; // 90 days

function sign(value) {
  return crypto.createHmac("sha256", SESSION_SECRET).update(value).digest("base64url");
}

function safeEqual(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

export function checkPassword(pw) {
  if (!APP_PASSWORD || !SESSION_SECRET) throw new Error("server not configured");
  const a = crypto.createHash("sha256").update(String(pw ?? "")).digest();
  const b = crypto.createHash("sha256").update(APP_PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
}

export function setSession(res) {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  const token = `${exp}.${sign(exp)}`;
  res.setHeader("Set-Cookie", `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${MAX_AGE}`);
}

export function clearSession(res) {
  res.setHeader("Set-Cookie", `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`);
}

export function isAuthed(req) {
  if (!SESSION_SECRET) return false;
  const raw = req.headers.cookie || "";
  const m = raw.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!m) return false;
  const [exp, sig] = m[1].split(".");
  if (!exp || !sig || !safeEqual(sig, sign(exp))) return false;
  return Number(exp) > Date.now() / 1000;
}

// ---- GitHub contents API as a tiny JSON store: one file per month, data/YYYY-MM.json ----
const API = "https://api.github.com";
const gh = (path, init = {}) =>
  fetch(`${API}/repos/${DATA_REPO}/contents/${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "unterwegs",
      ...(init.headers || {}),
    },
  });

export const MONTH_RE = /^\d{4}-\d{2}$/;
export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function readMonth(month) {
  const r = await gh(`data/${month}.json?ref=${DATA_BRANCH}`);
  if (r.status === 404) return { data: { days: {}, milestones: {} }, sha: null };
  if (!r.ok) throw new Error(`github read ${r.status}`);
  const j = await r.json();
  const data = JSON.parse(Buffer.from(j.content, "base64").toString("utf8"));
  data.days ||= {};
  data.milestones ||= {};
  return { data, sha: j.sha };
}

async function writeMonth(month, data, sha, message) {
  const body = {
    message,
    branch: DATA_BRANCH,
    content: Buffer.from(JSON.stringify(data, null, 1) + "\n").toString("base64"),
    ...(sha ? { sha } : {}),
  };
  return gh(`data/${month}.json`, { method: "PUT", body: JSON.stringify(body) });
}

// Read-modify-write with one retry on a sha conflict.
export async function updateMonth(month, mutate, message) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, sha } = await readMonth(month);
    mutate(data);
    const r = await writeMonth(month, data, sha, message);
    if (r.ok) return data;
    if (r.status !== 409 && r.status !== 422) throw new Error(`github write ${r.status}`);
  }
  throw new Error("github write conflict");
}
