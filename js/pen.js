// The pen: draw anywhere on the screen (over the passage, the questions, anything). A glass toolbar: colours, a
// highlighter, undo, clear, done. Drawings stay on screen after Done (touches pass through them) until Clear.
import { h } from "./util.js";

let layer = null;
export function togglePen() { if (layer?.active) return layer.close(); open(); }

function open() {
  if (!layer) build();
  layer.active = true; layer.canvas.classList.add("on"); layer.bar.hidden = false; document.body.classList.add("pen-on");
}

function build() {
  const canvas = h("canvas", { class: "pen-canvas", "aria-label": "Drawing layer" });
  const ctx = canvas.getContext("2d");
  const strokes = []; let cur = null;
  const tools = { red: ["#ff3b30", 3.5, 1], blue: ["#0a84ff", 3.5, 1], green: ["#34c759", 3.5, 1], black: ["#111", 3, 1], mark: ["#ffd60a", 20, 0.35] };
  let tool = "red";
  const size = () => {
    const r = devicePixelRatio || 1; canvas.width = innerWidth * r; canvas.height = innerHeight * r;
    canvas.style.width = innerWidth + "px"; canvas.style.height = innerHeight + "px"; ctx.setTransform(r, 0, 0, r, 0, 0); redraw();
  };
  const line = (s) => {
    const p = s.pts; if (!p.length) return;
    ctx.globalAlpha = s.a; ctx.strokeStyle = s.c; ctx.lineWidth = s.w; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.globalCompositeOperation = s.a < 1 ? "multiply" : "source-over";
    ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
    if (p.length === 1) ctx.lineTo(p[0][0] + 0.1, p[0][1]);
    for (let i = 1; i < p.length - 1; i++) { const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2; ctx.quadraticCurveTo(p[i][0], p[i][1], mx, my); }
    if (p.length > 1) ctx.lineTo(p[p.length - 1][0], p[p.length - 1][1]);
    ctx.stroke(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  };
  const redraw = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); strokes.forEach(line); if (cur) line(cur); };
  canvas.addEventListener("pointerdown", (e) => { if (!layer.active) return; e.preventDefault(); canvas.setPointerCapture(e.pointerId); const [c, w, a] = tools[tool]; cur = { c, w: w * (e.pointerType === "pen" ? 0.6 + (e.pressure || 0.5) : 1), a, pts: [[e.clientX, e.clientY]] }; redraw(); });
  canvas.addEventListener("pointermove", (e) => { if (!cur) return; e.preventDefault(); for (const ev of e.getCoalescedEvents?.() || [e]) cur.pts.push([ev.clientX, ev.clientY]); redraw(); });
  const end = () => { if (!cur) return; strokes.push(cur); cur = null; redraw(); };
  canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);

  const sw = (key, label) => h("button", { class: "pen-sw " + key + (key === tool ? " on" : ""), "aria-label": label, title: label, onclick: (e) => { tool = key; bar.querySelectorAll(".pen-sw").forEach((b) => b.classList.toggle("on", b === e.currentTarget)); } });
  const bar = h("div", { class: "pen-bar", role: "toolbar", "aria-label": "Pen", hidden: true },
    sw("red", "Red pen"), sw("blue", "Blue pen"), sw("green", "Green pen"), sw("black", "Black pen"), sw("mark", "Highlighter"),
    h("span", { class: "pen-gap" }),
    h("button", { class: "pen-btn", onclick: () => { strokes.pop(); redraw(); } }, "Undo"),
    h("button", { class: "pen-btn", onclick: () => { strokes.length = 0; redraw(); } }, "Clear"),
    h("button", { class: "pen-btn done", onclick: () => layer.close() }, "Done"));
  document.body.append(canvas, bar);
  addEventListener("resize", size);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && layer?.active) layer.close(); if ((e.ctrlKey || e.metaKey) && e.key === "z" && layer?.active) { strokes.pop(); redraw(); } });
  layer = { canvas, bar, active: false, close() { this.active = false; canvas.classList.remove("on"); bar.hidden = true; document.body.classList.remove("pen-on"); } };
  size();
}
