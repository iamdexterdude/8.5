// The camera check on its own thread, so filming and his video stay smooth while it looks. A classic worker: MediaPipe's loader needs importScripts.
let look = null;
self.onmessage = async (e) => {
  const m = e.data;
  if (m.init) {
    try { const { makeEyes } = await import(m.core); look = await makeEyes(m.init); self.postMessage({ ready: true }); }
    catch (err) { self.postMessage({ failed: String((err && err.message) || err) }); }
    return;
  }
  let r = null; try { r = look(m.img); } catch { /* one bad frame is not a problem */ } finally { m.img.close?.(); }
  self.postMessage({ id: m.id, r });
};
