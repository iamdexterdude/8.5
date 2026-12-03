// Mock: the full tests the teacher has set, one card each, with what is done and what is next.
import { h, icon, fmtShort, todayISO } from "../util.js";
import * as store from "../store.js";
import * as hw from "../homework.js";
import * as M from "../mocks.js";
import { toast } from "../ui.js";

export default async function (ctx) {
  hw.refresh(todayISO());
  const mocks = [...(hw.F.mocks || [])].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const root = h("div", { class: "mockv" });
  const doneCount = mocks.filter((m) => (m.sections?.length ? m.sections : M.SECTIONS).every((s) => M.attempt(m.id, s)?.status === "done")).length;
  root.append(h("header", { class: "hwhead-top" }, h("div", null, h("div", { class: "kicker" }, "Mock"), h("h1", null, mocks.length ? "Full tests" : "No tests yet"),
    h("div", { class: "hwmeta num" }, mocks.length ? `${mocks.length} ${mocks.length === 1 ? "test" : "tests"}${doneCount ? ` · ${doneCount} complete` : ""}` : "Your teacher adds one each week."))));

  for (const m of mocks) root.append(mockCard(m));
  if (!mocks.length) root.append(h("p", { class: "muted" }, "Each mock is a whole exam: Listening, Reading, Writing and Speaking, in the same screens as the computer-delivered IELTS. Listening and Reading are marked at once; Writing and Speaking go to your teacher."));
  return root;
}

function mockCard(m) {
  const sum = M.summary(m.id);
  const secs = m.sections?.length ? M.SECTIONS.filter((s) => m.sections.includes(s)) : M.SECTIONS;   // a practice passage has Reading only
  const next = secs.find((s) => M.attempt(m.id, s)?.status !== "done");
  const card = h("section", { class: "mockcard" + (next ? "" : " complete") },
    h("div", { class: "mc-head" }, h("div", null, h("div", { class: "kicker" }, m.date ? fmtShort(m.date) : ""), h("h2", null, m.title || m.id)),
      sum.overall != null ? h("div", { class: "mc-band num" }, h("b", null, sum.overall.toFixed(1)), h("span", null, "overall")) : null));
  const rows = h("div", { class: "mc-rows" });
  for (const s of secs) {
    const a = M.attempt(m.id, s), est = sum.est;
    let state, right = null;
    if (a?.status === "done") {
      state = "done";
      if (m.practice) { const t = Math.round((a.elapsed ?? (Date.parse(a.finishedAt) - Date.parse(a.startedAt)) / 1000) / 60); right = h("span", { class: "num" }, h("b", null, `${a.raw}/${a.total}`), h("span", { class: "faint" }, ` · ${t} min`)); }
      else if (s === "listening" || s === "reading") right = h("span", { class: "num" }, h("b", null, a.band?.toFixed?.(1) ?? "–"), h("span", { class: "faint" }, ` · ${a.raw}/${a.total}`));
      else if (est?.[s]?.band != null) right = h("span", { class: "num" }, h("b", null, est[s].band.toFixed(1)), h("span", { class: "faint" }, " · from your teacher"));
      else right = h("span", { class: "faint small" }, "Being marked…");
    } else if (a?.status === "in-progress") { state = "open"; right = h("span", { class: "small" }, "In progress"); }
    else { state = s === next ? "next" : "later"; }
    const href = `#/exam/${encodeURIComponent(m.id)}/${s}`;
    rows.append(h("a", { class: "mc-row " + state, href: state === "later" ? null : href, onclick: state === "later" ? (e) => { e.preventDefault(); toast("Do the parts in order, like the real test."); } : null },
      h("span", { class: "mc-ic" }, icon(s === "listening" ? "headphones" : s === "reading" ? "book" : s === "writing" ? "pen" : "mic", 18)),
      h("span", { class: "grow" }, h("b", null, m.practice ? "Reading Passage 3" : M.LABEL[s]), h("span", { class: "sub" }, m.practice ? `${m.questions || 14} questions · stopwatch, no time limit` : MINUTES[s])),
      right || (state === "next" ? h("span", { class: "btn small primary" }, a ? "Continue" : "Start") : h("span", { class: "faint small" }, "Next"))));
  }
  card.append(rows);
  if (m.practice && secs.some((s) => M.attempt(m.id, s))) card.append(h("button", { class: "btn quiet small rv-restart", onclick: async (e) => { e.currentTarget.disabled = true; for (const s of secs) await M.resetAttempt(m.id, s); location.hash = `#/exam/${encodeURIComponent(m.id)}/${secs[0]}`; } }, icon("repeat", 16), "Start again"));
  if (M.SECTIONS.some((s) => M.attempt(m.id, s)?.status === "done")) card.append(h("a", { class: "btn rv-open", href: `#/review/${m.id}` }, icon("review", 18), "Feedback & review"));
  if (m.video?.length) card.append(videoLinks(m.video));
  if (sum.est?.note) card.append(h("p", { class: "mc-note" }, h("span", { class: "tnote-k" }, "Your teacher "), sum.est.note));
  return card;
}
// video walkthroughs (Telegram posts in the R.M 1 channel): open in Telegram
export function videoLinks(list) {
  return h("div", { class: "mc-videos" }, ...list.map((v) => h("a", { class: "mc-video", href: v.url, target: "_blank", rel: "noopener" },
    icon("play", 16), h("span", { class: "grow" }, v.title), v.minutes ? h("span", { class: "faint small" }, `${v.minutes} min`) : null)));
}
const MINUTES = { listening: "about 30 min, then 2 min to check", reading: "60 min, three passages", writing: "60 min, two tasks", speaking: "about 14 min, recorded" };
