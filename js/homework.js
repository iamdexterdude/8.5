// The feed: homework, class settings, teacher decks, mocks and the teacher's mock estimates, fetched from the public feed,
// cached on the device. Her progress per homework step, and the sending of her work to the teacher through the relay.
import * as db from "./db.js";
import * as store from "./store.js";
import { decryptJson, encryptJson } from "./crypto.js";
import { todayISO, uid, addDays } from "./util.js";
import { RAW, RELAY, FEED_KEY } from "./feedkey.js";
export { RAW, RELAY };

// in memory: { config, hw: { date: homework | null }, decks: index, mocks: index, results: { mockId: estimate } }
export const F = { config: null, hw: {}, decks: [], mocks: [], results: {}, history: null, classmates: [], status: "idle", checkedAt: 0, historyAt: 0 };
const SECTION_NAMES = ["listening", "reading", "writing", "speaking"];
let inflight = null;

export async function init() {
  const row = await db.get("feed", "feed");
  if (row?.value) { F.config = row.value.config || null; F.hw = row.value.hw || {}; F.decks = row.value.decks || []; F.mocks = row.value.mocks || []; F.results = row.value.results || {}; F.history = row.value.history || null; F.classmates = row.value.classmates || []; }
  if (F.config) syncClassConfig(F.config).catch(() => {});   // from the saved settings too, before the network answers
  window.addEventListener("online", () => { flushOutbox(); refresh(todayISO(), { force: true }); });
  flushOutbox();
}
const persist = () => db.put("feed", { key: "feed", value: { config: F.config, hw: F.hw, decks: F.decks, mocks: F.mocks, results: F.results, history: F.history, classmates: F.classmates } });

export async function fetchEnc(path, { timeout = 12000 } = {}) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeout);
  try {
    const r = await fetch(`${RAW}/${path}?t=${Math.floor(Date.now() / 60000)}`, { cache: "no-store", signal: ctl.signal });
    if (r.status === 404) return { missing: true };
    if (!r.ok) throw new Error("feed " + r.status);
    return { json: await r.json() };
  } finally { clearTimeout(t); }
}
export async function fetchDec(path, opts) { const r = await fetchEnc(path, opts); return r.missing ? null : decryptJson(r.json, FEED_KEY); }

// look for today's (and yesterday's) homework, the class settings, the decks and the mocks; keeps what it had when offline
export function refresh(date = todayISO(), { force = false, timeout } = {}) {
  if (inflight) return inflight;
  if (!force && Date.now() - F.checkedAt < 20000) return Promise.resolve();
  F.checkedAt = Date.now();
  inflight = (async () => {
    let changed = false;
    const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
    try {
      // today back to the last lesson before it: homework set at a lesson stays current until the next one
      for (const d of sinceLastLesson(date)) {
        const v = await fetchDec(`hw/${d}.json`, { timeout });
        if (!same(F.hw[d], v)) { F.hw[d] = v; changed = true; }
      }
      // older lists too: one that was changed after its lesson, and (once a day) any this phone never saw because it was closed that week
      try {
        const near = new Set(sinceLastLesson(date)), sweep = localStorage.getItem("eight-hwsweep") !== date, older = [];
        for (let i = 1; i <= 21; i++) { const d = addDays(date, -i); if (!near.has(d) && (F.hw[d] || sweep)) older.push(d); }
        const got = await Promise.all(older.map((d) => fetchDec(`hw/${d}.json`, { timeout })));
        older.forEach((d, i) => { if (got[i] && !same(F.hw[d], got[i])) { F.hw[d] = got[i]; changed = true; } });
        if (sweep) localStorage.setItem("eight-hwsweep", date);   // this device only: never synced with her account
      } catch {}
      const cv = await fetchDec("config.json", { timeout });
      if (!same(F.config, cv)) { F.config = cv; changed = true; }
      await syncClassConfig(cv);
      const decks = (await fetchDec("decks/index.json", { timeout })) || [];
      if (!same(F.decks, decks)) { F.decks = decks; changed = true; }
      for (const d of decks) if (!store.deckById(d.id) && !store.S.kv["deck-removed-" + d.id]) {
        const full = await fetchDec(`decks/${d.id}.json`, { timeout });
        if (full?.cards?.length) await store.addTeacherDeck({ id: d.id, name: full.name || d.name, note: full.note || "", kind: "teacher", cards: full.cards.map((c, i) => ({ id: `${d.id}-${c.id || i}`, front: c.front, back: c.back, example: c.example || "" })) });
      }
      const mocks = (await fetchDec("mocks/index.json", { timeout })) || [];
      try { for (const k of Object.keys(localStorage)) if (k.startsWith("eight-mock-")) { const m = JSON.parse(localStorage.getItem(k)); if (m?.id && !mocks.some((x) => x.id === m.id)) mocks.push({ id: m.id, title: m.title, date: m.date, sections: SECTION_NAMES.filter((s) => m[s]), local: true }); } } catch {}   // test mocks on this device
      if (!same(F.mocks, mocks)) { F.mocks = mocks; changed = true; }
      for (const m of mocks) if (store.mockRow(m.id)?.finishedAt || store.S.mocks.some((r) => r.mock === m.id)) {
        const own = viewingAs() || studentName() ? await fetchDec(`results/${m.id}--${studentId()}.json`, { timeout }).catch(() => null) : null;   // her own marks (Writing and Speaking)
        const est = own || await fetchDec(`results/${m.id}.json`, { timeout });
        if (!same(F.results[m.id], est)) { F.results[m.id] = est; changed = true; }
      }
      // mocks she sat before the app, published for her alone; looked for every ten minutes at most
      if (force || Date.now() - F.historyAt > 10 * 60000) {
        F.historyAt = Date.now();
        const hist = studentName() ? await fetchDec(`history/${studentId()}.json`, { timeout }).catch(() => null) : null;
        if (!same(F.history, hist)) { F.history = hist; changed = true; }
        // classmates' shared decks: names, counts and a peek, in a plain index
        if (await refreshMates()) changed = true;
      }
      F.status = "ok";
    } catch (e) {
      F.status = /OperationError|decrypt/i.test(String(e?.name) + String(e?.message)) ? "badkey" : "offline";
    } finally { inflight = null; }
    if (changed) { await persist(); store.changed(); }
  })();
  return inflight;
}

