// Two homework steps that open a room of their own:
//   examiner  she marks someone else's essay sentence by sentence (a stamp and a comment for each), guesses the bands,
//             then sees the examiner's note on every sentence next to hers, and the Band 7 version. Her marking goes to the teacher.
//   shadow    watch a short video (lines light up as he speaks), speak along once, then film herself shadowing it while it plays.
//             The recording is checked on the phone: face in view, hands moving, expression, voice, and length near the video's.
//             A recording that fails a check is not sent; she is told what to fix.
import { h, icon, mmss } from "../util.js";
import * as store from "../store.js";
import * as hw from "../homework.js";
import { toast } from "../ui.js";
import { room } from "./rooms.js";
import { treat } from "./treat.js";

const stOf = (c) => hw.stateOf(c.date).steps[c.step.id] || {};
const save = (c, patch) => hw.setStep(c.date, c.step.id, patch);
async function finish(c, data) {
  await save(c, { done: true, doneAt: new Date().toISOString(), data });
  await hw.noteCompletion(c.date, c.hw);
}
const words = (s) => String(s || "").trim().split(/\s+/).filter(Boolean).length;

/* ============================================================ examiner */
const STAMPS = {
  good: { label: "Good", hint: "Correct and well written. Keep it.", ic: "check" },
  better: { label: "Could be better", hint: "Not wrong, but weak, vague or repeated.", ic: "edit" },
  mistake: { label: "Mistake", hint: "Grammar, word, punctuation or task error.", ic: "close" },
};
const CRIT = { TA: "Task Achievement", TR: "Task Response", CC: "Coherence and Cohesion", LR: "Lexical Resource", GRA: "Grammar" };
const BANDS = [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8];
const stampEl = (v, big) => h("span", { class: `ex-stamp ${v}${big ? " big" : ""}` }, icon(STAMPS[v].ic, big ? 18 : 14), STAMPS[v].label);

export function examiner(c) {
  const s = c.step, st = stOf(c), marks = st.marks || {}, n = (s.sentences || []).length;
  const done = Object.values(marks).filter((m) => m.v && words(m.note) >= 3).length;
  const label = st.done ? `Marked. You agreed with the examiner on ${st.data?.agree ?? "?"} of ${n}.` : st.revealed ? "Marked. Send it to finish." : done ? `${done} of ${n} sentences marked` : `${n} sentences to mark`;
  return h("div", { class: "ex-launch" },
    h("button", { class: "ex-card" + (st.done ? " done" : ""), onclick: () => openExaminer(c) },
      h("span", { class: "ex-badge" }, icon("stamp", 16), "You are the examiner"),
      h("span", { class: "ex-card-t" }, s.task === 1 ? "Writing Task 1" : "Writing Task 2"),
      h("span", { class: "ex-card-s" }, label),
      h("span", { class: "ex-bar" }, h("i", { style: { width: `${st.done || st.revealed ? 100 : Math.round((done / Math.max(1, n)) * 100)}%` } })),
      h("span", { class: "btn primary ex-go" }, icon(st.done ? "eye" : "pen", 18), st.done ? "Look again" : done ? "Carry on marking" : "Start")));
}

