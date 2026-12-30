import { count } from "./count.ts";
import { scene } from "./scene.js";

count(window);

const $ = (s, at = document) => at.querySelector(s), $$ = (s, at = document) => [...at.querySelectorAll(s)];
const words = JSON.parse($("#words").textContent), body = document.body;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

let paper = null;
try { paper = scene($("#sky"), { still }); } catch (e) { console.error(e); }
if (!paper) body.classList.add("flat");

/* ---------- which act is on stage ---------- */

const acts = $$(".act"), sheet = $("#sheet"), narrow = matchMedia("(max-width: 820px)");
let act = null, opening = !still && scrollY < innerHeight / 2;
// What the visitor did in the demo of the second act: null, or whether something is covered.
let covered = null;

/* The card with the chat on one side and its session on the other. It turns by itself once. */
let turned = false, chosen = false;
function side(name) {
  const back = name === "session";
  $("#flip").classList.toggle("back", back);
  $("#flip .chat").inert = back; $("#flip .term").inert = !back;
  for (const b of $$("[data-side]")) b.setAttribute("aria-pressed", String(b.dataset.side === name));
  $("#session").dataset.shape = back ? "prompt" : "bubble";
  if (act?.id === "session") stage(false);
}
for (const b of $$("[data-side]")) b.addEventListener("click", () => { chosen = true; side(b.dataset.side); });

// On a phone the paper stands above the words and goes with them, so that it never lies under them.
let spot = 0;
const off = () => opening ? 0 : (-2 * ($(".pin", act) ?? act).getBoundingClientRect().top) / innerHeight;
function stage(jump) {
  const d = act.dataset, own = act.id === "cover" && covered !== null;
  const shape = opening ? "plane" : own ? (covered ? "fox" : "plane") : d.shape;
  const day = opening ? 0 : own ? (covered ? 1 : 2) : +d.day;
  const place = narrow.matches ? "high" in d ? { x: 0, y: 0.64, size: 0.32 } : { x: 0, y: 0.45, size: 0.5 * Math.min(1, d.size) } : { x: +d.x, y: +d.y, size: Math.min(+d.size, (+d.size * innerWidth) / innerHeight / 1.5) };
  spot = place.y;
  if (narrow.matches) place.y += off();
  paper?.fold(shape);
  paper?.[jump ? "jump" : "aim"]({ day, ...place });
  body.classList.toggle("night", day < 1.5);
  $("#clock").textContent = opening ? "18:42" : own ? (covered ? "18:43" : "08:30") : d.time;
  $("#who").textContent = day === 1 ? words.on : words.you;
}

function scrolled() {
  const mid = innerHeight * 0.55;
  const next = acts.findLast((a) => a.getBoundingClientRect().top <= mid) ?? acts[0];
  if (next !== act) {
    if (act?.id === "cover") covered = null;
    if (act) opening = false;
    act = next; stage(false);
    if (act.id === "session" && !turned) { turned = true; setTimeout(() => { if (!chosen) side("session"); }, still ? 0 : 1500); }
  }
  paper?.aim({ scroll: Math.min(scrollY / innerHeight / 7, 1), ...(narrow.matches && { y: spot + off() }) });
  paper?.show(sheet.getBoundingClientRect().top > 0);
  body.classList.toggle("onsheet", sheet.getBoundingClientRect().top < 40);
  for (const a of acts) {
    // Words leave before they run into the header, unless they need the whole window.
    const col = $(".col", a), top = col.firstElementChild.getBoundingClientRect().top;
    col.style.opacity = col.offsetHeight > innerHeight + 8 ? "" : Math.min(1, Math.max(0, (top + 16) / 64));
    const steps = $$(".steps > li", a);
    if (!steps.length) continue;
    const r = a.getBoundingClientRect(), f = (mid - r.top) / (r.height - innerHeight * 0.75);
    steps.forEach((li, i) => li.classList.toggle("shown", still || f > 0.12 + (i / steps.length) * 0.8));
  }
}

if (paper && opening) {
  act = acts[0]; stage(true);
  paper.jump({ x: 0.05, y: -0.8, size: 0.14 }); stage(false);
  setTimeout(() => { if (opening) { opening = false; stage(false); } }, 1150);
} else opening = false;
scrolled();
addEventListener("scroll", scrolled, { passive: true });
addEventListener("resize", () => { stage(true); scrolled(); });

/* ---------- the paper fox can be poked ---------- */

$("#fox").addEventListener("click", () => paper?.burst());

/* ---------- the menu of languages ---------- */

