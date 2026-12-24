// Shadowing on camera: a small studio with four steps, one screen each, and one main button that is always in the same place.
//   1 Watch         his video, the words lighting up as he says them. No skipping ahead the first time.
//   2 Speak along   the same video with her voice, a line repeated or the speed slowed when she wants
//   3 Film          the camera checks face, hands and voice BEFORE filming; then his video and hers side by side.
//                   Filming ends by itself just after he does, so the length is right by design.
//   4 Send          what the check saw, her take to look at, then a real upload with progress and retries
// Everything that can go wrong has a place to go: no camera, no permission, a call in the middle, a locked screen, no internet,
// an app closed too early. A finished take is kept on the phone until it is sent.
import { h, icon, mmss, clamp } from "../util.js";
import * as store from "../store.js";
import * as hw from "../homework.js";
import * as db from "../db.js";
import { confirmSheet, toast } from "../ui.js";
import { room } from "./rooms.js";
import { treat } from "./treat.js";
import { eyes, fetchEyes, load as loadEyes, look, onEyes, pace, rest as restEyes } from "../eyes.js";

const stOf = (c) => hw.stateOf(c.date).steps[c.step.id] || {};
const save = (c, patch) => hw.setStep(c.date, c.step.id, patch);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const STEPS = ["Watch", "Speak along", "Film", "Send"];
const MAX_BYTES = 3.1e6, BUDGET = 2.75e6;   // the relay takes files up to 3.5 MB; a longer or heavier take goes in two files

/* ============================================================ the card in the task list */
export function shadow(c) {
  const s = c.step, st = stOf(c), stage = st.done ? 5 : st.practised ? 3 : st.watched ? 2 : 1;
  const line = h("span", { class: "shc-next" }, st.done ? (st.data?.sent === "queued" ? "Saved on this phone" : "Sent to your teacher") : ["", "Start with the video", "Next: speak along", "Next: film yourself"][stage]);
  if (st.data?.sent === "queued") hw.queued().then((n) => { if (!n) line.textContent = "Sent to your teacher"; }).catch(() => {});
  if (!st.done) db.get("media", draftKey(c)).then((d) => { if (d?.parts?.length) line.textContent = d.verdict?.ok ? "Your take is saved. Send it" : "Next: film it again"; }).catch(() => {});
  return h("button", { class: "shc" + (st.done ? " done" : ""), onclick: () => studio(c) },
    h("span", { class: "shc-pic", style: { backgroundImage: `url("${s.poster || ""}")` } }, h("i", null, icon(st.done ? "check" : "play", 20))),
    h("span", { class: "shc-txt" },
      h("span", { class: "shc-t" }, s.topic || s.title),
      h("span", { class: "shc-s" }, `${s.speaker ? s.speaker + ", " : ""}${mmss(s.seconds)}`),
      h("span", { class: "shc-bar", "aria-hidden": "true" }, STEPS.map((_, j) => h("i", { class: j + 1 < stage ? "on" : "" }))), line),
    h("span", { class: "btn primary shc-go" }, st.done ? "Look again" : stage > 1 ? "Carry on" : "Start"));
}
const draftKey = (c) => `draft:shadow:${c.date}:${c.step.id}`;

/* ============================================================ what the check saw, judged. Kept apart so it can be tested. */
const pct = (list, p) => { if (!list.length) return 0; const a = [...list].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(a.length * p))]; };
export function judge(x, { min, max, seconds }) {
  const rows = [], add = (id, ic, name, ok, good, fix) => rows.push({ id, ic, name, ok, text: ok ? good : fix });
  add("length", "timer", "Length", x.secs >= min && x.secs <= max, `${mmss(x.secs)}, his pace`, x.secs < min ? `${mmss(x.secs)}. Stay with him to the end, ${mmss(seconds)}` : `${mmss(x.secs)}. Keep up with him`);
  if (x.voiceN >= 20) { const v = x.voice / x.voiceN; add("voice", "volume", "Voice", v >= 0.3, "Clear", v < 0.08 ? "I could not hear you. Speak out loud, near the phone" : "Too quiet or too many gaps. Speak out loud, all the way"); }
  const looked = x.n >= clamp(x.secs / 4, 6, 15);   // a slow phone looks less often
  if (looked) {
    const face = x.face / x.n, hand = x.hand / x.n, talk = pct(x.jaw, 0.85) - pct(x.jaw, 0.15), life = Math.max(pct(x.smile, 0.95) - pct(x.smile, 0.05), pct(x.brow, 0.95) - pct(x.brow, 0.05));
    add("face", "face", "Face", face >= 0.7, "In the picture", face < 0.1 ? "I could not see your face" : `In the picture only ${Math.round(face * 100)}% of the time. Prop the phone up at eye level`);
    add("hands", "hand", "Hands", hand >= 0.25 && x.travel >= 0.6 * (x.secs / 60), "Moving with your words", hand < 0.25 ? "I hardly saw them. Sit further back and lift them" : "They were still. Move them when he moves his");
    if (face >= 0.3) {
      add("mouth", "mic", "Speaking", talk >= 0.06, "Mouth and words together", "Your mouth hardly moved. Say every word");
      add("life", "spark", "Expression", life >= 0.14, "Alive", "Your face stayed the same. Smile, lift your eyebrows, show what you mean");
    }
  }
  return { ok: rows.every((r) => r.ok), rows, seen: looked, heard: x.voiceN >= 20 };
}

