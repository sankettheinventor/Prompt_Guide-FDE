// Orchestration: the invitation, walking, waking a manuscript, the scroll, the narrator's tour.
import { VERSES } from "./verses.js";
import { HallAudio } from "./audio.js";
import { dissolve } from "./sand.js";
import { LINES } from "./narration.js";

// Narration: soft recorded lines at narration/<key>.mp3, voice af_heart (a single-file build embeds them).
const RECORDED_NARRATION = true;
const narrationURL = (key) => window.__NARRATION?.[key] || `narration/${key}.mp3`;
// Optional theme music for the opening. The public site ships none; a private build can set window.__THEME.
const THEME_URL = window.__THEME || null;
let volume = 0.8;

const $ = (s) => document.querySelector(s);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const audio = new HallAudio();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const titleOf = (name) => name.split("-").map((w) => (/^(ai|db|sop|rca|swot|prd|adr|api|llm|fde)$/i.test(w) ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join(" ").replace("Redteam", "Red-team").replace("Devops", "DevOps").replace("Db ", "DB ");

let world = null, data = null, withSound = false, scrollOpen = false, current = -1;

// ---------- boot ----------
async function boot() {
  const note = $("#gate-note");
  try {
    const fonts = [
      new FontFace("Tiro Devanagari Sanskrit", "url(fonts/tiro-deva.woff2)", { unicodeRange: "U+0900-097F, U+200C-200D, U+25CC" }),
      new FontFace("Tiro Devanagari Sanskrit", "url(fonts/tiro-latin.woff2)", { unicodeRange: "U+0000-00FF, U+0100-024F, U+1E00-1EFF, U+2000-206F" }),
      new FontFace("Hind", "url(fonts/hind-600.woff2)", { weight: "600" }),
      new FontFace("Hind", "url(fonts/hind-500.woff2)", { weight: "500" })
    ];
    const [json] = await Promise.all([
      fetch("data/hall.json").then((r) => { if (!r.ok) throw new Error("data"); return r.json(); }),
      ...fonts.map((f) => f.load().then((ff) => document.fonts.add(ff)))
    ]);
    data = json; data.verses = VERSES;
    const { createWorld } = await import("./world.js");
    world = createWorld($("#world"), data, { reducedMotion: reduced });
  } catch (e) {
    console.warn("Hall could not start:", e);
    showFallback();
    return;
  }
  ["#enter-sound", "#enter-quiet"].forEach((s) => ($(s).disabled = false));
  note.textContent = "With sound: a tanpura, a bansuri and a quiet narrator.";
  requestAnimationFrame(() => $("#veil").classList.add("is-gone"));
}

function showFallback() {
  $("#gate").hidden = true; $("#veil").classList.add("is-gone");
  const fb = $("#fallback"); fb.hidden = false;
  fb.innerHTML = '<p>This device can\'t draw the hall, so here is the plain library. <a href="library/">Open it now</a>.</p>';
  setTimeout(() => location.replace("library/"), 2500);
}

// ---------- the invitation ----------
async function enter(sound) {
  withSound = sound;
  if (sound) { audio.start(); if (THEME_URL) audio.playTheme(THEME_URL); else audio.swell(); }
  $("#b-music").setAttribute("aria-pressed", String(sound));
  $("#gate").classList.add("is-gone");
  const first = say("intro-01");
  await world.enter();
  await first;
  ["#hud", "#bar", "#hint"].forEach((s) => ($(s).hidden = false));
  setTimeout(fadeHint, 8000);
  wireWorld();
  // a link such as index.html#p=ai-redteam-planner opens that manuscript instead of the tour
  const want = new URLSearchParams(location.hash.slice(1)).get("p");
  const wi = want ? data.prompts.findIndex((p) => p.name === want) : -1;
  if (wi >= 0) { tour.step = 2; setTourButton(false); await focusFrame(wi, 2000); openScroll(wi); }
  else startTour(1);
}
$("#enter-sound").addEventListener("click", () => enter(true));
$("#enter-quiet").addEventListener("click", () => enter(false));
function fadeHint() { $("#hint").classList.add("is-faded"); }

// ---------- narrator: captions always, voice when sound is on ----------
let voice = null;
function pickVoice() {
  const vs = speechSynthesis?.getVoices?.() || [];
  const want = [/Neerja/i, /Heera/i, /en-IN.*(Natural|Online)/i, /Google UK English Female/i, /Sonia|Libby|Natural/i, /Samantha|Karen|Moira/i];
  for (const w of want) { const v = vs.find((x) => w.test(x.name + " " + x.lang) && /^en/i.test(x.lang)); if (v) return v; }
  return vs.find((x) => x.lang === "en-IN") || vs.find((x) => /^en-GB/.test(x.lang)) || vs.find((x) => /^en/.test(x.lang)) || null;
}
if ("speechSynthesis" in window) speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); };

