// Today: a greeting for the moment, the lesson, the next small thing, one observation about her days, one small
// question, and a word from the teacher when there is one. The ikat from the welcome lives in the sky.
import * as nudge from "../nudge.js";
import { h, icon, fmtDate, todayISO, countdownText } from "../util.js";
import * as store from "../store.js";
import * as hw from "../homework.js";
import * as ci from "../checkin.js";
import * as pulse from "../pulse.js";
import { ikat } from "./welcome.js";
import { dailyBlock } from "./daily.js";
import { dissolve } from "../fx.js";

export default async function (ctx) {
  const today = todayISO(), name = hw.studentName();
  hw.refresh(today);
  const lesson = store.lessonState(), homework = hw.homeworkFor(today), hwDate = hw.currentDate(today), current = hwDate ? hw.homeworkFor(hwDate) : null;
  const hwDone = !!(current && hw.dayProgress(hwDate, current).complete);
  const streak = store.streak(today);
  const root = h("div", { class: "todayv" });

  // ---- the sky: a header that changes with the hour, with the ikat behind it
  const g = ci.greeting({ name, lesson, streak, hwDone });
  const sky = h("section", { class: "sky", dataset: { slot: ci.slotOf() } }, ikat(),
    h("div", { class: "sky-top" }, h("div", { class: "sky-date" }, fmtDate(today, { weekday: "long", day: "numeric", month: "long" })), h("a", { class: "iconbtn ghost", href: "#/settings", "aria-label": "Settings" }, icon("settings"))),
    h("h1", { class: "sky-line" }, g.line),
    h("p", { class: "sky-sub" }, g.sub));
  root.append(sky);

  // ---- the lesson, when there is one today
  if (lesson.phase !== "none") root.append(lessonCard(ctx, today, lesson, homework));
  // ---- the week's lessons, always in view
  const tt = timetable(ctx, today); if (tt) root.append(tt);

  // ---- a word from the teacher
  const note = hw.F.config?.todayNote;
  if (note?.text && note.at !== store.S.kv["note-seen"]) root.append(h("section", { class: "tnote" }, h("div", { class: "tnote-k" }, "From your teacher"), h("p", null, ...String(note.text).split("**").map((s, i) => (i % 2 ? h("b", null, s) : s))),
    h("button", { class: "btn small quiet", onclick: async (e) => { const box = e.currentTarget.closest(".tnote"); e.currentTarget.disabled = true; await dissolve(box); store.setSetting("note-seen", note.at); } }, "Got it")));

  // ---- the next small thing: what is waiting, or something small when nothing is
  const step = await pulse.nextStep();
  if (step) root.append(h("a", { class: "step " + step.kind, href: step.href }, ikat(), h("div", { class: "step-body" }, h("div", { class: "step-k" }, step.k), h("h2", null, step.title), h("p", null, step.why)), h("span", { class: "btn primary small" }, step.btn)));

  // ---- a song (a film on Sundays) and a word, each ending in English
  const daily = await dailyBlock(ctx);
  if (daily) root.append(daily);

  // ---- one observation about her days
  const obs = await pulse.noticed({ lesson, step });
  if (obs) root.append(observation(obs, ctx));

  // ---- one small question
  const prompt = ci.promptFor({ lesson });
  if (prompt) root.append(question(prompt, ctx));
  else {
    const last = store.S.checkins.filter((c) => c.date === today && c.answer !== "(skipped)").at(-1);
    if (last) root.append(h("section", { class: "ask done" }, h("div", { class: "ask-k" }, "Today you said"), h("p", { class: "ask-echo" }, h("span", { class: "muted" }, last.prompt + " "), h("b", null, last.answer))));
  }

  // ---- the week in dots and numbers
  const w = await pulse.weekStats();
  const nums = [w.reviews ? `${w.reviews} ${w.reviews === 1 ? "review" : "reviews"}` : null, w.homework ? `${w.homework} ${w.homework === 1 ? "task day" : "task days"}` : null, w.mocks ? `${w.mocks} mock ${w.mocks === 1 ? "part" : "parts"}` : null].filter(Boolean);
  root.append(h("section", { class: "week" },
    h("div", { class: "week-dots", "aria-label": "The last seven days" }, w.days.map((d) => h("i", { class: (d.on ? "on" : "") + (d.today ? " now" : ""), title: d.iso }))),
    h("span", { class: "week-k" }, streak ? `${streak} ${streak === 1 ? "day" : "days"} in a row` : w.active ? `${w.active} of 7 days` : "A quiet week so far"),
    nums.length ? h("span", { class: "week-n num" }, nums.join(" · ")) : null));
  setTimeout(() => nudge.maybeAsk(), 1800);
  return root;
}