/* ============================================================ the studio */
function studio(c) {
  const s = c.step, tol = s.tolerance ?? 15, min = Math.max(10, s.seconds - tol), max = s.seconds + tol, farKey = `eight-shadow-far:${c.date}:${s.id}`;
  const st = stOf(c);
  let stage = 0, mode = "", leave = () => {}, alive = true;
  const R = room("Shadowing", s.speaker ? `With ${s.speaker}` : s.topic || "", () => { alive = false; leave(); shutCamera(); restEyes(); his.pause(); his.removeAttribute("src"); his.load(); awake(false); document.removeEventListener("visibilitychange", seen); document.dispatchEvent(new CustomEvent("hw-rerender")); },
    (close) => (mode === "rec" || mode === "count" ? confirmSheet("Stop this take?", "It is not finished, so you would film it again from the start.", "Stop and leave", close, { danger: true }) : close()));
  R.el.classList.add("sh-room");

  /* ---- the frame: progress on top, one view, one bar of buttons ---- */
  const prog = h("ol", { class: "sh-prog", "aria-label": "Steps" }, STEPS.map((t, j) => h("li", null, h("button", { type: "button", onclick: () => { if (j + 1 < stage && stage < 4 && !["rec", "count"].includes(mode)) go(j + 1); } }, t))));
  const view = h("div", { class: "sh-view" });
  const dock = makeDock();
  R.body.replaceChildren(h("div", { class: "sh" }, prog, view, dock.el));
  function go(k) {
    leave(); leave = () => {}; mode = ""; stage = k; his.pause(); his.playbackRate = 1;
    [...prog.children].forEach((li, j) => { li.className = j + 1 < k ? "done" : j + 1 === k ? "on" : ""; li.firstChild.disabled = !(j + 1 < k && k < 4); });
    dock.set({}); [null, watch, speak, film, review][k]();
  }
  const show = (...els) => { const box = h("div", { class: "sh-in" }, ...els); view.replaceChildren(box); view.scrollTop = 0; return box; };

  /* ---- his video: one element for the whole room, so one tap allows its sound everywhere (iPhone) ---- */
  const his = h("video", { class: "sh-his", poster: s.poster || "", preload: "auto" });
  his.playsInline = true; his.setAttribute("playsinline", ""); his.disablePictureInPicture = true; his.setAttribute("disableremoteplayback", "");
  let hisUrl = "", hisReady = null, hisGot = 0, onGot = () => {};
  const len = () => (Number.isFinite(his.duration) && his.duration > 1 ? his.duration : s.seconds + 0.5);
  // the whole file first, then it can never stop in the middle of a take. Kept on the phone for next time.
  const getHis = () => (hisReady ||= (async () => {
    const key = "lesson:" + s.video; let blob = (await db.get("media", key).catch(() => null))?.blob;
    for (let turn = 0; !blob && turn < 3; turn++) {
      try {
        const r = await fetch(s.video); if (!r.ok) throw new Error("http " + r.status);
        const all = +r.headers.get("content-length") || 3.8e6, parts = []; let n = 0;
        if (r.body?.getReader) { const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; hisGot = Math.min(0.99, n / all); onGot(); } } else parts.push(await r.arrayBuffer());
        blob = new Blob(parts, { type: "video/mp4" }); db.put("media", { key, blob }).catch(() => {});
      } catch { await wait(900 * (turn + 1)); }
    }
    if (!alive) return false;
    if (!blob) { hisReady = null; return false; }
    hisUrl = URL.createObjectURL(blob); his.src = hisUrl; his.load(); hisGot = 1; onGot(); return true;
  })());
  const playHis = async () => { try { await his.play(); return true; } catch (e) { if (e?.name === "AbortError") return !his.paused; return false; } };

  /* ---- the words, lighting up as he says them ---- */
  const cap = h("div", { class: "sh-cap", "aria-live": "off" }), script = h("ol", { class: "sh-script" }, s.lines.map((l, k) => h("li", null, h("button", { type: "button", onclick: () => jump(k) }, l.text))));
  const capNow = h("p", { class: "sh-now" }), capNext = h("p", { class: "sh-soon" }); cap.append(capNow, capNext);
  let shown = -2, jump = () => {};
  const at = (t) => { let k = -1; for (let j = 0; j < s.lines.length; j++) if (t >= s.lines[j].t - 0.18) k = j; return k; };
  function words(t, force) {
    const k = Math.max(0, at(t));
    if (k !== shown || force) {
      shown = k; const l = s.lines[k];
      capNow.replaceChildren(...l.text.split(" ").flatMap((w, j) => [h("span", { "data-t": l.w?.[j] ?? l.t }, w), " "]));
      capNext.textContent = s.lines[k + 1]?.text || "";
      [...script.children].forEach((li, j) => li.classList.toggle("on", j === k)); const li = script.children[k]; if (li && script.offsetParent) script.scrollTo({ top: li.offsetTop - script.clientHeight / 2 + li.offsetHeight / 2, behavior: "smooth" });
    }
    for (const w of capNow.children) w.classList.toggle("said", t >= +w.dataset.t - 0.04);
  }
  // a beat while his video plays
  const beat = (f) => { let on = true; const loop = () => { if (!on) return; if (!his.paused) f(his.currentTime); requestAnimationFrame(loop); }; requestAnimationFrame(loop); return () => { on = false; }; };

  /* ---- the screen stays on ---- */
  let lock = null; const awake = async (on) => { try { if (on) lock ||= await navigator.wakeLock?.request("screen"); else { await lock?.release(); lock = null; } } catch { lock = null; } };
  let onSeen = () => {}; const seen = () => { if (document.hidden) { lock = null; } onSeen(document.hidden); }; document.addEventListener("visibilitychange", seen);

  /* ============================================================ 1 watch, 2 speak along: one player */
  function theatre({ intro, onDone, slow, key, doneText, nextText, startText, hint }) {
    let far = key ? +(localStorage.getItem(key) || 0) : 0, done = false, started = false, skipped = false;
    if (far > len() - 4) far = 0;
    const big = h("button", { class: "sh-big", "aria-label": "Play", onclick: () => toggle() }, icon("play", 34)), line = h("i"), mark = h("span", { class: "sh-line" }, line);
    const screen = h("div", { class: "sh-screen", onclick: (e) => { if (e.target === his || e.target === screen) toggle(); } }, his, intro || null, big, mark);
    show(h("div", { class: "sh-play" }, screen, cap), h("aside", { class: "sh-side" }, h("h3", null, "What he says"), script, s.phrases?.length ? h("div", { class: "sh-steal" }, h("h3", null, "Phrases to keep"), h("div", null, s.phrases.map((p) => h("span", null, p)))) : null));
    words(0, true);
    const bar = () => {
      const t = his.currentTime, left = Math.max(0, len() - t), on = !his.paused && !his.ended; line.style.width = `${clamp((t / len()) * 100, 0, 100)}%`; screen.classList.toggle("on", on); screen.classList.toggle("begun", started);
      const got = hisGot < 1;
      dock.set({
        hint: got ? "Getting the video ready" : done ? doneText : on || !started ? hint : skipped ? "You jumped over a part. Carry on from here." : "Paused",
        left: started ? (slow && !done ? { ic: "repeat", label: "This line", on: () => { const k = Math.max(0, at(his.currentTime)); his.currentTime = s.lines[k].t; playNow(); } } : { ic: "rewind", label: done ? "Once more" : "From the top", on: () => { his.currentTime = 0; words(0, true); playNow(); } }) : null,
        main: got ? { text: `${Math.round(hisGot * 100)}%`, off: true, fill: hisGot } : done ? { text: nextText, ic: "arrow", on: onDone, go: true } : on ? { text: `${mmss(left)} left`, ic: "pause", on: toggle, fill: t / len(), quiet: true } : { text: started ? "Carry on" : startText, ic: "play", on: toggle, go: !started },
        right: slow && started ? { text: his.playbackRate < 1 ? "0.8" : "1", label: his.playbackRate < 1 ? "Slower" : "Normal", on: () => { his.playbackRate = his.playbackRate < 1 ? 1 : 0.8; bar(); } } : null,
      });
    };
    async function playNow() { started = true; skipped = false; awake(true); if (!(await playHis()) && alive) toast("Tap play once more"); bar(); }
    function toggle() { if (hisGot < 1) return; if (his.paused || his.ended) { if (his.ended) { his.currentTime = 0; words(0, true); } playNow(); } else { his.pause(); bar(); } }
    const finish = () => { if (done) return bar(); done = true; if (key) localStorage.removeItem(key); awake(false); bar(); };
    let last = -1; const off = beat((t) => { words(t); if (t > far - 0.05 && t < far + 1.2) far = Math.max(far, t); if (far >= len() - 0.7) finish(); const sec = Math.floor(t * 4); if (sec !== last) { last = sec; bar(); if (key && !done && sec % 12 === 0) localStorage.setItem(key, String(far)); } });
    jump = (k) => { const t = s.lines[k].t; if (!done && key && t > far + 0.5) return toast("Watch it through once first"); his.currentTime = t; words(t, true); playNow(); };
    const ended = () => { if (far >= len() - 2.5) finish(); else if (!done) { his.currentTime = Math.max(0, far - 0.6); words(his.currentTime, true); skipped = true; } bar(); }, paused = () => bar();
    his.addEventListener("ended", ended); his.addEventListener("pause", paused);
    onSeen = (hidden) => { if (hidden) his.pause(); else if (!his.paused) awake(true); };
    onGot = bar; bar();
    getHis().then((ok) => { if (stage > 2 || !alive) return; if (ok) fetchEyes().catch(() => {}); if (!ok) return trouble("The video did not load", "Check your internet, then try again.", "Try again", () => { hisReady = null; hisGot = 0; go(stage); }); const t = Math.max(0, far - 1.5); if (t > 3 && key) { his.currentTime = t; started = true; words(t, true); } else his.currentTime = 0; bar(); });
    leave = () => { off(); jump = () => {}; onSeen = () => {}; onGot = () => {}; his.removeEventListener("ended", ended); his.removeEventListener("pause", paused); his.pause(); awake(false); };
  }
  const watch = () => theatre({ key: farKey, startText: "Play", hint: "Just watch. Notice his face, his hands and his pauses.", doneText: "Now it is your turn to speak.", nextText: "Speak along", onDone: async () => { await save(c, { watched: true }); go(2); } });
  const speak = () => theatre({
    slow: true, startText: "Start speaking", hint: "Speak with him, half a second behind.", doneText: "Good. Now the same thing, on camera.", nextText: "Film yourself", onDone: async () => { await save(c, { practised: true }); go(3); },
    intro: h("div", { class: "sh-tips" }, [["headphones", "Put your headphones in"], ["volume", "Say every word out loud"], ["hand", "Copy his hands and his face"]].map(([ic, t]) => h("p", null, icon(ic, 22), t))),
  });

  /* ============================================================ 3 film */
  let stream = null, ear = null, mime = null;
  function shutCamera() { stream?.getTracks().forEach((t) => t.stop()); stream = null; ear?.close(); ear = null; }

  function film(straightOn) {
    let run = 0, x = null, rec = null, parts = [], bytes = 0, took = 0, t0 = 0, finishing = false, offEyes = () => {}, timers = [], cueText = "";
    const me = h("video", { class: "sh-me-v" }); me.muted = true; me.defaultMuted = true; me.autoplay = true; me.playsInline = true; me.setAttribute("playsinline", ""); me.setAttribute("muted", "");
    const count = h("b", { class: "sh-count", "aria-live": "assertive" }), cue = h("p", { class: "sh-cue", role: "status" }), lead = h("p", { class: "sh-lead", role: "status" }), guide = guides();
    const tick = {}, chips = h("div", { class: "sh-chips" }, [["face", "Face"], ["hand", "Hands"], ["volume", "Voice"]].map(([ic, t]) => (tick[ic] = h("span", { class: "sh-chip" }, h("i"), icon(ic, 18), h("em", null, t)))));
    const mePane = h("div", { class: "sh-pane me" }, me, guide, chips, cue, count), hisPane = h("div", { class: "sh-pane his" });
    const duet = h("div", { class: "sh-duet" }, hisPane, mePane);
    const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; }, every = (f, ms) => { const t = setInterval(f, ms); timers.push(t); return t; };
    const clearTimers = () => { timers.forEach((t) => { clearTimeout(t); clearInterval(t); }); timers = []; };
    const set = (m) => { mode = m; duet.dataset.mode = m; };
    leave = () => { run++; clearTimers(); offEyes(); onSeen = () => {}; dropRec(); his.pause(); his.onended = his.onpause = null; awake(false); };
    getHis(); loadEyes();

    /* ---- the invitation ---- */
    function ask() {
      set("ask"); shown = -2;
      show(h("div", { class: "sh-ask" }, drawing(),
        h("h2", null, "Film yourself with him"),
        h("ul", null, [["face", "Your whole face in the picture"], ["hand", "Your hands moving, like his"], ["volume", "Your voice out loud, headphones in"]].map(([ic, t]) => h("li", null, icon(ic, 22), t))),
        h("p", { class: "sh-small" }, "When he finishes, the filming stops by itself.")));
      dock.set({ hint: "Your phone will ask for the camera and the microphone. Tap Allow.", left: { ic: "back", label: "Back", on: () => go(2) }, main: { text: "Turn on camera", ic: "video", on: camera, go: true } });
    }

    /* ---- camera and microphone on, with a clear way out of every refusal ---- */
    async function camera() {
      const mine = ++run;
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return trouble("This browser cannot film", /iphone|ipad/i.test(navigator.userAgent) ? "Open 8.5 in Safari, or from its icon on your Home Screen." : "Open 8.5 in Chrome, or from its icon on your home screen.", "Try again", ask);
      dock.set({ hint: "Starting the camera", main: { text: "One moment", off: true, spin: true } });
      ear?.close(); ear = makeEar();                              // inside the tap, or an iPhone keeps it silent
      try {
        const want = { video: { facingMode: "user", width: { ideal: 480 }, height: { ideal: 640 }, frameRate: { ideal: 20, max: 30 } }, audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } };
        const got = await navigator.mediaDevices.getUserMedia(want).catch((e) => { if (["OverconstrainedError", "TypeError", "ConstraintNotSatisfiedError"].includes(e.name)) return navigator.mediaDevices.getUserMedia({ video: true, audio: true }); throw e; });
        if (mine !== run || !alive) return got.getTracks().forEach((t) => t.stop());
        stream?.getTracks().forEach((t) => t.stop()); stream = got;
      } catch (e) {
        ear?.close(); ear = null; const iphone = /iphone|ipad/i.test(navigator.userAgent), n = e?.name || "";
        if (/NotAllowed|Permission|Security/i.test(n)) return trouble("The camera is not allowed yet", iphone ? "Open Settings, then Apps, Safari, and set Camera and Microphone to Allow. Then come back here." : matchMedia("(display-mode: standalone)").matches ? "Open your phone's Settings, then Apps, Chrome, Permissions, and allow Camera and Microphone. Then come back here." : "Tap the icon beside the address at the top, open Permissions, and allow Camera and Microphone.", "Try again", ask);
        if (/NotFound|DevicesNotFound/i.test(n)) return trouble("No camera found", "Open 8.5 on your phone, or plug in a camera with a microphone.", "Try again", ask);
        if (/NotReadable|TrackStart|Abort/i.test(n)) return trouble("Another app is using the camera", "Close calls and other camera apps, then try again.", "Try again", ask);
        return trouble("The camera did not start", "Close the app, open it again, and try once more.", "Try again", ask);
      }
      for (const t of stream.getTracks()) t.onended = () => lost("The camera was switched off.");
      ear?.listen(stream); me.srcObject = stream; me.play().catch(() => {});
      check();
    }

    /* ---- before filming: face, hands, voice. Each one turns green and stays green ---- */
    function check(note = "") {
      const mine = ++run, ok = { face: false, hand: false, volume: false }, seenFor = { face: 0, hand: 0 }; let since = Date.now(), stuck = "", spoke = 0, tested = !!mime, close = false;
      clearTimers(); finishing = false; set("check"); cue.textContent = ""; cue.className = "sh-cue"; his.pause(); hisPane.replaceChildren(); count.textContent = "";
      show(h("div", { class: "sh-film" }, duet, lead)); me.play().catch(() => {});
      const blind = () => eyes.state === "off";
      const need = () => (!ok.face && !blind() ? "face" : !ok.hand && !blind() ? "hand" : !ok.volume && ear?.works() !== false ? "volume" : "");
      const say = { face: ["Put your face in the oval", "I still cannot see your face. Turn to the light and prop the phone up at eye level"], hand: ["Now show me your hands", "Sit back a little and lift both hands to your shoulders"], volume: ["Say: hello, I am ready", "I cannot hear you yet. Speak up, or check that the microphone is not covered"] };
      function draw() {
        if (mine !== run) return; const n = need(), loadingEyes = eyes.state === "loading" || eyes.state === "idle";
        if (n !== stuck) { stuck = n; since = Date.now(); }
        const slow = Date.now() - since > 9000;
        for (const k of Object.keys(tick)) { tick[k].classList.toggle("ok", ok[k]); tick[k].classList.toggle("now", n === k); tick[k].classList.toggle("off", k !== "volume" && blind()); }
        guide.dataset.now = n; guide.classList.toggle("face-ok", ok.face); guide.classList.toggle("hand-ok", ok.hand);
        lead.textContent = n === "volume" && ear?.dead() ? "The microphone is silent. Is it muted, or covered?" : loadingEyes && n !== "volume" ? (eyes.progress < 0.93 ? `Getting the camera check ready, ${Math.round(eyes.progress * 100)}%` : "Waking up the camera check") : !n ? "You look ready. Start when you like" : n === "hand" && close ? "Move back a little, so your hands fit" : say[n][slow ? 1 : 0];
        lead.classList.toggle("good", !n);
        const ready = !n && tested && hisGot === 1;
        dock.set({ hint: note || (blind() ? "The camera check could not load, so your teacher will check this one." : ready ? "3, 2, 1, and he starts. Speak with him." : ""), left: { ic: "back", label: "Back", on: () => go(2) },
          main: { text: ready ? "Start filming" : !n ? "Almost ready" : "Start filming", ic: "video", on: begin, off: !ready, go: ready, red: true },
          right: !ready && tested && hisGot === 1 && Date.now() - since > (loadingEyes ? 45000 : 22000) ? { ic: "skip", label: "Start anyway", on: begin } : null });
      }
      offEyes(); offEyes = onEyes(draw); if (eyes.state === "off") loadEyes().then(draw);
      if (!tested) testRecorder(stream).then((m) => { if (mine !== run) return; if (!m) return trouble("Filming does not work here", "Update your browser, or open 8.5 on another phone.", "Try again", ask); mime = m; tested = true; draw(); });
      every(() => { if (mine !== run) return; if (ear) { tick.volume.style.setProperty("--v", ear.level().toFixed(2)); spoke = ear.talking() ? spoke + 1 : Math.max(0, spoke - 0.25); if (spoke >= 5 && !ok.volume && (ok.hand || blind())) { ok.volume = true; } } draw(); }, 120);
      (async () => { while (mine === run && alive) { const r = document.hidden ? null : await look(me); if (mine !== run) return; if (r) { const f = r.face, good = f && f.h > 0.14 && f.x > 0.12 && f.x < 0.88 && f.y > 0.08 && f.y < 0.8; close = !!f && f.h > 0.6; seenFor.face = good ? seenFor.face + 1 : 0; seenFor.hand = r.hands.length ? seenFor.hand + 1 : 0; const enough = pace.ms > 900 ? 1 : pace.ms > 400 ? 2 : 3; if (seenFor.face >= enough) ok.face = true; if (seenFor.hand >= enough && ok.face) ok.hand = true; } await wait(r ? 110 : 260); } })();
      onSeen = (hidden) => { if (!hidden && stream?.getTracks().some((t) => t.readyState === "ended")) lost("The camera was switched off."); else if (!hidden) { me.play().catch(() => {}); ear?.wake(); } };
      draw();
    }

    /* ---- 3, 2, 1. His video is started and held inside the tap, so an iPhone lets it play with sound after the count ---- */
    async function begin() {
      if (mode !== "check") return; const mine = ++run; clearTimers(); offEyes(); set("count"); ear?.wake(); awake(true);
      hisPane.replaceChildren(his); his.playbackRate = 1; his.muted = false; his.currentTime = 0; const primed = his.play().then(() => { if (mine === run) { his.pause(); his.currentTime = 0; } }).catch(() => {});
      lead.replaceWith(cap); words(0, true); capNow.querySelectorAll(".said").forEach((w) => w.classList.remove("said"));
      dock.set({ hint: "Look at the camera. Speak with him.", main: { text: "Get ready", off: true } });
      onSeen = (hidden) => { if (hidden) lost("The app was closed for a moment."); };
      for (const n of [3, 2, 1]) { count.textContent = n; count.classList.remove("pop"); void count.offsetWidth; count.classList.add("pop"); await wait(850); if (mine !== run || !alive) return; }
      count.textContent = ""; await Promise.race([primed, wait(600)]); if (mine !== run) return;
      record();
    }

    function dropRec() { if (rec) { const r = rec; rec = null; r.ondataavailable = r.onstop = r.onerror = null; try { if (r.state !== "inactive") r.stop(); } catch {} store.S.busy = Math.max(0, (store.S.busy || 1) - 1); } }
    // the app reloads itself for an update when nobody is busy: not during a take
    function startRec() {
      const total = Math.floor((BUDGET * 8) / (s.seconds + 7)), opt = { videoBitsPerSecond: Math.max(110000, total - 40000), audioBitsPerSecond: 40000 }, seg = []; parts.push(seg); bytes = 0;
      const r = new MediaRecorder(stream, mime ? { mimeType: mime, ...opt } : opt);
      r.ondataavailable = (e) => { if (e.data?.size) { seg.push(e.data); bytes += e.data.size; if (rec === r && bytes > MAX_BYTES && !finishing) { const old = r; rec = null; old.stop(); startRec(); } } };
      r.onerror = () => lost("The recording stopped."); r.start(1000); rec = r; return r;
    }

    /* ---- filming ---- */
    async function record() {
      const mine = ++run; set("rec"); finishing = false; parts = []; x = { n: 0, face: 0, hand: 0, travel: 0, jaw: [], smile: [], brow: [], voice: 0, voiceN: 0, secs: 0 };
      store.S.busy = (store.S.busy || 0) + 1;
      try { startRec(); } catch { store.S.busy = Math.max(0, store.S.busy - 1); return trouble("The recording did not start", "Close other apps that use the camera, then try again.", "Try again", ask); }
      his.currentTime = 0; t0 = performance.now();
      if (!(await playHis())) { if (mine !== run) return; dropRec(); return check("Your phone held his video back. Tap Start once more."); }
      if (mine !== run) return; t0 = performance.now();
      let gone = 0, handless = 0, silent = 0, prev = null, tail = 0;
      const secs = () => (performance.now() - t0) / 1000;
      his.onended = () => { if (mine === run && !tail) { tail = performance.now(); duet.classList.add("tail"); } };
      his.onpause = async () => { if (mine !== run || his.ended || tail || finishing || document.hidden) return; await wait(250); if (mine === run && his.paused && !his.ended && !(await playHis())) lost("His video was paused."); };   // headphones pulled out, for example
      const tell = (t) => { if (t !== cueText) { cueText = t; cue.textContent = t; cue.classList.toggle("on", !!t); } }; tell("");
      const stopWords = beat((t) => { if (mine === run) words(t); else stopWords(); });
      (async () => { let past = performance.now(); while (mine === run && alive && !finishing) {
        const r = await look(me); if (mine !== run || finishing) return; const now = performance.now(), dt = (now - past) / 1000; past = now;
        if (r) { x.n++; if (r.face) { x.face++; x.jaw.push(r.face.jaw); x.smile.push(r.face.smile); x.brow.push(r.face.brow); gone = 0; } else gone += dt;
          if (r.hands.length) { x.hand++; handless = 0; const q = r.hands[0]; if (prev) { const near = r.hands.reduce((a, b) => (Math.hypot(b.x - prev.x, b.y - prev.y) < Math.hypot(a.x - prev.x, a.y - prev.y) ? b : a), q), d = Math.hypot(near.x - prev.x, near.y - prev.y); if (d > 0.012 && d < 0.5) x.travel += d; prev = near; } else prev = q; } else { handless += dt; prev = null; } }
        await wait(r ? 130 : 300); } })();
      every(() => {
        if (mine !== run || finishing) return; const t = secs();
        if (ear?.works()) { const talk = ear.talking(); if (!tail) { x.voiceN++; if (talk) x.voice++; } silent = talk ? 0 : silent + 0.1; }
        tell(tail ? "" : gone > 1.8 ? "Come back into the picture" : silent > 4.5 && t > 5 ? "Louder, I cannot hear you" : handless > 8 && x.n > 10 ? "Use your hands, like him" : "");
        dock.set({ hint: tail ? "Finish your last words" : "", left: { ic: "rewind", label: "Start again", on: () => check("That take is gone. Start when you are ready.") }, main: { ring: clamp(t / (s.seconds + 1), 0, 1), text: tail ? "Done" : mmss(t), ic: tail ? "check" : null, on: finishTake, off: !tail, label: tail ? "Finish" : `Filming, ${mmss(t)}` } });
        // he has finished: her last words, a short silence, and it stops by itself
        if (tail) { const over = (performance.now() - tail) / 1000; if ((ear?.works() ? silent > 1.3 && over > 1.2 : over > 2.5) || over > 7 || t > max - 1) finishTake(); }
      }, 100);
      onSeen = (hidden) => { if (hidden) lost("The app was closed for a moment."); };
    }

    // a call, a locked screen, a camera taken away: this take is over, and she is told what to do
    function lost(why) { if (!["check", "count", "rec"].includes(mode) || finishing) return; const was = mode; run++; clearTimers(); dropRec(); his.onended = his.onpause = null; his.pause(); duet.classList.remove("tail"); cue.classList.remove("on");
      mode = "check"; const back = () => (stream?.getTracks().length && stream.getTracks().every((t) => t.readyState === "live") ? check(was === "check" ? "" : `${why} Start again when you are ready.`) : (shutCamera(), trouble("The camera stopped", `${why} Turn it on again to carry on.`, "Turn on camera", camera)));
      if (document.hidden) onSeen = (hidden) => { if (!hidden) back(); }; else back(); }

    async function finishTake() {
      if (finishing || mode !== "rec") return; finishing = true; took = (performance.now() - t0) / 1000; x.secs = took; clearTimers(); his.onended = his.onpause = null; his.pause();
      dock.set({ hint: "Looking at your take", main: { text: "One moment", off: true, spin: true } });
      const r = rec; rec = null; await new Promise((res) => { if (!r || r.state === "inactive") return res(); const t = setTimeout(res, 4000); r.onstop = () => { clearTimeout(t); res(); }; try { r.stop(); } catch { res(); } });
      store.S.busy = Math.max(0, (store.S.busy || 1) - 1); duet.classList.remove("tail"); run++;
      const type = (r?.mimeType || mime || "video/webm").split(";")[0], blobs = parts.map((seg) => new Blob(seg, { type })).filter((b) => b.size > 2000);
      if (!blobs.length) return check("That take did not record. Please start again.");
      if (x.voiceN < 20 || x.voice / x.voiceN < 0.35 || ear?.dead()) { const v = await Promise.race([heardIn(blobs[0]), wait(7000)]).catch(() => null); if (v != null && (x.voiceN < 20 || v > x.voice / x.voiceN)) { x.voiceN = 100; x.voice = Math.round(v * 100); } }
      const verdict = judge(x, { min, max, seconds: s.seconds }); verdict.sum = { face: x.n ? Math.round((x.face / x.n) * 100) : null, hands: x.n ? Math.round((x.hand / x.n) * 100) : null, voice: x.voiceN ? Math.round((x.voice / x.voiceN) * 100) : null };
      take = { parts: blobs, secs: took, verdict, at: Date.now() };
      db.put("media", { key: draftKey(c), ...take }).catch(() => {});      // kept on the phone until it is sent
      go(4);
    }
    if (stream?.getTracks().every((t) => t.readyState === "live") && stream.getTracks().length) { ear?.listen(stream); me.srcObject = stream; check(); } else if (straightOn === true) { set("ask"); camera(); } else ask();
  }

  /* ============================================================ 4 look and send */
  let take = null;
  function review() {
    const v = take.verdict, fails = v.rows.filter((r) => !r.ok), urls = take.parts.map((b) => URL.createObjectURL(b)); let k = 0; mode = "review";
    const mine = h("video", { class: "sh-mine" }); mine.playsInline = true; mine.setAttribute("playsinline", ""); mine.src = urls[0]; mine.preload = "auto";
    const big = h("button", { class: "sh-big", "aria-label": "Play your take", onclick: () => play() }, icon("play", 30)), box = h("div", { class: "sh-took", onclick: (e) => { if (e.target === mine) play(); } }, mine, big);
    const play = () => { if (mine.paused) mine.play().catch(() => {}); else mine.pause(); };
    mine.onplay = () => box.classList.add("on"); mine.onpause = () => box.classList.remove("on");
    mine.onended = () => { k = (k + 1) % urls.length; mine.src = urls[k]; if (k) mine.play().catch(() => {}); };
    mine.onloadeddata = () => { if (mine.currentTime === 0 && mine.paused) try { mine.currentTime = 0.1; } catch {} };
    show(h("div", { class: "sh-review" }, box, h("div", { class: "sh-report" },
      h("h2", null, v.ok ? "This one is ready" : "Nearly. One more take"),
      h("p", { class: "sh-small" }, v.ok ? "Watch it if you like, then send it." : fails.length === 1 ? "Only one thing to fix." : `${fails.length} things to fix.`),
      fails.length ? h("ul", { class: "sh-rows" }, fails.map((r) => h("li", null, icon(r.ic, 22), h("div", null, h("b", null, r.name), h("span", null, r.text))))) : null,
      h("ul", { class: "sh-passed" }, v.rows.filter((r) => r.ok).map((r) => h("li", null, icon("check", 16), r.name))),
      v.seen ? null : h("p", { class: "sh-small" }, "The camera check did not run, so your teacher will look at this one."))));
    const again = async () => { mine.pause(); await db.del("media", draftKey(c)).catch(() => {}); take = null; go(3); };
    dock.set(v.ok ? { hint: "Your teacher sees this video.", left: { ic: "video", label: "Film again", on: () => confirmSheet("Film it again?", "This take is good. A new one replaces it.", "Film again", again) }, main: { text: "Send to teacher", ic: "send", on: () => { mine.pause(); send(); }, go: true } }
      : { hint: "You know the words now, so it goes faster.", main: { text: "Film it again", ic: "video", on: again, go: true, red: true } });
    leave = () => { mine.pause(); mine.removeAttribute("src"); mine.load(); urls.forEach((u) => URL.revokeObjectURL(u)); };
  }

  async function send() {
    leave(); leave = () => {}; mode = "send"; shutCamera(); restEyes();
    const mb = take.parts.reduce((n, b) => n + b.size, 0) / 1e6, num = h("b", null, "0%"), ring = arc(), words1 = h("h2", null, "Sending"), small = h("p", { class: "sh-small" }, `${mb.toFixed(1)} MB. Keep the app open for a moment.`);
    show(h("div", { class: "sh-sending" }, h("div", { class: "sh-dial" }, ring.el, num), words1, small)); dock.set({}); awake(true);
    const v = take.verdict, sum = v.sum || {}, ext = /mp4/.test(take.parts[0].type) ? "mp4" : "webm", many = take.parts.length > 1;
    const seenNote = [v.seen ? `face ${sum.face}%, hands ${sum.hands}%` : "camera check did not run, please look", v.heard ? `voice ${sum.voice}%` : "voice not measured"].join(", ");
    const files = take.parts.map((blob, i) => ({ blob, name: `${c.date}_shadowing${many ? "_" + (i + 1) : ""}.${ext}` }));
    let r = "queued";
    try { r = await hw.sendFiles({ date: c.date, label: s.title, note: `Shadowing ${mmss(take.secs)} (his video ${mmss(s.seconds)}). ${seenNote}`, files, tries: 3, onProgress: (p) => { const q = Math.min(0.97, p); ring.set(q); num.textContent = `${Math.round(q * 100)}%`; if (p > 0.97) small.textContent = "Almost there."; } }); } catch { r = "queued"; }
    await save(c, { done: true, doneAt: new Date().toISOString(), data: { seconds: Math.round(take.secs), checked: v.seen, sent: r, ...sum } }); await hw.noteCompletion(c.date, c.hw);
    await db.del("media", draftKey(c)).catch(() => {}); take = null; awake(false); if (alive) sent(true);
  }

  function sent(fresh) {
    stage = 4; mode = "sent"; const d = stOf(c).data || {}, kept = d.sent === "queued", ring = arc(); ring.set(1);
    [...prog.children].forEach((li) => { li.className = "done"; li.firstChild.disabled = true; });
    const title = h("h2", null), small = h("p", { class: "sh-small" }), dial = h("div", { class: "sh-dial" + (fresh ? " fresh" : "") }, ring.el, icon("check", 46));
    show(h("div", { class: "sh-sending" }, dial, title, small));
    const draw = (waiting) => {
      dial.classList.toggle("kept", waiting); const test = hw.teacherDevice();
      title.textContent = waiting ? "Saved on this phone" : test ? "A test, so nothing was sent" : "Your teacher has it";
      small.textContent = waiting ? "It sends itself the next time you open 8.5 with internet." : test ? "This is the teacher's device. A student's video would be on its way to you now." : `${mmss(d.seconds || s.seconds)} of you, speaking with ${s.speaker || "him"}.`;
      dock.set({ left: waiting ? { ic: "repeat", label: "Send now", on: async () => { toast("Trying"); await hw.flushOutbox(); const n = await hw.queued(); if (!n) { await save(c, { data: { ...d, sent: "sent" } }); draw(false); } else toast("Still no connection. It is safe here."); } } : { ic: "eye", label: "His video", on: () => go(1) }, main: { text: "Finish", ic: "check", go: true, on: () => { R.close(); if (fresh) setTimeout(() => treat({ line: "On camera.", sub: waiting ? "Saved, sends when you are online" : "Shadowing sent" }), 320); } } });
    };
    draw(kept); if (kept) hw.queued().then((n) => { if (!n) draw(false); }).catch(() => {});
  }

  /* ---- a problem, said plainly, with one way forward ---- */
  function trouble(title, text, label, on) { leave(); leave = () => {}; mode = "trouble"; show(h("div", { class: "sh-ask" }, h("div", { class: "sh-oops" }, icon("phone", 40)), h("h2", null, title), h("p", null, text))); dock.set({ left: stage > 1 ? { ic: "back", label: "Back", on: () => go(2) } : null, main: { text: label, ic: "repeat", go: true, on: () => (stage === 3 ? film(label === "Turn on camera") : on()) } }); }

  /* ---- where she left off. The camera check's files come down quietly while she watches; it only wakes for filming ---- */
  (async () => {
    if (st.done) { getHis(); return sent(false); }
    const d = await db.get("media", draftKey(c)).catch(() => null); if (!alive) return;
    if (d?.parts?.length && d.verdict) { take = d; return go(4); }
    go(st.practised ? 3 : st.watched ? 2 : 1);
  })();
}

