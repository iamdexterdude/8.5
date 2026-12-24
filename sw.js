// Service worker: makes 8.5 work offline and start fast, and picks up a new deploy as one piece.
// The build script fills in ASSETS and VERSION.
//  - install: fetch every file of this version fresh (bypassing the browser's HTTP cache) into a cache named for the version
//  - fetch: the saved copy first (instant, works offline); anything not in the list goes to the network
//  - a new version installs in the background when the page checks for updates, takes over at once, and the page reloads once
const VERSION = "202612241517";
const ASSETS = ["./","css/app.css","data/config.json","data/daily.json","data/plan.json","data/speaking-bank.json","fonts/display.woff2","fonts/text.woff2","icons/apple-touch-icon.png","icons/favicon-32.png","icons/icon-192.png","icons/icon-512.png","icons/icon.svg","icons/maskable-512.png","img/vice-bay.jpg","index.html","js/account.js","js/backup.js","js/bands.js","js/checkin.js","js/crypto.js","js/daily.js","js/db.js","js/eyes-core.js","js/eyes-worker.js","js/eyes.js","js/feedkey.js","js/fx.js","js/homework.js","js/main.js","js/mocks.js","js/nudge.js","js/opening.js","js/pdf.js","js/pen.js","js/publish.js","js/pulse.js","js/srs.js","js/store.js","js/ui.js","js/util.js","js/validate.js","js/views/admin.js","js/views/anki.js","js/views/daily.js","js/views/exam.js","js/views/finish.js","js/views/homework.js","js/views/hwsteps.js","js/views/hwview.js","js/views/mock.js","js/views/orb.js","js/views/pastmock.js","js/views/progress.js","js/views/review.js","js/views/rooms.js","js/views/rooms2.js","js/views/settings.js","js/views/shadow.js","js/views/today.js","js/views/treat.js","js/views/welcome.js","manifest.webmanifest","vendor/ts-fsrs.mjs"];
const CACHE = "eight-" + VERSION;

self.addEventListener("install", (e) => {
  const list = Array.isArray(ASSETS) ? ASSETS : [];
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(list.map((u) => c.add(new Request(u, { cache: "reload" })).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("eight-") && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function respond(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  if (req.mode === "navigate") { const idx = (await cache.match("index.html")) || (await cache.match("./")); if (idx) return idx; }
  try {
    const res = await fetch(req);
    if (res.ok && res.type === "basic") cache.put(req, res.clone());
    return res;
  } catch {
    return Response.error();
  }
}

self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.endsWith("course-pack.json")) return; // private, never cached here
  if (url.pathname.includes("/lessons/")) return; // lesson files open straight from the site, never the app shell
  e.respondWith(respond(req));
});

// nudges: a note planned by the app on her phone, sent by the relay when its time comes
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch {}
  e.waitUntil(self.registration.showNotification(d.title || "8.5", { body: d.body || "", tag: d.tag || "eight", renotify: !!d.loud, requireInteraction: !!d.loud, vibrate: d.loud ? [400, 120, 400, 120, 800, 200, 400] : undefined, silent: false, icon: "icons/icon-192.png", badge: "icons/favicon-32.png", data: { url: d.url || "#/today", tag: d.tag || "" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const { url = "#/today", tag = "" } = e.notification.data || {};
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of wins) if (c.url.startsWith(self.registration.scope)) { await c.focus(); c.postMessage({ nudge: tag, url }); return; }
    await self.clients.openWindow(self.registration.scope + (tag ? "?n=" + encodeURIComponent(tag) : "") + url);
  })());
});
