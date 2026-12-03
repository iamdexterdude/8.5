// Boot, routing and the navigation shell.
window.__booting = Date.now();   // the watchdog in index.html gives a slow first load more time once the modules have started arriving
import * as nudge from "./nudge.js";
import * as store from "./store.js";
import { h, icon, clear, todayISO } from "./util.js";
import * as hwm from "./homework.js";
import * as dbm from "./db.js";
import * as pulse from "./pulse.js";

const TABS = [
  { id: "today", label: "Today", href: "#/today", icon: "today" },
  { id: "homework", label: "No pressure", href: "#/homework", icon: "homework" },
  { id: "mock", label: "Mock", href: "#/mock", icon: "mock" },
  { id: "anki", label: "Anki", href: "#/anki", icon: "anki" },
  { id: "progress", label: "Progress", href: "#/progress", icon: "progress" },
];
// route head -> [module file, tab that stays highlighted]
const ROUTES = {
  today: ["today", "today"], homework: ["homework", "homework"], mock: ["mock", "mock"], exam: ["exam", "mock"],
  anki: ["anki", "anki"], progress: ["progress", "progress"], review: ["review", "mock"], practice: ["mock", "homework"], settings: ["settings", "today"], admin: ["admin", "today"],
};
// the teacher's own device (Teacher mode opened on it): its own tab bar, straight into the class
const TEACHER_TABS = [
  { id: "t-student", label: "Students", href: "#/admin/student", icon: "progress" },
  { id: "t-claude", label: "Send", href: "#/admin/claude", icon: "send" },
  { id: "t-mocks", label: "Mocks", href: "#/admin/mocks", icon: "mock" },
  { id: "t-anki", label: "Anki", href: "#/admin/anki", icon: "anki" },
  { id: "t-class", label: "Class", href: "#/admin/class", icon: "settings" },
];
const asTeacher = () => hwm.teacherDevice() && !hwm.viewingAs();
const FULLSCREEN = new Set(["exam"]);   // routes that take the whole screen, no tab bar

const viewEl = document.getElementById("view");
const nav = document.querySelector(".nav");
let current = { cleanup: [], key: "" };
let renderToken = 0;