// the first open on a device: her name and the lesson settings alone, before anything else is fetched, with time to arrive
export async function primeConfig({ timeout = 15000 } = {}) {
  const cv = await fetchDec("config.json", { timeout });
  if (!cv) return null;
  F.config = cv;
  await syncClassConfig(cv);
  await persist();
  return cv;
}

export const homeworkFor = (date) => F.hw[date] || null;
// the days from `date` back to the most recent lesson before it (that lesson included), a week at most
export function sinceLastLesson(date = todayISO()) { const out = [date]; for (let i = 1; i <= 7; i++) { const d = addDays(date, -i); out.push(d); if (store.isLessonDay(d)) break; } return out; }
// the homework that counts today: the newest one set since the last lesson before today
export function currentDate(today = todayISO()) { for (const d of sinceLastLesson(today)) if (F.hw[d]) return d; return null; }
// "Due tonight", "Due Saturday": when the current homework is wanted
export function dueLabel() { const nl = store.nextLesson(); if (!nl) return ""; return nl.date === todayISO() ? "Due tonight" : `Due ${new Intl.DateTimeFormat("en-GB", { weekday: "long", timeZone: "UTC" }).format(new Date(nl.date + "T12:00:00Z"))}`; }
// "View as a student" (Teacher mode): for this browser tab only, the app takes a student's name and sends nothing
export const viewingAs = () => { try { return sessionStorage.getItem("eight-view-as") || ""; } catch { return ""; } };
export async function viewAs(name) {
  try { name ? sessionStorage.setItem("eight-view-as", name) : sessionStorage.removeItem("eight-view-as"); } catch {}
  F.history = null; F.historyAt = 0; await persist(); store.changed();
  await refresh(undefined, { force: true });
}
const STUDENT_OPS = new Set(["upload", "notify", "report", "push-sub", "push-off", "nudges", "share", "submit", "backup", "here"]);
// the teacher's own phone or PC (set once Teacher mode is opened on it): it never reports, shares or submits as a student
// the lesson settings the rest of the app reads (store.classConfig), always made from the latest class settings,
// so a new field (a timetable, a cancelled lesson) reaches every phone even when the settings file itself did not change
export const classConfigOf = (cv) => (cv ? { lessonDays: cv.lessonDays, lessonEvery: cv.lessonEvery, lessonFrom: cv.lessonFrom, lessonTime: cv.lessonTime, lessonLink: cv.lessonLink, extraLessons: cv.extraLessons || [], skipLessons: cv.skipLessons || [], lessonSchedule: cv.lessonSchedule || null, vibe: cv.vibe || null,
  names: cv.names || (cv.students || []).map((s) => s.charAt(0).toUpperCase() + s.slice(1)) } : null);   // the names the opening writes
