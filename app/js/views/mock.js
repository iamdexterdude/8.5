// Mock: the full tests the teacher has set, one card each, with what is done and what is next.
import { h, icon, fmtShort, todayISO } from "../util.js";
import * as store from "../store.js";
import * as hw from "../homework.js";
import * as M from "../mocks.js";
import { toast, sheet } from "../ui.js";

export default async function (ctx) {
  hw.refresh(todayISO());
  const all = [...(hw.F.mocks || [])].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const root = h("div", { class: "mockv" });
  const practice = all.filter((m) => m.practice), mocks = all.filter((m) => !m.practice);

  // inside a folder: #/mock/<folder>
  const open = ctx?.name === "practice" ? ctx.params?.[0] || "c19" : null;
  if (open) {
    const f = FOLDERS[open] || FOLDERS.more;
    const items = practice.filter((m) => folderOf(m) === (FOLDERS[open] ? open : "more")).sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
    const st = folderStats(items);
    root.append(h("a", { class: "fd-back", href: "#/homework" }, icon("back", 18), "No pressure"),
      h("header", { class: "fd-hero " + f.tone },
        h("div", { class: "fd-mark" }, f.mark),
        h("div", { class: "fd-hero-t" }, h("div", { class: "kicker" }, f.kicker), h("h1", null, f.title), h("p", null, f.blurb),
          h("div", { class: "fd-stats num" },
            h("span", null, h("b", null, `${st.done}/${items.length}`), " done"),
            st.best != null ? h("span", null, h("b", null, st.best), " best score") : null,
            st.avg != null ? h("span", null, h("b", null, `${st.avg} min`), " average") : null)),
        h("div", { class: "fd-bar" }, h("i", { style: { width: `${items.length ? (st.done / items.length) * 100 : 0}%` } }))));
    if (f.channel) root.append(joinCard(f));
    items.forEach((m) => root.append(mockCard(m)));
    if (!items.length) root.append(h("p", { class: "muted" }, "Nothing in this folder yet."));
    return root;
  }

  const doneCount = mocks.filter((m) => (m.sections?.length ? m.sections : M.SECTIONS).every((s) => M.attempt(m.id, s)?.status === "done")).length;
  root.append(h("header", { class: "hwhead-top" }, h("div", null, h("div", { class: "kicker" }, "Mock"), h("h1", null, all.length ? "Tests" : "No tests yet"),
    h("div", { class: "hwmeta num" }, all.length ? `${mocks.length} full ${mocks.length === 1 ? "test" : "tests"}${doneCount ? ` · ${doneCount} complete` : ""}` : "Your teacher adds one each week."))));

  for (const m of mocks) root.append(mockCard(m));
  if (!mocks.length) root.append(h("p", { class: "muted" }, "Each mock is a whole exam: Listening, Reading, Writing and Speaking, in the same screens as the computer-delivered IELTS. Listening and Reading are marked at once; Writing and Speaking go to your teacher."));
  return root;
}