let sayToken = 0, voiceEl = null;
function say(key, meta = "") {
  const my = ++sayToken;
  const line = LINES[key], text = line.show;
  const cap = $("#caption");
  const words = text.split(" ");
  cap.innerHTML = (meta ? `<small class="cm">${esc(meta)}</small>` : "") + words.map((w, i) => `<span class="w" data-i="${i}">${esc(w)}</span>`).join(" ");
  cap.hidden = false;
  const light = (n) => cap.querySelectorAll(".w").forEach((s, i) => s.classList.toggle("on", i <= n));
  const timed = () => new Promise(async (res) => {
    const per = reduced ? 0 : 330;
    for (let i = 0; i < words.length; i++) { if (my !== sayToken) return res(); light(i); await wait(per + words[i].length * 18); }
    await wait(900); res();
  });
  if (!withSound) return timed();
  audio.duck(true);
  const done = (p) => p.finally(() => { if (my === sayToken) audio.duck(false); });
  if (RECORDED_NARRATION) {
    return done(new Promise((res) => {
      if (voiceEl) voiceEl.pause();
      const a = (voiceEl = new Audio(narrationURL(key))); a.volume = Math.min(1, volume * 1.05);
      a.ontimeupdate = () => a.duration && light(Math.floor((a.currentTime / a.duration) * words.length));
      a.onended = () => { light(words.length); setTimeout(res, 600); };
      a.onerror = () => timed().then(res);
      a.play().catch(() => timed().then(res));
    }));
  }
  if (!("speechSynthesis" in window)) return done(timed());
  return done(new Promise((res) => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(line.say);
    voice = voice || pickVoice(); if (voice) u.voice = voice;
    u.lang = voice?.lang || "en-IN"; u.rate = 0.9; u.pitch = 1.0; u.volume = 0.95;
    let started = false, finished = false;
    const finish = () => { if (finished) return; finished = true; light(words.length); setTimeout(res, 650); };
    u.onstart = () => { started = true; light(0); };
    u.onboundary = (e) => { if (e.name && e.name !== "word") return; const n = text.slice(0, e.charIndex).split(" ").length - 1; light(n); };
    u.onend = finish; u.onerror = finish;
    speechSynthesis.speak(u);
    // some browsers never start speaking: fall back to captions alone
    setTimeout(() => { if (!started && !finished) { speechSynthesis.cancel(); finished = true; timed().then(res); } }, 1800);
  }));
}
function hush() { sayToken++; if (voiceEl) { voiceEl.pause(); voiceEl = null; } if ("speechSynthesis" in window) speechSynthesis.cancel(); audio.duck(false); $("#caption").hidden = true; }

