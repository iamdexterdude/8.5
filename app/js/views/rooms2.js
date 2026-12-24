// A step that opens a room of its own (Shadowing has moved to shadow.js):
//   examiner  she marks someone else's essay sentence by sentence (a stamp and a comment for each), guesses the bands,
//             then sees the examiner's note on every sentence next to hers, and the Band 7 version. Her marking goes to the teacher.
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
