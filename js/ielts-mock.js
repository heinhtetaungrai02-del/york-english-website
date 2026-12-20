/* =========================================================
   YORK ENGLISH — IELTS-style practice test (ielts-mock.html)

   Academic or General Training. Listening, Reading, Writing and Speaking
   can be taken one at a time, or all together as a full mock.
   - Content: js/ielts-mock-bank.js. Writing/speaking marking: js/advanced-test-score.js.
   - Listening and Reading: raw score out of 40, converted with the
     published IELTS tables (BANDS below). Writing and Speaking: an
     automatic estimate, clearly labelled.
   - Listening audio uses the browser's voices. Speaking uses the browser's
     speech-to-text (Google in Chrome, Microsoft in Edge, Apple in Safari).
   - Results are kept for this browser tab (sessionStorage) so sections can
     be combined into an overall band, and on the device (localStorage) only
     if the student ticks "keep my results".
   ========================================================= */
(function () {
  const app = document.getElementById("im-app");
  const B = window.YORK_IELTS, SC = window.YORK_ADV_SCORE;
  if (!app || !B || !SC) return;

  /* ---------- Helpers ---------- */
  const $ = (s, el = app) => el.querySelector(s);
  const $$ = (s, el = app) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const mmss = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
  const track = (n, p) => window.yorkTrack && window.yorkTrack(n, p);
  const arrow = window.YORK_ARROW || "";
  const hover = () => window.matchMedia("(hover: hover)").matches;
  const wordsIn = (t) => (String(t).match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
  const top = () => app.scrollIntoView({ behavior: "smooth", block: "start" });
  const fmtBand = (b) => (b === null || b === undefined ? "–" : Number(b).toFixed(1));

  const SECTIONS = {
    L: { name: "Listening", mins: 32, qs: 40, about: "4 recordings, 40 questions. Each recording plays once." },
    R: { name: "Reading", mins: 60, qs: 40, about: "3 texts, 40 questions." },
    W: { name: "Writing", mins: 60, qs: 2, about: "Task 1 (150+ words) and Task 2 (250+ words)." },
    S: { name: "Speaking", mins: 12, qs: 3, about: "3 parts with an examiner voice. Needs a microphone." }
  };
  const ORDER = ["L", "R", "W", "S"];
  const MODULES = { academic: "Academic", general: "General Training" };

  /* ---------- Raw score to band (published IELTS tables; lowest rows approximate) ---------- */
  const BANDS = {
    L: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0]],
    academic: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [2, 2], [1, 1], [0, 0]],
    general: [[40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6], [27, 5.5], [23, 5], [19, 4.5], [15, 4], [12, 3.5], [9, 3], [6, 2.5], [3, 2], [1, 1], [0, 0]]
  };
  const bandFromRaw = (table, raw) => (table.find(([min]) => raw >= min) || [0, 0])[1];
  /* CEFR position → IELTS band (same table as the advanced test's estimate) */
  const RANGES = [[1, 2.5], [3, 3.5], [4, 5], [5.5, 6.5], [7, 8], [8.5, 9]];
  function bandFromTheta(th) {
    const i = SC.levelOf(th), pos = Math.max(0, Math.min(0.999, th + 3 - i)), [lo, hi] = RANGES[i];
    return Math.min(hi, lo + Math.floor(pos * ((hi - lo) * 2 + 1)) / 2);
  }
  const half = (x) => Math.round(x * 2) / 2;
  /* overall: average, .25 rounds up to .5 and .75 up to the next whole band */
  function overallBand(bands) {
    const avg = bands.reduce((a, b) => a + b, 0) / bands.length, f = avg - Math.floor(avg);
    return Math.floor(avg) + (f < 0.25 ? 0 : f < 0.75 ? 0.5 : 1);
  }

  /* ---------- Saved results ---------- */
  const SESSION = "york-ielts-mock-session", STORE = "york-ielts-mock-v1";
  const read = (st, k) => { try { return JSON.parse(st.getItem(k)) || {}; } catch (e) { return {}; } };
  let keep = !!Object.keys(read(window.localStorage, STORE)).length;
  function results() {
    const a = read(window.sessionStorage, SESSION), b = keep ? read(window.localStorage, STORE) : {};
    const out = {};
    ["academic", "general"].forEach((m) => { out[m] = Object.assign({}, b[m] || {}, a[m] || {}); });
    return out;
  }
  function saveResult(mod, sec, r) {
    const all = results();
    all[mod][sec] = r;
    try { sessionStorage.setItem(SESSION, JSON.stringify(all)); } catch (e) { /* ignore */ }
    if (keep) try { localStorage.setItem(STORE, JSON.stringify(all)); } catch (e) { /* ignore */ }
  }
  function forget() {
    try { sessionStorage.removeItem(SESSION); localStorage.removeItem(STORE); } catch (e) { /* ignore */ }
  }

  /* ---------- Word list for writing (spelling, less common words) ---------- */
  let DICT = null, dictLoading = null;
  function loadDict() {
    if (DICT || dictLoading) return dictLoading;
    dictLoading = fetch("assets/data/en-words.txt", { cache: "force-cache" }).then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((t) => { const m = new Map(); t.split("\n").forEach((w, i) => { if (w) m.set(w, i + 1); }); DICT = m; }).catch(() => { DICT = null; });
    return dictLoading;
  }

  /* ---------- Voices ---------- */
  const canSpeak = "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function";
  let VOICES = [];
  function pickVoices() {
    if (!canSpeak) return [];
    const all = window.speechSynthesis.getVoices().filter((v) => /^en([-_]|$)/i.test(v.lang));
    const bad = /novelty|whisper|bad news|bells|boing|bubbles|cellos|zarvox|trinoids|albert|jester|organ|superstar|wobble|hysterical|deranged/i;
    const rank = (v) => (/^en[-_]GB/i.test(v.lang) ? 0 : /^en[-_](AU|IE|NZ)/i.test(v.lang) ? 0.5 : /^en[-_](US|CA)/i.test(v.lang) ? 1 : 2) + (v.localService ? 0 : 0.3);
    VOICES = all.filter((v) => !bad.test(v.name)).sort((a, b) => rank(a) - rank(b));
    return VOICES;
  }
  if (canSpeak) { pickVoices(); if (window.speechSynthesis.addEventListener) window.speechSynthesis.addEventListener("voiceschanged", pickVoices); }
  const waitVoices = () => new Promise((res) => {
    if (!canSpeak) return res([]);
    if (pickVoices().length) return res(VOICES);
    let n = 0;
    const t = setInterval(() => { if (pickVoices().length || ++n > 15) { clearInterval(t); res(VOICES); } }, 150);
  });
  /* Speaks lines one by one; "A:", "B:", "C:" lines use different voices where the device has them */
  function say(lines, onEnd, rate = 0.95) {
    window.speechSynthesis.cancel();
    const first = (v) => v.name.split(/[\s-]/)[0];
    const pool = [];
    VOICES.forEach((v) => { if (!pool.some((p) => first(p) === first(v))) pool.push(v); });
    const voiceFor = { A: pool[0] || VOICES[0], B: pool[1] || VOICES[0], C: pool[2] || pool[0] || VOICES[0] };
    const pitch = { A: 1, B: pool[1] ? 1 : 1.25, C: pool[2] ? 1 : 0.85 };
    const list = (Array.isArray(lines) ? lines : [lines]).filter(Boolean);
    let left = list.length, finished = false;
    const done = () => { if (!finished) { finished = true; if (onEnd) onEnd(); } };
    list.forEach((line) => {
      const m = /^([ABC]):\s*/.exec(line);
      const who = m ? m[1] : "A";
      const u = new SpeechSynthesisUtterance(m ? line.slice(m[0].length) : line);
      const v = voiceFor[who];
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-GB";
      u.rate = rate; u.pitch = pitch[who];
      u.onend = u.onerror = () => { if (--left <= 0) done(); };
      window.speechSynthesis.speak(u);
    });
    const words = list.join(" ").split(/\s+/).length;
    setTimeout(done, (words / (2.3 * rate)) * 1000 + 5000);
  }
  const hush = () => { if (canSpeak) window.speechSynthesis.cancel(); };

  /* ---------- Speech to text ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function hear(maxMs, onText, onError) {
    const rec = new SR();
    rec.lang = "en-GB"; rec.continuous = true; rec.interimResults = true;
    const parts = []; let session = "", stopped = false, live = true, resolveStop = null; const t0 = Date.now();
    const text = () => parts.concat(session ? [session] : []).join(" ").replace(/\s+/g, " ").trim();
    rec.onresult = (e) => { session = Array.from(e.results).map((r) => r[0].transcript).join(" "); if (onText) onText(text()); };
    rec.onerror = (e) => { if (/not-allowed|service-not-allowed|audio-capture/.test(e.error)) { stopped = true; if (onError) onError(e.error); } };
    rec.onend = () => {
      if (session) { parts.push(session); session = ""; }
      if (!stopped && Date.now() - t0 < maxMs) { try { rec.start(); return; } catch (err) { /* stop */ } }
      live = false;
      if (resolveStop) resolveStop({ text: text(), ms: Date.now() - t0 });
    };
    try { rec.start(); } catch (err) { live = false; if (onError) onError("start"); }
    const timer = setTimeout(() => ctl.stop(), maxMs);
    const ctl = {
      stop() {
        clearTimeout(timer);
        return new Promise((res) => {
          if (!live) { res({ text: text(), ms: Date.now() - t0 }); return; }
          resolveStop = res; stopped = true;
          try { rec.stop(); } catch (err) { live = false; res({ text: text(), ms: Date.now() - t0 }); }
          setTimeout(() => { if (live && resolveStop === res) { live = false; try { rec.abort(); } catch (e2) { /* ignore */ } res({ text: text(), ms: Date.now() - t0 }); } }, 2500);
        });
      }
    };
    return ctl;
  }

  /* ---------- Section timer ---------- */
  let timer = null, endAt = 0, onTimeUp = null;
  function startTimer(mins, cb) {
    endAt = Date.now() + mins * 60000; onTimeUp = cb;
    clearInterval(timer);
    timer = setInterval(() => {
      const s = Math.ceil((endAt - Date.now()) / 1000);
      const el = $(".im-time");
      if (el) { el.textContent = mmss(s); el.classList.toggle("is-low", s <= 300); }
      if (s <= 0 && onTimeUp) { const f = onTimeUp; onTimeUp = null; clearInterval(timer); f(true); }
    }, 500);
  }
  const stopTimer = () => { clearInterval(timer); onTimeUp = null; };
  let busy = false;
  window.addEventListener("beforeunload", (e) => { if (busy) { e.preventDefault(); e.returnValue = ""; } });
  ["paste", "drop"].forEach((ev) => app.addEventListener(ev, (e) => { if (busy && e.target.closest("textarea")) { e.preventDefault(); note("Pasting is switched off. Please type your answer."); } }));
  function note(msg) {
    let n = $(".im-flash");
    if (!n) { n = document.createElement("p"); n.className = "im-flash"; n.setAttribute("role", "status"); app.appendChild(n); }
    n.textContent = msg; n.classList.add("is-on");
    clearTimeout(n._t); n._t = setTimeout(() => n.classList.remove("is-on"), 2600);
  }

  /* =========================================================
     Home: choose module and section
     ========================================================= */
  let mod = "academic", fullRun = null;
  function home() {
    busy = false; stopTimer(); hush(); fullRun = null;
    const res = results()[mod];
    const done = ORDER.filter((k) => res[k]);
    const overall = done.length === 4 ? overallBand(ORDER.map((k) => res[k].band)) : null;
    app.innerHTML = `
      <div class="im-pad">
        <p class="im-kicker">Practice test</p>
        <h2 class="im-title">IELTS practice test</h2>
        <p class="im-desc">A full practice test in the IELTS format, written by YORK ENGLISH. Take one section at a time or the whole test in one go. It is not official IELTS material, and the result is an estimate.</p>

        <fieldset class="im-mods">
          <legend>Choose your test</legend>
          ${Object.keys(MODULES).map((k) => `<label class="im-mod"><input type="radio" name="mod" value="${k}"${k === mod ? " checked" : ""}><span><b>IELTS ${MODULES[k]}</b><small>${k === "academic" ? "For university study and professional registration." : "For work, training and migration."}</small></span></label>`).join("")}
        </fieldset>

        <table class="im-tbl im-home-tbl">
          <thead><tr><th scope="col">Section</th><th scope="col">Content</th><th scope="col" class="num">Time</th><th scope="col" class="num">Your band</th><th scope="col"><span class="im-sr">Start</span></th></tr></thead>
          <tbody>${ORDER.map((k) => `<tr>
            <th scope="row">${SECTIONS[k].name}</th>
            <td>${k === "R" ? (mod === "academic" ? "3 academic texts, 40 questions." : "Everyday, workplace and general texts, 40 questions.") : k === "W" ? (mod === "academic" ? "Task 1: describe a chart (150+ words). Task 2: essay (250+ words)." : "Task 1: letter (150+ words). Task 2: essay (250+ words).") : SECTIONS[k].about}</td>
            <td class="num">${k === "S" ? "11–14 min" : SECTIONS[k].mins + " min"}</td>
            <td class="num">${res[k] ? `<b>${fmtBand(res[k].band)}</b>` : "–"}</td>
            <td class="num"><button type="button" class="btn im-sm" data-start="${k}">${res[k] ? "Retake" : "Start"}</button></td>
          </tr>`).join("")}</tbody>
          <tfoot><tr><th scope="row">Overall</th><td>${overall !== null ? "Average of the four sections, rounded as in IELTS." : `Complete all four sections (${done.length} of 4 done).`}</td><td class="num">${overall !== null ? "" : `${done.length}/4`}</td><td class="num">${overall !== null ? `<b>${fmtBand(overall)}</b>` : "–"}</td><td></td></tr></tfoot>
        </table>

        <div class="btn-row im-row">
          <button type="button" class="btn" data-full>Take the full test (about 2 h 45 min) ${arrow}</button>
          ${done.length ? '<button type="button" class="btn btn--ghost" data-summary>See my results</button>' : ""}
        </div>

        <div class="im-boxes">
          <section class="im-box">
            <h3>Before you start</h3>
            <ul>
              <li>Use Chrome, Edge or Safari, on a computer if possible.</li>
              <li><b>Listening:</b> sound on, headphones recommended. Each recording plays once.</li>
              <li><b>Speaking:</b> a microphone. Your browser turns speech into text; in Chrome and Edge this uses Google's or Microsoft's speech service and in Safari Apple's, so your voice is sent to them. We never receive it.</li>
              <li>Pasting is switched off in Writing. Work without dictionaries, translators or AI.</li>
            </ul>
          </section>
          <section class="im-box">
            <h3>How it is marked</h3>
            <ul>
              <li><b>Listening and Reading:</b> one mark per correct answer, converted to a band with the published IELTS tables. You can review every answer.</li>
              <li><b>Writing and Speaking:</b> an automatic estimate based on length, task requirements, range of vocabulary, accuracy, linking and grammar. A teacher can mark your work properly in our IELTS course.</li>
              <li>Everything is marked in your browser. Nothing you write or say is sent to YORK ENGLISH.</li>
            </ul>
          </section>
        </div>

        <label class="check im-keep"><input type="checkbox" data-keep${keep ? " checked" : ""}><span>Keep my section results on this device, so I can come back later and get an overall band. <i>Leave this off on a shared computer.</i></span></label>
        ${done.length || keep ? '<p class="im-meta"><button type="button" class="lt-link" data-forget>Delete my results from this device</button></p>' : ""}
        <p class="im-meta">Also try: <a href="advanced-test">Advanced English test</a> (CEFR level and IELTS estimate in 30 minutes) · <a href="programmes#ielts">IELTS Preparation course</a></p>
      </div>`;
    $$("input[name=mod]").forEach((r) => r.addEventListener("change", () => { mod = r.value; home(); }));
    $$("[data-start]").forEach((b) => b.addEventListener("click", () => intro(b.dataset.start)));
    $("[data-full]").addEventListener("click", () => { fullRun = { mod }; intro("L"); });
    const sum = $("[data-summary]"); if (sum) sum.addEventListener("click", summary);
    $("[data-keep]").addEventListener("change", (e) => {
      keep = e.target.checked;
      if (keep) { try { localStorage.setItem(STORE, JSON.stringify(results())); } catch (err) { /* ignore */ } }
      else { try { localStorage.removeItem(STORE); } catch (err) { /* ignore */ } }
    });
    const fg = $("[data-forget]"); if (fg) fg.addEventListener("click", () => { forget(); keep = false; home(); });
  }

  /* ---------- Section instructions ---------- */
  const RULES = {
    L: ["There are four parts. Read the questions for each part, then press Play. Each recording plays once only.", "Answer while you listen. You can move between parts and change answers until you submit.", "For completion questions, keep to the word limit shown. Spelling counts.", "You have 32 minutes in total, including time to check your answers."],
    R: ["There are three texts with 40 questions. Move freely between them with the tabs or the question numbers.", "For completion questions, use words from the text and keep to the word limit. Spelling counts.", "You have 60 minutes. Spend about 20 minutes on each text."],
    W: ["Answer both tasks. Task 2 counts twice as much as Task 1.", "Spend about 20 minutes on Task 1 (at least 150 words) and 40 minutes on Task 2 (at least 250 words).", "Write in full sentences, not notes. Pasting is switched off and there is no spell checker.", "You have 60 minutes in total."],
    S: ["The examiner's questions are read aloud. Answer by speaking; your speech is turned into text to be marked.", "Part 1: short questions about familiar topics (about 30 seconds each).", "Part 2: one minute to prepare, then speak for up to two minutes on a topic card.", "Part 3: longer questions linked to Part 2 (up to 45 seconds each).", "Speak clearly, keep going, and give reasons and examples."]
  };
  function intro(sec) {
    hush(); stopTimer();
    const s = SECTIONS[sec];
    const blocked = (sec === "L" && !canSpeak) || (sec === "S" && (!SR || !canSpeak));
    app.innerHTML = `
      <div class="im-pad">
        ${fullRun ? `<p class="im-kicker">Full test · Section ${ORDER.indexOf(sec) + 1} of 4</p>` : `<p class="im-kicker">IELTS ${MODULES[mod]}</p>`}
        <h2 class="im-title">${s.name}</h2>
        <table class="im-tbl im-tbl--facts"><tbody>
          <tr><th scope="row">Content</th><td>${s.about}</td></tr>
          <tr><th scope="row">Time</th><td>${sec === "S" ? "11–14 minutes" : s.mins + " minutes"}</td></tr>
        </tbody></table>
        <h3 class="im-h3">Instructions</h3>
        <ol class="im-list">${RULES[sec].map((r) => `<li>${r}</li>`).join("")}</ol>
        ${blocked ? `<p class="im-warn">${sec === "L" ? "This browser can't play the listening recordings. Please use Chrome, Edge or Safari." : "This browser can't turn speech into text, so the speaking section can't be marked here. Please use Chrome or Edge, or Safari on an iPhone or Mac."}</p>` : ""}
        ${sec === "L" && !blocked ? '<p class="im-meta"><button type="button" class="lt-link" data-testsound>Play a test sound</button> <span data-soundmsg></span></p>' : ""}
        <div class="btn-row im-row">
          <button type="button" class="btn" data-begin${blocked ? " disabled" : ""}>Start ${s.name.toLowerCase()} ${arrow}</button>
          ${fullRun && blocked ? `<button type="button" class="btn btn--ghost" data-skip>Skip this section</button>` : ""}
          <button type="button" class="btn btn--ghost" data-home>${fullRun ? "Stop the full test" : "Back"}</button>
        </div>
      </div>`;
    const ts = $("[data-testsound]");
    if (ts) ts.addEventListener("click", async () => { await waitVoices(); const m = $("[data-soundmsg]"); if (!VOICES.length) { m.textContent = "No English voice found on this device."; return; } m.textContent = "Playing…"; say("This is a test. If you can hear this, your sound is working.", () => { m.textContent = "Done."; }); });
    $("[data-home]").addEventListener("click", home);
    const sk = $("[data-skip]"); if (sk) sk.addEventListener("click", () => nextInRun(sec));
    $("[data-begin]").addEventListener("click", () => {
      busy = true;
      track("ielts_mock_start", { module: mod, section: s.name });
      if (sec === "L") paged("L"); else if (sec === "R") paged("R"); else if (sec === "W") writing(); else speaking();
    });
    top();
  }
  function nextInRun(sec) {
    const i = ORDER.indexOf(sec);
    if (fullRun && i < 3) intro(ORDER[i + 1]); else if (fullRun) summary(); else home();
  }

  /* =========================================================
     Listening and Reading: parts with question groups
     ========================================================= */
  const norm = (s) => String(s || "").toLowerCase().replace(/[’‘]/g, "'").replace(/£/g, "").replace(/\s+/g, " ").trim().replace(/\.$/, "").trim();
  const strip = (s) => norm(s).replace(/^(the|a|an) /, "");
  const LIMITS = { "ONE WORD ONLY": [1, 0], "ONE WORD AND/OR A NUMBER": [1, 1], "NO MORE THAN TWO WORDS": [2, 0], "NO MORE THAN TWO WORDS AND/OR A NUMBER": [2, 1] };
  function overLimit(ans, limit) {
    const lim = LIMITS[limit]; if (!lim) return false;
    const toks = norm(ans).replace(/(\d)\s+(?=\d)/g, "$1").split(" ").filter(Boolean);
    const nums = toks.filter((t) => /^\d/.test(t)).length, words = toks.length - nums;
    return lim[1] ? words > lim[0] || nums > 1 : toks.length > lim[0];
  }
  function key(g) { return g.type === "mcq" ? null : g.type === "tfng" ? ["TRUE", "FALSE", "NOT GIVEN"] : g.type === "ynng" ? ["YES", "NO", "NOT GIVEN"] : null; }
  function itemsOf(g) {
    return g.items.map((it) => {
      if (g.type === "gap") return { n: it[0], before: it[1], after: it[2], ans: it[3], limit: g.limit };
      if (g.type === "mcq") return { n: it.n, q: it.q, opts: it.opts, ans: it.ans };
      if (g.type === "match") return { n: it[0], q: it[1], ans: it[2] };
      return { n: it[0], q: it[1], ans: it[2] };
    });
  }
  function correct(g, it, given) {
    if (given === undefined || given === "") return false;
    if (g.type === "gap") return !overLimit(given, g.limit) && it.ans.some((a) => strip(a) === strip(given) || norm(a).replace(/\s/g, "") === norm(given).replace(/\s/g, ""));
    if (g.type === "mcq") return +given === it.ans;
    return String(given) === String(it.ans);
  }
  function answerText(g, it, v) {
    if (v === undefined || v === "") return "";
    if (g.type === "mcq") return `${"ABCD"[+v]}`;
    return String(v);
  }
  function rightText(g, it) {
    if (g.type === "gap") return it.ans[0];
    if (g.type === "mcq") return `${"ABCD"[it.ans]}: ${it.opts[it.ans]}`;
    if (g.type === "match") { const o = g.options.find((x) => x[0] === it.ans); return `${it.ans}: ${o ? o[1] : ""}`; }
    return it.ans;
  }
  function groupHtml(g) {
    const items = itemsOf(g);
    const first = items[0].n, last = items[items.length - 1].n;
    const head = `<header class="im-gh"><b>Questions ${first}–${last}</b><p>${esc(g.title || "")}</p>${g.note ? `<p class="im-gnote">${esc(g.note)}</p>` : ""}${g.limit ? `<p class="im-limit">Write <b>${g.limit}</b> for each answer.</p>` : ""}</header>`;
    let body = "";
    if (g.type === "gap") {
      body = `<div class="im-gaps">${items.map((it) => `<p class="im-gap" id="im-q${it.n}"><span class="im-n">${it.n}</span><span>${esc(it.before)} <input class="im-in" data-q="${it.n}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Answer ${it.n}"> ${esc(it.after)}</span></p>`).join("")}</div>`;
    } else if (g.type === "mcq") {
      body = items.map((it) => `<fieldset class="im-mcq" id="im-q${it.n}"><legend><span class="im-n">${it.n}</span>${esc(it.q)}</legend>${it.opts.map((o, i) => `<label class="im-opt"><input type="radio" name="q${it.n}" value="${i}" data-q="${it.n}"><span class="im-letter">${"ABCD"[i]}</span><span>${esc(o)}</span></label>`).join("")}</fieldset>`).join("");
    } else if (g.type === "match") {
      body = `<dl class="im-options">${g.options.map((o) => `<div><dt>${esc(o[0])}</dt><dd>${esc(o[1])}</dd></div>`).join("")}</dl>
        <div class="im-matches">${items.map((it) => `<p class="im-match" id="im-q${it.n}"><span class="im-n">${it.n}</span><span class="im-mq">${esc(it.q)}</span><select class="im-sel" data-q="${it.n}" aria-label="Answer ${it.n}"><option value="">–</option>${g.options.map((o) => `<option value="${esc(o[0])}">${esc(o[0])}</option>`).join("")}</select></p>`).join("")}</div>`;
    } else {
      const ks = key(g);
      body = items.map((it) => `<fieldset class="im-tf" id="im-q${it.n}"><legend><span class="im-n">${it.n}</span>${esc(it.q)}</legend><div class="im-seg">${ks.map((k) => `<label><input type="radio" name="q${it.n}" value="${k}" data-q="${it.n}"><span>${k}</span></label>`).join("")}</div></fieldset>`).join("");
    }
    return `<section class="im-group">${head}${body}</section>`;
  }

  let run = null;
  function paged(sec) {
    const parts = sec === "L" ? B.listening : mod === "academic" ? B.readingAcademic : B.readingGeneral;
    run = { sec, parts, cur: 0, ans: {}, played: {}, t0: Date.now() };
    renderPaged();
    startTimer(SECTIONS[sec].mins, () => submitPaged(true));
    if (sec === "L") waitVoices();
  }
  function renderPaged() {
    const { sec, parts, cur } = run;
    const p = parts[cur];
    const nums = parts.flatMap((pt, pi) => pt.groups.flatMap((g) => itemsOf(g).map((it) => [it.n, pi])));
    const audio = sec === "L" ? `
      <div class="im-audio">
        <button type="button" class="im-play" data-play${run.played[cur] ? " disabled" : ""}><span class="im-play-ico" aria-hidden="true"></span><span data-playtxt>${run.played[cur] === "done" ? "Recording finished" : run.played[cur] ? "Playing…" : `Play ${p.title.toLowerCase()} recording`}</span></button>
        <span class="im-meta">${esc(p.intro)} The recording plays once.</span>
      </div>` : "";
    const passage = sec === "R" ? `<article class="im-passage"><h3>${esc(p.heading)}</h3>${p.text.map((t) => `<p>${esc(t)}</p>`).join("")}</article>` : "";
    app.innerHTML = `
      <div class="im-bar">
        <div><span class="im-kicker">IELTS ${MODULES[mod]} · ${SECTIONS[sec].name}</span><b>${p.title}</b></div>
        <div class="im-timer"><span>Time left</span><b class="im-time"></b></div>
      </div>
      <nav class="im-tabs" aria-label="${sec === "L" ? "Parts" : "Texts"}">${parts.map((pt, i) => `<button type="button" class="${i === cur ? "is-on" : ""}" data-part="${i}">${pt.title}</button>`).join("")}</nav>
      <div class="im-body${sec === "R" ? " im-split" : ""}">
        ${sec === "R" ? `<div class="im-left">${passage}</div>` : ""}
        <div class="im-right">${audio}${p.groups.map(groupHtml).join("")}</div>
      </div>
      <div class="im-foot">
        <div class="im-nav" aria-label="Questions">${nums.map(([n, pi]) => `<button type="button" data-goto="${n}" data-p="${pi}" class="${run.ans[n] !== undefined && run.ans[n] !== "" ? "is-done" : ""}${pi === cur ? " is-here" : ""}">${n}</button>`).join("")}</div>
        <div class="btn-row">
          ${cur > 0 ? '<button type="button" class="btn btn--ghost im-sm" data-prev>Previous</button>' : ""}
          ${cur < parts.length - 1 ? `<button type="button" class="btn im-sm" data-next>Next ${sec === "L" ? "part" : "text"}</button>` : ""}
          <button type="button" class="btn ${cur === parts.length - 1 ? "" : "btn--ghost "}im-sm" data-submit>Submit ${SECTIONS[sec].name.toLowerCase()}</button>
        </div>
      </div>`;
    /* restore answers */
    $$("[data-q]").forEach((el) => {
      const v = run.ans[el.dataset.q];
      if (v === undefined) return;
      if (el.type === "radio") el.checked = el.value === String(v); else el.value = v;
    });
    $$("[data-q]").forEach((el) => el.addEventListener(el.tagName === "INPUT" && el.type !== "radio" ? "input" : "change", () => {
      run.ans[el.dataset.q] = el.value;
      const b = $(`.im-nav [data-goto="${el.dataset.q}"]`); if (b) b.classList.toggle("is-done", el.value !== "");
    }));
    $$("[data-part]").forEach((b) => b.addEventListener("click", () => { run.cur = +b.dataset.part; renderPaged(); top(); }));
    $$("[data-goto]").forEach((b) => b.addEventListener("click", () => {
      const n = b.dataset.goto;
      if (+b.dataset.p !== run.cur) { run.cur = +b.dataset.p; renderPaged(); }
      const t = $(`#im-q${n}`); if (t) { t.scrollIntoView({ behavior: "smooth", block: "center" }); const f = $(`[data-q="${n}"]`, t) || t.querySelector("input,select"); if (f && hover()) f.focus({ preventScroll: true }); }
    }));
    const pv = $("[data-prev]"); if (pv) pv.addEventListener("click", () => { run.cur--; renderPaged(); top(); });
    const nx = $("[data-next]"); if (nx) nx.addEventListener("click", () => { run.cur++; renderPaged(); top(); });
    $("[data-submit]").addEventListener("click", () => {
      const total = nums.length, answered = nums.filter(([n]) => run.ans[n] !== undefined && run.ans[n] !== "").length;
      if (answered < total && !confirm(`You have answered ${answered} of ${total} questions. Submit anyway?`)) return;
      submitPaged(false);
    });
    const play = $("[data-play]");
    if (play) play.addEventListener("click", async () => {
      if (run.played[cur]) return;
      await waitVoices();
      if (!VOICES.length) { note("No English voice found on this device. Try Chrome, Edge or Safari."); return; }
      run.played[cur] = true; play.disabled = true; $("[data-playtxt]").textContent = "Playing…";
      const me = cur;
      say(p.script, () => { run.played[me] = "done"; const t = $("[data-playtxt]"); if (t && run.cur === me) t.textContent = "Recording finished"; }, 0.95);
    });
    const t = $(".im-time"); if (t) t.textContent = mmss(Math.ceil((endAt - Date.now()) / 1000));
  }
  function submitPaged(timeUp) {
    stopTimer(); hush(); busy = false;
    const { sec, parts, ans } = run;
    const review = [], byPart = [];
    let raw = 0;
    parts.forEach((p) => {
      let ok = 0, n = 0;
      p.groups.forEach((g) => itemsOf(g).forEach((it) => {
        const v = ans[it.n], good = correct(g, it, v);
        n++; if (good) { ok++; raw++; }
        review.push({ n: it.n, type: g.type, given: answerText(g, it, v), right: rightText(g, it), ok: good, over: g.type === "gap" && v && overLimit(v, g.limit) });
      }));
      byPart.push([p.title, ok, n]);
    });
    const band = bandFromRaw(sec === "L" ? BANDS.L : BANDS[mod], raw);
    const r = { band, raw, byPart, date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) };
    saveResult(mod, sec, r);
    track("ielts_mock_complete", { module: mod, section: SECTIONS[sec].name, band });
    sectionResult(sec, r, { review, timeUp });
  }

  /* =========================================================
     Writing
     ========================================================= */
  function chartSvg(c) {
    const W = 640, H = 340, L = 46, R = 120, T = 30, Bm = 40, w = W - L - R, h = H - T - Bm;
    const cols = ["#071B3A", "#E50920", "#3D8BFF", "#12B5A6"], dashes = ["", "6 4", "2 4", "10 4 2 4"];
    const x = (i) => L + (i / (c.years.length - 1)) * w, y = (v) => T + h - (v / 100) * h;
    let s = `<svg class="im-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.title)}: ${c.series.map(([n, v]) => `${n} ${v.join(", ")}`).join("; ")}">`;
    s += `<text x="${L}" y="16" class="im-ch-t">${esc(c.title)}</text>`;
    [0, 20, 40, 60, 80, 100].forEach((v) => { s += `<line x1="${L}" x2="${L + w}" y1="${y(v)}" y2="${y(v)}" class="im-ch-grid"/><text x="${L - 8}" y="${y(v) + 4}" class="im-ch-ax" text-anchor="end">${v}</text>`; });
    c.years.forEach((yr, i) => { s += `<text x="${x(i)}" y="${H - 14}" class="im-ch-ax" text-anchor="middle">${yr}</text>`; });
    c.series.forEach(([name, vals], k) => {
      s += `<polyline fill="none" stroke="${cols[k]}" stroke-width="2.2" stroke-dasharray="${dashes[k]}" points="${vals.map((v, i) => `${x(i)},${y(v)}`).join(" ")}"/>`;
      vals.forEach((v, i) => { s += `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="${cols[k]}"/>`; });
      const ly = y(vals[vals.length - 1]) + (k === 0 ? -6 : k === 1 ? 10 : 4);
      s += `<text x="${L + w + 10}" y="${ly}" class="im-ch-lab" fill="${cols[k]}">${esc(name)}</text>`;
    });
    return s + "</svg>";
  }
  function writing() {
    const tasks = mod === "academic" ? B.writingAcademic : B.writingGeneral;
    run = { sec: "W", tasks, cur: 0, text: ["", ""] };
    loadDict();
    renderWriting();
    startTimer(60, () => submitWriting(true));
  }
  function renderWriting() {
    const t = run.tasks[run.cur];
    app.innerHTML = `
      <div class="im-bar">
        <div><span class="im-kicker">IELTS ${MODULES[mod]} · Writing</span><b>Task ${t.task}</b></div>
        <div class="im-timer"><span>Time left</span><b class="im-time"></b></div>
      </div>
      <nav class="im-tabs" aria-label="Tasks">${run.tasks.map((x, i) => `<button type="button" class="${i === run.cur ? "is-on" : ""}" data-task="${i}">Task ${x.task} <small>${wordsIn(run.text[i])} words</small></button>`).join("")}</nav>
      <div class="im-body im-split im-split--w">
        <div class="im-left">
          <p class="im-meta">You should spend about ${t.mins} minutes on this task. Write at least ${t.min} words.</p>
          <div class="im-prompt"><p>${esc(t.prompt)}</p></div>
          ${t.chart ? chartSvg(t.chart) : ""}
        </div>
        <div class="im-right">
          <label class="im-label" for="im-write">Your answer</label>
          <textarea id="im-write" class="im-input im-write" spellcheck="false" autocorrect="off" autocapitalize="sentences" autocomplete="off">${esc(run.text[run.cur])}</textarea>
          <p class="im-wc"><b>${wordsIn(run.text[run.cur])}</b> words · at least ${t.min}</p>
        </div>
      </div>
      <div class="im-foot"><div></div><div class="btn-row">
        ${run.cur === 0 ? '<button type="button" class="btn im-sm" data-next>Go to Task 2</button>' : '<button type="button" class="btn btn--ghost im-sm" data-prev>Back to Task 1</button>'}
        <button type="button" class="btn ${run.cur === 1 ? "" : "btn--ghost "}im-sm" data-submit>Submit writing</button>
      </div></div>`;
    const box = $("#im-write");
    box.addEventListener("input", () => {
      run.text[run.cur] = box.value;
      const n = wordsIn(box.value);
      $(".im-wc b").textContent = n; $(".im-wc").classList.toggle("is-ok", n >= t.min);
      $(`[data-task="${run.cur}"] small`).textContent = `${n} words`;
    });
    if (hover()) box.focus({ preventScroll: true });
    $$("[data-task]").forEach((b) => b.addEventListener("click", () => { run.cur = +b.dataset.task; renderWriting(); }));
    const nx = $("[data-next]"); if (nx) nx.addEventListener("click", () => { run.cur = 1; renderWriting(); top(); });
    const pv = $("[data-prev]"); if (pv) pv.addEventListener("click", () => { run.cur = 0; renderWriting(); top(); });
    $("[data-submit]").addEventListener("click", () => {
      const short = run.tasks.filter((x, i) => wordsIn(run.text[i]) < x.min);
      if (short.length && !confirm(`${short.map((x) => `Task ${x.task}`).join(" and ")} ${short.length > 1 ? "are" : "is"} under the word limit. Submit anyway?`)) return;
      submitWriting(false);
    });
    const tm = $(".im-time"); if (tm) tm.textContent = mmss(Math.ceil((endAt - Date.now()) / 1000));
  }
  async function submitWriting(timeUp) {
    stopTimer(); busy = false;
    app.innerHTML = '<div class="im-pad"><p class="im-desc">Marking your writing…</p></div>';
    await Promise.race([loadDict(), new Promise((r) => setTimeout(r, 3000))]);
    const tasks = run.tasks.map((t, i) => {
      const text = run.text[i], n = wordsIn(text);
      const f = SC.analyse(text, { target: t.min, prompt: t.prompt, keys: t.keys, dict: DICT });
      let band = n < 20 ? (n ? 2 : 0) : bandFromTheta(f.theta);
      const tips = [];
      if (n && n < t.min) { band -= n < t.min * 0.66 ? 1 : 0.5; tips.push(`Write at least ${t.min} words: answers under the limit lose marks for task achievement.`); }
      const low = text.toLowerCase();
      if (t.chart) {
        if (!/\d/.test(text)) { band -= 0.5; tips.push("Include figures from the chart to support your description."); }
        if (!/\b(overall|in general|generally|to sum up|in summary)\b/.test(low)) { band -= 0.5; tips.push("Write a clear overview of the main trends (for example, begin a paragraph with \"Overall,\")."); }
        if (/\b(i think|in my opinion|i believe)\b/.test(low)) tips.push("Task 1 is a report: describe the data without giving your opinion.");
      }
      if (t.letter) {
        if (!/^\s*dear\b/i.test(text)) { band -= 0.5; tips.push("Start the letter with \"Dear Sir or Madam,\"."); }
        if (!/\b(yours (faithfully|sincerely)|kind regards|best regards|regards|best wishes)\b/.test(low)) { band -= 0.5; tips.push("End the letter with a suitable sign-off, such as \"Yours faithfully,\" and your name."); }
        if (n >= 50 && !/\b(could you|would you|please|i would be grateful|i would appreciate)\b/.test(low)) tips.push("Say clearly what you want the hotel to do (for example, \"I would be grateful if you could…\").");
      }
      if (t.task === 2 && n >= 50 && !/\b(in my (opinion|view)|i (strongly )?(believe|think|agree|disagree|feel)|personally|from my perspective)\b/.test(low)) { band -= 0.5; tips.push("Give your own opinion clearly, in the introduction and the conclusion."); }
      if (t.task === 2 && n >= 80 && (text.match(/\n\s*\n|\n/g) || []).length < 2) tips.push("Organise your essay into paragraphs: an introduction, two or three body paragraphs and a conclusion.");
      (f.tips || []).forEach((k) => { const m = { spelling: "Check spelling carefully; several words look misspelled.", linking: "Use a wider range of linking words (however, whereas, as a result, in contrast).", vocab: "Use more precise, less common vocabulary instead of general words.", sentences: "Use more complex sentences (relative clauses, conditionals, linking).", grammar: "Show a wider range of grammar: passives, conditionals and relative clauses.", topic: "Make sure you answer the question that was asked." }[k]; if (m && !tips.includes(m)) tips.push(m); });
      band = Math.max(0, Math.min(9, half(band)));
      return { task: t.task, words: n, min: t.min, band, tips: tips.slice(0, 5), text };
    });
    const band = Math.max(0, half((tasks[0].band + 2 * tasks[1].band) / 3));
    const r = { band, tasks: tasks.map((t) => ({ task: t.task, words: t.words, band: t.band })), date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) };
    saveResult(mod, "W", r);
    track("ielts_mock_complete", { module: mod, section: "Writing", band });
    sectionResult("W", r, { tasks, timeUp });
  }

  /* =========================================================
     Speaking: examiner voice, then the student answers
     ========================================================= */
  function speaking() {
    const S = B.speaking;
    const steps = [];
    steps.push({ part: 1, say: "Good morning. My name is Sarah, and I'm your examiner today. In this first part, I'd like to ask you some questions about yourself.", q: null });
    S.part1.forEach((q) => steps.push({ part: 1, say: q, q, max: 30 }));
    steps.push({ part: 2, card: true });
    S.part3.forEach((q, i) => steps.push({ part: 3, say: (i === 0 ? "Thank you. We've been talking about a skill you learned. Now I'd like to discuss some more general questions related to this. " : "") + q, q, max: 45 }));
    run = { sec: "S", steps, i: 0, answers: [], secs: 0 };
    waitVoices().then(() => sStep());
  }
  function sFrame(part, inner) {
    app.innerHTML = `
      <div class="im-bar">
        <div><span class="im-kicker">IELTS ${MODULES[mod]} · Speaking</span><b>Part ${part}</b></div>
        <div class="im-timer"><span data-tlabel>Answer time</span><b class="im-time">–</b></div>
      </div>
      <nav class="im-tabs im-tabs--static">${[1, 2, 3].map((p) => `<span class="${p === part ? "is-on" : p < part ? "is-past" : ""}">Part ${p}</span>`).join("")}</nav>
      <div class="im-pad im-speak">${inner}</div>`;
  }
  let sTimer = null;
  function countdown(secs, label, done) {
    clearInterval(sTimer);
    const end = Date.now() + secs * 1000;
    const lab = $("[data-tlabel]"); if (lab) lab.textContent = label;
    const tickS = () => { const s = Math.ceil((end - Date.now()) / 1000); const el = $(".im-time"); if (el) { el.textContent = mmss(s); el.classList.toggle("is-low", s <= 10); } if (s <= 0) { clearInterval(sTimer); done(); } };
    sTimer = setInterval(tickS, 250); tickS();
  }
  function sStep() {
    const st = run.steps[run.i];
    if (!st) { sFinish(); return; }
    if (st.card) { sCard(); return; }
    sFrame(st.part, `
      <p class="im-examiner"><span>Examiner</span>${st.q ? esc(st.q) : esc(st.say)}</p>
      <div class="im-mic"><button type="button" class="im-micbtn" data-rec disabled><span class="im-mic-dot"></span><span data-rectxt>Listen to the examiner…</span></button><p class="im-heard" aria-live="polite"></p></div>`);
    const go = () => {
      if (!st.q) { run.i++; sStep(); return; }
      sRecord(st.max, (r) => { run.answers.push({ part: st.part, q: st.q, text: r.text, secs: r.ms / 1000 }); run.i++; sStep(); });
    };
    say(st.say, go, 0.95);
  }
  function sRecord(max, done) {
    const btn = $("[data-rec]"), txt = $("[data-rectxt]"), heard = $(".im-heard");
    btn.disabled = false; btn.classList.add("is-on"); txt.textContent = "Recording · tap when you have finished";
    let h = null, ended = false;
    const finish = async () => { if (ended) return; ended = true; clearInterval(sTimer); btn.disabled = true; txt.textContent = "Saving…"; const r = h ? await h.stop() : { text: "", ms: 0 }; done(r); };
    h = hear(max * 1000 + 1500, (t) => { heard.textContent = `Speech detected · ${wordsIn(t)} words`; }, () => { heard.textContent = "The microphone isn't available. Allow it in your browser settings."; });
    countdown(max, "Answer time", finish);
    btn.onclick = finish;
  }
  function sCard() {
    const c = B.speaking.part2;
    sFrame(2, `
      <p class="im-examiner"><span>Examiner</span>Now I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. You have one minute to prepare. You can make notes.</p>
      <div class="im-card"><p><b>${esc(c.topic)}</b></p><p>You should say:</p><ul>${c.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
      <label class="im-label" for="im-notes">Notes (not marked)</label>
      <textarea id="im-notes" class="im-input" rows="3" spellcheck="false"></textarea>
      <div class="im-mic"><button type="button" class="im-micbtn" data-rec disabled><span class="im-mic-dot"></span><span data-rectxt>Preparation time</span></button><p class="im-heard" aria-live="polite"></p></div>
      <p class="im-meta"><button type="button" class="lt-link" data-ready>I'm ready to start speaking</button></p>`);
    say("Now I'm going to give you a topic, and I'd like you to talk about it for one to two minutes. You have one minute to prepare.", null, 0.95);
    const talk = () => {
      clearInterval(sTimer);
      const rd = $("[data-ready]"); if (rd) rd.parentElement.remove();
      say("All right? Remember, you have one to two minutes for this. Please start speaking now.", () => {
        sRecord(120, (r) => { run.answers.push({ part: 2, q: c.topic, text: r.text, secs: r.ms / 1000 }); run.i++; sStep(); });
      }, 0.95);
    };
    countdown(60, "Preparation", talk);
    $("[data-ready]").addEventListener("click", talk);
  }
  async function sFinish() {
    clearInterval(sTimer); hush(); busy = false;
    sFrame(3, '<p class="im-desc">Thank you. That is the end of the speaking test. Marking…</p>');
    say("Thank you. That is the end of the speaking test.", null, 0.95);
    await Promise.race([loadDict(), new Promise((r) => setTimeout(r, 3000))]);
    const all = run.answers.map((a) => a.text).join(" ");
    const secs = run.answers.reduce((s, a) => s + a.secs, 0);
    const p2 = run.answers.find((a) => a.part === 2) || { text: "", secs: 0 };
    const n = wordsIn(all);
    const f = SC.analyse(all, { target: 420, prompt: run.answers.map((a) => a.q).join(" "), keys: B.speaking.keys, dict: DICT, spoken: true, secs: Math.max(30, secs) });
    let band = n < 15 ? (n ? 2 : 0) : bandFromTheta(f.theta);
    const tips = [];
    const short = run.answers.filter((a) => a.part !== 2 && wordsIn(a.text) < 12).length;
    if (short >= 3) { band -= 0.5; tips.push("Extend your answers in Parts 1 and 3: give a reason and an example, not just one sentence."); }
    if (wordsIn(p2.text) < 120) { band -= 0.5; tips.push("In Part 2, keep talking for close to two minutes. Use the points on the card to plan four short sections."); }
    (f.tips || []).forEach((k) => { const m = { fluency: "Work on fluency: speak continuously without long pauses (practise one-minute talks on everyday topics).", linking: "Use linking phrases (on the other hand, as a result, for example) to connect ideas.", vocab: "Use more precise and less common vocabulary, including some idiomatic language.", grammar: "Use a range of structures: conditionals, relative clauses and different tenses.", "speak-longer": "Give longer, developed answers." }[k]; if (m && !tips.includes(m)) tips.push(m); });
    band = Math.max(0, Math.min(9, half(band)));
    const r = { band, words: n, wpm: f.wpm && f.wpm >= 40 && f.wpm <= 250 ? Math.round(f.wpm) : 0, date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) };
    saveResult(mod, "S", r);
    track("ielts_mock_complete", { module: mod, section: "Speaking", band });
    sectionResult("S", r, { answers: run.answers, tips: tips.slice(0, 5), heardNothing: n === 0 });
  }

  /* =========================================================
     Results
     ========================================================= */
  function sectionResult(sec, r, extra) {
    const s = SECTIONS[sec];
    let detail = "";
    if (sec === "L" || sec === "R") {
      detail = `
        <table class="im-tbl"><thead><tr><th scope="col">${sec === "L" ? "Part" : "Text"}</th><th scope="col" class="num">Correct</th></tr></thead>
          <tbody>${r.byPart.map(([t, ok, n]) => `<tr><th scope="row">${t}</th><td class="num">${ok} / ${n}</td></tr>`).join("")}</tbody></table>
        <h3 class="im-h3">Answer review</h3>
        <div class="im-review-wrap"><table class="im-tbl im-review"><thead><tr><th scope="col" class="num">Q</th><th scope="col">Your answer</th><th scope="col">Correct answer</th><th scope="col"><span class="im-sr">Result</span></th></tr></thead>
          <tbody>${extra.review.map((x) => `<tr class="${x.ok ? "is-ok" : "is-no"}"><td class="num">${x.n}</td><td>${x.given ? esc(x.given) : '<span class="im-muted">No answer</span>'}${x.over ? ' <span class="im-muted">(over word limit)</span>' : ""}</td><td>${esc(x.right)}</td><td class="num">${x.ok ? "✓" : "✗"}</td></tr>`).join("")}</tbody></table></div>`;
    } else if (sec === "W") {
      detail = extra.tasks.map((t) => `
        <section class="im-sec">
          <h3 class="im-h3">Task ${t.task} · estimated band ${fmtBand(t.band)}</h3>
          <p class="im-meta">${t.words} words (minimum ${t.min}). ${t.task === 2 ? "Task 2 counts twice as much as Task 1." : ""}</p>
          ${t.tips.length ? `<ul class="im-list">${t.tips.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : '<p class="im-meta">No major issues found by the automatic check.</p>'}
          <details class="im-details"><summary>Show your answer</summary><p class="im-answer">${esc(t.text) || "<i>No answer</i>"}</p></details>
        </section>`).join("");
    } else {
      detail = `
        ${extra.heardNothing ? '<p class="im-warn">No speech was detected, so this band is not meaningful. Check your microphone and try again.</p>' : ""}
        <table class="im-tbl im-tbl--facts"><tbody><tr><th scope="row">Words spoken</th><td>${r.words}</td></tr><tr><th scope="row">Speaking rate</th><td>${r.wpm ? `about ${r.wpm} words per minute` : "–"}</td></tr></tbody></table>
        ${extra.tips.length ? `<h3 class="im-h3">To improve</h3><ul class="im-list">${extra.tips.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
        <details class="im-details"><summary>Show what we heard</summary>${extra.answers.map((a) => `<p class="im-answer"><b>Part ${a.part}: ${esc(a.q)}</b><br>${esc(a.text) || "<i>Nothing heard</i>"}</p>`).join("")}</details>`;
    }
    const est = sec === "W" || sec === "S";
    app.innerHTML = `
      <div class="im-pad">
        <p class="im-kicker">IELTS ${MODULES[mod]} · ${s.name} result</p>
        <div class="im-stats">
          <div class="im-stat"><span>${est ? "Estimated band" : "Band score"}</span><b>${fmtBand(r.band)}</b><small>${sec === "L" || sec === "R" ? `${r.raw} of 40 correct` : sec === "W" ? `Task 1: ${fmtBand(r.tasks[0].band)} · Task 2: ${fmtBand(r.tasks[1].band)}` : "Fluency, vocabulary, grammar"}</small></div>
          <div class="im-stat"><span>Section</span><b class="im-stat-txt">${s.name}</b><small>${extra.timeUp ? "Time ran out" : r.date}</small></div>
        </div>
        ${detail}
        <p class="im-note">${sec === "L" || sec === "R" ? "Bands use the published IELTS conversion tables; in the real test, the exact number of marks for each band varies slightly between versions." : "This is an automatic estimate from length, task requirements, range of vocabulary, accuracy, linking and grammar. It is not how an IELTS examiner marks, so treat it as a guide; a teacher can mark your work in our IELTS Preparation course."}</p>
        <div class="btn-row im-row">
          ${fullRun ? `<button type="button" class="btn" data-continue>${sec === "S" ? "See overall result" : `Continue to ${SECTIONS[ORDER[ORDER.indexOf(sec) + 1]].name}`} ${arrow}</button>` : '<button type="button" class="btn" data-home>Back to the test menu</button>'}
          <a class="btn btn--ghost" href="programmes#ielts">IELTS Preparation course</a>
        </div>
      </div>`;
    const c = $("[data-continue]"); if (c) c.addEventListener("click", () => nextInRun(sec));
    const h = $("[data-home]"); if (h) h.addEventListener("click", home);
    top();
  }

  function summary() {
    busy = false; stopTimer(); hush();
    const res = results()[mod];
    const have = ORDER.filter((k) => res[k]);
    const overall = have.length === 4 ? overallBand(ORDER.map((k) => res[k].band)) : null;
    app.innerHTML = `
      <div class="im-pad">
        <p class="im-kicker">IELTS ${MODULES[mod]} · Practice test results</p>
        <div class="im-stats">
          <div class="im-stat im-stat--main"><span>Overall band</span><b>${overall !== null ? fmtBand(overall) : "–"}</b><small>${overall !== null ? "Average of the four sections" : `${have.length} of 4 sections done`}</small></div>
          ${ORDER.map((k) => `<div class="im-stat"><span>${SECTIONS[k].name}${k === "W" || k === "S" ? " (est.)" : ""}</span><b>${res[k] ? fmtBand(res[k].band) : "–"}</b><small>${res[k] ? (res[k].raw !== undefined ? `${res[k].raw}/40` : res[k].date) : "Not taken"}</small></div>`).join("")}
        </div>
        <p class="im-note">Listening and Reading bands use the published IELTS conversion tables. Writing and Speaking are automatic estimates. This is a practice result, not an IELTS score.</p>
        <div class="btn-row im-row">
          <button type="button" class="btn" data-home>Back to the test menu</button>
          <a class="btn btn--ghost" href="contact?programme=IELTS%20Preparation&message=${encodeURIComponent(`Hi! I took the IELTS ${MODULES[mod]} practice test on your website${overall !== null ? ` and got an overall band of ${fmtBand(overall)}` : ""} (${ORDER.filter((k) => res[k]).map((k) => `${SECTIONS[k].name} ${fmtBand(res[k].band)}`).join(", ")}). I'd like help preparing for IELTS.`)}#enquire">Ask about IELTS preparation</a>
        </div>
      </div>`;
    $("[data-home]").addEventListener("click", home);
    fullRun = null;
    top();
  }

  home();
})();