// the timetable: each weekly lesson with its time, the next one marked with a countdown, and the week as a strip
const WEEK = [["Mon", "Monday"], ["Tue", "Tuesday"], ["Wed", "Wednesday"], ["Thu", "Thursday"], ["Fri", "Friday"], ["Sat", "Saturday"], ["Sun", "Sunday"]];
function timetable(ctx, today) {
  const sch = store.lessonSchedule(); if (!sch) return null;
  const rows = [...sch].map((x) => ({ day: Number(x.day), time: String(x.time) })).filter((x) => x.day >= 1 && x.day <= 7).sort((a, b) => a.day - b.day);
  const dowToday = ((new Date(today + "T12:00:00Z").getUTCDay() + 6) % 7) + 1;
  const part = (t) => { const hh = Number(t.split(":")[0]); return hh < 12 ? "Morning" : hh < 17 ? "Afternoon" : "Evening"; };
  const ampm = (t) => { const [hh, mm] = t.split(":").map(Number); return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${hh < 12 ? "am" : "pm"}`; };
  const list = h("ul", { class: "tt-rows" }), when = h("span", { class: "tt-next num" });
  const draw = () => {
    const nl = store.nextLesson(), nd = nl ? ((new Date(nl.date + "T12:00:00Z").getUTCDay() + 6) % 7) + 1 : null, ms = nl ? nl.start - Date.now() : 0;
    list.replaceChildren(...rows.map((r) => {
      const next = r.day === nd, isToday = r.day === dowToday;
      return h("li", { class: "tt-row" + (next ? " next" : "") },
        h("span", { class: "tt-day" }, h("b", null, WEEK[r.day - 1][1]), isToday ? h("span", { class: "tt-tag" }, "Today") : null),
        h("span", { class: "tt-time num" }, h("b", null, r.time), h("span", null, ` ${part(r.time)} · ${ampm(r.time)}`)),
        next ? h("span", { class: "tt-badge num" }, ms > 0 ? `in ${countdownText(ms)}` : "now") : h("span", { class: "tt-badge quiet" }, "weekly"));
    }));
    when.textContent = nl ? `Next: ${WEEK[nd - 1][1]}, ${store.lessonTimeOn(nl.date)}` : "";
  };
  draw(); const t = setInterval(draw, 30000); ctx.onLeave(() => clearInterval(t));
  const strip = h("div", { class: "tt-week", "aria-hidden": "true" }, WEEK.map(([s], i) => h("span", { class: (rows.some((r) => r.day === i + 1) ? "on" : "") + (i + 1 === dowToday ? " now" : "") }, s)));
  return h("section", { class: "tt", "aria-label": "Lesson timetable" },
    h("div", { class: "tt-head" }, h("div", null, h("div", { class: "lesson-k" }, "Timetable"), h("h2", null, "Weekly lessons")), when),
    strip, list,
    store.lessonLink() ? h("div", { class: "tt-link" },
      h("div", { class: "grow" }, h("div", { class: "small muted" }, "Lesson link · Google Meet"), h("a", { class: "tt-url", href: store.lessonLink(), target: "_blank", rel: "noopener" }, store.lessonLink().replace(/^https?:\/\//, ""))),
      h("a", { class: "btn primary small", href: store.lessonLink(), target: "_blank", rel: "noopener" }, "Join")) : null,
    h("p", { class: "tt-foot small muted" }, "Tashkent time"));
}

function lessonCard(ctx, today, lesson, homework) {
  const extra = store.extraLesson(today), title = homework?.lesson?.title || extra?.title || "", focus = homework?.lesson?.focus || extra?.focus || "";
  const time = store.lessonTimeOn(today), link = homework?.lesson?.link || store.lessonLink();
  const when = h("span", { class: "num" }), act = h("span", { class: "row-actions" });
  const box = h("section", { class: "lesson" },
    h("div", { class: "lesson-k" }, lesson.phase === "after" ? "Tonight's lesson" : lesson.phase === "during" ? "Lesson now" : "Lesson tonight"),
    title ? h("h2", null, title) : h("h2", null, `At ${time}`),
    focus ? h("p", { class: "lesson-focus" }, focus) : null,
    h("div", { class: "lesson-when" }, when, act));
  const upd = () => {
    const ms = lesson.start - Date.now(), mins = Number(store.setting("lessonMinutes")) || 90, live = ms <= 3 * 3600000 && ms > -mins * 60000;   // Join shows from three hours before
    when.textContent = ms > 0 ? `${time}, in ${countdownText(ms)}` : ms > -mins * 60000 ? `started at ${time}` : `was at ${time}`;
    act.replaceChildren(...(live && link ? [h("a", { class: "btn primary small", href: link, target: "_blank", rel: "noopener" }, "Join")] : []));
  };
  upd(); const id = setInterval(upd, 1000); ctx.onLeave(() => clearInterval(id));
  return box;
}

// something true about her days; she can answer it in one tap, or let it go
function observation(obs, ctx) {
  const sec = h("section", { class: "pulse" }, h("div", { class: "pulse-k" }, "Noticed"), h("p", { class: "pulse-t" }, obs.text));
  const done = async (text) => {
    const row = await pulse.answerNoticed(obs, text);
    if (row) { hw.sendText(`${hw.studentName() || "Student"}, on "${obs.text}"\n${text}`); hw.report(); sec.replaceChildren(h("div", { class: "pulse-k" }, "Noted"), h("p", { class: "ask-echo" }, h("b", null, text))); }
    else ctx.rerender();
  };
  const row = h("div", { class: "row-actions" });
  if (obs.href) row.append(h("a", { class: "btn primary small", href: obs.href }, obs.btn));
  if (obs.reply) row.append(h("div", { class: "chips" }, obs.reply.map((o) => h("button", { class: "chip", onclick: () => done(o) }, o))));
  row.append(h("button", { class: "btn small quiet", onclick: () => done("") }, obs.reply ? "Let it go" : "Noted"));
  sec.append(row);
  return sec;
}

function question(prompt, ctx) {
  const sec = h("section", { class: "ask" }, h("div", { class: "ask-k" }, "A small question"), h("h2", null, prompt.q));
  const finish = async (text) => {
    if (!text) return;
    const row = await ci.answer(prompt, text);
    hw.sendText(`${hw.studentName() || "Student"}, ${prompt.q}\n${text}`);
    hw.report();
    sec.classList.add("answered");
    sec.replaceChildren(h("div", { class: "ask-k" }, ci.thanks(prompt)), h("p", { class: "ask-echo" }, h("b", null, row.answer)));
  };
  if (prompt.kind === "chips") sec.append(h("div", { class: "chips big" }, prompt.opts.map((o) => h("button", { class: "chip", onclick: () => finish(o) }, o))));
  else {
    const ta = h("textarea", { rows: 2, placeholder: prompt.ph || "", "aria-label": prompt.q, maxLength: 400 });
    ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); finish(ta.value.trim()); } });
    sec.append(ta, h("div", { class: "row-actions" }, h("button", { class: "btn primary small", onclick: () => finish(ta.value.trim()) }, icon("send", 16), "Send"), h("button", { class: "btn small quiet", onclick: async () => { await ci.answer(prompt, "(skipped)"); ctx.rerender(); } }, "Skip")));
  }
  return sec;
}
