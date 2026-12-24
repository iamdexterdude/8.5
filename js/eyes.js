// Loads the camera check once, in the background, and keeps it on the phone: after the first time it opens at once, offline too.
// fetchEyes() only brings the files to the phone; load() wakes the check (about 250 MB while it is awake) and rest() lets it go again.
// look(video) gives { face, hands } or null. If the check cannot run here, state is "off" and filming still works.
import * as db from "./db.js";
const HOME = new URL("lessons/_vision/", document.baseURI).href, VERSION = "0.10.14";
const FILES = [["wasm", "vision_wasm_internal.wasm", 2.87e6], ["face", "face_landmarker.task", 3.76e6], ["hands", "hand_landmarker.task", 7.82e6], ["loader", "vision_wasm_internal.js", 0.06e6], ["bundle", "vision_bundle.mjs", 0.05e6]];
const TOTAL = FILES.reduce((n, f) => n + f[2], 0), watchers = new Set();
export const eyes = { state: "idle", progress: 0, error: "" };   // idle | loading | ready | off
let loading = null, ask = null, bringing = null, worker = null;
const tell = () => { for (const f of watchers) try { f(eyes); } catch {} };
export const onEyes = (f) => { watchers.add(f); return () => watchers.delete(f); };

async function pull(url, onBytes) {
  for (let turn = 0; ; turn++) {
    let mine = 0;
    try {
      const ctl = new AbortController(); let idle = setTimeout(() => ctl.abort(), 20000);
      const r = await fetch(url, { signal: ctl.signal }); if (!r.ok) throw new Error("http " + r.status);
      const parts = [];
      if (r.body?.getReader) { const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; clearTimeout(idle); idle = setTimeout(() => ctl.abort(), 20000); parts.push(value); mine += value.length; onBytes(value.length); } }
      else parts.push(new Uint8Array(await r.arrayBuffer()));
      clearTimeout(idle); return new Blob(parts);
    } catch (e) { onBytes(-mine); if (turn >= 2) throw e; await new Promise((s) => setTimeout(s, 1200 * (turn + 1))); }   // a dropped connection: again, twice
  }
}
async function file([name, path, size], onBytes) {
  const key = `vision:${VERSION}:${name}`, kept = await db.get("media", key).catch(() => null);
  if (kept?.blob?.size) { onBytes(size); return kept.blob; }
  let blob;
  if (name === "wasm" && window.DecompressionStream) {   // a third of the size over the network
    try { const z = await pull(HOME + path + ".gz", onBytes); blob = await new Response(z.stream().pipeThrough(new DecompressionStream("gzip"))).blob(); } catch { blob = null; }
  }
  blob ||= await pull(HOME + path, onBytes);
  await db.put("media", { key, blob }).catch(() => {});
  return blob;
}

export const fetchEyes = () => (bringing ||= (async () => {
  let got = 0; const blobs = {}, add = (n) => { got += n; const p = Math.min(0.94, (got / TOTAL) * 0.94); if (Math.abs(p - eyes.progress) > 0.01) { eyes.progress = p; tell(); } };
  try { for (const f of FILES) blobs[f[0]] = await file(f, add); return blobs; } catch (e) { bringing = null; throw e; }
})());
export function rest() { if (eyes.state === "loading") return; busy = null; worker?.terminate(); worker = null; ask = null; loading = null; bringing = null; if (eyes.state === "ready") eyes.state = "idle"; }

export function load() {
  if (eyes.state === "ready") return Promise.resolve(eyes);
  return (loading ||= (async () => {
    eyes.state = "loading"; eyes.error = ""; tell();
    try {
      const blobs = await fetchEyes();
      const js = (b) => URL.createObjectURL(new Blob([b], { type: "text/javascript" }));
      const init = async () => ({ bundle: js(blobs.bundle), loader: js(blobs.loader), wasm: URL.createObjectURL(new Blob([blobs.wasm], { type: "application/wasm" })), face: await blobs.face.arrayBuffer(), hands: await blobs.hands.arrayBuffer() });
      ask = (await inWorker(init).catch((e) => { console.info("camera check: on the page,", e.message); return null; })) || (await onPage(init));
      eyes.state = "ready"; eyes.progress = 1;
    } catch (e) { eyes.state = "off"; eyes.error = String(e?.message || e); loading = null; console.warn("camera check:", eyes.error); }
    tell(); return eyes;
  })());
}
async function inWorker(init) {
  if (!window.Worker || !window.OffscreenCanvas || !window.createImageBitmap) throw new Error("no worker drawing here");
  const w = new Worker(new URL("eyes-worker.js", import.meta.url)), wait = new Map(); let id = 0;
  const pack = await init();
  await new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error("slow start")), 70000);
    w.onmessage = (e) => { if (e.data.ready) { clearTimeout(t); res(); } else if (e.data.failed) { clearTimeout(t); rej(new Error(e.data.failed)); } };
    w.onerror = (e) => { clearTimeout(t); rej(new Error(e.message || "worker error")); };
    w.postMessage({ init: pack, core: new URL("eyes-core.js", import.meta.url).href }, [pack.face, pack.hands]);
  }).catch((e) => { w.terminate(); throw e; });
  worker = w; w.onmessage = (e) => { wait.get(e.data.id)?.(e.data.r); wait.delete(e.data.id); };
  return async (cv) => { const img = await createImageBitmap(cv), k = ++id; return new Promise((res) => { wait.set(k, res); w.postMessage({ id: k, img }, [img]); }); };
}
async function onPage(init) { const { makeEyes } = await import("./eyes-core.js"), look = await makeEyes(await init()); return async (cv) => { try { return look(cv); } catch { return null; } }; }

// one picture at a time: a slow phone looks less often, it never falls behind. pace is how long a look takes, in ms.
const cv = document.createElement("canvas"); let busy = null; export const pace = { ms: 150 };
export function look(video) {
  if (busy) return busy;
  const t = performance.now(), hung = new Promise((res) => setTimeout(res, 20000, "hung")), mine = (busy = Promise.race([lookOnce(video), hung]).then((r) => { if (r !== "hung") return r; worker?.terminate(); worker = null; ask = null; loading = null; eyes.state = "off"; eyes.error = "stopped answering"; tell(); return null; }).then((r) => { if (r) pace.ms = pace.ms * 0.6 + (performance.now() - t) * 0.4; return r; }).finally(() => { if (busy === mine) busy = null; }));
  return mine;
}
async function lookOnce(video) {
  if (eyes.state !== "ready" || video.readyState < 2 || !video.videoWidth) return null;
  const k = 288 / Math.max(video.videoWidth, video.videoHeight), W = Math.round(video.videoWidth * k), H = Math.round(video.videoHeight * k);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  cv.getContext("2d").drawImage(video, 0, 0, W, H);
  try { return await ask(cv); } catch { return null; }
}