function buildNav() {
  nav.append(h("span", { class: "lens still", "aria-hidden": "true" }));
  for (const t of asTeacher() ? TEACHER_TABS : TABS) nav.append(h("a", { href: t.href, dataset: { tab: t.id }, "aria-label": t.label }, h("span", { class: "ic" }, t.img ? h("img", { src: t.img, alt: "", class: "tab-img", width: 30, height: 30 }) : icon(t.icon), t.img ? h("span", { class: "zzz", "aria-hidden": "true" }, h("i", null, "z"), h("i", null, "z"), h("i", null, "z"), h("i", null, "z")) : null), h("span", { class: "lb" }, t.label)));
  addEventListener("resize", () => placeLens(false));
}
function setActiveTab(id) {
  const before = nav.querySelector('a[aria-current="page"]')?.dataset.tab;
  nav.querySelectorAll("a").forEach((a) => (a.dataset.tab === id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  placeLens(!!before && before !== id);
}
// the lens: a drop of tinted glass under the current tab; it squashes while it travels and settles with a little spring
function placeLens(travel) {
  const lens = nav.querySelector(".lens"), a = nav.querySelector('a[aria-current="page"]');
  if (!lens) return;
  if (!a || !a.offsetWidth) { lens.style.opacity = "0"; return; }
  const n = nav.getBoundingClientRect(), r = a.getBoundingClientRect(), pad = 5;
  Object.assign(lens.style, { opacity: "1", left: `${r.left - n.left + pad}px`, top: `${r.top - n.top + pad}px`, width: `${r.width - pad * 2}px`, height: `${r.height - pad * 2}px` });
  if (travel) { lens.classList.add("squash"); setTimeout(() => lens.classList.remove("squash"), 280); }
  requestAnimationFrame(() => lens.classList.remove("still"));
}

export function parseHash() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [path, qs = ""] = raw.split("?");
  const parts = path.split("/").filter(Boolean).map(decodeURIComponent);
  return { name: parts[0] || "today", params: parts.slice(1), query: Object.fromEntries(new URLSearchParams(qs)) };
}
export const go = (hash) => { location.hash = hash; };

let lastRoute = "";
async function render({ keepScroll = false } = {}) {
  const token = ++renderToken;
  let r = parseHash();
  if (asTeacher() && r.name !== "admin" && r.name !== "review") { history.replaceState(null, "", "#/admin/student"); r = parseHash(); }
  const [file, tab0] = ROUTES[r.name] || ROUTES.today;
  const practiceId = /^(rm1-|rp3-)/.test(r.params[0] || "") && (r.name === "exam" || r.name === "review");   // practice passages live in No pressure
  const tab = asTeacher() && r.name === "admin" ? `t-${r.params[0] || "student"}` : practiceId ? "homework" : tab0;
  document.body.classList.toggle("teacher-device", asTeacher());
  try { hwm.applyVibe(); } catch {}
  if (nav.dataset.who !== (asTeacher() ? "teacher" : "student")) { nav.replaceChildren(); nav.dataset.who = asTeacher() ? "teacher" : "student"; buildNav(); }
  const y = keepScroll ? window.scrollY : 0;
  try {
    const mod = await import(`./views/${file}.js`);
    if (token !== renderToken) return;
    for (const fn of current.cleanup) try { fn(); } catch {}
    current = { cleanup: [], key: location.hash, live: mod.live !== false };
    const ctx = { ...r, onLeave: (fn) => current.cleanup.push(fn), rerender: () => render({ keepScroll: true }) };
    const node = await mod.default(ctx);
    if (token !== renderToken) return;
    const swap = () => {
      if (token !== renderToken) return;   // a newer render has already drawn the screen: never put an older one on top of it
      document.body.classList.toggle("fullscreen-route", FULLSCREEN.has(r.name));
      clear(viewEl).append(node);
      setActiveTab(tab);
      window.scrollTo(0, y);
    };
    // a smooth crossfade between screens where the browser supports it; a plain swap when she is only refreshing the same screen
    if (!keepScroll && lastRoute !== r.name && document.startViewTransition && !document.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      viewEl.dataset.dir = TABS.findIndex((t) => t.id === tab) >= TABS.findIndex((t) => t.id === (ROUTES[lastRoute]?.[1] || "today")) ? "fwd" : "back";
      // the crossfade needs the browser to paint; if it does not (a hidden tab, a page in the background), draw the screen anyway
      let drawn = false;
      const t = document.startViewTransition(() => { drawn = true; swap(); });
      t.ready?.catch?.(() => {}); t.updateCallbackDone?.catch?.(() => {}); t.finished?.catch?.(() => {});
      setTimeout(() => { if (!drawn) { drawn = true; swap(); try { t.skipTransition(); } catch {} } }, 400);
    } else swap();
    lastRoute = r.name;
    if (!keepScroll) { document.title = "8.5"; viewEl.focus({ preventScroll: true }); }
  } catch (e) {
    console.error(e);
    clear(viewEl).append(h("div", { class: "empty" }, h("h1", null, "Something went wrong"), h("p", null, "Reload the page. Your data is saved on this device."), h("pre", { class: "tiny" }, String(e && e.message))));
  }
}

let rerenderTimer;
store.onChange(() => {
  if (!current.live) return;
  if (store.S.busy > 0) return;                    // she is recording or in an exam: leave the screen alone
  const a = document.activeElement;
  if (a && (a.tagName === "TEXTAREA" || (a.tagName === "INPUT" && a.type === "text"))) return;
  clearTimeout(rerenderTimer); rerenderTimer = setTimeout(() => render({ keepScroll: true }), 30);
});

function applyTheme() {
  const t = store.setting("theme");
  if (t === "light" || t === "dark") document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
  try { localStorage.setItem("eight-theme", t); } catch {}
}
store.onChange(applyTheme);

// the tab bar keeps her informed: the Homework tab carries a dot and hops now and then while homework is unsubmitted;
// the Anki tab shows a new-message badge, with a little ring, when the teacher has written a note she has not read
function nudgeLoop() {
  const hwA = nav.querySelector('a[data-tab="homework"]'), ankiA = nav.querySelector('a[data-tab="anki"]');
  const replay = (a, cls) => { a.classList.remove(cls); void a.offsetWidth; a.classList.add(cls); };
  let wasUnread = null, timer = 0;
  const tick = () => {
    if (asTeacher() || !hwA?.isConnected || !ankiA?.isConnected) return false;   // the teacher's tab bar has no such badges
    const t = hwm.currentDate(todayISO()), hw = t ? hwm.homeworkFor(t) : null, here = parseHash().name;
    const pending = !!(hw && !hwm.dayProgress(t, hw).complete && here !== "homework");
    hwA.classList.toggle("pending", pending);
    const note = hwm.F.config?.ankiNote;
    const unread = !!(note?.text && note.at !== store.S.kv["anki-note-seen"] && here !== "anki");
    ankiA.classList.toggle("unread", unread);
    if (unread && wasUnread === false && !document.hidden) replay(ankiA, "ping");
    wasUnread = unread;
    return pending;
  };
  const hop = () => { if (tick() && !document.hidden) replay(hwA, "nudge"); clearTimeout(timer); timer = setTimeout(hop, 25000 + Math.random() * 20000); };
  tick(); store.onChange(tick); window.addEventListener("hashchange", tick);
  timer = setTimeout(hop, 2500);
}

window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); window.__installPrompt = e; });