// ---------- the guided tour ----------
const idx = (name) => Math.max(0, data.prompts.findIndex((p) => p.name === name));
// The full tour walks every manuscript in the order they hang, area by area.
let TOUR = [];
function buildTour() {
  const n = data.prompts.length, steps = [null]; // step 0 is the greeting, spoken during the fly-in
  steps.push(async () => { await say("intro-02"); });
  steps.push(async () => { await say("intro-03"); });
  let area = null, count = 0;
  data.prompts.forEach((p, i) => {
    const meta = () => `${data.areas[p.area]} · ${i + 1} of ${n}`;
    if (p.area !== area) {
      area = p.area;
      if (area === "engineering") {
        // between thinking and engineering: step back and read the walls
        steps.push(async () => { await world.back(); world.walkTo(world.wallVerseAngle() - 0.2, 6000); await say("verse-01"); });
        steps.push(async () => { await say("verse-02"); });
      }
      steps.push(async () => { if (world.mode === "focus") world.back(); await say(`area-${p.area}`, data.areas[p.area]); });
    }
    count++;
    const first = count === 1;
    steps.push(async () => {
      await focusFrame(i, first ? 2200 : 0, undefined, { quiet: !first, dur: first ? 950 : 1700 });
      if (first) await say("intro-04", meta());
      await say(`p-${p.name}`, meta());
      if (first) await say("intro-05", meta());
      await wait(450);
    });
    if (p.name === "ai-redteam-planner") {
      steps.push(async () => { await say("test-01", meta()); });
      steps.push(async () => { await say("test-02", meta()); });
      steps.push(async () => { await say("test-03", meta()); });
    }
  });
  const last = n - 1;
  steps.push(async () => { openScroll(last); await wait(900); await say("end-01"); });
  steps.push(async () => { const s = say("end-02"); await wait(700); audio.sand(1.3); await dissolve($("#s-text"), { colour: "#b8892f", reduced }); await s; });
  steps.push(async () => { await closeScroll(); await world.back(); await say("end-03"); await wait(800); $("#caption").hidden = true; });
  TOUR = steps;
}
let tour = { on: false, step: 1, token: 0 };
async function startTour(from = tour.step) {
  const my = ++tour.token; tour.on = true; setTourButton(true);
  if (!TOUR.length) buildTour();
  if (from <= 1 && audio.themePlaying) {
    // let the opening of the theme breathe while the camera drifts in
    world.walkTo(world.frameAngle(0) + 0.14, 8000);
    for (let t = 0; t < 40 && my === tour.token; t++) await wait(200);
    if (my !== tour.token) return;
  }
  for (let s = from; s < TOUR.length; s++) {
    tour.step = s;
    if (my !== tour.token) return;
    try { await TOUR[s](); } catch (e) { console.warn(e); }
    if (my !== tour.token) return;
  }
  tour.on = false; tour.step = 1; setTourButton(false);
}
function stopTour() { if (!tour.on) return; tour.token++; tour.on = false; hush(); setTourButton(false); }
function setTourButton(on) {
  const b = $("#b-tour");
  b.classList.toggle("is-playing", on);
  b.setAttribute("aria-label", on ? "Pause the guided tour" : (tour.step > 1 ? "Continue the guided tour" : "Start the guided tour"));
  b.innerHTML = on
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="5.5" width="3.6" height="13" rx="1" fill="currentColor"/><rect x="13.4" y="5.5" width="3.6" height="13" rx="1" fill="currentColor"/></svg><span>Pause</span>'
    : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg><span>${tour.step > 1 ? "Continue" : "Tour"}</span>`;
}
$("#b-tour").addEventListener("click", async () => {
  if (tour.on) return stopTour();
  if (scrollOpen && tour.step < TOUR.length - 2) await closeScroll();
  startTour(tour.step);
});

// ---------- focusing a manuscript ----------
async function focusFrame(i, travel = 0, uv, opt = {}) {
  fadeHint();
  $("#pill").hidden = true;
  if (travel) await world.walkTo(world.frameAngle(i) + 0.16, travel);
  current = i;
  if (!opt.quiet) { audio.bell(); audio.wake(); }
  await world.focus(i, uv, opt.dur);
  placePill();
}
function placePill() {
  const pill = $("#pill");
  if (!world || world.mode !== "focus" || world.focused < 0 || scrollOpen) { pill.hidden = true; return; }
  const r = world.screenRect(world.focused);
  pill.hidden = false;
  const barTop = innerHeight - 60 - 14 - 12;
  pill.style.left = `${Math.round(r.left + r.width / 2)}px`;
  pill.style.top = `${Math.round(Math.min(r.top + r.height + 14, barTop - 52))}px`;
  pill.setAttribute("aria-label", `Open the manuscript: ${titleOf(data.prompts[world.focused].name)}`);
}
addEventListener("resize", () => requestAnimationFrame(placePill));
$("#pill").addEventListener("click", () => { stopTour(); openScroll(world.focused); });

async function step(dir) {
  stopTour();
  if (scrollOpen) await closeScroll();
  const n = world.neighbour(dir);
  if (n >= 0 && n !== world.focused) focusFrame(n);
}
// Home: everything closes, the camera glides back to where the hall begins, and the tour starts over.
async function goHome() {
  stopTour();
  closePanels();
  if (scrollOpen) await closeScroll();
  $("#pill").hidden = true;
  tour.step = 1; setTourButton(false);
  await world.home(reduced ? 0 : 2400);
}
$("#b-home").addEventListener("click", goHome);
$("#b-prev").addEventListener("click", () => step(-1));
$("#b-next").addEventListener("click", () => step(1));

// ---------- walking: wheel, drag, keys, tap ----------
function wireWorld() {
  const cv = $("#world");
  let down = null, moved = 0, lastHover = 0;
  cv.addEventListener("wheel", (e) => {
    e.preventDefault();
    if (scrollOpen) return;
    stopTour(); fadeHint();
    if (world.mode === "focus") { $("#pill").hidden = true; world.back(); return; }
    world.nudge(-Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120) * 0.0016);
  }, { passive: false });
  cv.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; moved = 0; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => {
    if (down) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 8) {
        cv.classList.add("is-drag"); stopTour(); fadeHint();
        if (world.mode === "focus") { $("#pill").hidden = true; world.back(); }
        else world.nudge((Math.abs(dx) > Math.abs(dy) ? dx : dy) * 0.0032);
      }
      down = { x: e.clientX, y: e.clientY };
      return;
    }
    const now = performance.now();
    if (e.pointerType === "mouse" && now - lastHover > 80) { lastHover = now; cv.classList.toggle("is-over", !!world.pick(e.clientX, e.clientY)); }
  });
  const up = (e) => {
    cv.classList.remove("is-drag");
    if (down && moved <= 8) tap(e.clientX, e.clientY);
    down = null;
  };
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", () => { down = null; cv.classList.remove("is-drag"); });
  // keep the pill under its manuscript while the camera settles
  const follow = () => { if (world.mode === "focus" && !scrollOpen) placePill(); requestAnimationFrame(follow); };
  follow();
}
function tap(x, y) {
  if (scrollOpen) return;
  const hit = world.pick(x, y);
  stopTour();
  if (hit && hit.index === world.focused) return openScroll(hit.index);
  if (hit) return focusFrame(hit.index, 0, hit.uv);
  if (world.mode === "focus") { $("#pill").hidden = true; world.back(); }
}
addEventListener("keydown", (e) => {
  if (!world || !$("#gate").classList.contains("is-gone")) return;
  const panelOpen = !$("#list-panel").hidden || !$("#verses-panel").hidden;
  if (e.key === "Escape") {
    if (panelOpen) return closePanels();
    if (scrollOpen) return closeScroll();
    if (world.mode === "focus") { stopTour(); $("#pill").hidden = true; world.back(); }
    return;
  }
  if (panelOpen || scrollOpen || /input|textarea/i.test(e.target.tagName)) return;
  if (e.key === "Home") { e.preventDefault(); goHome(); return; }
  if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); step(1); }
  if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); step(-1); }
  if (e.key === "Enter" && world.mode === "focus" && e.target === document.body) openScroll(world.focused);
});

// ---------- the scroll ----------
// For reading, join the hard line breaks inside a paragraph; the copied text keeps them.
const reflow = (t) => t.replace(/([^\n>])\n(?!\n|<|- |\d+\. |=|Recap|\|)[ \t]*/g, "$1 ");
function promptHTML(t) {
  return esc(reflow(t))
    .replace(/^(&lt;\/?[a-z_]+&gt;)/gm, '<span class="tag">$1</span>')
    .replace(/(&lt;\/[a-z_]+&gt;)$/gm, '<span class="tag">$1</span>')
    .replace(/(\{\{[\s\S]*?\}\})/g, '<span class="slot">$1</span>');
}
function fill(p) {
  const tested = !/not yet/i.test(p.tested_on);
  $("#s-area").textContent = `${data.areas[p.area] || p.area} · version ${p.version}`;
  $("#s-title").textContent = titleOf(p.name);
  $("#s-summary").textContent = p.summary;
  $("#s-status").textContent = tested ? `Tested on ${p.tested_on}` : "Not yet tested";
  $("#s-copied").textContent = "";
  $("#s-page").href = `prompts/${p.name}/`;
  $("#s-text").innerHTML = promptHTML(p.text);
  $("#s-slots").innerHTML = p.slots.map((s, i) => `<label class="slot-field"><span>${esc(s)}</span><textarea data-slot="${i}" rows="${s.length > 40 ? 4 : 2}"></textarea></label>`).join("") || "<p>This prompt has no slots to fill.</p>";
  $("#s-research").innerHTML =
    `<h3>What a good answer must cover</h3><p class="s-lead">The checklist this prompt is judged against, and where each item comes from.</p>
     <table class="r-table"><thead><tr><th>Item</th><th>Source</th></tr></thead><tbody>${p.checklist.map((c) => `<tr><td>${esc(c.item)}</td><td>${esc(c.source)}</td></tr>`).join("")}</tbody></table>
     <h3>Why the template is written this way</h3>${data.research.map((f) => `<p class="finding"><b>${esc(f.finding)}</b>${esc(f.does)} ${f.sources.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join(", ")}</p>`).join("")}`;
  $("#s-results").innerHTML = p.results.length
    ? p.results.map((r) => `<h3>${esc(r.kind.replace("-", " "))}, ${esc(r.date)}</h3><p>${esc(r.method)}</p>
        <table class="r-table"><thead><tr><th>Prompt</th><th>Score</th></tr></thead><tbody>${r.contenders.map((c) => `<tr><td><b>${esc(c.label)}</b><br>${esc(c.text)}</td><td class="nw">${c.score} of ${r.max_score}</td></tr>`).join("")}</tbody></table>
        <p><b>Read this before trusting the score.</b> ${esc(r.caveat)}</p>`).join("")
    : `<h3>Not yet tested</h3><p>A prompt is marked tested only after its answers beat simpler prompts in a blind trial, judged against the checklist in Research. This one has not run that trial yet, so it stays an honest draft.</p>`;
  selectTab("prompt");
}
function selectTab(name) {
  document.querySelectorAll(".tabs [role=tab]").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.tab === name)));
  document.querySelectorAll("[role=tabpanel]").forEach((p) => (p.hidden = p.dataset.panel !== name));
  $("#s-body").scrollTop = 0;
}
document.querySelectorAll(".tabs [role=tab]").forEach((b) => b.addEventListener("click", () => selectTab(b.dataset.tab)));

let lastFocus = null;
function openScroll(i) {
  if (i < 0) return;
  current = i; scrollOpen = true; lastFocus = document.activeElement;
  fill(data.prompts[i]);
  $("#pill").hidden = true;
  if (!tour.on) hush();
  $("#bar").hidden = true;
  const sc = $("#scroll"); sc.hidden = false;
  audio.rustle();
  requestAnimationFrame(() => requestAnimationFrame(() => sc.classList.add("is-open")));
  setTimeout(() => $("#s-copy").focus({ preventScroll: true }), reduced ? 0 : 500);
}
function closeScroll() {
  if (!scrollOpen) return Promise.resolve();
  const sc = $("#scroll"); sc.classList.remove("is-open"); audio.rustle();
  return new Promise((r) => setTimeout(() => { sc.hidden = true; scrollOpen = false; $("#bar").hidden = false; placePill(); (lastFocus || document.body).focus?.({ preventScroll: true }); r(); }, reduced ? 0 : 520));
}
$("#s-close").addEventListener("click", () => { stopTour(); closeScroll(); });
$("#scroll").addEventListener("click", (e) => { if (e.target.id === "scroll") { stopTour(); closeScroll(); } });

async function writeClipboard(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch {} ta.remove(); return ok;
  }
}
async function copyAndDissolve(text, el, label) {
  stopTour();
  const ok = await writeClipboard(text);
  $("#s-copied").textContent = ok ? `${label} copied. The words return in a moment.` : "Copy was blocked by the browser. Select the text and copy it by hand.";
  if (!ok) return;
  const btn = document.activeElement?.classList?.contains("btn-seal") ? document.activeElement : $("#s-copy");
  const lbl = btn.querySelector("span"), was = lbl.textContent;
  btn.classList.add("is-done"); lbl.textContent = "Copied";
  setTimeout(() => { btn.classList.remove("is-done"); lbl.textContent = was; }, 2600);
  audio.sand(1.3);
  await dissolve(el, { colour: "#b8892f", reduced });
}
$("#s-copy").addEventListener("click", () => { selectTab("prompt"); copyAndDissolve(data.prompts[current].text, $("#s-text"), "Prompt"); });
$("#s-copy-filled").addEventListener("click", () => {
  const vals = [...document.querySelectorAll("#s-slots textarea")].map((t) => t.value.trim());
  let k = 0;
  const text = data.prompts[current].text.replace(/\{\{[\s\S]*?\}\}/g, (m) => vals[k++] || m);
  copyAndDissolve(text, $("#s-slots"), "Filled prompt");
});

// ---------- panels: all manuscripts, the verses ----------
function renderList(q = "") {
  const needle = q.trim().toLowerCase();
  const byArea = {};
  data.prompts.forEach((p, i) => {
    if (needle && !(p.name + " " + p.summary + " " + p.role).toLowerCase().includes(needle)) return;
    (byArea[p.area] ||= []).push(`<button type="button" class="l-item" data-i="${i}"><b>${esc(titleOf(p.name))}</b><span>${esc(p.summary)}</span></button>`);
  });
  const html = Object.keys(data.areas).filter((a) => byArea[a]).map((a) => `<h3 class="l-area">${esc(data.areas[a])}</h3>${byArea[a].join("")}`).join("");
  $("#l-list").innerHTML = html || `<p>No manuscript matches “${esc(q)}”. Try a shorter word.</p>`;
}
function openPanel(which) {
  stopTour();
  closePanels();
  const el = which === "list" ? $("#list-panel") : $("#verses-panel");
  if (which === "list") renderList($("#l-q").value);
  else $("#v-list").innerHTML = VERSES.map((v) => `<div class="verse" lang="sa"><p class="deva">${v.deva.map((l) => esc(l).replace(/ ([।॥])/g, "\u00a0$1").replace(/॥ (\S+) ॥/, "॥\u00a0$1\u00a0॥")).join("<br>")}</p><p class="iast">${esc(v.iast)}</p><p class="en" lang="en">${esc(v.en)}</p><p class="ref" lang="en">Bhagavad Gita ${esc(v.ref)}</p></div>`).join("");
  el.hidden = false; lastFocus = document.activeElement;
  (which === "list" ? $("#l-q") : el.querySelector(".panel-close")).focus();
}
function closePanels() { ["#list-panel", "#verses-panel"].forEach((s) => ($(s).hidden = true)); }
document.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => openPanel(b.dataset.open)));
document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closePanels));
document.querySelectorAll(".panel").forEach((p) => p.addEventListener("click", (e) => { if (e.target === p) closePanels(); }));
$("#l-q").addEventListener("input", (e) => renderList(e.target.value));
$("#l-list").addEventListener("click", async (e) => {
  const b = e.target.closest(".l-item"); if (!b) return;
  closePanels();
  if (scrollOpen) await closeScroll();
  if (world.mode === "focus") await world.back();
  focusFrame(+b.dataset.i, 1800);
});

// ---------- sound controls ----------
$("#b-music").addEventListener("click", () => {
  const on = $("#b-music").getAttribute("aria-pressed") !== "true";
  $("#b-music").setAttribute("aria-pressed", String(on));
  if (on) { withSound = true; audio.start(); audio.setMusic(true); } else audio.setMusic(false);
});
$("#b-vol").addEventListener("input", (e) => { volume = +e.target.value; audio.volume(volume); });

// pause everything when the tab is hidden
document.addEventListener("visibilitychange", () => {
  if (!world) return;
  if (document.hidden) { world.setRunning(false); audio.suspend(); if ("speechSynthesis" in window) speechSynthesis.pause(); }
  else { world.setRunning(true); audio.resume(); if ("speechSynthesis" in window) speechSynthesis.resume(); }
});

boot();