function openExaminer(c) {
  const s = c.step, S = s.sentences;
  let st = { ...stOf(c) }, marks = { ...(st.marks || {}) }, guess = { ...(st.guess || {}) };
  let stage = st.revealed || st.done ? "reveal" : Object.keys(marks).length ? "mark" : "intro";
  let i = Math.min(S.length - 1, Math.max(0, S.findIndex((_, k) => !(marks[k]?.v && words(marks[k]?.note) >= 3))));
  if (i < 0) i = 0;
  const persist = () => save(c, { marks, guess });
  const R = room(s.title, "Examiner for a day", () => document.dispatchEvent(new CustomEvent("hw-rerender")));
  R.el.classList.add("ex-room");
  const draw = () => { R.body.replaceChildren(({ intro, mark, bands, reveal })[stage]()); R.body.scrollTop = 0; };
  const steps = (k) => h("ol", { class: "ex-steps", "aria-label": "Your steps" }, ["Read the question", "Mark every sentence", "Give the bands", "Meet the examiner"].map((t, j) => h("li", { class: j < k ? "done" : j === k ? "on" : "" }, h("b", null, j < k ? icon("check", 12) : String(j + 1)), t)));
  const question = (open) => h("details", { class: "ex-q", open },
    h("summary", null, icon("book", 16), s.task === 1 ? "The question and the chart" : "The question"),
    ...String(s.prompt).split(/\n\s*\n/).map((p) => h("p", null, p)),
    s.image ? h("img", { src: s.image, alt: s.imageAlt || "The chart", class: "ex-img" }) : null);

  function intro() {
    const ex = s.example;
    return h("div", { class: "ex-wrap" }, steps(0),
      h("div", { class: "ex-hero" },
        h("div", { class: "ex-hero-stamp", "aria-hidden": "true" }, "EXAMINER"),
        h("h2", null, "Today you are the examiner."),
        h("p", null, `Someone in your class wrote this ${s.task === 1 ? "report" : "essay"} (${s.words} words). Your job is to mark it, one sentence at a time, the way a real IELTS examiner would.`)),
      h("div", { class: "ex-how" },
        h("h3", null, "For every sentence you do two things"),
        h("div", { class: "ex-how-row" }, h("b", { class: "num" }, "1"), h("div", null, h("div", null, "Choose a stamp"), h("div", { class: "ex-stamps" }, Object.keys(STAMPS).map((v) => h("div", { class: "ex-stamp-ex" }, stampEl(v), h("span", { class: "tiny muted" }, STAMPS[v].hint)))))),
        h("div", { class: "ex-how-row" }, h("b", { class: "num" }, "2"), h("div", null, h("div", null, "Write why, in one or two short lines"), h("div", { class: "tiny muted" }, "If it is a mistake, write the correct version. At least 3 words.")))),
      h("div", { class: "ex-example" },
        h("div", { class: "tiny ex-k" }, "Like this"),
        h("p", { class: "ex-sent-ex" }, ex.text),
        h("div", { class: "ex-row" }, stampEl(ex.verdict), h("span", null, ex.note)),
        ex.better ? h("p", { class: "ex-better" }, icon("check", 14), ex.better) : null),
      question(true),
      h("p", { class: "tiny muted" }, "At the end you will see what the real examiner wrote for every sentence, next to yours."),
      h("div", { class: "row-actions" }, h("button", { class: "btn primary big", onclick: () => { stage = "mark"; draw(); } }, icon("stamp", 18), "Start marking")));
  }

  function mark() {
    const m = marks[i] || (marks[i] = { v: "", note: "" }), sent = S[i];
    const ok = () => m.v && words(m.note) >= 3;
    const next = h("button", { class: "btn primary", disabled: !ok() }, i === S.length - 1 ? "Finish marking" : "Next sentence", icon("chevron", 18));
    const hint = h("div", { class: "tiny muted", "aria-live": "polite" });
    const refresh = () => { next.disabled = !ok(); hint.textContent = !m.v ? "Choose a stamp." : words(m.note) < 3 ? "Write at least 3 words." : ""; };
    const ta = h("textarea", { rows: 3, value: m.note, placeholder: m.v === "good" ? "What is good about it?" : "What is wrong? Write the correct version if you can.", oninput: (e) => { m.note = e.target.value; refresh(); persist(); } });
    const stamps = h("div", { class: "ex-pick", role: "radiogroup", "aria-label": "Your stamp" }, Object.keys(STAMPS).map((v) => h("button", { class: `ex-pickbtn ${v}` + (m.v === v ? " on" : ""), role: "radio", "aria-checked": String(m.v === v), onclick: () => { m.v = v; persist(); draw(); setTimeout(() => R.body.querySelector("textarea")?.focus(), 30); } }, icon(STAMPS[v].ic, 20), h("span", null, STAMPS[v].label))));
    next.onclick = () => { persist(); if (i < S.length - 1) { i++; draw(); } else { stage = "bands"; draw(); } };
    // the essay, with this sentence lit and the marked ones stamped
    const paras = [...new Set(S.map((x) => x.p))].map((p) => h("p", null, ...S.map((x, k) => [x, k]).filter(([x]) => x.p === p).flatMap(([x, k]) => [
      h("span", { class: "ex-s" + (k === i ? " on" : "") + (marks[k]?.v ? ` m-${marks[k].v}` : ""), onclick: () => { if (k <= i || (marks[k]?.v)) { i = k; draw(); } } }, x.text), " "])));
    refresh();
    return h("div", { class: "ex-wrap" }, steps(1), question(false),
      h("div", { class: "ex-essay", "aria-label": "The essay" }, ...paras),
      h("div", { class: "ex-desk" },
        h("div", { class: "ex-desk-top" }, h("span", { class: "num" }, `Sentence ${i + 1} of ${S.length}`), h("span", { class: "ex-dots", "aria-hidden": "true" }, S.map((_, k) => h("i", { class: (marks[k]?.v && words(marks[k]?.note) >= 3 ? "on " : "") + (k === i ? "cur" : "") })))),
        h("p", { class: "ex-sent" }, sent.text),
        stamps, ta, hint,
        h("div", { class: "row-actions" }, i > 0 ? h("button", { class: "btn", onclick: () => { i--; draw(); } }, icon("back", 18), "Back") : null, next)));
  }

  function bands() {
    const all = () => s.criteria.every((k) => guess[k]);
    const go = h("button", { class: "btn primary big", disabled: !all(), onclick: async () => { stage = "reveal"; await save(c, { marks, guess, revealed: true }); draw(); } }, icon("eye", 18), "Meet the examiner");
    return h("div", { class: "ex-wrap" }, steps(2),
      h("h2", { class: "ex-h" }, "What band would you give?"),
      h("p", { class: "muted" }, "One band for each of the four criteria. Think about the stamps you gave."),
      ...s.criteria.map((k) => h("div", { class: "ex-band" }, h("div", null, h("b", null, k), h("span", { class: "muted" }, " ", CRIT[k])),
        h("div", { class: "ex-band-row" }, BANDS.map((b) => h("button", { class: "chip" + (guess[k] === b ? " on" : ""), onclick: () => { guess[k] = b; persist(); draw(); } }, String(b)))))),
      h("div", { class: "row-actions" }, h("button", { class: "btn", onclick: () => { stage = "mark"; i = S.length - 1; draw(); } }, icon("back", 18), "Back to the essay"), go));
  }

  function reveal() {
    const agree = S.filter((x, k) => marks[k]?.v === x.verdict).length, B = s.bands;
    const yourAvg = Math.round((s.criteria.reduce((a, k) => a + (guess[k] || 0), 0) / s.criteria.length) * 2) / 2;
    const sendBtn = h("button", { class: "btn primary big", onclick: send }, icon("send", 18), "Send my marking to the teacher");
    const msg = h("div", { class: "small muted", "aria-live": "polite" });
    async function send() {
      sendBtn.disabled = true; msg.textContent = "Sending…";
      const lines = [`EXAMINER FOR A DAY: ${s.title}`, `Agreed with the examiner on ${agree} of ${S.length} sentences.`,
        `Bands given: ${s.criteria.map((k) => `${k} ${guess[k]}`).join(", ")} (examiner: ${s.criteria.map((k) => `${k} ${B[k]}`).join(", ")}, overall ${B.band})`, ""];
      S.forEach((x, k) => lines.push(`${k + 1}. ${x.text}`, `   Student: [${STAMPS[marks[k]?.v]?.label || "-"}] ${marks[k]?.note || ""}`, `   Examiner: [${STAMPS[x.verdict].label}] ${x.note}`, ""));
      const r = await hw.sendFiles({ date: c.date, label: s.title, files: [{ blob: new Blob([lines.join("\n")], { type: "text/plain" }), name: `${c.date}_examiner_task${s.task}.txt` }] });
      await finish(c, { agree, of: S.length, guess, sent: r });
      msg.textContent = r === "sent" ? "Sent." : "Saved. It sends when you are online.";
      R.close(); setTimeout(() => treat({ line: `${agree} of ${S.length}.`, sub: "Marked like an examiner" }), 400);
    }
    return h("div", { class: "ex-wrap" }, steps(3),
      h("div", { class: "ex-score" }, h("div", { class: "ex-score-n num" }, `${agree}/${S.length}`), h("div", null, h("b", null, "stamps matched the examiner"), h("div", { class: "small muted" }, agree >= S.length * 0.7 ? "That is examiner level. Look at the ones you missed." : "Read every note below. The misses teach you the most."))),
      h("div", { class: "ex-bandcmp" }, h("div", { class: "ex-bc-head" }, h("span"), h("span", null, "You"), h("span", null, "Examiner")),
        ...s.criteria.map((k) => h("div", { class: "ex-bc" }, h("span", null, h("b", null, k), " ", h("span", { class: "tiny muted" }, CRIT[k])), h("span", { class: "num" }, String(guess[k] ?? "-")), h("span", { class: "num" }, String(B[k])))),
        h("div", { class: "ex-bc total" }, h("span", null, h("b", null, "Overall")), h("span", { class: "num" }, String(yourAvg)), h("span", { class: "num" }, String(B.band)))),
      h("p", { class: "ex-verdict" }, B.summary),
      h("h3", { class: "ex-h" }, "Sentence by sentence"),
      ...S.map((x, k) => {
        const m = marks[k] || {}, hit = m.v === x.verdict;
        return h("div", { class: "ex-cmp" + (hit ? " hit" : " miss") },
          h("div", { class: "ex-cmp-top" }, h("span", { class: "num tiny" }, `${k + 1}`), h("span", { class: "ex-cmp-res" }, icon(hit ? "check" : "close", 14), hit ? "Same stamp" : "Different stamp")),
          h("p", { class: "ex-sent small" }, x.text),
          h("div", { class: "ex-two" },
            h("div", { class: "ex-you" }, h("div", { class: "tiny ex-k" }, "You"), m.v ? stampEl(m.v) : null, h("p", { class: "small" }, m.note || "")),
            h("div", { class: "ex-them" }, h("div", { class: "tiny ex-k" }, `Examiner · ${x.c}`), stampEl(x.verdict), h("p", { class: "small" }, x.note))),
          x.better ? h("p", { class: "ex-better" }, icon("check", 14), x.better) : null);
      }),
      h("details", { class: "ex-q" }, h("summary", null, icon("star", 16), "The Band 7 version, all together"),
        ...[...new Set(S.map((x) => x.p))].map((p) => h("p", null, S.filter((x) => x.p === p).map((x) => x.better || (x.verdict === "good" ? x.text : "")).filter(Boolean).join(" "))).filter((el) => el.textContent.trim())),
      hw.stepDone(c.date, s.id) ? h("p", { class: "small muted" }, "Sent to the teacher.") : h("div", { class: "row-actions" }, sendBtn), msg);
  }
  draw();
}