/* ============================================================ the bar of buttons: left, main, right, always in the same place */
function makeDock() {
  const hint = h("p", { class: "sh-hint", role: "status" }), slot = () => { const ic = h("i"), t = h("span"), b = h("button", { type: "button", class: "sh-sidebtn" }, ic, t); b.hidden = true; return { b, ic, t, now: "" }; };
  const L = slot(), Rr = slot(), fill = h("i", { class: "sh-fill" }), ic = h("span", { class: "sh-mi" }), text = h("span"), ring = arc(), main = h("button", { type: "button", class: "sh-main" }, fill, ring.el, ic, text);
  let acts = {}, icNow = "", busy = false;
  const tap = (k) => async () => { if (busy || !acts[k]) return; busy = true; setTimeout(() => { busy = false; }, 350); await acts[k](); };   // a double tap counts once
  L.b.onclick = tap("left"); Rr.b.onclick = tap("right"); main.onclick = tap("main");
  const side = (o, d) => { o.b.hidden = !d; if (!d) { o.now = ""; return; } const k = (d.ic || "") + (d.text || ""); if (o.now !== k) { o.now = k; o.ic.replaceChildren(d.ic ? icon(d.ic, 22) : d.text); } if (o.t.textContent !== d.label) o.t.textContent = d.label; };
  return {
    el: h("div", { class: "sh-dock" }, hint, h("div", { class: "sh-row" }, L.b, main, Rr.b)),
    set({ hint: t = "", left, main: m, right }) {
      acts = { left: left?.on, main: m && !m.off ? m.on : null, right: right?.on }; if (hint.textContent !== t) hint.textContent = t;
      side(L, left); side(Rr, right); main.hidden = !m; if (!m) return;
      main.disabled = !!m.off; const cls = `sh-main${m.go ? " go" : ""}${m.quiet ? " quiet" : ""}${m.red ? " red" : ""}${m.ring != null ? " ring" : ""}${m.spin ? " spin" : ""}`; if (main.className !== cls) main.className = cls;
      fill.style.width = `${(m.fill || 0) * 100}%`; if (m.ring != null) ring.set(m.ring); if (icNow !== (m.ic || "")) { icNow = m.ic || ""; ic.replaceChildren(...(m.ic ? [icon(m.ic, 20)] : [])); } if (text.textContent !== m.text) text.textContent = m.text;
      m.label ? main.setAttribute("aria-label", m.label) : main.removeAttribute("aria-label");
    },
  };
}