{
  const menu = $(".lang");
  addEventListener("click", (e) => { if (!menu.contains(e.target)) menu.open = false; });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.open) { menu.open = false; $("summary", menu).focus(); } });
}

/* ---------- copy ---------- */

for (const b of $$("[data-copy]")) b.addEventListener("click", async () => {
  const code = $("code", b.parentElement);
  try { await navigator.clipboard.writeText(code.textContent); }
  catch { getSelection().selectAllChildren(code); return; }
  b.textContent = words.copied;
  setTimeout(() => { b.textContent = words.copy; }, 1600);
});

/* ---------- several pictures in one place ---------- */

for (const b of $$("[data-tab]")) b.addEventListener("click", () => {
  const bar = b.parentElement, panels = [...bar.nextElementSibling.children];
  for (const x of $$("button", bar)) x.setAttribute("aria-pressed", String(x === b));
  panels.forEach((x, i) => { x.classList.toggle("off", i !== +b.dataset.tab); });
  const made = $("small", bar);
  if (made) made.hidden = panels[+b.dataset.tab].tagName !== "PICTURE";
  if (!still) panels[+b.dataset.tab].animate([{ transform: "perspective(900px) rotateX(-50deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.2,.9,.3,1.1)" });
  paper?.burst();
});

/* ---------- what waits, at the top of a screen ---------- */

{
  const box = $("#isle"), isle = $(".isle", box), t = words.isle, no = $("[data-no]", box), yes = $("[data-yes]", box), what = $("[data-what]", box);
  const n = (s, x) => s.replace("{n}", x);
  let left = [...t.asks], sure = false;
  function show() {
    const a = left[0];
    for (const x of $$("[data-wait]", box)) x.textContent = left.length ? n(t.wait, left.length) : t.done;
    $("[data-names]", box).textContent = left.map((x) => x.from).join(" · ");
    isle.classList.toggle("mark", !a);
    box.classList.toggle("sure", sure);
    if (!a) { no.hidden = true; yes.textContent = t.again; return; }
    no.hidden = false;
    $("[data-from]", box).textContent = a.from; $("[data-ago]", box).textContent = a.ago; what.textContent = a.text;
    no.textContent = sure ? t.back : t.no; yes.textContent = a.big && !sure ? t.dots : t.yes;
    $("[data-more]", box).textContent = left.length > 1 ? n(t.more, left.length - 1) : "";
  }
  function answer(said) {
    left.shift(); sure = false;
    what.textContent = said; no.disabled = yes.disabled = true;
    setTimeout(() => { no.disabled = yes.disabled = false; show(); }, still ? 600 : 1100);
  }
  no.addEventListener("click", () => { if (sure) { sure = false; show(); } else answer(t.refused); });
  yes.addEventListener("click", () => {
    if (!left.length) { left = [...t.asks]; return show(); }
    if (left[0].big && !sure) { sure = true; return show(); }
    answer(t.agreed); paper?.burst();
  });
  show();
}

/* ---------- a chat with yourself ---------- */

const log = $("#log"), t = words.js, on = new Set();
let open = null; // the question that waits for an answer
const fill = (s, x) => s.replace("{x}", () => x);
function line(who, text) {
  const p = document.createElement("p"), s = document.createElement("span");
  p.className = who; s.textContent = text; p.append(s); log.append(p);
  log.scrollTop = log.scrollHeight;
  return p;
}
const turn = (v) => { covered = v; if (act.id === "cover") stage(false); };
function settle() { if (open) { open.remove(); open = null; } }
line("note", t.hello);

const says = {
  cover(name) {
    if (on.has(name)) return line("note", fill(t.already, name));
    line("note", fill(t.confirm, name));
    open = document.createElement("p"); open.className = "choice";
    for (const [label, yes] of [[t.yes, true], [t.no, false]]) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = label;
      b.onclick = () => {
        settle();
        if (yes) { on.add(name); line("note", fill(t.covering, name)); turn(true); } else line("note", t.cancelled);
        log.focus({ preventScroll: true });
      };
      open.append(b);
    }
    log.append(open); log.scrollTop = log.scrollHeight;
  },
  one: () => says.cover(t.one),
  two: () => says.cover(t.two),
  status: () => line("note", on.size ? fill(t.status, [...on].join(t.sep)) : t.idle),
  back() { on.clear(); line("note", t.back); turn(false); },
};
for (const b of $$("[data-say]")) b.addEventListener("click", () => { settle(); line("me", b.textContent); says[b.dataset.say](); });