export async function syncClassConfig(cv) { const next = classConfigOf(cv); if (JSON.stringify(next) !== JSON.stringify(store.S.kv.classConfig ?? null)) await store.setSetting("classConfig", next); }
export const RELAY_URL = RELAY;
// the app's look, set by the teacher for the whole class: "vice" (neon sunset) or none. A short title card the first time it switches on.
export function applyVibe(v = store.S.kv.classConfig?.vibe || null) {
  const root = document.documentElement, was = root.dataset.vibe || null;
  if (v) root.dataset.vibe = v; else delete root.dataset.vibe;
  let seen = null; try { seen = localStorage.getItem("eight-vibe-seen"); } catch {}
  if (v === "vice" && seen !== "vice" && was !== "vice") {
    const el = document.createElement("div"); el.className = "vice-intro"; el.innerHTML = "<b>Vice Night<small>8.5 · after dark</small></b>";
    document.body.append(el); setTimeout(() => el.remove(), 2100);
  }
  try { localStorage.setItem("eight-vibe-seen", v || ""); } catch {}
}
export const teacherDevice = () => { try { return localStorage.getItem("eight-teacher-device") === "1"; } catch { return false; } };
export const studentName = () => viewingAs() || store.setting("name") || "";   // the name she chose on her device; the class settings carry none
// the class list in the settings (ids like "muslima"); a device under any other name is a test, and takes no part in sharing or reports
export const enrolled = (id = studentId()) => { const l = F.config?.students; return !Array.isArray(l) || !l.length || l.includes(id); };
const nameOf = () => studentName() || "Student";
export const studentId = () => (studentName() || "student").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "student";

// ---------- her progress through the homework ----------
export function stateOf(date) { return store.S.hw[date] || { date, steps: {} }; }
export async function setStep(date, stepId, patch) {
  const row = stateOf(date); row.steps = { ...row.steps, [stepId]: { ...(row.steps[stepId] || {}), ...patch } };
  store.S.hw[date] = row; await db.put("hw", row); store.changed(); return row;
}
export async function patchState(date, patch) { const row = { ...stateOf(date), ...patch }; store.S.hw[date] = row; await db.put("hw", row); return row; }
export const stepDone = (date, id) => !!stateOf(date).steps[id]?.done;
export function taskProgress(date, task) { const steps = task.steps || [], n = steps.length, d = steps.filter((s) => stepDone(date, s.id)).length; return { done: d, total: n, complete: n > 0 && d === n }; }
export function dayProgress(date, hw) {
  const ts = (hw?.tasks || []).map((t) => taskProgress(date, t));
  return { tasksDone: ts.filter((t) => t.complete).length, tasks: ts.length, stepsDone: ts.reduce((a, t) => a + t.done, 0), steps: ts.reduce((a, t) => a + t.total, 0), complete: ts.length > 0 && ts.every((t) => t.complete) };
}
export function currentStep(date, hw) {
  for (const t of hw?.tasks || []) for (const s of t.steps || []) if (!stepDone(date, s.id)) return { task: t, step: s };
  return null;
}
export async function noteCompletion(date, hw) {
  const p = dayProgress(date, hw), row = stateOf(date);
  await patchState(date, { progress: { done: p.stepsDone, total: p.steps }, snap: { lesson: hw.lesson?.title || "", tasks: (hw.tasks || []).map((t) => ({ title: t.title, steps: (t.steps || []).map((s) => ({ id: s.id, title: s.title || s.type, type: s.type })) })) } });
  if (p.complete && !row.completedAt) { await patchState(date, { completedAt: new Date().toISOString() }); report(); return true; }
  return false;
}
// the days with homework, newest first
export function homeworkDays() { return Object.entries(F.hw).filter(([, v]) => v).map(([d]) => d).sort().reverse(); }

