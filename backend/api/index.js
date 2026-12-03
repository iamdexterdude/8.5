// The 8.5 relay. POST JSON { op, ... }.
//   teacher (password checked against teacher.json in the feed repo): login, publish, remove, password, list, read
//   student (no password):                                             upload (a file to the teacher's Telegram), notify (a line of text), backup (a sealed copy of her data)
//   nudges (no password):  push-sub, push-off, nudges (the phone's own plan of short notes);  tick (secret): send what is due
import { pbkdf2Sync, timingSafeEqual, randomBytes } from "node:crypto";
import webpush from "web-push";

const REPO = process.env.FEED_REPO || "iamdexterdude/8.5-feed", BRANCH = process.env.FEED_BRANCH || "main";
const GH = process.env.GITHUB_TOKEN || "", TG = process.env.TG_BOT_TOKEN || "", CHAT = process.env.TG_CHAT_ID || "";
// a secret mixed into the password hash, so the public teacher.json cannot be attacked offline; set once in the Vercel env
const PEPPER = process.env.TEACHER_PEPPER || "";
const MIN_PW = 4;
const ORIGINS = [/^https:\/\/iamdexterdude\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const PATH_OK = /^(hw\/\d{4}-\d{2}-\d{2}\.json|config\.json|requests\/[a-z0-9-]{1,40}\/(request|part-\d{1,3})\.json|mocks\/index\.json|mocks\/[a-z0-9-]{2,40}\/mock\.json|results\/[a-z0-9-]{2,40}\.json|decks\/index\.json|decks\/[a-z0-9-]{2,40}\.json)$/;
// "Send to Claude": the request and its attachments go to requests/<id>/; the watcher on the teacher's PC answers in status.json
const READ_OK = /^(requests\/[a-z0-9-]{1,40}\/status\.json|students\/[a-z0-9-]{1,40}\.json|config\.json)$/;
const MAX_FILE = 3.5 * 1024 * 1024;

// ---- password: salted PBKDF2 with a server-side pepper. The hash file is public (feed repo); without the pepper it is useless.
let teacherCache = { at: 0, v: undefined };
async function teacherRecord() {
  if (Date.now() - teacherCache.at < 30000 && teacherCache.v !== undefined) return teacherCache.v;
  const r = await gh(`contents/teacher.json?ref=${BRANCH}`);
  const v = r.status === 404 ? null : JSON.parse(Buffer.from((await r.json()).content, "base64").toString("utf8"));
  teacherCache = { at: Date.now(), v }; return v;
}
export function hashPassword(password, salt = randomBytes(16).toString("base64"), iter = 600000) {
  return { alg: "pbkdf2-sha256", iter, salt, hash: pbkdf2Sync(PEPPER + ":" + password, Buffer.from(salt, "base64"), iter, 32, "sha256").toString("base64") };
}
function checkPassword(password, rec) {
  if (!rec || typeof password !== "string" || !password) return false;
  const a = Buffer.from(hashPassword(password, rec.salt, rec.iter).hash, "base64"), b = Buffer.from(rec.hash, "base64");
  return a.length === b.length && timingSafeEqual(a, b);
}
// a few wrong tries, then a pause (per address, per function instance: best effort)
const tries = new Map();
const blocked = (ip) => { const t = tries.get(ip); return !!t && t.n >= 8 && Date.now() < t.until; };
const failed = (ip) => { const t = tries.get(ip) || { n: 0, until: 0 }; t.n++; t.until = Date.now() + 15 * 60000; tries.set(ip, t); };

// ---- GitHub
async function gh(path, init = {}) {
  if (!GH) throw new Error("The relay has no GitHub token.");
  return fetch(`https://api.github.com/repos/${REPO}/${path}`, { ...init, headers: { Authorization: `Bearer ${GH}`, Accept: "application/vnd.github+json", "User-Agent": "eight-publish", ...(init.body ? { "Content-Type": "application/json" } : {}), ...(init.headers || {}) } });
}
async function putFile(path, text, message) {
  let sha; const cur = await gh(`contents/${path}?ref=${BRANCH}`);
  if (cur.ok) sha = (await cur.json()).sha; else if (cur.status !== 404) throw new Error("GitHub " + cur.status);
  const r = await gh(`contents/${path}`, { method: "PUT", body: JSON.stringify({ message, content: Buffer.from(text, "utf8").toString("base64"), branch: BRANCH, ...(sha ? { sha } : {}) }) });
  if (!r.ok) throw new Error("GitHub " + r.status + ": " + ((await r.json().catch(() => ({}))).message || ""));
  return (await r.json()).commit?.sha || "";
}
async function putBase64(path, b64, message) {
  let sha; const cur = await gh(`contents/${path}?ref=${BRANCH}`);
  if (cur.ok) sha = (await cur.json()).sha; else if (cur.status !== 404) throw new Error("GitHub " + cur.status);
  const r = await gh(`contents/${path}`, { method: "PUT", body: JSON.stringify({ message, content: b64, branch: BRANCH, ...(sha ? { sha } : {}) }) });
  if (!r.ok) throw new Error("GitHub " + r.status + ": " + ((await r.json().catch(() => ({}))).message || ""));
  return (await r.json()).commit?.sha || "";
}
async function removeFile(path, message) {
  const cur = await gh(`contents/${path}?ref=${BRANCH}`);
  if (cur.status === 404) return false; if (!cur.ok) throw new Error("GitHub " + cur.status);
  const r = await gh(`contents/${path}`, { method: "DELETE", body: JSON.stringify({ message, sha: (await cur.json()).sha, branch: BRANCH }) });
  if (!r.ok) throw new Error("GitHub " + r.status); return true;
}

// ---- Telegram
async function tg(method, form) {
  if (!TG || !CHAT) throw new Error("The relay has no Telegram bot.");
  const r = await fetch(`https://api.telegram.org/bot${TG}/${method}`, { method: "POST", body: form });
  const j = await r.json().catch(() => ({})); if (!j.ok) throw new Error(j.description || "Telegram " + r.status); return j.result;
}

// ---- nudges. Each phone plans its own notes from what its owner does (the app's nudge.js) and hands the plan over;
// this side only keeps the plan and sends each note when its time comes. Redis (Upstash REST) holds:
//   n85:ids            the phones that turned notes on
//   n85:sub:<id>       the push subscription, and the phone's quiet hours (UTC minutes)
//   n85:q:<id>         the planned notes            n85:log:<id>   the last notes sent (tag, time)
//   n85:bc             notes for everyone (new homework), each sent to a phone outside its quiet hours, once
const KV = process.env.KV_REST_API_URL || "", KVT = process.env.KV_REST_API_TOKEN || "";
const VAPID_PUB = process.env.VAPID_PUBLIC || "", VAPID_KEY = process.env.VAPID_PRIVATE || "", NUDGE_SECRET = process.env.NUDGE_SECRET || "";
if (VAPID_PUB && VAPID_KEY) webpush.setVapidDetails("https://iamdexterdude.github.io/8.5/", VAPID_PUB, VAPID_KEY);
async function kv(...cmd) {
  if (!KV) throw new Error("The relay has no database.");
  const r = await fetch(KV, { method: "POST", headers: { Authorization: `Bearer ${KVT}` }, body: JSON.stringify(cmd) });
  const j = await r.json().catch(() => ({})); if (j.error) throw new Error("KV " + j.error); return j.result;
}
const kvJson = async (key) => { const v = await kv("GET", key); try { return v ? JSON.parse(v) : null; } catch { return null; } };
const devId = (s) => String(s || "").replace(/[^a-z0-9-]/gi, "").slice(0, 40);
const clip = (s, n) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
const inQuiet = (q, now = new Date()) => { if (!q || q.from == null) return false; const m = now.getUTCHours() * 60 + now.getUTCMinutes(); return q.from <= q.to ? m >= q.from && m < q.to : m >= q.from || m < q.to; };
async function pushTo(id, sub, note) {
  try {
    await webpush.sendNotification(sub, JSON.stringify(note), { TTL: 3 * 3600, urgency: note.urgent ? "high" : "normal", topic: clip(note.tag, 32).replace(/[^\w-]/g, "") || undefined });
    await kv("LPUSH", `n85:log:${id}`, JSON.stringify({ tag: note.tag, at: Date.now() })); await kv("LTRIM", `n85:log:${id}`, 0, 39);
    return "sent";
  } catch (e) {
    if (e.statusCode === 404 || e.statusCode === 410) { await kv("DEL", `n85:sub:${id}`, `n85:q:${id}`); await kv("SREM", "n85:ids", id); return "gone"; }
    return "failed";
  }
}
async function tick() {
  const now = Date.now(), ids = (await kv("SMEMBERS", "n85:ids")) || [], bc = ((await kvJson("n85:bc")) || []).filter((b) => now - b.at < 20 * 3600000);
  const out = { phones: ids.length, sent: 0, dropped: 0 };
  for (const id of ids) {
    const rec = await kvJson(`n85:sub:${id}`); if (!rec?.sub) { await kv("SREM", "n85:ids", id); continue; }
    const q = (await kvJson(`n85:q:${id}`)) || [], keep = [];
    let n = 0;
    for (const it of q.sort((a, b) => a.at - b.at)) {
      if (it.at > now) { keep.push(it); continue; }
      if (now - it.at > 3 * 3600000) { out.dropped++; continue; }      // too late to mean anything now
      if (n >= 1) { keep.push(it); continue; }                          // one note per phone per tick, at most
      const r = await pushTo(id, rec.sub, it); if (r === "gone") break; if (r === "sent") { n++; out.sent++; }
    }
    await kv("SET", `n85:q:${id}`, JSON.stringify(keep), "EX", 8 * 86400);
    if (!n && !inQuiet(rec.quiet)) for (const b of bc) {
      if (await kv("SISMEMBER", `n85:seen:${id}`, b.tag)) continue;
      const r = await pushTo(id, rec.sub, b); await kv("SADD", `n85:seen:${id}`, b.tag); await kv("EXPIRE", `n85:seen:${id}`, 30 * 86400);
      if (r === "sent") { out.sent++; break; }
    }
  }
  return out;
}

const send = (res, status, body) => { res.statusCode = status; res.setHeader("Content-Type", "application/json; charset=utf-8"); res.end(JSON.stringify(body)); };

export default async function handler(req, res) {
  const origin = req.headers.origin || "";
  const allowed = !origin || ORIGINS.some((rx) => rx.test(origin));
  if (origin && allowed) { res.setHeader("Access-Control-Allow-Origin", origin); res.setHeader("Vary", "Origin"); }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS"); res.setHeader("Access-Control-Allow-Headers", "Content-Type"); res.setHeader("Access-Control-Max-Age", "86400");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") { res.statusCode = 204; return res.end(); }
  if (req.method === "GET") return send(res, 200, { ok: true, relay: "8.5", github: !!GH, telegram: !!(TG && CHAT), pepper: !!PEPPER, password: !!(await teacherRecord().catch(() => null)), nudges: !!(KV && VAPID_PUB && VAPID_KEY && NUDGE_SECRET) });
  if (req.method !== "POST") return send(res, 405, { ok: false, error: "POST only" });
  if (!allowed) return send(res, 403, { ok: false, error: "origin" });
  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "").split(",")[0].trim();
  let b = req.body; if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = null; } }
  if (!b || typeof b !== "object") return send(res, 400, { ok: false, error: "Send JSON." });
  try {
    const op = String(b.op || "");
    // ---------- student
    // a finished mock part, in the open, for marking: submissions/<student>/<mock>/<section>.json, recordings beside it
    if (op === "submit") {
      const id = String(b.id || ""), mock = String(b.mock || ""), name = String(b.name || "");
      if (!/^[a-z0-9-]{1,40}$/.test(id) || !/^[a-z0-9-]{2,40}$/.test(mock) || !/^(listening|reading|writing|speaking)\.json$|^speaking-\d{1,2}\.(webm|m4a|ogg)$/.test(name)) return send(res, 400, { ok: false, error: "Bad submission." });
      const path = `submissions/${id}/${mock}/${name}`;
      if (name.endsWith(".json")) { const text = JSON.stringify(b.data || {}); if (text.length > 1500000) return send(res, 413, { ok: false, error: "Too large." }); await putFile(path, text, `Submission: ${id} ${mock} ${name}`); }
      else { const d = String(b.data || ""); if (!/^[A-Za-z0-9+/=]+$/.test(d) || d.length > MAX_FILE * 1.37) return send(res, 413, { ok: false, error: "Bad recording." }); await putBase64(path, d, `Recording: ${id} ${mock} ${name}`); }
      return send(res, 200, { ok: true });
    }
    // a full, sealed copy of one student's app data (only the teacher's private key opens it); git history keeps every version
    if (op === "backup") {
      const id = String(b.id || ""), d = b.data;
      if (!/^[a-z0-9-]{1,40}$/.test(id)) return send(res, 400, { ok: false, error: "Bad id." });
      if (!d || typeof d !== "object" || d.v !== 1 || ![d.key, d.iv, d.ct].every((x) => typeof x === "string" && /^[A-Za-z0-9+/=]+$/.test(x))) return send(res, 400, { ok: false, error: "Bad backup." });
      const text = JSON.stringify({ v: 1, alg: String(d.alg || "").slice(0, 40), zip: !!d.zip, key: d.key, iv: d.iv, ct: d.ct, at: new Date().toISOString() });
      if (text.length > 4 * 1024 * 1024) return send(res, 413, { ok: false, error: "Backup too large." });
      await putFile(`backups/${id}.json`, text, `Backup ${id}`); return send(res, 200, { ok: true });
    }
    if (op === "upload") {
      const { name, type, caption, data } = b;
      if (typeof data !== "string" || !data) return send(res, 400, { ok: false, error: "No file." });
      const bytes = Buffer.from(data, "base64"); if (bytes.length > MAX_FILE) return send(res, 413, { ok: false, error: "File too large." });
      const fd = new FormData(); fd.append("chat_id", CHAT); fd.append("caption", String(caption || "").slice(0, 1000));
      fd.append("document", new Blob([bytes], { type: String(type || "application/octet-stream") }), String(name || "file").replace(/[^\w.-]+/g, "_").slice(0, 80));
      await tg("sendDocument", fd); return send(res, 200, { ok: true });
    }
    if (op === "notify") {
      const fd = new FormData(); fd.append("chat_id", CHAT); fd.append("text", String(b.text || "").slice(0, 3000)); await tg("sendMessage", fd); return send(res, 200, { ok: true });
    }
    // a small picture of the student's work (Anki, mocks, homework) that Teacher mode reads back
    if (op === "report") {
      const id = String(b.id || "student").toLowerCase().replace(/[^a-z0-9-]+/g, "-").slice(0, 40) || "student";
      const text = JSON.stringify(b.data || {}); if (text.length > 200000) return send(res, 413, { ok: false, error: "Report too large." });
      await putFile(`students/${id}.json`, text, `Report: ${id}`); return send(res, 200, { ok: true });
    }
    // ---------- accounts: a name and a 4-digit PIN, the same account on every device
    // n85:acct:<id> { name, salt, hash, at }   n85:tok:<token> -> id   the data itself: accounts/<id>.json in the feed
    if (op === "signup" || (op === "login" && b.password === undefined)) {   // a teacher login carries a password, a student login a name and PIN
      if (!KV) return send(res, 503, { ok: false, error: "Accounts are not available right now." });
      const name = String(b.name || "").trim().replace(/\s+/g, " ").slice(0, 40), pin = String(b.pin || "");
      const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      if (id.length < 2) return send(res, 400, { ok: false, error: "Write your name (at least 2 letters)." });
      if (!/^\d{4}$/.test(pin)) return send(res, 400, { ok: false, error: "The PIN is 4 digits." });
      const acct = await kvJson(`n85:acct:${id}`);
      const pinHash = (salt) => pbkdf2Sync(PEPPER + ":pin:" + pin, Buffer.from(salt, "base64"), 120000, 32, "sha256").toString("base64");
      if (op === "signup") {
        if (acct) return send(res, 409, { ok: false, error: "That name already has an account. Log in with its PIN.", taken: true });
        const salt = randomBytes(16).toString("base64");
        await kv("SET", `n85:acct:${id}`, JSON.stringify({ name, salt, hash: pinHash(salt), at: Date.now() }));
        await kv("SADD", "n85:accts", id);
      } else {
        if (!acct) return send(res, 404, { ok: false, error: "No account with that name. Check the spelling, or create one.", missing: true });
        const fails = Number(await kv("GET", `n85:pinfail:${id}`)) || 0;
        if (fails >= 8) return send(res, 429, { ok: false, error: "Too many wrong PINs. Wait an hour, or ask your teacher to reset it." });
        const a = Buffer.from(pinHash(acct.salt), "base64"), h2 = Buffer.from(acct.hash, "base64");
        if (a.length !== h2.length || !timingSafeEqual(a, h2)) { await kv("INCR", `n85:pinfail:${id}`); await kv("EXPIRE", `n85:pinfail:${id}`, 3600); return send(res, 401, { ok: false, error: "Wrong PIN." }); }
        await kv("DEL", `n85:pinfail:${id}`);
      }
      const token = randomBytes(24).toString("hex");
      await kv("SET", `n85:tok:${token}`, id, "EX", 400 * 86400);
      return send(res, 200, { ok: true, id, name: acct?.name || name, token });
    }
    if (op === "sync-get" || op === "sync-put") {
      const id = KV && /^[a-f0-9]{48}$/.test(String(b.token || "")) ? await kv("GET", `n85:tok:${b.token}`) : null;
      if (!id) return send(res, 401, { ok: false, error: "Log in again.", relogin: true });
      if (op === "sync-get") {
        const r = await gh(`contents/accounts/${id}.json?ref=${BRANCH}`, { headers: { Accept: "application/vnd.github.raw+json" } });
        if (r.status === 404) return send(res, 200, { ok: true, id, content: null });
        if (!r.ok) throw new Error("GitHub " + r.status);
        return send(res, 200, { ok: true, id, content: await r.text() });
      }
      const content = String(b.content || "");
      if (!content || content.length > 4 * 1024 * 1024) return send(res, 413, { ok: false, error: "Too much to save at once." });
      await putFile(`accounts/${id}.json`, content, `Sync: ${id}`);
      return send(res, 200, { ok: true, id });
    }
    // presence: where a student is in the app right now (Redis only, nothing in git)
    if (op === "here") {
      const id = String(b.id || "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
      if (!id || !KV) return send(res, 200, { ok: true });
      const rec = { name: clip(b.name, 40) || id, screen: clip(b.screen, 30), state: b.state === "hide" ? "hide" : "open", at: Date.now() };
      await kv("SET", `n85:here:${id}`, JSON.stringify(rec), "EX", 60 * 86400); await kv("SADD", "n85:here:ids", id);
      if (rec.state === "open" || b.state === "hide") { await kv("LPUSH", `n85:herelog:${id}`, JSON.stringify([rec.at, rec.state, rec.screen])); await kv("LTRIM", `n85:herelog:${id}`, 0, 399); await kv("EXPIRE", `n85:herelog:${id}`, 60 * 86400); }
      return send(res, 200, { ok: true });
    }
    // the class at a glance, fresh from GitHub (the raw CDN lags minutes): who keeps which decks, and how much they study
    if (op === "mates") {
      const cur = await gh(`contents/shared/index.json?ref=${BRANCH}`, { headers: { Accept: "application/vnd.github.raw+json" } });
      let list = []; if (cur.ok) { try { list = JSON.parse(await cur.text()); } catch {} }
      return send(res, 200, { ok: true, list: Array.isArray(list) ? list : [] });
    }
    // decks a student shares with classmates: the cards scrambled by the app (shared/<id>.json), and a plain index of names and counts
    if (op === "share") {
      const id = String(b.id || "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
      if (!id) return send(res, 400, { ok: false, error: "No id." });
      const text = JSON.stringify(b.data || {}); if (text.length > 900000) return send(res, 413, { ok: false, error: "Too many cards to share." });
      await putFile(`shared/${id}.json`, text, `Shared decks: ${id}`);
      let list = [];
      const cur = await gh(`contents/shared/index.json?ref=${BRANCH}`, { headers: { Accept: "application/vnd.github.raw+json" } });
      if (cur.ok) { try { list = JSON.parse(await cur.text()); } catch { list = []; } }
      const sum = b.summary || {};
      const st = sum.stats || {}, num = (x) => Math.max(0, Math.min(1e6, Math.round(Number(x) || 0)));
      const entry = { id, name: clip(sum.name, 40) || id, at: new Date().toISOString(), decks: (Array.isArray(sum.decks) ? sum.decks : []).slice(0, 20).map((d) => ({ key: clip(d.key, 60), name: clip(d.name, 60), n: Math.max(0, Number(d.n) || 0), peek: (Array.isArray(d.peek) ? d.peek : []).slice(0, 3).map((x) => clip(x, 60)) })),
        stats: { cards: num(st.cards), learned: num(st.learned), today: num(st.today), week: num(st.week), run: num(st.run), last: /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(String(st.last || "")) ? st.last : null, studying: (Array.isArray(st.studying) ? st.studying : []).slice(0, 6).map((d) => ({ name: clip(d.name, 60), n: num(d.n), learned: num(d.learned) })) } };
      list = (Array.isArray(list) ? list : []).filter((x) => x.id !== id);
      list.push(entry);
      await putFile("shared/index.json", JSON.stringify(list), `Shared index: ${id}`);
      return send(res, 200, { ok: true });
    }
    // ---------- nudges
    if (op === "push-sub") {
      const id = devId(b.id), sub = b.sub;
      if (!id || !sub || typeof sub.endpoint !== "string" || !/^https:\/\//.test(sub.endpoint) || !sub.keys?.p256dh || !sub.keys?.auth) return send(res, 400, { ok: false, error: "Bad subscription." });
      await kv("SET", `n85:sub:${id}`, JSON.stringify({ sub: { endpoint: sub.endpoint, keys: { p256dh: String(sub.keys.p256dh), auth: String(sub.keys.auth) } }, at: Date.now() }));
      await kv("SADD", "n85:ids", id); return send(res, 200, { ok: true, key: VAPID_PUB });
    }
    if (op === "push-off") { const id = devId(b.id); if (id) { await kv("DEL", `n85:sub:${id}`, `n85:q:${id}`); await kv("SREM", "n85:ids", id); } return send(res, 200, { ok: true }); }
    if (op === "nudges") {
      const id = devId(b.id); if (!id) return send(res, 400, { ok: false, error: "No id." });
      const rec = await kvJson(`n85:sub:${id}`); if (!rec) return send(res, 200, { ok: true, off: true });
      const now = Date.now();
      const items = (Array.isArray(b.items) ? b.items : []).slice(0, 12).map((it) => ({ at: Number(it.at), tag: clip(it.tag, 40), title: clip(it.title, 70), body: clip(it.body, 180), url: /^#\/[\w/?=&.-]*$/.test(String(it.url || "")) ? it.url : "#/today", urgent: !!it.urgent }))
        .filter((it) => it.title && it.at > now - 5 * 60000 && it.at < now + 8 * 86400000);
      const q = b.quiet && Number.isFinite(b.quiet.from) && Number.isFinite(b.quiet.to) ? { from: ((b.quiet.from % 1440) + 1440) % 1440, to: ((b.quiet.to % 1440) + 1440) % 1440 } : null;
      await kv("SET", `n85:q:${id}`, JSON.stringify(items), "EX", 8 * 86400);
      if (q) await kv("SET", `n85:sub:${id}`, JSON.stringify({ ...rec, quiet: q }));
      const log = ((await kv("LRANGE", `n85:log:${id}`, 0, 39)) || []).map((x) => { try { return JSON.parse(x); } catch { return null; } }).filter(Boolean);
      return send(res, 200, { ok: true, sent: log });
    }
    // a note to every phone now (from the teacher's PC, with the nudge secret): sent on the next tick, outside each phone's night
    if (op === "broadcast") {
      if (!NUDGE_SECRET || b.secret !== NUDGE_SECRET) return send(res, 403, { ok: false, error: "secret" });
      const title = clip(b.title, 70), body = clip(b.body, 180); if (!title || !KV) return send(res, 400, { ok: false, error: "No title." });
      const bc = ((await kvJson("n85:bc")) || []).filter((x) => Date.now() - x.at < 20 * 3600000);
      bc.push({ tag: clip(b.tag || `msg-${Date.now()}`, 40), title, body, url: /^#\/[\w/?=&.-]*$/.test(String(b.url || "")) ? b.url : "#/today", at: Date.now(), ...(b.loud ? { loud: true, urgent: true } : {}) });
      await kv("SET", "n85:bc", JSON.stringify(bc.slice(-5)));
      // and straight away, to every phone that has not had it yet (night hours included: the teacher chose to send it now)
      const note = bc[bc.length - 1], ids = (await kv("SMEMBERS", "n85:ids")) || []; let sent = 0, skipped = 0;
      for (const id of ids) {
        const rec = await kvJson(`n85:sub:${id}`); if (!rec?.sub) continue;
        if (!b.replace && await kv("SISMEMBER", `n85:seen:${id}`, note.tag)) { skipped++; continue; }   // replace: correct a note already sent (same tag, so the phone swaps it quietly)
        const r = await pushTo(id, rec.sub, note); await kv("SADD", `n85:seen:${id}`, note.tag); await kv("EXPIRE", `n85:seen:${id}`, 30 * 86400);
        if (r === "sent") sent++;
      }
      return send(res, 200, { ok: true, phones: ids.length, sent, already: skipped });
    }
    if (op === "tick") {
      if (!NUDGE_SECRET || b.secret !== NUDGE_SECRET) return send(res, 403, { ok: false, error: "secret" });
      return send(res, 200, { ok: true, ...(await tick()) });
    }
    // ---------- teacher
    if (!["login", "publish", "remove", "password", "list", "read", "class", "pin-reset", "accounts"].includes(op)) return send(res, 400, { ok: false, error: "Unknown op." });
    if (blocked(ip)) return send(res, 429, { ok: false, error: "Too many wrong passwords. Wait fifteen minutes." });
    const rec = await teacherRecord();
    if (!rec) return send(res, 409, { ok: false, error: "No teacher password is set yet. Run: node tools/teacher/publish.mjs password" });
    if (!checkPassword(b.password, rec)) { failed(ip); return send(res, 401, { ok: false, error: "That is not the password." }); }
    tries.delete(ip);
    if (op === "login") return send(res, 200, { ok: true });
    if (op === "pin-reset") {   // the student signs up again with the same name and a new PIN; her data stays
      const id = String(b.id || "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").slice(0, 40);
      if (!id || !KV) return send(res, 400, { ok: false, error: "No such student." });
      await kv("DEL", `n85:acct:${id}`, `n85:pinfail:${id}`); return send(res, 200, { ok: true });
    }
    if (op === "accounts") {
      const ids = KV ? ((await kv("SMEMBERS", "n85:accts")) || []) : [], out = [];
      for (const id of ids) { const a = await kvJson(`n85:acct:${id}`); if (a) out.push({ id, name: a.name, at: a.at }); }
      return send(res, 200, { ok: true, list: out });
    }
    if (op === "class") {
      const ids = KV ? ((await kv("SMEMBERS", "n85:here:ids")) || []) : [], out = [];
      for (const id of ids) {
        const now = await kvJson(`n85:here:${id}`); if (!now) continue;
        const log = ((await kv("LRANGE", `n85:herelog:${id}`, 0, 399)) || []).map((x) => { try { return JSON.parse(x); } catch { return null; } }).filter(Boolean);
        out.push({ id, ...now, log });
      }
      return send(res, 200, { ok: true, now: Date.now(), list: out });
    }
    if (op === "password") {
      if (typeof b.newPassword !== "string" || b.newPassword.length < MIN_PW) return send(res, 400, { ok: false, error: `Use at least ${MIN_PW} characters.` });
      await putFile("teacher.json", JSON.stringify(hashPassword(b.newPassword)), "Teacher password"); teacherCache = { at: 0, v: undefined }; return send(res, 200, { ok: true });
    }
    if (op === "publish") {
      if (!PATH_OK.test(String(b.path || ""))) return send(res, 400, { ok: false, error: "Bad path." });
      if (typeof b.content !== "string" || b.content.length > (b.path.startsWith("requests/") ? 3200000 : 2000000)) return send(res, 400, { ok: false, error: "Bad content." });
      const sha = await putFile(b.path, b.content, String(b.message || "Publish " + b.path).slice(0, 200));
      const m = /^hw\/(\d{4}-\d{2}-\d{2})\.json$/.exec(b.path);
      if (m && KV && Date.parse(m[1]) > Date.now() - 2 * 86400000) {
        try {
          if (await kv("SET", `n85:hwnote:${m[1]}`, "1", "NX", "EX", 14 * 86400)) {
            const day = new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "Asia/Tashkent" }).format(new Date(m[1] + "T12:00:00Z"));
            const bc = ((await kvJson("n85:bc")) || []).filter((x) => Date.now() - x.at < 20 * 3600000);
            bc.push({ tag: `hw-${m[1]}`, title: "Why do hw? Just let it slip.", body: `New tasks from ${day}'s lesson.`, url: "#/homework", at: Date.now() });
            await kv("SET", "n85:bc", JSON.stringify(bc.slice(-5)));
          }
        } catch {}
      }
      return send(res, 200, { ok: true, sha });
    }
    if (op === "remove") {
      if (!PATH_OK.test(String(b.path || ""))) return send(res, 400, { ok: false, error: "Bad path." });
      return send(res, 200, { ok: true, removed: await removeFile(b.path, "Remove " + b.path) });
    }
    if (op === "read") {
      if (!READ_OK.test(String(b.path || ""))) return send(res, 400, { ok: false, error: "Bad path." });
      const r = await gh(`contents/${b.path}?ref=${BRANCH}`, { headers: { Accept: "application/vnd.github.raw+json" } });
      if (r.status === 404) return send(res, 200, { ok: true, content: null });
      if (!r.ok) throw new Error("GitHub " + r.status);
      return send(res, 200, { ok: true, content: await r.text() });
    }
    if (op === "list") {
      const r = await gh(`contents/${encodeURIComponent(String(b.dir || "hw"))}?ref=${BRANCH}`);
      return send(res, 200, { ok: true, files: r.ok ? (await r.json()).map((f) => f.name) : [] });
    }
  } catch (e) { return send(res, 500, { ok: false, error: e.message || String(e) }); }
}