function serviceWorker() {
  if (!("serviceWorker" in navigator) || location.protocol === "file:") return;
  const hadController = !!navigator.serviceWorker.controller;
  // a new version takes over and reloads the page once; the guard against a reload loop is lifted after a moment, so a later update in the same tab reloads too
  setTimeout(() => { try { sessionStorage.removeItem("eight-updated"); } catch {} }, 20000);
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadController && !sessionStorage.getItem("eight-updated")) { sessionStorage.setItem("eight-updated", "1"); location.reload(); } });
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((r) => {
    const check = () => r.update().catch(() => {});
    check();
    document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
  }).catch(() => {});
}

// a pill at the top while the teacher looks at the app as a student; Exit goes back to Teacher mode
function viewingBanner() {
  const who = hwm.viewingAs(), el = document.querySelector(".viewas");
  if (!who) { el?.remove(); document.body.classList.remove("viewing"); return; }
  if (el) { el.querySelector("b").textContent = who; return; }
  document.body.classList.add("viewing");
  document.body.append(h("div", { class: "viewas", role: "status" }, h("span", null, h("span", { class: "viewas-k" }, "Viewing as "), h("b", null, who)),
    h("button", { class: "btn small", onclick: async () => { await hwm.viewAs(""); location.hash = "#/admin"; } }, "Exit")));
}