/* ============================================================ the microphone: how loud, and is it speech */
function makeEar() {
  let ctx = null, an = null, buf = null, src = null, avg = 0, floor = 0.004, now = 0, heard = false, born = Date.now();
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume?.(); an = ctx.createAnalyser(); an.fftSize = 1024; buf = new Float32Array(an.fftSize); } catch { ctx = null; }
  const lows = [];
  const read = () => { if (!ctx || !src || performance.now() - now < 60) return; now = performance.now(); an.getFloatTimeDomainData(buf); let r = 0; for (const v of buf) r += v * v; r = Math.sqrt(r / buf.length); if (r > 0) heard = true; avg = avg * 0.6 + r * 0.4; lows.push(avg); if (lows.length > 120) lows.shift(); floor = clamp(Math.min(...lows), 0.0008, 0.012); };
  const line = () => clamp(floor * 3.2, 0.009, 0.032);
  return {
    listen(stream) { if (!ctx) return; try { src?.disconnect(); src = ctx.createMediaStreamSource(stream); src.connect(an); ctx.resume?.(); born = Date.now(); } catch { src = null; } },
    wake() { ctx?.resume?.(); }, talking() { read(); return avg > line(); }, level() { read(); return clamp(avg / (line() * 2.4), 0, 1); },
    works() { read(); return !!src && ctx.state === "running"; }, dead() { return !heard && Date.now() - born > 3000; },
    close() { try { src?.disconnect(); ctx?.close(); } catch {} ctx = null; src = null; },
  };
}