// practice passages, kept in folders (a shelf): shown in the No pressure tab
export function practiceShelf() {
  const practice = (hw.F.mocks || []).filter((m) => m.practice), root = h("section", { class: "fd-wrap" });
  if (practice.length) {
    const keys = Object.keys(FOLDERS).filter((k) => practice.some((m) => folderOf(m) === k));
    root.append(h("h2", { class: "fd-sec" }, "Reading Passage 3 practice"),
      h("div", { class: "fd-shelf" }, ...keys.map((k) => {
        const f = FOLDERS[k], items = practice.filter((m) => folderOf(m) === k), st = folderStats(items);
        return h("a", { class: "fd-tile " + f.tone, href: `#/practice/${k}` },
          h("span", { class: "fd-tab" }), h("span", { class: "fd-sheets" }),
          h("span", { class: "fd-face" },
            h("span", { class: "fd-mark" }, f.mark),
            h("b", null, f.title), h("span", { class: "fd-sub" }, f.sub),
            h("span", { class: "fd-foot num" }, h("span", null, `${items.length} passages`), h("span", null, st.done ? `${st.done}/${items.length} done` : "Not started")),
            h("span", { class: "fd-bar" }, h("i", { style: { width: `${(st.done / items.length) * 100}%` } }))));
      })));
  }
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
// folders of practice passages
const FOLDERS = {
  c19: { title: "Cambridge 19", sub: "Official IELTS Academic", kicker: "Official book", mark: "19", tone: "t-blue",
    blurb: "Three Passage 3s from Cambridge IELTS 19, the newest official book. Real exam level." },
  rm1: { title: "Reading Marathon 1", sub: "With video walkthroughs", kicker: "R.M 1 channel", mark: "RM", tone: "t-violet",
    blurb: "A Passage 3 every few days from the Reading Marathon. Do the passage first, then watch how each answer is found.",
    channel: "https://t.me/+gAznDqywJZsxZmJk", channelName: "R.M 1", key: "rm1" },
  more: { title: "More passages", sub: "Extra practice", kicker: "Practice", mark: "P3", tone: "t-teal", blurb: "Extra Passage 3 practice." },
};
const folderOf = (m) => m.folder || (m.id.startsWith("rp3-c19") ? "c19" : m.id.startsWith("rm1-") ? "rm1" : "more");
function folderStats(items) {
  const rows = items.map((m) => M.attempt(m.id, "reading")).filter((a) => a?.status === "done");
  const best = rows.length ? rows.reduce((b, a) => (a.raw / a.total > b.raw / b.total ? a : b)) : null;
  const mins = rows.map((a) => (a.elapsed ?? (Date.parse(a.finishedAt) - Date.parse(a.startedAt)) / 1000) / 60).filter((x) => x > 0);
  return { done: rows.length, best: best ? `${best.raw}/${best.total}` : null, avg: mins.length ? Math.round(mins.reduce((s, x) => s + x, 0) / mins.length) : null };
}

// the videos are posts in a private Telegram channel: a student joins it once, then the links open
const RM_CHANNEL = FOLDERS.rm1;
const joined = () => { try { return localStorage.getItem("chan-joined-rm1") === "1"; } catch { return false; } };
const setJoined = () => { try { localStorage.setItem("chan-joined-rm1", "1"); } catch {} };
function joinCard(f, onDone) {
  const card = h("section", { class: "fd-join" + (joined() ? " ok" : "") });
  const fill = () => card.replaceChildren(
    h("span", { class: "fd-join-ic" }, icon(joined() ? "check" : "play", 20)),
    h("div", { class: "grow" },
      h("b", null, joined() ? `You are in the ${f.channelName} channel` : `Step 1: join the ${f.channelName} channel`),
      h("p", null, joined() ? "The video walkthroughs open in Telegram." : "The video walkthroughs are in this Telegram channel. Join it first, or the videos will not open.")),
    joined() ? null : h("div", { class: "fd-join-act" },
      h("a", { class: "btn primary small", href: f.channel, target: "_blank", rel: "noopener", onclick: () => setTimeout(() => { card.classList.add("asked"); }, 400) }, "Join channel"),
      h("button", { class: "btn quiet small", onclick: () => { setJoined(); card.classList.add("ok"); fill(); onDone?.(); toast("Videos unlocked."); } }, "I've joined")));
  fill();
  return card;
}
// video walkthroughs (Telegram posts in the R.M 1 channel): open in Telegram, after the channel is joined
export function videoLinks(list) {
  return h("div", { class: "mc-videos" }, ...list.map((v) => h("a", { class: "mc-video", href: v.url, target: "_blank", rel: "noopener",
    onclick: (e) => { if (joined()) return; e.preventDefault();
      sheet((close) => h("div", { class: "fd-joinsheet" }, h("h2", null, "Join the channel first"),
        h("p", { class: "muted" }, `This video is a post in the ${RM_CHANNEL.channelName} Telegram channel. Join it once, then come back and tap the video again.`),
        joinCard(RM_CHANNEL, () => { close(); }))); } },
    icon("play", 16), h("span", { class: "grow" }, v.title), v.minutes ? h("span", { class: "faint small" }, `${v.minutes} min`) : null)));
}
const MINUTES = { listening: "about 30 min, then 2 min to check", reading: "60 min, three passages", writing: "60 min, two tasks", speaking: "about 14 min, recorded" };