async function boot() {
  nav.dataset.who = asTeacher() ? "teacher" : "student"; buildNav();
  await store.load();
  await hwm.init();
  dbm.onReady(async () => { try { await store.load(); store.changed(); } catch {} });
  applyTheme();
  serviceWorker();
  window.addEventListener("hashchange", () => render());
  document.addEventListener("hw-rerender", () => render({ keepScroll: true }));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { hwm.refresh(undefined, { force: true }); pulse.noteVisit(); } });
  nudgeLoop();
  pulse.noteVisit();
  try { nudge.start(); } catch {}
  // presence for the teacher: the screen she is on, a heartbeat each minute, and when she leaves
  const here = (state = "open") => { if (hwm.viewingAs() || hwm.teacherDevice() || !hwm.studentName()) return; const body = JSON.stringify({ op: "here", id: hwm.studentId(), name: hwm.studentName(), screen: parseHash().name, state });
    try { fetch(hwm.RELAY_URL, { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {}); } catch {} };
  let lastHere = 0; const beat = () => { if (!document.hidden && Date.now() - lastHere > 50000) { lastHere = Date.now(); here(); } };
  addEventListener("hashchange", () => { lastHere = 0; beat(); }); setInterval(beat, 60000); setTimeout(beat, 3000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) here("hide"); else { lastHere = 0; beat(); } });
  setTimeout(() => import("./mocks.js").then(async (M) => { await M.sendPendingReports(); await M.sendPendingSubmissions(); }).catch(() => {}), 8000);   // mock reports not sent yet
  viewingBanner(); store.onChange(viewingBanner);
  // her account: a name and a 4-digit PIN, the same on every device. Asked once on each device; then her work follows her.
  const ACC = await import("./account.js");
  if (!hwm.teacherDevice() && !hwm.viewingAs() && !ACC.signedIn() && !new URLSearchParams(location.search).has("nowelcome")) {
    const sp = document.getElementById("splash"); if (sp) { sp.dataset.gone = "1"; sp.style.transition = "opacity .4s"; sp.style.opacity = "0"; setTimeout(() => sp.remove(), 450); }
    await ACC.gate();
    if (store.S.kv.welcomed) { await render(); return ACC.startSync(); }
  }
  ACC.startSync();
  if (!store.S.kv.welcomed && !new URLSearchParams(location.search).has("nowelcome")) {
    if (navigator.onLine) hwm.primeConfig({ timeout: 15000 }).catch(() => {});   // the lesson settings, in the background; the welcome does not wait
    // the first open: the welcome is the opening, and it asks for a name. The quiet dark screen gives way to it the moment it is on the page.
    const { runWelcome } = await import("./views/welcome.js");
    await render();
    const welcome = runWelcome({ name: hwm.studentName() });
    const sp = document.getElementById("splash"); if (sp) { sp.dataset.gone = "1"; sp.style.transition = "opacity .4s"; sp.style.opacity = "0"; setTimeout(() => sp.remove(), 450); }
    await welcome;
    return;
  }
  await render();
  hideSplash();
}

// the opening screen folds into the dot of 8.5 once the first screen is drawn and the mark has had its moment
export function hideSplash() {
  const s = document.getElementById("splash");
  if (!s || s.dataset.gone) return Promise.resolve();
  s.dataset.gone = "1";
  const start = window.__splash?.start || Date.now(), min = matchMedia("(prefers-reduced-motion: reduce)").matches ? 600 : 9400;   // the four movements take about 9 s
  return new Promise((res) => {
    const go = () => {
      const r = s.querySelector(".dot")?.getBoundingClientRect();
      s.style.setProperty("--x", `${r ? r.left + r.width / 2 : innerWidth / 2}px`); s.style.setProperty("--y", `${r ? r.top + r.height / 2 : innerHeight / 2}px`);
      void s.offsetWidth;   // settle the start of the fold before it begins (no animation frame needed: a hidden tab has none)
      s.classList.add("out");
      setTimeout(() => { if (s.isConnected) { s.remove(); res(); } }, 850);
    };
    // the stylesheet is loaded without blocking the first paint; the opening stays until it has arrived (or 8 s, if it never does)
    const cssReady = () => window.__cssReady || [...document.styleSheets].some((s) => /app\.css/.test(s.href || "")) || Date.now() - start > 8000;
    const tick = setInterval(() => { if ((window.__splash?.skip || Date.now() - start >= min) && cssReady()) { clearInterval(tick); go(); } }, 50);
  });
}
boot().catch((e) => {
  document.getElementById("splash")?.remove();
  console.error(e);
  clear(viewEl).append(h("div", { class: "empty" }, h("h1", null, "8.5 could not start"), h("p", null, "Refresh the app. Everything you saved stays on this device."), h("pre", { class: "tiny faint" }, String(e && e.message)),
    h("button", { class: "btn primary", onclick: async () => { try { for (const k of await caches.keys()) await caches.delete(k); for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch {} location.replace(location.pathname + "?r=" + Date.now() + "#/today"); } }, "Refresh the app")));
});