// ---------- homework decks (the "new words" steps) ----------
export async function addWords(date, step, task) {
  await store.addTeacherDeck({ id: `hw-${date}-${step.id}`, name: step.deck || `${task.title}: ${step.title}`, kind: "teacher", note: "From your tasks, " + date, cards: (step.cards || []).map((c, i) => ({ id: `hw-${date}-${step.id}-${i}`, front: c.front || c.term, back: (c.back || c.meaning || "").split("\nExample:")[0].trim(), example: (c.back || "").split("\nExample:")[1]?.trim() || c.example || "" })) });
}

// ---------- the relay: her files and short lines reach the teacher; small reports let Teacher mode see how she is doing ----------
const toB64 = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => { const d = String(r.result), k = d.indexOf(";base64,"); res(k < 0 ? "" : d.slice(k + 8)); }; r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
export async function relay(body, { timeout = 60000, onProgress } = {}) {
  if (teacherDevice() && !viewingAs() && STUDENT_OPS.has(body?.op)) return { ok: true, sent: [] };
  if (viewingAs() && STUDENT_OPS.has(body?.op)) { if (body.op === "upload" || body.op === "notify") import("./ui.js").then((u) => u.toast(`Viewing as ${viewingAs()}: nothing was sent.`)); return { ok: true, sent: [] }; }
  if (onProgress) return relayWithProgress(body, timeout, onProgress);
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), timeout);
  try {
    const r = await fetch(RELAY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal });
    const j = await r.json().catch(() => ({})); if (!j.ok) throw new Error(j.error || "relay " + r.status); return j;
  } finally { clearTimeout(t); }
}
// the same request, with how much of it has left the phone (0 to 1)
function relayWithProgress(body, timeout, onProgress) {
  return new Promise((res, rej) => {
    const x = new XMLHttpRequest(); x.open("POST", RELAY); x.timeout = timeout; x.setRequestHeader("Content-Type", "application/json");
    x.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); };
    x.onload = () => { let j = {}; try { j = JSON.parse(x.responseText); } catch {} j.ok ? res(j) : rej(new Error(j.error || "relay " + x.status)); };
    x.onerror = () => rej(new Error("no connection")); x.ontimeout = () => rej(new Error("too slow"));
    x.send(JSON.stringify(body));
  });
}
// a big file gets the time it needs on a slow connection (down to about 25 KB a second)
async function sendOne(item, onProgress) { await relay({ op: "upload", name: item.name, type: item.blob.type || "application/octet-stream", caption: item.caption, data: await toB64(item.blob) }, { timeout: Math.max(60000, item.blob.size / 18), onProgress }); }
const hopeless = (e) => /too large|no file|bad recording/i.test(e?.message || "");   // the relay will never take it: trying again does not help

// tries: how many times to try before keeping it for later. onProgress: 0 to 1 over all the files
export async function sendFiles({ date, label, files, note = "", tries = 1, onProgress }) {
  if (String(date).startsWith("preview")) { onProgress?.(1); return "sent"; }
  const results = [];
  for (const f of files) {
    const caption = `${nameOf()} | ${date} | ${label}${note ? "\n" + note : ""}`.slice(0, 1000);
    const item = { id: uid(), date, label, name: f.name, blob: f.blob, caption, createdAt: new Date().toISOString() };
    const part = onProgress && ((p) => onProgress((results.length + p) / files.length));
    for (let turn = 1; ; turn++) {
      try { await sendOne(item, part); results.push("sent"); break; }
      catch (e) { if (turn >= tries || !navigator.onLine || hopeless(e)) { await db.put("outbox", item); results.push("queued"); break; } await new Promise((r) => setTimeout(r, 1500 * turn)); }
    }
  }
  store.changed();
  return results.every((r) => r === "sent") ? "sent" : "queued";
}
export async function sendText(text) {
  try { await relay({ op: "notify", text }, { timeout: 15000 }); return "sent"; } catch { return "failed"; }
}
let flushing = false;
export async function flushOutbox() {
  if (flushing || !navigator.onLine) return 0;
  flushing = true; let n = 0;
  try { for (const item of await db.all("outbox")) { try { await sendOne(item); await db.del("outbox", item.id); n++; } catch (e) { if (hopeless(e)) continue; break; } } }
  finally { flushing = false; }
  if (n) store.changed();
  return n;
}
export const queued = async () => (await db.all("outbox")).length;