// how much of a finished recording is speech, 0 to 1. null when this phone cannot open its own file.
async function heardIn(blob) {
  const C = window.AudioContext || window.webkitAudioContext, ctx = new C();
  try {
    const a = await ctx.decodeAudioData(await blob.arrayBuffer()), d = a.getChannelData(0), n = Math.round(a.sampleRate / 20), rms = [];
    for (let i = 0; i + n <= d.length; i += n) { let r = 0; for (let j = i; j < i + n; j += 4) r += d[j] * d[j]; rms.push(Math.sqrt(r / (n / 4))); }
    const line = clamp(pct(rms, 0.1) * 3.2, 0.009, 0.032); let run = 0, talk = 0; for (const r of rms) { run = run * 0.6 + r * 0.4; if (run > line) talk++; }
    return rms.length ? talk / rms.length : null;
  } catch { return null; } finally { ctx.close?.().catch?.(() => {}); }
}

/* ============================================================ a one-second rehearsal of the recorder. A format that surely fails here is left out; when in doubt, the best one that
   recorded something is used. Only a phone that cannot record at all gets "". */
async function testRecorder(stream) {
  const can = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"].filter((m) => MediaRecorder.isTypeSupported?.(m));
  for (const m of can.length ? can : [""]) {
    let r = null;
    try {
      const got = []; let size = 0; r = new MediaRecorder(stream, m ? { mimeType: m, videoBitsPerSecond: 220000 } : {}); r.ondataavailable = (e) => { if (e.data?.size) { got.push(e.data); size += e.data.size; } };
      const stopped = new Promise((res, rej) => { r.onstop = () => res(true); r.onerror = () => rej(new Error("recorder")); });
      r.start(400); for (let k = 0; k < 30 && (k < 7 || size < 3000); k++) await wait(150);          // a second, or up to four on a slow phone
      r.stop(); await Promise.race([stopped, wait(4000)]); const type = m || r.mimeType || "video/webm"; if (size < 1500) continue;
      const v = document.createElement("video"), u = URL.createObjectURL(new Blob(got, { type: type.split(";")[0] })); v.muted = true; v.playsInline = true; v.preload = "auto";
      const plays = await new Promise((res) => { v.onloadeddata = () => res("yes"); v.onerror = () => res("no"); setTimeout(() => res("maybe"), 3500); v.src = u; v.load(); }); URL.revokeObjectURL(u); v.removeAttribute("src");
      if (plays === "yes") return type; if (plays === "maybe") return type;                   // it recorded; the phone is only busy
    } catch { try { if (r && r.state !== "inactive") r.stop(); } catch {} }
  }
  return "";
}