/* ============================================================ shadow */
// the checks run on the phone with Google's MediaPipe (face and hand landmarks), loaded only when she records
const MP = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
const MODELS = "https://storage.googleapis.com/mediapipe-models";
let vision = null;
async function loadVision() {
  if (vision) return vision;
  const V = await import(/* @vite-ignore */ `${MP}/vision_bundle.mjs`);
  const fs = await V.FilesetResolver.forVisionTasks(`${MP}/wasm`);
  const mk = async (Cls, path, extra) => {
    for (const delegate of ["GPU", "CPU"]) { try { return await Cls.createFromOptions(fs, { baseOptions: { modelAssetPath: `${MODELS}/${path}`, delegate }, runningMode: "VIDEO", ...extra }); } catch (e) { if (delegate === "CPU") throw e; } }
  };
  const [face, hands] = await Promise.all([
    mk(V.FaceLandmarker, "face_landmarker/face_landmarker/float16/1/face_landmarker.task", { numFaces: 1, outputFaceBlendshapes: true }),
    mk(V.HandLandmarker, "hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task", { numHands: 2 })]);
  return (vision = { face, hands });
}
function pickVideoMime() { for (const m of ["video/webm;codecs=vp8,opus", "video/webm;codecs=vp9,opus", "video/webm", "video/mp4;codecs=avc1,mp4a", "video/mp4"]) if (window.MediaRecorder?.isTypeSupported?.(m)) return m; return ""; }
const lit = (lines, t) => lines.findIndex((l, k) => t >= l.t - 0.15 && t < (lines[k + 1]?.t ?? l.e + 1));
// the video and its lines, the current line lit and kept in view
function player(s, { onEnd, onTime, muted } = {}) {
  const v = h("video", { src: s.video, poster: s.poster || "", playsInline: true, controls: true, preload: "auto", class: "sh-video" });
  v.setAttribute("playsinline", ""); if (muted) v.muted = true;
  const list = h("ol", { class: "sh-lines" }, s.lines.map((l) => h("li", { onclick: () => { v.currentTime = l.t; v.play(); } }, l.text)));
  let last = -1;
  v.addEventListener("timeupdate", () => {
    const k = lit(s.lines, v.currentTime); onTime?.(v.currentTime);
    if (k !== last) { list.children[last]?.classList.remove("on"); if (k >= 0) { list.children[k].classList.add("on"); list.children[k].scrollIntoView({ block: "nearest", behavior: "smooth" }); } last = k; }
  });
  v.addEventListener("ended", () => onEnd?.());
  return { v, list };
}