export async function askForHomework(date) {
  const row = stateOf(date);
  if (row.asked) return "already";
  const r = await sendText(`${nameOf()} is asking for the tasks (${date}).`);
  await patchState(date, { asked: new Date().toISOString(), askedSent: r === "sent" });
  store.changed();
  return r;
}

// a small picture of her work for Teacher mode: Anki, mocks, homework, check-ins. Sent quietly, at most once a minute.
// minutes a day in the app (from opening to leaving) and on Anki (from the gaps between reviews), over the last 7 days
async function timeSpent() {
  const week = Date.now() - 7 * 86400000, life = (store.S.kv.life || []).filter(([t]) => t * 1000 > week);
  let app = 0, open = null, sessions = 0;
  for (const [t, e] of life) { const ms = t * 1000; if (e === "open") { if (open) app += 3 * 60000; open = ms; sessions++; } else if (e === "hide" && open) { app += Math.min(ms - open, 3 * 3600000); open = null; } }
  let rev = []; try { rev = (await db.all("reviewlog")).map((r) => Date.parse(r.at)).filter((t) => t > week).sort((a, b) => a - b); } catch {}
  let anki = rev.length ? 10000 : 0; for (let i = 1; i < rev.length; i++) { const g = rev[i] - rev[i - 1]; anki += g < 90000 ? g : 10000; }
  const days = new Set(rev.map((t) => new Date(t).toDateString())).size;
  return { appMin7: Math.round(app / 60000), ankiMin7: Math.round(anki / 60000), sessions7: sessions, ankiDays7: days, reviews7: rev.length };
}
let reportTimer = 0;
export function report() {
  if (!enrolled() && !viewingAs()) return;
  if (!viewingAs()) import("./backup.js").then((B) => B.soon()).catch(() => {});
  clearTimeout(reportTimer);
  reportTimer = setTimeout(async () => {
    try {
      const srs = await import("./srs.js"), pulse = await import("./pulse.js");
      const now = new Date(), cards = store.S.cards;
      const byDay = await srs.reviewsByDay(14);
      const hb = await pulse.habits(14);
      const snapshot = {
        student: nameOf(), at: now.toISOString(),
        habits: { usualHour: hb.usualHour, activeDays7: hb.activeDays7, lateDays7: hb.lateDays7, lateDays14: hb.lateDays14, hwDone14: hb.hwDone, hwLate14: hb.hwLate.length, hwNight14: hb.hwNight, lastActive: hb.lastActive },
        anki: { decks: store.S.decks.map((d) => ({ name: d.name, kind: d.kind, ...srs.deckStats(d.id) })), cards: cards.length, due: cards.filter((c) => c.fsrs && new Date(c.fsrs.due) <= now && !c.suspended).length, reviews14: Object.values(byDay).reduce((a, b) => a + b, 0), days14: Object.keys(byDay).length, lastReview: Object.keys(byDay).sort().pop() || null },
        mocks: store.S.mocks.filter((m) => m.finishedAt).map((m) => ({ mock: m.mock, section: m.section, finishedAt: m.finishedAt, raw: m.raw ?? null, band: m.band ?? null, words: m.words ?? null, leaves: m.leaves ?? 0 })),
        homework: Object.values(store.S.hw).filter((r) => r.progress).map((r) => ({ date: r.date, done: r.progress.done, total: r.progress.total, completedAt: r.completedAt || null })).sort((a, b) => a.date.localeCompare(b.date)).slice(-14),
        checkins: store.S.checkins.slice(-12).map((c) => ({ at: c.at, prompt: c.prompt, answer: c.answer })),
        streak: store.streak(),
        time: await timeSpent(),
      };
      await relay({ op: "report", id: studentId(), data: snapshot }, { timeout: 15000 });
      await shareDecks();
    } catch {}
  }, 1500);
}