/* ============================================================ small drawings */
const svg = (vb, html, cls) => { const e = document.createElementNS("http://www.w3.org/2000/svg", "svg"); e.setAttribute("viewBox", vb); e.setAttribute("class", cls); e.setAttribute("aria-hidden", "true"); e.innerHTML = html; return e; };
function arc() { const e = svg("0 0 100 100", '<circle cx="50" cy="50" r="46" pathLength="1"/><circle class="v" cx="50" cy="50" r="46" pathLength="1"/>', "sh-arc"), v = e.querySelector(".v"); return { el: e, set(p) { v.style.strokeDashoffset = 1 - clamp(p, 0, 1); } }; }
const guides = () => svg("0 0 300 400", '<ellipse class="f" cx="150" cy="140" rx="62" ry="82"/><circle class="p" cx="62" cy="298" r="38"/><circle class="p" cx="238" cy="298" r="38"/>', "sh-guide");
const drawing = () => svg("0 0 200 150", '<rect class="a" x="62" y="6" width="76" height="138" rx="14"/><circle class="b" cx="100" cy="52" r="17"/><path class="b" d="M70 118c2-24 14-36 30-36s28 12 30 36"/><path class="c" d="M80 104l-14-18M120 104l14-18"/><circle class="d" cx="64" cy="82" r="6"/><circle class="d" cx="136" cy="82" r="6"/><path class="e" d="M40 66c-6 8-6 24 0 32M160 66c6 8 6 24 0 32M28 58c-10 14-10 34 0 48M172 58c10 14 10 34 0 48"/>', "sh-draw");