export function shadow(c) {
  const s = c.step, st = stOf(c);
  const stage = st.done ? 4 : st.practised ? 3 : st.watched ? 2 : 1;
  const label = st.done ? "Sent. Well done." : ["", "Step 1: watch", "Step 2: speak along", "Step 3: film yourself"][stage];
  return h("div", { class: "ex-launch" },
    h("button", { class: "ex-card sh-card" + (st.done ? " done" : ""), onclick: () => openShadow(c) },
      h("span", { class: "ex-badge sh" }, icon("video", 16), "Shadowing, on camera"),
      h("span", { class: "ex-card-t" }, s.topic || s.title),
      h("span", { class: "ex-card-s" }, `${s.speaker ? s.speaker + " · " : ""}${mmss(s.seconds)} · ${label}`),
      h("span", { class: "ex-bar" }, h("i", { style: { width: `${((stage - 1) / 3) * 100}%` } })),
      h("span", { class: "btn primary ex-go" }, icon(st.done ? "eye" : "play", 18), st.done ? "Look again" : stage > 1 ? "Carry on" : "Start")));
}

function openShadow(c) {
  const s = c.step, tol = s.tolerance ?? 15;
  let st = { ...stOf(c) }, stage = st.done ? 4 : st.practised ? 3 : st.watched ? 2 : 1;
  let cleanup = () => {};
  const R = room(s.topic || s.title, "Shadowing", () => { cleanup(); document.dispatchEvent(new CustomEvent("hw-rerender")); }, (close) => { if (recState === "rec") { toast("Stop the recording first."); return; } close(); });
  R.el.classList.add("ex-room");
  let recState = "idle";
  const go = (k) => { cleanup(); cleanup = () => {}; stage = k; draw(); };
  const steps = () => h("ol", { class: "ex-steps" }, ["Watch", "Speak along", "Film yourself", "Send"].map((t, j) => h("li", { class: j + 1 < stage ? "done" : j + 1 === stage ? "on" : "" }, h("b", null, j + 1 < stage ? icon("check", 12) : String(j + 1)), t)));
  const draw = () => { R.body.replaceChildren(h("div", { class: "ex-wrap sh-wrap" }, steps(), [null, watch, practise, record, sent][stage]())); R.body.scrollTop = 0; };

  function watch() {
    const btn = h("button", { class: "btn primary big", disabled: true, onclick: async () => { await save(c, { watched: true }); go(2); } }, icon("check", 18), "I watched it all");
    const hint = h("div", { class: "tiny muted" }, "Watch to the end to go on.");
    const P = player(s, { onEnd: () => { btn.disabled = false; hint.textContent = ""; } });
    cleanup = () => P.v.pause();
    return h("div", null,
      h("div", { class: "ex-hero sh-hero" }, h("h2", null, "Shadowing means copying a speaker, at the same time as him."), h("p", null, "His words, his speed, his pauses, his face and his hands. First, just watch and listen. The lines light up as he speaks.")),
      h("div", { class: "sh-stage" }, P.v, P.list),
      s.phrases?.length ? h("div", { class: "sh-phr" }, h("div", { class: "tiny ex-k" }, "Phrases to steal"), h("div", { class: "sh-chips" }, s.phrases.map((p) => h("span", { class: "chip" }, p)))) : null,
      h("div", { class: "row-actions" }, btn), hint);
  }

  function practise() {
    const btn = h("button", { class: "btn primary big", disabled: true, onclick: async () => { await save(c, { practised: true }); go(3); } }, icon("check", 18), "I am ready to film");
    const hint = h("div", { class: "tiny muted" }, "Speak along to the end once, out loud.");
    const P = player(s, { onEnd: () => { btn.disabled = false; hint.textContent = ""; } });
    cleanup = () => P.v.pause();
    return h("div", null,
      h("div", { class: "ex-hero sh-hero" }, h("h2", null, "Now speak along with him, out loud."), h("p", null, "Nothing is recorded. Stay half a second behind him and copy everything: when he slows down, you slow down; when he moves his hands, you move yours.")),
      h("div", { class: "sh-tips" }, [["headphones", "Headphones in"], ["volume", "Say it out loud"], ["hand", "Copy his gestures"], ["face", "Copy his face"]].map(([ic, t]) => h("div", { class: "sh-tip" }, icon(ic, 22), h("span", null, t)))),
      h("div", { class: "sh-stage" }, P.v, P.list),
      h("div", { class: "row-actions" }, h("button", { class: "btn", onclick: () => go(1) }, icon("back", 18), "Back"), btn), hint);
  }

  function record() {
    let stream = null, rec = null, parts = [], raf = 0, tick = 0, t0 = 0, blob = null, mime = "";
    const stat = { n: 0, face: 0, hand: 0, moves: 0, talk: 0, smileMin: 1, smileMax: 0, browMax: 0, voice: 0, voiceN: 0, lastWrist: null };
    const cam = h("video", { class: "sh-cam", playsInline: true, muted: true, autoplay: true }); cam.muted = true; cam.setAttribute("playsinline", "");
    const P = player(s, {});
    P.v.controls = false;
    const chip = (ic, t) => h("span", { class: "sh-live" }, icon(ic, 16), h("span", null, t));
    const cFace = chip("face", "Face"), cHand = chip("hand", "Hands"), cTime = h("span", { class: "sh-time num" }, `0:00 / ${mmss(s.seconds)}`);
    const status = h("div", { class: "sh-status", "aria-live": "polite" });
    const main = h("button", { class: "btn primary big" }, icon("video", 18), "Turn the camera on");
    const result = h("div");
    const minS = Math.max(10, s.seconds - tol), maxS = s.seconds + tol;
    let checks = true;
    main.onclick = async () => {
      if (recState === "idle") return camOn();
      if (recState === "ready") return start();
      if (recState === "rec") return stop();
    };
    async function camOn() {
      main.disabled = true; status.textContent = "Starting the camera…";
      try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 480 }, height: { ideal: 640 }, frameRate: { ideal: 24, max: 30 } }, audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } }); }
      catch { status.textContent = "The camera or microphone is blocked. Allow both in your browser settings, then try again."; main.disabled = false; return; }
      cam.srcObject = stream;
      status.textContent = "Loading the face and hand check…";
      try { await loadVision(); checks = true; } catch (e) { console.error(e); checks = false; }
      status.textContent = checks ? "Sit back so your face and both hands are in the picture. Then press Start." : "The face check could not load (check your internet). You can still record; your teacher will check it.";
      recState = "ready"; main.disabled = false; main.replaceChildren(icon("play", 18), "Start: 3, 2, 1");
      watchLoop(false);
    }
    // looks at the camera about three times a second; while recording it also counts
    function watchLoop(counting) {
      cancelAnimationFrame(raf);
      let ctx = null, an = null, buf = null;
      if (counting) { try { ctx = new AudioContext(); an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(stream).connect(an); buf = new Float32Array(an.fftSize); } catch {} }
      let last = 0;
      const loop = (now) => {
        raf = requestAnimationFrame(loop);
        if (now - last < 320 || cam.readyState < 2) return; last = now;
        let face = false, hand = false;
        if (vision && checks) {
          try {
            const f = vision.face.detectForVideo(cam, now), hd = vision.hands.detectForVideo(cam, now + 1);
            face = !!f.faceLandmarks?.length; hand = !!hd.landmarks?.length;
            if (counting) {
              stat.n++; if (face) stat.face++; if (hand) stat.hand++;
              const bs = f.faceBlendshapes?.[0]?.categories; if (bs) {
                const g = (n) => bs.find((x) => x.categoryName === n)?.score || 0;
                const smile = (g("mouthSmileLeft") + g("mouthSmileRight")) / 2, brow = Math.max(g("browInnerUp"), (g("browOuterUpLeft") + g("browOuterUpRight")) / 2);
                stat.smileMin = Math.min(stat.smileMin, smile); stat.smileMax = Math.max(stat.smileMax, smile); stat.browMax = Math.max(stat.browMax, brow);
                if (g("jawOpen") > 0.12) stat.talk++;
              }
              if (hand) { const w = hd.landmarks[0][0]; if (stat.lastWrist && Math.hypot(w.x - stat.lastWrist.x, w.y - stat.lastWrist.y) > 0.035) stat.moves++; stat.lastWrist = w; }
            }
          } catch {}
          cFace.classList.toggle("ok", face); cFace.classList.toggle("bad", !face);
          cHand.classList.toggle("ok", hand); cHand.classList.toggle("bad", !hand);
        }
        if (counting && an) { an.getFloatTimeDomainData(buf); let r = 0; for (const x of buf) r += x * x; stat.voiceN++; if (Math.sqrt(r / buf.length) > 0.02) stat.voice++; }
      };
      raf = requestAnimationFrame(loop);
      const prev = cleanup; cleanup = () => { cancelAnimationFrame(raf); try { ctx?.close(); } catch {} prev(); };
    }
    async function start() {
      main.disabled = true;
      for (const n of ["3", "2", "1"]) { status.textContent = n; await new Promise((r) => setTimeout(r, 800)); }
      status.textContent = "";
      mime = pickVideoMime();
      const total = Math.floor((2.6e6 * 8) / maxS), opt = { videoBitsPerSecond: Math.max(120000, total - 32000), audioBitsPerSecond: 32000 };
      try { rec = new MediaRecorder(stream, mime ? { mimeType: mime, ...opt } : opt); } catch { rec = new MediaRecorder(stream); }
      parts = []; rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
      rec.onstop = analyse;
      Object.assign(stat, { n: 0, face: 0, hand: 0, moves: 0, talk: 0, smileMin: 1, smileMax: 0, browMax: 0, voice: 0, voiceN: 0, lastWrist: null });
      rec.start(1000); recState = "rec"; store.S.busy = (store.S.busy || 0) + 1; t0 = Date.now();
      P.v.currentTime = 0; P.v.play().catch(() => {});
      watchLoop(true);
      tick = setInterval(() => { const t = (Date.now() - t0) / 1000; cTime.textContent = `${mmss(Math.floor(t))} / ${mmss(s.seconds)}`; cTime.classList.toggle("over", t > maxS); if (t >= maxS + 5) stop(); }, 250);
      main.disabled = false; main.classList.add("rec"); main.replaceChildren(icon("stop", 18), "Stop");
    }
    function stop() { if (rec?.state === "recording") { rec.stop(); P.v.pause(); clearInterval(tick); cancelAnimationFrame(raf); main.disabled = true; } }
    function analyse() {
      store.S.busy = Math.max(0, (store.S.busy || 1) - 1); recState = "ready";
      const secs = (Date.now() - t0) / 1000; blob = new Blob(parts, { type: rec.mimeType || mime || "video/webm" });
      const fails = [], good = [];
      const len = secs >= minS && secs <= maxS;
      (len ? good : fails).push(len ? `Length ${mmss(Math.round(secs))}: the same pace as him.` : secs < minS ? `Too fast: ${mmss(Math.round(secs))}. His video is ${mmss(s.seconds)}; stay with him, do not rush ahead.` : `Too slow: ${mmss(Math.round(secs))}. His video is ${mmss(s.seconds)}; keep up with his speed.`);
      const voice = stat.voiceN ? stat.voice / stat.voiceN : 1;
      (voice >= 0.3 ? good : fails).push(voice >= 0.3 ? "Your voice: clear." : "I can hardly hear you. Speak out loud, with headphones in so his voice is not recorded.");
      if (checks && stat.n >= 5) {
        const face = stat.face / stat.n, hand = stat.hand / stat.n, talk = stat.face ? stat.talk / stat.face : 0;
        const moves = stat.moves, expr = stat.smileMax - stat.smileMin >= 0.2 || stat.browMax >= 0.3;
        (face >= 0.75 ? good : fails).push(face >= 0.75 ? "Face: in the picture." : `Your face was in the picture only ${Math.round(face * 100)}% of the time. Keep your whole face in view.`);
        (hand >= 0.3 && moves >= 6 ? good : fails).push(hand >= 0.3 && moves >= 6 ? "Hands: moving with your words." : hand < 0.3 ? "I could not see your hands. Sit further back and use your hands as you speak, like him." : "Your hands were still. Move them with your words, like him.");
        (talk >= 0.2 ? good : fails).push(talk >= 0.2 ? "Mouth: speaking all the way." : "Your mouth was hardly moving. Say every word clearly.");
        (expr ? good : fails).push(expr ? "Expression: alive." : "Your face showed no expression. Smile, raise your eyebrows, show what you mean.");
      }
      result.replaceChildren(h("div", { class: "sh-result " + (fails.length ? "no" : "yes") },
        h("h3", null, fails.length ? "Not accepted yet" : "Accepted"),
        h("ul", null, ...fails.map((t) => h("li", { class: "bad" }, icon("close", 14), t)), ...good.map((t) => h("li", { class: "ok" }, icon("check", 14), t))),
        h("video", { class: "sh-mine", src: URL.createObjectURL(blob), controls: true, playsInline: true }),
        h("div", { class: "row-actions" },
          h("button", { class: fails.length ? "btn primary" : "btn", onclick: () => { result.replaceChildren(); main.disabled = false; main.classList.remove("rec"); main.replaceChildren(icon("repeat", 18), "Film it again"); watchLoop(false); } }, icon("repeat", 18), "Film it again"),
          fails.length ? null : h("button", { class: "btn primary", onclick: (e) => send(e.currentTarget, secs) }, icon("send", 18), "Send it to the teacher"))));
      main.classList.remove("rec"); main.disabled = false; main.replaceChildren(icon("repeat", 18), "Film it again");
      result.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    async function send(btn, secs) {
      btn.disabled = true; btn.lastChild.textContent = "Sending…";
      const ext = /mp4/.test(blob.type) ? "mp4" : "webm", note = `Shadowing ${mmss(Math.round(secs))} (video ${mmss(s.seconds)})${checks ? ", face and hands checked" : ", NOT checked: the check did not load"}`;
      const r = await hw.sendFiles({ date: c.date, label: s.title, note, files: [{ blob, name: `${c.date}_shadowing.${ext}` }] });
      await finish(c, { seconds: Math.round(secs), checked: checks, sent: r });
      stream?.getTracks().forEach((t) => t.stop());
      go(4); setTimeout(() => treat({ line: "On camera.", sub: "Shadowing sent" }), 500);
    }
    cleanup = () => { clearInterval(tick); cancelAnimationFrame(raf); if (rec?.state === "recording") rec.stop(); stream?.getTracks().forEach((t) => t.stop()); P.v.pause(); };
    return h("div", null,
      h("div", { class: "ex-hero sh-hero" }, h("h2", null, "Film yourself shadowing him."), h("p", null, `Press Start and his video plays. Speak with him to the end, about ${mmss(s.seconds)}.`)),
      h("div", { class: "sh-rules" },
        h("div", { class: "sh-rule" }, icon("face", 22), h("span", null, "Your whole face in the picture")),
        h("div", { class: "sh-rule" }, icon("hand", 22), h("span", null, "Both hands visible and moving")),
        h("div", { class: "sh-rule" }, icon("spark", 22), h("span", null, "Real expression: smile, eyebrows")),
        h("div", { class: "sh-rule" }, icon("timer", 22), h("span", null, `${mmss(minS)} to ${mmss(maxS)} long`)),
        h("div", { class: "sh-rule" }, icon("headphones", 22), h("span", null, "Headphones in"))),
      h("p", { class: "tiny muted" }, "The app checks all of this before it sends. A voice-only recording, or one without your face and hands, is not accepted."),
      h("div", { class: "sh-duo" }, h("div", { class: "sh-them" }, P.v), h("div", { class: "sh-me" }, cam, h("div", { class: "sh-livebar" }, cFace, cHand, cTime))),
      h("div", { class: "sh-now" }, P.list),
      status, h("div", { class: "row-actions" }, h("button", { class: "btn", onclick: () => go(2) }, icon("back", 18), "Back"), main), result);
  }

  function sent() {
    const d = stOf(c).data || {};
    return h("div", { class: "ex-hero sh-hero" }, h("h2", null, "Sent."), h("p", null, `Your shadowing (${mmss(d.seconds || 0)}) is with the teacher.`),
      h("div", { class: "row-actions" }, h("button", { class: "btn", onclick: () => go(1) }, icon("play", 18), "Watch the video again")));
  }
  draw();
}