// the class, live: through the relay (fresh from GitHub), or the raw feed if the relay is away
export async function refreshMates() {
  let list = null;
  try { const r = await relay({ op: "mates" }, { timeout: 12000 }); if (Array.isArray(r?.list)) list = r.list; } catch {}
  if (!list) { try { const r = await fetch(`${RAW}/shared/index.json?t=${Math.floor(Date.now() / 60000)}`, { cache: "no-store" }); if (r.ok) list = await r.json(); } catch {} }
  if (!Array.isArray(list)) return false;
  const cm = list.filter((x) => x.id !== studentId() && enrolled(x.id));
  if (same(F.classmates, cm)) return false;
  F.classmates = cm; persist().catch(() => {}); return true;
}
async function myStats() {
  const now = Date.now(), midnight = new Date().setHours(0, 0, 0, 0);
  let log = []; try { log = await db.all("reviewlog"); } catch {}
  const at = log.map((r) => Date.parse(r.at)).filter(Number.isFinite).sort((a, b) => a - b);
  const days = new Set(at.map((t) => new Date(t).toDateString())); let run = 0; for (let i = 0; i < 60; i++) { if (days.has(new Date(now - i * 86400000).toDateString())) run++; else if (i) break; }
  const learned = (c) => (c.fsrs?.reps || 0) > 0;
  const studying = store.S.decks.map((d) => { const cs = store.S.cards.filter((c) => c.deck === d.id); return { name: d.name, n: cs.length, learned: cs.filter(learned).length }; }).filter((d) => d.learned).sort((a, b) => b.learned - a.learned).slice(0, 6);
  return { cards: store.S.cards.length, learned: store.S.cards.filter(learned).length, today: at.filter((t) => t >= midnight).length, week: at.filter((t) => now - t < 7 * 86400000).length, run, last: at.length ? new Date(at[at.length - 1]).toISOString() : null, studying };
}

// ---------- swap words: her own decks go to her classmates (scrambled), and theirs come to her ----------
// only decks she made or filled herself (Speaking phrases, Reading words, Writing phrases, her own); never the teacher's or a classmate's
export async function shareDecks(force = false) {
  if (!studentName() || viewingAs() || !enrolled()) return;
  const on = true;   // every student shares her own decks with the class
  const decks = on ? store.S.decks.filter((d) => d.kind === "mine").map((d) => ({ key: d.id, name: d.name, cards: store.S.cards.filter((c) => c.deck === d.id).map((c) => ({ id: c.id, front: c.front, back: c.back, example: c.example || "" })) })).filter((d) => d.cards.length) : [];
  const stats = await myStats();
  const sig = JSON.stringify([on, decks.map((d) => [d.key, d.name, d.cards.length, d.cards[d.cards.length - 1]?.id])]);
  const fresh = Date.now() - (store.S.kv.shareAt || 0) > 5 * 60000 && store.S.kv.shareStats !== JSON.stringify([stats.today, stats.learned, stats.run]);   // her numbers, every five minutes while she studies
  if (!force && store.S.kv.shareSig === sig && !fresh) return;
  const data = await encryptJson({ name: nameOf(), at: new Date().toISOString(), decks }, FEED_KEY);
  await relay({ op: "share", id: studentId(), data, summary: { name: nameOf(), stats, decks: decks.map((d) => ({ key: d.key, name: d.name, n: d.cards.length, peek: d.cards.slice(-3).map((c) => c.front) })) } }, { timeout: 20000 });
  store.S.kv.shareSig = sig; db.put("kv", { key: "shareSig", value: sig }).catch(() => {});
  const ss = JSON.stringify([stats.today, stats.learned, stats.run]); store.S.kv.shareStats = ss; store.S.kv.shareAt = Date.now();
  db.put("kv", { key: "shareStats", value: ss }).catch(() => {}); db.put("kv", { key: "shareAt", value: store.S.kv.shareAt }).catch(() => {});
}
// a classmate's deck becomes a deck of her own: new cards join, nothing she has studied is lost when it is tried again
export async function tryClassmateDeck(cm, key) {
  const full = await fetchDec(`shared/${cm.id}.json`, { timeout: 20000 });
  const d = (full?.decks || []).find((x) => x.key === key);
  if (!d) throw new Error("That deck is no longer shared.");
  const id = `cm-${cm.id}-${String(key).replace(/[^a-z0-9-]/gi, "").slice(-24)}`;
  await store.addTeacherDeck({ id, name: `${cm.name} · ${d.name}`, kind: "classmate", note: `From ${cm.name}'s Anki`, cards: d.cards.map((c) => ({ id: `cm-${cm.id}-${c.id}`, front: c.front, back: c.back, example: c.example || "" })) });
  return id;
}
export const classmateDeckId = (cm, key) => `cm-${cm.id}-${String(key).replace(/[^a-z0-9-]/gi, "").slice(-24)}`;
