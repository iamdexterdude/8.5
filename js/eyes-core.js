// The looking itself, the same in the worker and on the page: a small picture in, a few numbers out.
// Google's MediaPipe (Apache 2.0, kept in lessons/_vision). Nothing it sees leaves the phone.
export async function makeEyes({ bundle, loader, wasm, face, hands }) {
  const V = await import(/* @vite-ignore */ bundle), files = { wasmLoaderPath: loader, wasmBinaryPath: wasm };
  const opt = (buf, extra) => ({ baseOptions: { modelAssetBuffer: new Uint8Array(buf), delegate: "CPU" }, runningMode: "VIDEO", ...extra });
  const F = await V.FaceLandmarker.createFromOptions(files, opt(face, { numFaces: 1, outputFaceBlendshapes: true }));
  const H = await V.HandLandmarker.createFromOptions(files, opt(hands, { numHands: 2, minHandDetectionConfidence: 0.4, minHandPresenceConfidence: 0.4, minTrackingConfidence: 0.4 }));
  let last = 0; const stamp = () => (last = Math.max(last + 1, Math.round(performance.now())));   // the time it is given must always grow
  const see = (img) => {
    const f = F.detectForVideo(img, stamp()), hd = H.detectForVideo(img, stamp()), out = { face: null, hands: [] };
    const pts = f.faceLandmarks?.[0];
    if (pts?.length) {
      let x0 = 1, x1 = 0, y0 = 1, y1 = 0; for (const p of pts) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
      const bs = f.faceBlendshapes?.[0]?.categories || [], g = (n) => bs.find((b) => b.categoryName === n)?.score || 0;
      out.face = { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0, jaw: g("jawOpen"), smile: (g("mouthSmileLeft") + g("mouthSmileRight")) / 2, brow: Math.max(g("browInnerUp"), (g("browOuterUpLeft") + g("browOuterUpRight")) / 2) };
    }
    for (const l of hd.landmarks || []) if (l?.length) out.hands.push({ x: l[9].x, y: l[9].y });   // the middle of each palm
    return out;
  };
  // the first look is always slow: take it here, on an empty picture, before anyone is waiting
  try { const c = typeof OffscreenCanvas === "undefined" ? Object.assign(document.createElement("canvas"), { width: 216, height: 288 }) : new OffscreenCanvas(216, 288); const x = c.getContext("2d"); x.fillStyle = "#778"; x.fillRect(0, 0, 216, 288); see(c); see(c); } catch { /* the real one will tell */ }
  return see;
}
