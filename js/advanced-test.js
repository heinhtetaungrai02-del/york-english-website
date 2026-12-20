/* =========================================================
   YORK ENGLISH — Advanced English test (advanced-test.html)

   A 4-skill test in about 30 minutes, in the style of online English tests:
     Reading   Read and select · Read and complete (x2) · Interactive reading
     Listening Listen and type (x6) · Interactive listening (x2)
     Writing   Read, then write · Writing sample
     Speaking  Read aloud (x3) · Speak about a topic
   It adapts: each task is chosen to match the level shown so far.

   - Questions: js/advanced-test-bank.js. Marking: js/advanced-test-score.js.
   - Listening uses the browser's own voice (speechSynthesis).
   - Speaking uses the browser's speech-to-text (SpeechRecognition). In Chrome
     that's Google's speech service and in Safari Apple's, so the privacy
     notice says so and students can skip speaking.
   - Nothing is sent to YORK ENGLISH. The result is saved on the device only
     if the student ticks "save my result".
   ========================================================= */
(function () {
  const app = document.getElementById("at-app");
  const BANK = window.YORK_ADV_BANK, SC = window.YORK_ADV_SCORE;
  if (!app || !BANK || !SC) return;

  const LEVELS = [
    { code: "A1", name: "Beginner", can: "You can understand and use simple everyday phrases." },
    { code: "A2", name: "Elementary", can: "You can talk about familiar things and understand short, simple messages." },
    { code: "B1", name: "Intermediate", can: "You can handle most everyday situations, describe experiences and plans, and follow clear texts and talks on familiar topics." },
    { code: "B2", name: "Upper intermediate", can: "You can understand the main ideas of complex texts and talks, write clear detailed answers and speak fluently enough to discuss most topics." },
    { code: "C1", name: "Advanced", can: "You can understand long, demanding texts and talks, including what's implied, and express yourself fluently and flexibly for study and work." },
    { code: "C2", name: "Proficient", can: "You can understand almost everything you read or hear and express yourself precisely, even on complex subjects. That's top-level English!" }
  ];
  const SKILLS = { r: "Reading", l: "Listening", w: "Writing", s: "Speaking" };
  const STORE = "york-advanced-test-v1";
  const MAX_WARNINGS = 2;
  const START = { b1: -0.5, b2: 0.5, c1: 1.5, "": 0.2 };
  const TIME = { select: 75, complete: 150, reading: 240, listenType: 50, listening: 150, writeShort: 180, writeEssay: 330, readAloud: 25, prep: 30, speak: 90 };

  /* ---------- Helpers ---------- */
  const $ = (s, el = app) => el.querySelector(s);
  const $$ = (s, el = app) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const mmss = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
  const track = (n, p) => window.yorkTrack && window.yorkTrack(n, p);
  const arrow = window.YORK_ARROW || "";
  const stage = $(".lt-stage");
  const hover = () => window.matchMedia("(hover: hover)").matches;
  const wordsIn = (t) => (String(t).match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || []).length;
  function readSaved() { try { return JSON.parse(localStorage.getItem(STORE)); } catch (e) { return null; } }
  const deleteSaved = () => { try { localStorage.removeItem(STORE); } catch (e) { /* ignore */ } };

  /* ---------- Word list (spelling and less common words), loaded once ---------- */
  let DICT = null, dictLoading = null;
  function loadDict() {
    if (DICT || dictLoading) return dictLoading;
    dictLoading = fetch("assets/data/en-words.txt", { cache: "force-cache" })
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((t) => { const m = new Map(); t.split("\n").forEach((w, i) => { if (w) m.set(w, i + 1); }); DICT = m; })
      .catch(() => { DICT = null; });
    return dictLoading;
  }

  /* ---------- Voices (listening) ---------- */
  const canSpeak = "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function";
  let VOICES = [];
  function pickVoices() {
    if (!canSpeak) return [];
    const all = window.speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang) || /^en$/i.test(v.lang));
    const rank = (v) => (/^en[-_]GB/i.test(v.lang) ? 0 : /^en[-_](US|AU|IE|NZ|CA)/i.test(v.lang) ? 1 : 2) + (v.localService ? 0 : 0.5) + (/novelty|whisper|bad news|bells|boing|bubbles|cellos|zarvox|trinoids|albert|jester|organ|superstar|wobble|hysterical|deranged/i.test(v.name) ? 10 : 0);
    VOICES = all.sort((a, b) => rank(a) - rank(b)).filter((v) => rank(v) < 10);
    return VOICES;
  }
  if (canSpeak) { pickVoices(); window.speechSynthesis.addEventListener && window.speechSynthesis.addEventListener("voiceschanged", pickVoices); }
  const waitVoices = () => new Promise((res) => {
    if (!canSpeak) return res([]);
    if (pickVoices().length) return res(VOICES);
    let n = 0;
    const t = setInterval(() => { if (pickVoices().length || ++n > 15) { clearInterval(t); res(VOICES); } }, 150);
  });
  /* Speaks lines one at a time (long texts stop halfway in some browsers).
     Lines starting "A:" / "B:" use two different voices when there are two. */
  function say(lines, opts) {
    const o = Object.assign({ rate: 1, onEnd: null }, opts);
    window.speechSynthesis.cancel();
    const a = VOICES[0], b = VOICES.find((v) => v !== a && v.lang.slice(0, 2) === "en" && v.name.split(" ")[0] !== a.name.split(" ")[0]) || VOICES[1] || a;
    const list = (Array.isArray(lines) ? lines : [lines]).filter(Boolean);
    let left = list.length;
    let finished = false;
    const done = () => { if (finished) return; finished = true; if (o.onEnd) o.onEnd(); };
    list.forEach((line) => {
      const m = /^([AB]):\s*/.exec(line);
      const u = new SpeechSynthesisUtterance(m ? line.slice(m[0].length) : line);
      const v = m && m[1] === "B" ? b : a;
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-GB";
      u.rate = o.rate;
      u.pitch = m && m[1] === "B" && b === a ? 1.25 : 1;
      u.onend = u.onerror = () => { if (--left <= 0) done(); };
      window.speechSynthesis.speak(u);
    });
    /* safety net: some browsers never fire onend */
    const words = list.join(" ").split(/\s+/).length;
    setTimeout(done, (words / (2.3 * o.rate)) * 1000 + 4000);
  }
  const stopSaying = () => { if (canSpeak) window.speechSynthesis.cancel(); };

  /* ---------- Speech to text (speaking) ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let micOn = false; /* while the microphone is on, a "lost focus" from the browser's own mic pop-up doesn't count as leaving */
  function hear(opts) {
    const o = Object.assign({ maxMs: 15000, onText: null, onError: null }, opts);
    const rec = new SR();
    rec.lang = "en-GB"; rec.continuous = true; rec.interimResults = true; rec.maxAlternatives = 1;
    const parts = [];
    let session = "", stopped = false, resolveStop = null, t0 = Date.now(), firstAt = 0;
    const text = () => parts.concat(session ? [session] : []).join(" ").replace(/\s+/g, " ").trim();
    rec.onresult = (e) => {
      session = Array.from(e.results).map((r) => r[0].transcript).join(" ");
      if (!firstAt && session.trim()) firstAt = Date.now();
      if (o.onText) o.onText(text());
    };
    rec.onerror = (e) => { if (e.error === "not-allowed" || e.error === "service-not-allowed" || e.error === "audio-capture") { stopped = true; if (o.onError) o.onError(e.error); } };
    rec.onend = () => {
      if (session) { parts.push(session); session = ""; }
      if (!stopped && Date.now() - t0 < o.maxMs) { try { rec.start(); return; } catch (err) { /* fall through */ } }
      micOn = false;
      if (resolveStop) resolveStop({ text: text(), ms: Date.now() - t0, firstAt: firstAt ? firstAt - t0 : 0 });
    };
    micOn = true;
    try { rec.start(); } catch (err) { micOn = false; if (o.onError) o.onError("start"); }
    const timer = setTimeout(() => ctl.stop(), o.maxMs);
    const ctl = {
      stop() {
        clearTimeout(timer);
        return new Promise((res) => {
          if (!micOn) { res({ text: text(), ms: Date.now() - t0, firstAt: firstAt ? firstAt - t0 : 0 }); return; }
          resolveStop = res; stopped = true;
          try { rec.stop(); } catch (err) { micOn = false; res({ text: text(), ms: Date.now() - t0 }); }
          setTimeout(() => { if (resolveStop === res && micOn) { micOn = false; try { rec.abort(); } catch (e2) { /* ignore */ } res({ text: text(), ms: Date.now() - t0, firstAt: firstAt ? firstAt - t0 : 0 }); } }, 2500);
        });
      },
      text
    };
    return ctl;
  }

  /* ---------- Fair-test protections (as in the quick level test) ---------- */
  const EFFORT = "Just do your real best. There's no pass or fail, and we'll help you find your path from wherever you are.";
  const testing = () => app.classList.contains("is-testing");
  let shieldTimer = null;
  function showShield(title, msg) {
    $(".lt-shield b").textContent = title;
    $(".lt-shield p").textContent = msg;
    app.classList.add("is-shielded");
    clearTimeout(shieldTimer);
    stopSaying();
    if (hover()) $(".lt-shield button").focus({ preventScroll: true });
  }
  const hideShield = () => { clearTimeout(shieldTimer); app.classList.remove("is-shielded"); };
  ["copy", "cut", "paste", "drop", "contextmenu", "dragstart"].forEach((ev) =>
    app.addEventListener(ev, (e) => {
      if (!testing()) return;
      if ((ev === "copy" || ev === "cut" || ev === "contextmenu" || ev === "dragstart") && e.target.closest("textarea, input")) return;
      e.preventDefault();
      if (ev === "paste" || ev === "drop") flash("Pasting is switched off during the test. Please type your answer.");
    }));
  app.addEventListener("selectstart", (e) => { if (testing() && !e.target.closest("textarea, input")) e.preventDefault(); });
  document.addEventListener("keydown", (e) => {
    const k = (e.key || "").toLowerCase();
    const shot = k === "printscreen" || (e.metaKey && e.shiftKey && ["3", "4", "5", "s"].includes(k)) || ((e.ctrlKey || e.metaKey) && !e.shiftKey && (k === "p" || k === "s"));
    if (shot && testing()) { if (k !== "printscreen") e.preventDefault(); strike("shot"); }
  });
  document.addEventListener("keyup", (e) => {
    if ((e.key || "").toLowerCase() === "printscreen" && testing()) { strike("shot"); try { navigator.clipboard && navigator.clipboard.writeText(""); } catch (err) { /* ignore */ } }
  });
  window.addEventListener("beforeprint", () => { if (testing()) app.classList.add("is-shielded"); });
  window.addEventListener("afterprint", hideShield);

  let state = null;
  function strike(kind) {
    if (!state || state.done || state.paused) return;
    state.paused = true;
    state.away += 1;
    if (state.away > MAX_WARNINGS) { cancel(); return; }
    const left = MAX_WARNINGS - state.away;
    const count = left ? ` This is warning ${state.away} of ${MAX_WARNINGS}.` : " This is your last warning: next time, the test will be cancelled.";
    if (kind === "shot") showShield("Hey, no screenshots during the test!", EFFORT + count);
    else showShield("Test paused", "Please do it with your real effort: no help, no searching and no translators. We'll help you find your path! The timer's still running." + count);
  }
  window.addEventListener("blur", () => { if (!micOn) strike("away"); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) strike("away"); });
  $(".lt-shield button").addEventListener("click", () => { if (state) state.paused = false; hideShield(); });

  function flash(msg) {
    let n = $(".at-flash");
    if (!n) { n = document.createElement("p"); n.className = "at-flash"; n.setAttribute("role", "status"); app.appendChild(n); }
    n.textContent = msg;
    n.classList.add("is-on");
    clearTimeout(n._t);
    n._t = setTimeout(() => n.classList.remove("is-on"), 2600);
  }

  /* =========================================================
     Screens before the test: rules + privacy, about you, sound and mic check
     If you change what the test collects or sends, update the notice below
     AND the "Advanced English test" section of privacy.html.
     ========================================================= */
  let prefs = { save: false };
  function intro() {
    const saved = readSaved();
    app.classList.remove("is-testing");
    app.style.removeProperty("--sk");
    app.style.removeProperty("--lt-wm");
    stage.innerHTML = `
      <div class="lt-intro">
        <p class="at-kicker">Step 1 of 3 · Before you start</p>
        <h2 class="at-title">Advanced English Test</h2>
        <p class="at-desc">A test of reading, listening, writing and speaking in about 30 minutes. Each task is chosen to match your level as you go.</p>
        <table class="at-tbl at-overview">
          <thead><tr><th scope="col">Part</th><th scope="col">Tasks</th><th scope="col" class="num">Time</th></tr></thead>
          <tbody>
            ${SECTIONS.map((x) => `<tr><th scope="row"><i class="at-dot" style="--c:${COLOR[x.key]}"></i>${x.name}</th><td>${Array.from(new Set(x.steps)).map((k) => { const c = x.steps.filter((y) => y === k).length; return TASK_NAMES[k] + (c > 1 ? ` (${c})` : ""); }).join(", ")}</td><td class="num">${x.mins} min</td></tr>`).join("")}
          </tbody>
        </table>
        <dl class="at-def">
          <div><dt>Overall result</dt><dd>CEFR level (A1–C2) and York score (10–160)</dd></div>
          <div><dt>For each skill</dt><dd>York score, CEFR level, estimated IELTS band and TOEFL iBT score</dd></div>
        </dl>

        <section class="lt-box at-box--need" aria-labelledby="at-need-title">
          <h3 id="at-need-title">You'll need</h3>
          <ul>
            <li><b>About 30 minutes</b> in a quiet place, in one go.</li>
            <li><b>Sound</b> for the listening part (headphones are best).</li>
            <li><b>A microphone</b> for the speaking part. No microphone? You can skip speaking and still get a result for the other 3 skills.</li>
            <li><b>Chrome, Edge or Safari</b> works best. A computer or a phone is fine.</li>
          </ul>
        </section>

        <section class="lt-box lt-box--rules" aria-labelledby="at-rules-title">
          <h3 id="at-rules-title">Test rules</h3>
          <ol>
            <li><b>Do it on your own.</b> No help from friends, family or teachers.</li>
            <li><b>No dictionaries, translators, AI or searching.</b> We want <i>your</i> level.</li>
            <li><b>Each task has its own timer.</b> When it runs out, your answer is saved and the test moves on. The timer keeps running if you leave the page.</li>
            <li><b>Two warnings, then it's cancelled.</b> Leaving the test page or trying to take a screenshot gives you a warning. After 2 warnings, the next one cancels the test. Tip: turn on Do Not Disturb.</li>
            <li><b>Type your own answers.</b> Pasting is switched off.</li>
            <li><b>No going back.</b> The tasks change as you go: they get harder when you're doing well.</li>
            <li><b>For YORK ENGLISH only.</b> It helps us place you in the right class. It isn't an official qualification, and the score is not a score from any other test.</li>
          </ol>
        </section>

        <section class="lt-box lt-box--privacy" aria-labelledby="at-privacy-title">
          <h3 id="at-privacy-title">Your privacy</h3>
          <p class="lt-box-lead"><b>Your test is marked on your device.</b> No account, email or phone number, and nothing you type or say is sent to YORK ENGLISH.</p>
          <ul>
            <li><b>Your name</b> is only used to show your result and score report. A nickname is fine.</li>
            <li><b>Reading, listening and writing</b> are marked inside your browser and are gone when you close the page.</li>
            <li><b>Speaking:</b> your browser turns what you say into text so it can be marked. In Chrome and Edge this is done by Google's or Microsoft's speech service, and in Safari by Apple's, so your voice is sent to them for this. We never receive your voice, and nothing is recorded or saved. Don't want this? Choose "Skip speaking" in the next step.</li>
            <li><b>Listening</b> uses your device's built-in voices to read the questions aloud.</li>
            <li><b>Your result</b> is only saved on this device if you choose to below, and you can delete it any time.</li>
            <li><b>We only see your result if you send it to us</b> with "Book a level check", which opens our contact form for you to check first.</li>
            <li><b>Website statistics:</b> only if you accepted cookies, Google Analytics counts that a test was started or finished and the level reached. Never your name or answers.</li>
            <li><b>Under 18?</b> Please ask a parent or guardian to read this with you.</li>
          </ul>
          <p class="lt-small">Read more in our <a href="privacy#advanced-test">privacy policy</a>.</p>
        </section>

        <form class="lt-agree" novalidate>
          <label class="check"><input type="checkbox" name="rules"><span>I'll follow the test rules.</span></label>
          <label class="check"><input type="checkbox" name="privacy"><span>I've read how my privacy is protected.</span></label>
          <label class="check lt-optional"><input type="checkbox" name="save"><span><b>Optional:</b> save my result on this device so I can see it later. <i>Leave this off on a shared or school computer.</i></span></label>
          <p class="err" aria-live="polite"></p>
          <button class="btn" type="submit">Continue ${arrow}</button>
        </form>
        ${saved ? `<p class="lt-last">A result is saved on this device: <b>${esc(saved.level)}</b> (score ${esc(saved.score)}) on ${esc(saved.date)}. <button type="button" class="lt-link" data-show-last>See it</button> · <button type="button" class="lt-link" data-delete-last>Delete it</button></p>` : ""}
        <p class="lt-last">Just want a quick check of grammar, vocabulary and reading? Try the <a href="level-test">6-minute level test</a>.</p>
      </div>`;
    const form = $(".lt-agree");
    form.elements.save.checked = prefs.save;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const err = $(".err", form);
      if (!form.elements.rules.checked || !form.elements.privacy.checked) {
        err.textContent = "Please tick both boxes to continue.";
        (form.elements.rules.checked ? form.elements.privacy : form.elements.rules).focus();
        return;
      }
      prefs = { save: form.elements.save.checked };
      loadDict();
      aboutYou();
    });
    const last = $("[data-show-last]");
    if (last) last.addEventListener("click", () => results(saved));
    const del = $("[data-delete-last]");
    if (del) del.addEventListener("click", () => { deleteSaved(); del.closest(".lt-last").textContent = "Done. Your saved result has been deleted from this device."; });
  }

  function aboutYou() {
    stage.innerHTML = `
      <div class="lt-intro">
        <p class="at-kicker">Step 2 of 3</p>
        <h2 class="at-title">About you</h2>
        <p class="at-desc">Used to show your result and suggest suitable classes. It stays on your device.</p>
        <form class="lt-form" novalidate>
          <div class="field"><label for="at-name">Your name or nickname (shown on your result) <span class="req">*</span></label>
            <input id="at-name" name="name" type="text" maxlength="40" autocomplete="off" placeholder="e.g. Aung Min" required><span class="err" aria-live="polite"></span></div>
          <div class="form-row two">
            <div class="field"><label for="at-age">You are…</label>
              <select id="at-age" name="age"><option value="adult">An adult (18+)</option><option value="teen">A teenager (13–17)</option></select></div>
            <div class="field"><label for="at-goal">English for…</label>
              <select id="at-goal" name="goal"><option value="study">Study abroad or IELTS</option><option value="work">Work and career</option><option value="speaking">Speaking with confidence</option><option value="everyday">Everyday life</option></select></div>
          </div>
          <fieldset class="lt-self">
            <legend>How's your English right now?</legend>
            <label><input type="radio" name="self" value="b1"><span>Intermediate</span></label>
            <label><input type="radio" name="self" value="b2"><span>Upper-intermediate</span></label>
            <label><input type="radio" name="self" value="c1"><span>Advanced</span></label>
            <label><input type="radio" name="self" value=""><span>Not sure</span></label>
          </fieldset>
          <div class="btn-row">
            <button class="btn" type="submit">Next: check sound and mic ${arrow}</button>
            <button class="btn btn--ghost" type="button" data-back>Back</button>
          </div>
        </form>
      </div>`;
    const form = $(".lt-form");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const err = $(".err", form);
      if (!name) { err.textContent = "Add a name or nickname for your result."; form.elements.name.focus(); return; }
      const self = (form.querySelector("input[name=self]:checked") || {}).value || "";
      checks({ name, age: form.elements.age.value, goal: form.elements.goal.value, self, save: prefs.save });
    });
    $("[data-back]").addEventListener("click", intro);
    app.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* Step 3: sound and microphone */
  function checks(who) {
    const can = { listen: false, speak: false };
    stage.innerHTML = `
      <div class="lt-intro">
        <p class="at-kicker">Step 3 of 3</p>
        <h2 class="at-title">Sound and microphone check</h2>
        <p class="at-desc">Check that you can hear the listening tasks and that your microphone works for speaking.</p>
        <div class="at-checks">
          <section class="at-check" data-check="sound">
            <span class="at-check-ico">${icon("speaker")}</span>
            <div>
              <h3>Sound</h3>
              <p>Turn your volume up and tap play. You should hear a short sentence.</p>
              <div class="btn-row"><button type="button" class="btn btn--navy at-sm" data-play-test>Play test sound</button><button type="button" class="btn btn--ghost at-sm" data-heard hidden>I heard it ✓</button></div>
              <p class="at-check-msg" aria-live="polite"></p>
            </div>
          </section>
          <section class="at-check" data-check="mic">
            <span class="at-check-ico">${icon("s")}</span>
            <div>
              <h3>Microphone</h3>
              <p>Tap the button, allow the microphone if your browser asks, and say: <b>"My English is getting better every day."</b></p>
              <div class="btn-row"><button type="button" class="btn btn--navy at-sm" data-mic-test>Test my microphone</button><button type="button" class="btn btn--ghost at-sm" data-skip-speak>Skip speaking</button></div>
              <p class="at-check-msg" aria-live="polite"></p>
            </div>
          </section>
        </div>
        <p class="err at-check-err" aria-live="polite"></p>
        <div class="btn-row">
          <button class="btn" type="button" data-start>Start the test ${arrow}</button>
          <button class="btn btn--ghost" type="button" data-back>Back</button>
        </div>
      </div>`;
    const soundBox = $('[data-check="sound"]'), micBox = $('[data-check="mic"]');
    const msg = (box, t, ok) => { const p = $(".at-check-msg", box); p.innerHTML = t; box.classList.toggle("is-ok", ok === true); box.classList.toggle("is-bad", ok === false); };
    const playBtn = $("[data-play-test]"), heardBtn = $("[data-heard]");
    playBtn.addEventListener("click", async () => {
      if (!canSpeak) { msg(soundBox, "This browser can't read text aloud, so the listening part will be skipped. Try Chrome, Edge or Safari for a listening score.", false); return; }
      playBtn.disabled = true;
      await waitVoices();
      if (!VOICES.length) { msg(soundBox, "We couldn't find an English voice on this device, so the listening part will be skipped. Try Chrome, Edge or Safari.", false); playBtn.disabled = false; return; }
      msg(soundBox, "Playing…");
      say("Hello! If you can hear this, your sound is working.", { onEnd: () => { playBtn.disabled = false; playBtn.textContent = "Play again"; heardBtn.hidden = false; msg(soundBox, "Did you hear it?"); } });
    });
    heardBtn.addEventListener("click", () => { can.listen = true; heardBtn.hidden = true; msg(soundBox, "Sound is working.", true); });

    const micBtn = $("[data-mic-test]"), skipBtn = $("[data-skip-speak]");
    let micTries = 0;
    if (!SR) msg(micBox, "This browser can't turn speech into text, so the speaking part will be skipped. For a speaking score, use Chrome or Edge on a computer or Android, or Safari on an iPhone or Mac.", false);
    micBtn.addEventListener("click", () => {
      if (!SR) return;
      micBtn.disabled = true;
      micTries++;
      msg(micBox, '<span class="at-rec"></span> Listening… say the sentence now.');
      let denied = false;
      const h = hear({
        maxMs: 7000,
        onText: (t) => msg(micBox, `<span class="at-rec"></span> We heard: "${esc(t)}"`),
        onError: () => { denied = true; }
      });
      setTimeout(async () => {
        const r = await h.stop();
        micBtn.disabled = false;
        if (denied) { msg(micBox, "Your browser blocked the microphone. Allow it in your browser's settings for this site and try again, or skip speaking.", false); return; }
        const m = SC.sentenceMatch("My English is getting better every day.", r.text);
        if (r.text && m >= 0.4) { can.speak = true; micBtn.textContent = "Test again"; msg(micBox, `Microphone is working. Heard: "${esc(r.text)}"`, true); }
        else if (r.text) { can.speak = true; micBtn.textContent = "Test again"; msg(micBox, `Microphone is working. Heard: "${esc(r.text)}". Speak clearly and close to the microphone during the test.`, true); }
        else msg(micBox, micTries > 1 ? "We still couldn't hear you. Check the microphone is on and not muted, or skip speaking." : "We didn't hear anything. Speak a little louder and try again.", false);
      }, 6000);
    });
    skipBtn.addEventListener("click", () => { can.speak = false; can.skipSpeak = true; msg(micBox, "Speaking will be skipped. Your result will cover reading, listening and writing.", true); });
    $("[data-back]").addEventListener("click", aboutYou);
    $("[data-start]").addEventListener("click", () => {
      const err = $(".at-check-err");
      const listenBlocked = !canSpeak || (soundBox.classList.contains("is-bad"));
      const speakBlocked = !SR || can.skipSpeak;
      if (!can.listen && !listenBlocked) { err.textContent = "Please play the test sound first and tap \"I heard it\"."; playBtn.focus(); return; }
      if (!can.speak && !speakBlocked) { err.textContent = "Please test your microphone, or choose \"Skip speaking\"."; micBtn.focus(); return; }
      stopSaying();
      start(who, { listen: can.listen, speak: can.speak });
    });
    app.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* =========================================================
     The test
     ========================================================= */
  /* Icons (24 × 24, drawn with the text colour) and one colour per skill */
  const ICON = {
    r: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20v-3"/><path d="M8 7h8M8 11h6"/>',
    l: '<path d="M3 15v-3a9 9 0 0 1 18 0v3"/><rect x="2.5" y="14" width="5" height="7" rx="2"/><rect x="16.5" y="14" width="5" height="7" rx="2"/>',
    w: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    s: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8"/>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
    speaker: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>'
  };
  const icon = (k, cls = "") => `<svg class="at-ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  const COLOR = { r: "#E50920", l: "#3D8BFF", w: "#7B5CFF", s: "#12B5A6" };
  const TASK_SECS = { select: 75, complete: 150, reading: 240, listenType: 50, listening: 150, writeShort: 180, writeEssay: 330, readAloud: 25, speak: 120 };
  const SECTIONS = [
    { key: "r", name: "Reading", mins: 10, steps: ["select", "complete", "complete", "reading"], about: "Find the real words, complete two texts and answer questions on a longer text." },
    { key: "l", name: "Listening", mins: 8, steps: ["listenType", "listenType", "listenType", "listenType", "listenType", "listenType", "listening", "listening"], about: "Type six sentences you hear, then answer questions on two recordings. Turn your sound up." },
    { key: "w", name: "Writing", mins: 9, steps: ["writeShort", "writeEssay"], about: "Two writing tasks: a short answer and a longer piece with your opinion." },
    { key: "s", name: "Speaking", mins: 4, steps: ["readAloud", "readAloud", "readAloud", "speak"], about: "Read three sentences aloud, then speak about a topic for up to 90 seconds." }
  ];
  const TASK_NAMES = { select: "Read and select", complete: "Read and complete", reading: "Interactive reading", listenType: "Listen and type", listening: "Interactive listening", writeShort: "Read, then write", writeEssay: "Writing sample", readAloud: "Read aloud", speak: "Speak about the topic" };

  let tickTimer = null;
  function start(who, can) {
    state = {
      who, can, est: START[who.self] ?? 0.2,
      items: { r: [], l: [], s: [] }, writing: [], speaking: [], readAloud: [],
      used: new Set(), t0: Date.now(), away: 0, done: false, paused: false,
      plan: SECTIONS.filter((s) => (s.key !== "l" || can.listen) && (s.key !== "s" || can.speak)),
      sec: 0, step: 0, stepEnd: 0, onTimeUp: null
    };
    app.classList.add("is-testing");
    window.addEventListener("beforeunload", warnLeave);
    track("advanced_test_start", { self_rating: who.self || "none", listening: can.listen, speaking: can.speak });
    clearInterval(tickTimer);
    tickTimer = setInterval(tick, 500);
    sectionIntro();
  }
  function warnLeave(e) { if (state && !state.done) { e.preventDefault(); e.returnValue = ""; } }
  const secsLeft = () => Math.ceil((state.stepEnd - Date.now()) / 1000);
  function tick() {
    if (!state || state.done || !state.stepEnd) return;
    const s = secsLeft();
    const t = $(".lt-time");
    if (t) { t.textContent = mmss(s); t.classList.toggle("is-low", s <= 10); }
    const bar = $(".at-tbar i");
    if (bar) { bar.style.width = `${Math.max(0, Math.min(100, ((state.stepEnd - Date.now()) / (state.stepTotal * 1000)) * 100))}%`; bar.parentElement.classList.toggle("is-low", s <= 10); }
    if (s <= 0 && state.onTimeUp) { const f = state.onTimeUp; state.onTimeUp = null; f(true); }
  }
  function setTimer(secs, onTimeUp) { state.stepEnd = Date.now() + secs * 1000; state.stepTotal = secs; state.onTimeUp = onTimeUp; tick(); }
  const clearTimer = () => { state.stepEnd = 0; state.onTimeUp = null; };

  /* overall estimate so far (reading + listening + speaking items, plus writing) */
  function updateEstimate() {
    const resp = state.items.r.concat(state.items.l, state.items.s);
    const w = state.writing.map((x) => x.theta);
    let m = resp.length ? SC.estimate(resp, START[state.who.self] ?? 0.2, 1.5).m : state.est;
    if (w.length) m = (m * 3 + w.reduce((a, b) => a + b, 0) / w.length) / 4;
    state.est = m;
  }
  /* pick the unused item closest to the current level */
  function pick(list, lvlOf, offset = 0) {
    const target = state.est + 2.5 + offset;
    let best = null, bestScore = Infinity;
    list.forEach((it) => {
      if (state.used.has(it)) return;
      const sc = Math.abs(lvlOf(it) - target) + Math.random() * 0.45;
      if (sc < bestScore) { bestScore = sc; best = it; }
    });
    if (best) state.used.add(best);
    return best;
  }

  function sectionIntro() {
    clearTimer();
    const sec = state.plan[state.sec];
    const n = state.plan.length;
    const prev = state.sec > 0 ? state.plan[state.sec - 1] : null;
    const skipped = SECTIONS.filter((x) => !state.plan.includes(x)).map((x) => x.name);
    app.style.setProperty("--sk", COLOR[sec.key]);
    const kinds = Array.from(new Set(sec.steps));
    const t = (sec2) => (sec2 < 60 ? `${sec2} sec` : `${Math.round(sec2 / 6) / 10} min`);
    stage.innerHTML = `
      ${stepper()}
      <div class="at-secintro">
        ${prev ? `<p class="at-done">${icon("ok")}<span>${prev.name} complete</span></p>` : ""}
        <p class="at-kicker">Part ${state.sec + 1} of ${n}</p>
        <h2 class="at-title">${sec.name}</h2>
        <p class="at-desc">${sec.about}</p>
        <table class="at-tbl">
          <thead><tr><th scope="col">Task</th><th scope="col" class="num">Items</th><th scope="col" class="num">Time per item</th></tr></thead>
          <tbody>${kinds.map((k) => `<tr><th scope="row">${TASK_NAMES[k]}</th><td class="num">${sec.steps.filter((x) => x === k).length}</td><td class="num">${t(TASK_SECS[k])}</td></tr>`).join("")}</tbody>
        </table>
        <p class="at-meta">About ${sec.mins} minutes. Each timer starts when the task appears.${state.sec === 0 && skipped.length ? ` ${skipped.join(" and ")}: skipped.` : ""}</p>
        <button class="btn at-btn" type="button" data-go>Start ${sec.name} ${arrow}</button>
      </div>`;
    $("[data-go]").addEventListener("click", () => { state.step = 0; runStep(); });
    if (hover()) $("[data-go]").focus({ preventScroll: true });
    app.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* the four parts along the top: done ✓, now (with progress), still to come */
  function stepper() {
    return `<ol class="at-steps" aria-label="Test progress">${state.plan.map((x, i) => {
      const st = i < state.sec ? "is-done" : i === state.sec ? "is-now" : "";
      const f = i < state.sec ? 1 : i === state.sec ? state.step / x.steps.length : 0;
      return `<li class="${st}" style="--c:${COLOR[x.key]};--f:${f}"${i === state.sec ? ' aria-current="step"' : ""}><i></i><span>${i < state.sec ? icon("ok") : ""}${x.name}</span></li>`;
    }).join("")}</ol>`;
  }

  function next() {
    stopSaying();
    clearTimer();
    updateEstimate();
    const sec = state.plan[state.sec];
    if (state.step + 1 < sec.steps.length) { state.step++; runStep(); return; }
    state.sec++;
    state.step = 0;
    if (state.sec >= state.plan.length) { finish(); return; }
    sectionIntro();
  }

  function frame(kind, inner) {
    const sec = state.plan[state.sec];
    const same = sec.steps.filter((x) => x === kind).length;
    const nth = sec.steps.slice(0, state.step + 1).filter((x) => x === kind).length;
    app.style.setProperty("--sk", COLOR[sec.key]);
    stage.innerHTML = `
      ${stepper()}
      <div class="at-head">
        <div><span class="at-kicker">${sec.name}</span><b class="at-taskname">${TASK_NAMES[kind]}${same > 1 ? ` <span>${nth} of ${same}</span>` : ""}</b></div>
        <div class="at-timer" role="timer" aria-label="Time left for this task"><span>Time left</span><b class="lt-time"></b></div>
      </div>
      <div class="at-tbar" aria-hidden="true"><i></i></div>
      <div class="at-task at-task--${kind}">${inner}</div>`;
    app.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function runStep() {
    const kind = state.plan[state.sec].steps[state.step];
    ({ select, complete, reading, listenType, listening, writeShort: write, writeEssay: write, readAloud, speak })[kind](kind);
  }

  /* ---------- Reading: Read and select ---------- */
  function select() {
    const lv = (x) => x[1];
    const real = [], fake = [];
    [1, 2, 3, 4, 5].forEach((l) => {
      shuffle(BANK.selectWords.real.filter((w) => w[1] === l)).slice(0, 2).forEach((w) => real.push(w));
      shuffle(BANK.selectWords.fake.filter((w) => w[1] === l)).slice(0, l === 3 || l === 4 ? 2 : 1).forEach((w) => fake.push(w));
    });
    const words = shuffle(real.map((w) => ({ w: w[0], l: lv(w), real: true })).concat(fake.map((w) => ({ w: w[0], l: lv(w), real: false }))));
    frame("select", `
      <p class="lt-question" id="at-q">Select the <u>real</u> English words in this list.</p>
      <p class="at-hint">Some of these words are made up. Tap only the words you know are real. <b class="at-picked">0 picked</b></p>
      <div class="at-words" role="group" aria-labelledby="at-q">
        ${words.map((x, i) => `<button type="button" class="at-word" aria-pressed="false" data-i="${i}" style="--i:${i}"><span class="at-word-ok">${icon("ok")}</span>${esc(x.w)}</button>`).join("")}
      </div>
      <div class="at-actions"><button type="button" class="btn" data-next>Next ${arrow}</button></div>`);
    $$(".at-word").forEach((b) => b.addEventListener("click", () => {
      b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
      $(".at-picked").textContent = `${$$('.at-word[aria-pressed="true"]').length} picked`;
    }));
    const submit = () => {
      if (submit.done) return; submit.done = true;
      $$(".at-word").forEach((b, i) => {
        const x = words[i], picked = b.getAttribute("aria-pressed") === "true";
        state.items.r.push({ b: SC.diffOf(x.l) + (x.real ? 0 : -0.3), ok: x.real ? picked : !picked, g: 0.3, t: x.real ? "word recognition" : "spotting made-up words" });
      });
      next();
    };
    $("[data-next]").addEventListener("click", () => submit());
    setTimer(TIME.select, submit);
  }

  /* ---------- Reading: Read and complete (C-test) ---------- */
  function makeGaps(text) {
    const cut = text.indexOf(". ") + 2;
    const head = text.slice(0, cut), rest = text.slice(cut);
    const parts = rest.split(/(\s+)/);
    let k = 0, gaps = 0;
    const out = [];
    parts.forEach((p) => {
      if (/^\s+$/.test(p) || !p) { out.push({ s: p }); return; }
      const m = /^([^A-Za-z]*)([A-Za-z]+)([^A-Za-z]*)$/.exec(p);
      k++;
      if (m && k % 2 === 0 && gaps < 10 && m[2].length >= 2) {
        const w = m[2], keep = Math.floor(w.length / 2);
        out.push({ s: m[1] + w.slice(0, keep) }, { gap: w.slice(keep), word: w }, { s: m[3] });
        gaps++;
      } else out.push({ s: p });
    });
    return { head, out };
  }
  function complete() {
    const it = pick(BANK.complete, (x) => x.l);
    const g = makeGaps(it.t);
    let gi = 0;
    const html = g.out.map((p) => {
      if (p.gap === undefined) return esc(p.s);
      const n = p.gap.length, i = gi++;
      return `<span class="at-gapw"><input class="at-gap" data-g="${i}" maxlength="${n}" style="--n:${n}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Missing letters, ${n} letter${n > 1 ? "s" : ""}" placeholder="${"_".repeat(n)}"></span>`;
    }).join("");
    const gapsList = g.out.filter((p) => p.gap !== undefined);
    frame("complete", `
      <p class="lt-question">Type the missing letters to complete the text.</p>
      <p class="at-hint">Each line shows how many letters are missing.</p>
      <div class="at-para">${esc(g.head)}${html}</div>
      <div class="at-actions"><button type="button" class="btn" data-next>Next ${arrow}</button></div>`);
    const inputs = $$(".at-gap");
    inputs.forEach((inp, i) => {
      inp.addEventListener("input", () => {
        inp.value = inp.value.replace(/[^A-Za-z]/g, "");
        if (inp.value.length >= +inp.maxLength && inputs[i + 1]) inputs[i + 1].focus();
      });
      inp.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && !inp.value && inputs[i - 1]) { e.preventDefault(); inputs[i - 1].focus(); }
        if (e.key === "Enter") { e.preventDefault(); (inputs[i + 1] || $("[data-next]")).focus(); }
      });
    });
    if (hover() && inputs[0]) inputs[0].focus({ preventScroll: true });
    const submit = () => {
      if (submit.done) return; submit.done = true;
      inputs.forEach((inp, i) => {
        const want = gapsList[i].gap.toLowerCase();
        state.items.r.push({ b: SC.diffOf(it.l) + (gapsList[i].word.length >= 8 ? 0.35 : 0), ok: inp.value.trim().toLowerCase() === want, g: 0, t: "completing texts" });
      });
      next();
    };
    $("[data-next]").addEventListener("click", () => submit());
    setTimer(TIME.complete, submit);
  }

  /* ---------- Reading: Interactive reading ---------- */
  function choiceGroup(q, opts, name) {
    return `<fieldset class="at-mcq"><legend>${esc(q)}</legend><div class="lt-opts">${opts.map((o, i) => `<label class="lt-opt at-opt"><input type="radio" name="${name}" value="${i}"><span>${esc(o.text)}</span></label>`).join("")}</div></fieldset>`;
  }
  function reading() {
    const it = pick(BANK.reading, (x) => x.l);
    const gapOpts = it.gaps.map((g) => shuffle(g.map((text, i) => ({ text, ok: i === 0 }))));
    const qOpts = it.qs.map((q) => shuffle(q.slice(1).map((text, i) => ({ text, ok: i === 0 }))));
    const text = esc(it.t).replace(/\{(\d)\}/g, (m, d) => {
      const i = +d - 1;
      return `<select class="at-sel" data-s="${i}" aria-label="Missing word ${d}"><option value="">choose…</option>${gapOpts[i].map((o, j) => `<option value="${j}">${esc(o.text)}</option>`).join("")}</select>`;
    });
    frame("reading", `
      <p class="lt-question">Read the text. Choose the best word for each gap, then answer the questions.</p>
      <article class="at-read"><h3>${esc(it.title)}</h3><p>${text}</p></article>
      ${it.qs.map((q, i) => choiceGroup(q[0], qOpts[i], "rq" + i)).join("")}
      <div class="at-actions"><button type="button" class="btn" data-next>Next ${arrow}</button></div>`);
    const submit = () => {
      if (submit.done) return; submit.done = true;
      $$(".at-sel").forEach((s, i) => state.items.r.push({ b: SC.diffOf(it.l) - 0.2, ok: s.value !== "" && gapOpts[i][+s.value].ok, g: s.value === "" ? 0 : 0.2, t: "words in context" }));
      it.qs.forEach((q, i) => {
        const c = app.querySelector(`input[name=rq${i}]:checked`);
        state.items.r.push({ b: SC.diffOf(it.l) + (i === 2 ? 0.3 : 0), ok: !!c && qOpts[i][+c.value].ok, g: c ? 0.2 : 0, t: i === 2 ? "main ideas and attitude" : "reading for detail" });
      });
      next();
    };
    $("[data-next]").addEventListener("click", () => submit());
    setTimer(TIME.reading, submit);
  }

  /* ---------- Listening: Listen and type ---------- */
  function playButton(label, max) {
    return `<div class="at-play-row"><button type="button" class="at-play" data-play><span class="at-play-ico" aria-hidden="true"></span><span class="at-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="at-play-txt">${label}</span></button><span class="at-plays" aria-live="polite">You can play it ${max === 1 ? "once" : max === 2 ? "twice" : max + " times"}.</span></div>`;
  }
  function wirePlay(lines, max, rate, onFirstEnd) {
    const btn = $("[data-play]"), info = $(".at-plays");
    let plays = 0;
    btn.addEventListener("click", () => {
      if (plays >= max || btn.classList.contains("is-playing")) return;
      plays++;
      btn.classList.add("is-playing");
      $(".at-play-txt", btn).textContent = "Playing…";
      say(lines, {
        rate,
        onEnd: () => {
          btn.classList.remove("is-playing");
          const left = max - plays;
          $(".at-play-txt", btn).textContent = left ? "Play again" : "No plays left";
          btn.disabled = !left;
          info.textContent = left ? `${left} play${left > 1 ? "s" : ""} left.` : "";
          if (plays === 1 && onFirstEnd) onFirstEnd();
        }
      });
    });
    return () => plays;
  }
  function listenType() {
    const it = pick(BANK.listenType, (x) => x[1]);
    frame("listenType", `
      <p class="lt-question" id="at-q">Listen and type the sentence you hear.</p>
      ${playButton("Play the sentence", 3)}
      <label class="at-label" for="at-type">Your answer</label>
      <textarea id="at-type" class="at-input" rows="2" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="Type what you hear…"></textarea>
      <div class="at-actions"><button type="button" class="btn" data-next>Next ${arrow}</button></div>`);
    const box = $("#at-type");
    const plays = wirePlay([it[0]], 3, it[1] <= 2 ? 0.9 : 1, () => box.focus({ preventScroll: true }));
    box.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } });
    const submit = () => {
      if (submit.done) return; submit.done = true;
      const acc = plays() ? SC.sentenceMatch(it[0], box.value) : 0;
      const b = SC.diffOf(it[1]);
      state.items.l.push({ b: b - 0.6, ok: acc >= 0.6, g: 0, t: "understanding sentences" }, { b: b + 0.2, ok: acc >= 0.9, g: 0, t: "hearing every word" });
      next();
    };
    $("[data-next]").addEventListener("click", () => submit());
    setTimer(TIME.listenType, submit);
  }

  /* ---------- Listening: Interactive listening ---------- */
  function listening() {
    const it = pick(BANK.listening, (x) => x.l);
    const qOpts = it.qs.map((q) => shuffle(q.slice(1).map((text, i) => ({ text, ok: i === 0 }))));
    frame("listening", `
      <p class="lt-question">${esc(it.intro)} Read the questions, then play the recording.</p>
      ${playButton("Play the recording", 2)}
      ${it.qs.map((q, i) => choiceGroup(q[0], qOpts[i], "lq" + i)).join("")}
      <div class="at-actions"><button type="button" class="btn" data-next>Next ${arrow}</button></div>`);
    const plays = wirePlay(it.script, 2, it.l <= 2 ? 0.92 : 1);
    const submit = () => {
      if (submit.done) return; submit.done = true;
      it.qs.forEach((q, i) => {
        const c = app.querySelector(`input[name=lq${i}]:checked`);
        state.items.l.push({ b: SC.diffOf(it.l) + (i === 2 ? 0.2 : -0.1), ok: !!c && !!plays() && qOpts[i][+c.value].ok, g: c ? 0.2 : 0, t: "listening for detail" });
      });
      next();
    };
    $("[data-next]").addEventListener("click", () => submit());
    setTimer(TIME.listening, submit);
  }

  /* ---------- Writing ---------- */
  function write(kind) {
    const essay = kind === "writeEssay";
    const list = essay ? BANK.writeEssay : BANK.writeShort;
    const it = shuffle(list.filter((x) => !state.used.has(x)))[0] || list[0];
    state.used.add(it);
    const target = essay ? 120 : 50;
    frame(kind, `
      <p class="lt-question" id="at-q">${esc(it.q)}</p>
      <p class="at-hint">${essay ? `Write at least <b>${target} words</b>. Give your opinion, reasons and examples, and organise your ideas.` : `Write at least <b>${target} words</b>.`} Check your spelling: there's no spell checker.</p>
      <textarea id="at-write" class="at-input at-write" rows="${essay ? 11 : 7}" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" aria-labelledby="at-q" placeholder="Start writing here…"></textarea>
      <p class="at-wc" aria-live="off"><b>0</b> words · aim for ${target}+</p>
      <div class="at-actions"><button type="button" class="btn" data-next>${essay ? "Finish writing" : "Next"} ${arrow}</button></div>`);
    const box = $("#at-write"), wc = $(".at-wc b");
    box.addEventListener("input", () => { const n = wordsIn(box.value); wc.textContent = n; wc.parentElement.classList.toggle("is-ok", n >= target); });
    if (hover()) box.focus({ preventScroll: true });
    const submit = async (timeUp) => {
      if (submit.done) return;
      if (!timeUp && wordsIn(box.value) < target * 0.6 && !submit.warned) {
        submit.warned = true;
        flash(`That's only ${wordsIn(box.value)} words. Write a bit more for a fair result, or tap again to move on.`);
        return;
      }
      submit.done = true;
      box.disabled = true;
      await Promise.race([loadDict(), new Promise((r) => setTimeout(r, 3000))]);
      const f = SC.analyse(box.value, { target, prompt: it.q, keys: it.k, dict: DICT });
      state.writing.push({ kind, theta: f.theta, f, w: essay ? 0.6 : 0.4 });
      next();
    };
    $("[data-next]").addEventListener("click", () => submit(false));
    setTimer(essay ? TIME.writeEssay : TIME.writeShort, () => submit(true));
  }

  /* ---------- Speaking: Read aloud ---------- */
  function micUi(label) {
    return `<div class="at-mic"><button type="button" class="at-micbtn" data-rec><span class="at-micbtn-ico">${icon("s")}</span><span class="at-mic-txt">${label}</span></button><p class="at-heard" aria-live="polite"></p></div>`;
  }
  function readAloud() {
    const it = pick(BANK.readAloud, (x) => x[1]);
    frame("readAloud", `
      <p class="lt-question">Tap the microphone and read this sentence aloud.</p>
      <blockquote class="at-say">${esc(it[0])}</blockquote>
      ${micUi("Start speaking")}
      <div class="at-actions"><button type="button" class="btn" data-next disabled>Next ${arrow}</button></div>`);
    let h = null, started = false;
    const btn = $("[data-rec]"), heard = $(".at-heard"), nx = $("[data-next]");
    btn.addEventListener("click", () => {
      if (h) { submit(); return; }
      started = true;
      btn.classList.add("is-on");
      $(".at-mic-txt", btn).textContent = "Done";
      nx.disabled = false;
      heard.textContent = "Listening…";
      h = hear({ maxMs: 14000, onText: () => { heard.textContent = "Recording. Speech detected."; }, onError: () => { heard.textContent = "The microphone stopped working. Tap Next to go on."; } });
      setTimeout(() => { if (h && !submit.done) submit(); }, 14000);
    });
    const submit = async () => {
      if (submit.done) return; submit.done = true;
      btn.disabled = true; nx.disabled = true;
      heard.textContent = "Checking…";
      const r = h ? await h.stop() : { text: "" };
      const acc = started ? SC.sentenceMatch(it[0], r.text) : 0;
      const b = SC.diffOf(it[1]);
      state.items.s.push({ b: b - 0.7, ok: acc >= 0.6, g: 0, t: "clear pronunciation" }, { b: b + 0.1, ok: acc >= 0.85, g: 0, t: "reading aloud accurately" });
      state.readAloud.push(acc);
      if (r.text) state.heardSpeech = true;
      next();
    };
    nx.addEventListener("click", () => submit());
    setTimer(TIME.readAloud, () => submit());
  }

  /* ---------- Speaking: Speak about the topic ---------- */
  function speak() {
    const it = shuffle(BANK.speak)[0];
    frame("speak", `
      <p class="at-kicker at-phase">Preparation time</p>
      <p class="lt-question">${esc(it.q)}</p>
      <p class="at-hint">You have 30 seconds to think. Then speak for up to 90 seconds (at least 30). Talk clearly and keep going: say why, and give examples.</p>
      ${micUi("Start speaking now")}
      <div class="at-actions"><button type="button" class="btn" data-next disabled>Finish ${arrow}</button></div>`);
    let h = null, t0 = 0;
    const btn = $("[data-rec]"), heard = $(".at-heard"), nx = $("[data-next]"), phase = $(".at-phase");
    const go = () => {
      if (h) return;
      phase.textContent = "Speaking time";
      btn.classList.add("is-on");
      btn.disabled = true;
      $(".at-mic-txt", btn).textContent = "Listening…";
      t0 = Date.now();
      heard.textContent = "Start talking.";
      h = hear({
        maxMs: TIME.speak * 1000 + 1500,
        onText: (t) => { heard.textContent = `Recording. ${wordsIn(t)} words detected.`; },
        onError: () => {
          /* some phones only start the microphone after a tap */
          if (Date.now() - t0 < 2000 && !tapped) { h = null; btn.disabled = false; btn.classList.remove("is-on"); $(".at-mic-txt", btn).textContent = "Tap to start speaking"; heard.textContent = "Time to speak! Tap the microphone."; return; }
          heard.textContent = "The microphone stopped working. Tap Finish."; nx.disabled = false;
        }
      });
      setTimer(TIME.speak, () => submit());
      setTimeout(() => { if (!submit.done) nx.disabled = false; }, 30000);
    };
    let tapped = false;
    btn.addEventListener("click", () => { tapped = true; go(); });
    setTimer(TIME.prep, go);
    const submit = async () => {
      if (submit.done) return; submit.done = true;
      nx.disabled = true; clearTimer();
      heard.textContent = "Checking…";
      const r = h ? await h.stop() : { text: "", ms: 0 };
      const secs = Math.max(20, (Date.now() - t0) / 1000);
      await Promise.race([loadDict(), new Promise((res) => setTimeout(res, 3000))]);
      if (r.text) state.heardSpeech = true;
      const f = SC.analyse(r.text, { target: 110, prompt: it.q, keys: it.k, dict: DICT, spoken: true, secs });
      state.speaking.push({ theta: f.theta, f });
      next();
    };
    nx.addEventListener("click", () => submit());
  }

  /* =========================================================
     Results
     ========================================================= */
  function finish() {
    if (state.done) return;
    state.done = true;
    clearInterval(tickTimer);
    clearTimer();
    stopSaying();
    window.removeEventListener("beforeunload", warnLeave);
    app.classList.remove("is-testing");
    hideShield();
    const mean = state.est;
    const skills = {};
    const irt = (resp) => SC.estimate(resp, mean, 1.2).m;
    if (state.items.r.length) skills.r = irt(state.items.r);
    if (state.items.l.length) skills.l = irt(state.items.l);
    if (state.writing.length) skills.w = state.writing.reduce((s, x) => s + x.theta * x.w, 0) / state.writing.reduce((s, x) => s + x.w, 0);
    const speakFail = (state.speaking.length || state.items.s.length) && !state.heardSpeech;
    if ((state.speaking.length || state.items.s.length) && !speakFail) {
      const ra = state.items.s.length ? irt(state.items.s) : null, sp = state.speaking.length ? state.speaking[0].theta : null;
      skills.s = ra !== null && sp !== null ? ra * 0.4 + sp * 0.6 : ra !== null ? ra : sp;
    }
    const keys = Object.keys(skills);
    const th = keys.reduce((s, k) => s + skills[k], 0) / keys.length;
    const idx = SC.levelOf(th);
    /* strengths and next steps from the tasks */
    const topicScore = {};
    state.items.r.concat(state.items.l, state.items.s).forEach((x) => { const t = topicScore[x.t] || (topicScore[x.t] = { ok: 0, n: 0 }); t.n++; if (x.ok) t.ok++; });
    const wf = state.writing.map((x) => x.f), sf = state.speaking.map((x) => x.f);
    const tips = [];
    wf.concat(sf).forEach((f) => (f.tips || []).forEach((t) => { if (!tips.includes(t)) tips.push(t); }));
    const strong = Object.keys(topicScore).filter((t) => topicScore[t].n >= 2 && topicScore[t].ok / topicScore[t].n >= 0.75).slice(0, 2);
    const best = keys.slice().sort((a, b) => skills[b] - skills[a])[0];
    const worst = keys.slice().sort((a, b) => skills[a] - skills[b])[0];
    if (best && keys.length > 1 && skills[best] - skills[worst] >= 0.4) strong.unshift(`${SKILLS[best].toLowerCase()} is your strongest skill`);
    const rare = Array.from(new Set(wf.concat(sf).flatMap((f) => f.rareWords || []))).slice(0, 4);
    if (rare.length >= 3) strong.push(`good range of words (like ${rare.slice(0, 3).join(", ")})`);
    const linkers = Array.from(new Set(wf.flatMap((f) => f.linkAdv || [])));
    if (linkers.length >= 3) strong.push(`linking ideas (${linkers.slice(0, 3).join(", ")})`);
    const d = new Date();
    const r = {
      v: 1, name: state.who.name, age: state.who.age, goal: state.who.goal,
      level: LEVELS[idx].code, idx, th: +th.toFixed(2), score: SC.scoreOf(th),
      skills: Object.fromEntries(keys.map((k) => [k, { th: +skills[k].toFixed(2), lvl: LEVELS[SC.levelOf(skills[k])].code, score: SC.scoreOf(skills[k]) }])),
      strong: strong.slice(0, 3), tips: tips.slice(0, 4),
      weakSkill: keys.length > 1 && skills[best] - skills[worst] >= 0.4 ? worst : null,
      words: wf.map((f) => f.n), wpm: sf[0] && sf[0].wpm ? Math.round(sf[0].wpm) : null,
      secs: Math.round((Date.now() - state.t0) / 1000), away: state.away, speakFail: !!speakFail,
      date: d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), at: d.getTime(),
      id: makeId(d, LEVELS[idx].code)
    };
    r.saved = !!state.who.save;
    if (r.saved) { try { localStorage.setItem(STORE, JSON.stringify(r)); } catch (e) { r.saved = false; } }
    track("advanced_test_complete", { level: r.level, score: r.score, skills: keys.length });
    results(r);
  }

  function cancel() {
    state.done = true;
    clearInterval(tickTimer);
    stopSaying();
    window.removeEventListener("beforeunload", warnLeave);
    app.classList.remove("is-testing");
    app.style.removeProperty("--lt-wm");
    hideShield();
    track("advanced_test_cancelled", {});
    stage.innerHTML = `
      <div class="lt-intro lt-cancelled">
        <p class="at-kicker">Test cancelled</p>
        <h2 class="at-title">No result for this attempt</h2>
        <p class="at-desc">The test page was left, or a screenshot was attempted, ${MAX_WARNINGS + 1} times, so a fair result can't be given. Nothing has been saved.</p>
        <p class="at-desc">You can start again when you have about 30 minutes in a quiet place.</p>
        <div class="btn-row mt-2">
          <button type="button" class="btn at-btn" data-restart>Start again ${arrow}</button>
          <a class="btn btn--ghost" href="contact?programme=Level%20assessment#enquire">Ask a teacher instead</a>
        </div>
      </div>`;
    $("[data-restart]").addEventListener("click", () => { state = null; intro(); });
    app.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function makeId(d, code) {
    const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    const rnd = Array.from({ length: 4 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");
    return `YA-${ymd}-${code}-${rnd}`;
  }

  const TIP_TEXT = {
    "write": "Write full answers: aim for the number of words in each task.",
    "write-longer": "Write longer answers. Use all the time to add reasons and examples.",
    "speak-longer": "Keep speaking for the whole time: add a reason, an example or a personal story.",
    "spelling": "Check your spelling. Read your writing again before you finish.",
    "linking": "Link your ideas with words like however, although, as a result and for example.",
    "vocab": "Use more precise, less common words instead of general ones like good, bad or thing.",
    "sentences": "Join short sentences into longer ones with which, because, although or while.",
    "fluency": "Speak more smoothly: practise talking for one minute on everyday topics without stopping.",
    "grammar": "Show a wider range of grammar: conditionals (If I had…), passives and relative clauses.",
    "topic": "Stay on the topic of the question and answer every part of it."
  };

  const TIP_SHORT = { write: "Write full answers", "write-longer": "Write longer answers", "speak-longer": "Speak for the full time", spelling: "Check spelling", linking: "Use more linking words", vocab: "Use more precise vocabulary", sentences: "Use longer, linked sentences", fluency: "Speak more fluently", grammar: "Use a wider range of grammar", topic: "Answer every part of the question" };

  /* ---------- Score report image ---------- */
  const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  async function drawReport(r) {
    const W = 2000, H = 1414;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const x = c.getContext("2d");
    try { await Promise.all(['400 80px "Bebas Neue"', '800 40px Montserrat', '400 30px Inter', '600 30px Inter'].map((f) => document.fonts.load(f))); } catch (e) { /* system fonts */ }
    const [logo, lion] = await Promise.all([loadImg("assets/img/logo-white.svg"), loadImg("assets/img/lion-navy.svg")]);
    const navy = "#071B3A", red = "#E50920", muted = "#55637A", ink = "#2B3A52";
    const spacing = (px) => { if ("letterSpacing" in x) x.letterSpacing = px + "px"; };
    const text = (t, cx, y, f, color, max, align) => { x.font = f; x.fillStyle = color; x.textAlign = align || "center"; x.fillText(t, cx, y, max || W - 300); };
    const label = (t, cx, y, color, align) => { spacing(6); text(t, cx, y, "800 26px Montserrat, Arial, sans-serif", color || muted, 0, align || "left"); spacing(0); };
    x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
    x.fillStyle = navy; x.fillRect(0, 0, W, 210);
    x.fillStyle = red; x.fillRect(0, 210, W, 10);
    if (logo) { const lw = 330, lh = lw * 719 / 1357; x.drawImage(logo, 90, 105 - lh / 2, lw, lh); }
    spacing(8); text("ADVANCED ENGLISH TEST", W - 100, 98, "800 30px Montserrat, Arial, sans-serif", "#9FB0C9", 0, "right");
    text("SCORE REPORT", W - 100, 150, "800 46px Montserrat, Arial, sans-serif", "#fff", 0, "right"); spacing(0);
    label("STUDENT", 100, 320, muted);
    text(r.name, 100, 420, "700 84px Montserrat, Arial, sans-serif", navy, 950, "left");
    text(`Taken on ${r.date}   ·   ${Object.keys(r.skills).length} skills   ·   Time: ${mmss(r.secs)}`, 100, 490, "400 30px Inter, Arial, sans-serif", ink, 950, "left");
    /* key figures in a row of boxes */
    const eqr = equiv(r.th);
    const boxes = [["YORK SCORE", String(r.score), "of 160"], ["CEFR LEVEL", r.level, LEVELS[r.idx].name], ["IELTS (ESTIMATE)", eqr.ielts, `${r.level} range ${eqr.ieltsRange}`], ["TOEFL iBT (ESTIMATE)", eqr.toefl, `≈ ${eqr.toeflOld} on 0–120`]];
    const bx0 = 1100, bw0 = 400, bh0 = 150;
    boxes.forEach(([cap, val, sub], i) => {
      const bx = bx0 + (i % 2) * (bw0 + 0), by = 270 + Math.floor(i / 2) * bh0;
      x.fillStyle = i === 0 ? "#F5F7FA" : "#fff"; x.fillRect(bx, by, bw0, bh0);
      x.strokeStyle = "#D5DCE6"; x.lineWidth = 2; x.strokeRect(bx, by, bw0, bh0);
      spacing(2); text(cap, bx + 28, by + 44, "700 20px Montserrat, Arial, sans-serif", muted, 350, "left"); spacing(0);
      text(val, bx + 28, by + 104, "600 54px Inter, Arial, sans-serif", navy, 340, "left");
      text(sub, bx + 28, by + 134, "400 22px Inter, Arial, sans-serif", muted, 350, "left");
    });
    /* A1–C2 scale */
    const sx = 100, sw = W - 200, sy = 700, cell = sw / 6;
    label("WHERE YOU ARE ON THE SCALE", sx, sy - 40, muted);
    LEVELS.forEach((l, i) => {
      x.fillStyle = i === r.idx ? navy : "#EEF1F5"; x.fillRect(sx + i * cell + 3, sy, cell - 6, 70);
      text(l.code, sx + i * cell + cell / 2, sy + 47, "800 30px Montserrat, Arial, sans-serif", i === r.idx ? "#fff" : muted);
    });
    /* skills */
    const ky = 880;
    label("SKILLS", sx, ky, muted);
    Object.keys(SKILLS).forEach((k, i) => {
      const y = ky + 60 + i * 62, sk = r.skills[k];
      text(SKILLS[k], sx, y + 12, "600 30px Inter, Arial, sans-serif", navy, 240, "left");
      const bx = sx + 240, bw = 400;
      x.fillStyle = "#EEF1F5"; x.fillRect(bx, y - 4, bw, 14);
      if (sk) { x.fillStyle = navy; x.fillRect(bx, y - 4, bw * Math.max(0.04, Math.min(1, (sk.score - 10) / 150)), 14); }
      const q = sk ? equiv(sk.th) : null;
      text(sk ? `${sk.score}   ${sk.lvl}   IELTS ${q.ielts}   TOEFL ${q.toefl}` : "Not taken", bx + bw + 26, y + 12, "400 26px Inter, Arial, sans-serif", sk ? ink : muted, 0, "left");
    });
    const col = 1240;
    label("STRENGTHS", col, ky, navy);
    (r.strong.length ? r.strong : ["Giving it a go"]).slice(0, 2).forEach((t, i) => text(`•  ${t.charAt(0).toUpperCase()}${t.slice(1)}`, col, ky + 52 + i * 44, "400 26px Inter, Arial, sans-serif", ink, 660, "left"));
    label("AREAS TO DEVELOP", col, ky + 170, navy);
    (r.tips.length ? r.tips : ["vocab"]).slice(0, 2).forEach((t, i) => text(`•  ${TIP_SHORT[t] || t}`, col, ky + 222 + i * 44, "400 26px Inter, Arial, sans-serif", ink, 660, "left"));
    x.fillStyle = "#E9EEF4"; x.fillRect(100, 1250, W - 200, 2);
    text(`Report ID: ${r.id}`, 100, 1305, "600 26px Inter, Arial, sans-serif", muted, 0, "left");
    text("www.yorkedu.study", W - 100, 1305, "600 26px Inter, Arial, sans-serif", muted, 0, "right");
    text("For YORK ENGLISH programme placement only. Not a certificate, an official qualification or a score from any other English test.", W / 2, 1360, "italic 400 24px Inter, Arial, sans-serif", muted);
    return c;
  }
  async function showReport(r) {
    const c = await drawReport(r);
    const img = $(".lt-report img");
    if (!img) return;
    img.src = c.toDataURL("image/jpeg", 0.85);
    img.closest(".lt-report").hidden = false;
    $("[data-report]").onclick = () => c.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `YORK-ENGLISH-advanced-test-${r.level}-${r.name.replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "") || "student"}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      track("advanced_report_download", { level: r.level });
    }, "image/png");
  }

  function recommend(r) {
    const L = r.idx, out = [];
    const P = {
      general: ["General English", "programmes#general", "All four skills, step by step, from your level to the next."],
      speaking: ["Speaking & Pronunciation", "programmes#speaking", "Build fluency and confidence when you speak."],
      ielts: ["IELTS Preparation", "programmes#ielts", "All four parts of the test, with real practice."],
      academic: ["Academic English", "programmes#academic", "Essays, research and seminar skills for university."],
      business: ["Business English", "programmes#business", "Meetings, emails and presentations at work."],
      teens: ["Teens English", "programmes#teens", "English for school, exams and friends, for ages 13 to 17."],
      grammar: ["Grammar & Writing Foundations", "programmes#grammar", "A strong base in grammar and clear writing."]
    };
    if (r.age === "teen") out.push("teens");
    if (r.goal === "study") { out.push(L >= 2 ? "ielts" : "general"); if (L >= 3) out.push("academic"); }
    else if (r.goal === "work") out.push(L >= 2 ? "business" : "general");
    else if (r.goal === "speaking") out.push("speaking");
    else out.push("general");
    if (r.weakSkill === "s") out.unshift("speaking");
    if (r.weakSkill === "w" || L <= 1) out.push("grammar");
    if (L >= 2) out.push("speaking");
    return Array.from(new Set(out)).slice(0, 2).map((k) => P[k]);
  }

  /* ---------- IELTS and TOEFL estimates ----------
     A rough guide only, worked out from the CEFR level using the published
     tables: IELTS (ielts.org: B1 4.0–5.0, B2 5.5–6.5, C1 7.0–8.0, C2 8.5–9.0)
     and the TOEFL iBT 1–6 scale from January 2026 (ETS: A1 1–1.5, A2 2–2.5,
     B1 3–3.5, B2 4–4.5, C1 5–5.5, C2 6), with ETS's comparable 0–120 ranges. */
  const IELTS = [[1, 2.5], [3, 3.5], [4, 5], [5.5, 6.5], [7, 8], [8.5, 9]];
  const TOEFL = [[1, 1.5], [2, 2.5], [3, 3.5], [4, 4.5], [5, 5.5], [6, 6]];
  const TOEFL_OLD = { 1: "0–11", 1.5: "12–23", 2: "24–33", 2.5: "34–43", 3: "44–57", 3.5: "58–71", 4: "72–85", 4.5: "86–94", 5: "95–106", 5.5: "107–113", 6: "114–120" };
  function equiv(th) {
    const i = SC.levelOf(th), pos = Math.max(0, Math.min(0.999, th + 3 - i));
    const half = ([lo, hi]) => Math.min(hi, lo + Math.floor(pos * ((hi - lo) * 2 + 1)) / 2);
    const ielts = half(IELTS[i]), toefl = half(TOEFL[i]);
    const range = ([lo, hi], f) => (lo === hi ? f(lo) : `${f(lo)}–${f(hi)}`);
    return {
      ielts: ielts.toFixed(1), ieltsRange: range(IELTS[i], (n) => n.toFixed(1)),
      toefl: String(toefl), toeflRange: range(TOEFL[i], String), toeflOld: TOEFL_OLD[toefl]
    };
  }

  function results(r) {
    app.classList.remove("is-testing");
    app.style.removeProperty("--sk");
    app.style.removeProperty("--lt-wm");
    const lv = LEVELS[r.idx];
    const pos = r.th + 3 - r.idx;
    const next = LEVELS[Math.min(5, r.idx + 1)];
    const where = r.idx === 5 ? "Your result is at the top of the scale." :
      pos >= 0.7 ? `Your result is in the upper part of ${lv.code}, close to ${next.code}.` :
      pos <= 0.3 && r.idx > 0 ? `Your result is in the lower part of ${lv.code}.` :
      `Your result is in the middle of ${lv.code}.`;
    const marker = Math.max(1, Math.min(99, ((r.th + 3) / 6) * 100));
    const skillTxt = Object.keys(SKILLS).filter((k) => r.skills[k]).map((k) => `${SKILLS[k].toLowerCase()} ${r.skills[k].lvl}`).join(", ");
    const e = equiv(r.th);
    const msg = encodeURIComponent(`Hi! I took the advanced English test and got ${r.level}, score ${r.score} (${skillTxt}); estimated IELTS ${e.ielts}, TOEFL iBT ${e.toefl}. I'd like to find the right class for me. Report ID: ${r.id}`);
    const contact = `contact?programme=Level%20assessment&level=${r.level}&message=${msg}#enquire`;
    const progs = recommend(r);
    const scale = (min, max, lo, hi, v, ticks) => `
      <div class="at-ex-scale" aria-hidden="true">
        <span class="at-ex-band" style="left:${((lo - min) / (max - min)) * 100}%;width:${Math.max(1.2, ((hi - lo) / (max - min)) * 100)}%"></span>
        <span class="at-ex-mark" style="left:${((v - min) / (max - min)) * 100}%"></span>
        ${ticks.map((t) => `<span class="at-ex-tick" style="left:${((t - min) / (max - min)) * 100}%"><em>${t}</em></span>`).join("")}
      </div>`;
    const [il, ih] = e.ieltsRange.split("–").map(Number), [tl, th2] = e.toeflRange.split("–").map(Number);
    stage.innerHTML = `
      <div class="at-report">
        <header class="at-rep-head">
          <p class="at-kicker">Score report</p>
          <h2 class="at-title">${esc(r.name)}</h2>
          <p class="at-meta">Advanced English Test · ${esc(r.date)} · Report ID ${esc(r.id)}</p>
        </header>

        <div class="at-stats">
          <div class="at-stat at-stat--main"><span>York score</span><b>${r.score}</b><small>of 160</small></div>
          <div class="at-stat"><span>CEFR level</span><b>${lv.code}</b><small>${lv.name}</small></div>
          <div class="at-stat"><span>IELTS (estimate)</span><b>${e.ielts}</b><small>${lv.code} range ${e.ieltsRange}</small></div>
          <div class="at-stat"><span>TOEFL iBT (estimate)</span><b>${e.toefl}</b><small>≈ ${e.toeflOld} on 0–120</small></div>
        </div>

        <p class="at-desc">${where} ${lv.can}</p>

        <div class="at-cefr" aria-label="Your level on the A1 to C2 scale">
          ${LEVELS.map((l, i) => `<span class="${i === r.idx ? "is-you" : ""}"><b>${l.code}</b><small>${l.name}</small></span>`).join("")}
          <i style="left:${marker}%"></i>
        </div>

        <section class="at-sec" aria-labelledby="at-h-skills">
          <h3 id="at-h-skills">Results by skill</h3>
          <table class="at-tbl at-skills">
            <thead><tr><th scope="col">Skill</th><th scope="col" class="num">York score</th><th scope="col" class="at-col-bar"><span class="sr-only">Score bar</span></th><th scope="col" class="num">CEFR</th><th scope="col" class="num">IELTS*</th><th scope="col" class="num">TOEFL*</th></tr></thead>
            <tbody>${Object.keys(SKILLS).map((k) => {
              const sk = r.skills[k];
              if (!sk) return `<tr class="is-off"><th scope="row"><i class="at-dot" style="--c:${COLOR[k]}"></i>${SKILLS[k]}</th><td class="num" colspan="5">Not taken</td></tr>`;
              const q = equiv(sk.th);
              return `<tr><th scope="row"><i class="at-dot" style="--c:${COLOR[k]}"></i>${SKILLS[k]}</th><td class="num"><b>${sk.score}</b></td><td class="at-col-bar"><span class="at-bar" style="--f:${Math.max(0.03, (sk.score - 10) / 150)};--c:${COLOR[k]}"><i></i></span></td><td class="num">${sk.lvl}</td><td class="num">${q.ielts}</td><td class="num">${q.toefl}</td></tr>`;
            }).join("")}</tbody>
          </table>
          <p class="at-meta">York score bands: A1 10–55 · A2 60–85 · B1 90–115 · B2 120–135 · C1 140–155 · C2 160. The overall score is the average of the skills taken.${r.words && r.words.length ? ` Writing: ${r.words.join(" and ")} words.` : ""}${r.wpm ? ` Speaking: about ${r.wpm} words per minute.` : ""} *Estimates.</p>
        </section>

        <section class="at-sec at-ex" aria-labelledby="at-ex-h">
          <h3 id="at-ex-h">IELTS and TOEFL equivalent</h3>
          <div class="at-ex-row">
            <div class="at-ex-name"><b>IELTS</b><span>Band 1–9</span></div>
            ${scale(1, 9, il, ih || il, +e.ielts, [1, 2, 3, 4, 5, 6, 7, 8, 9])}
            <div class="at-ex-val"><b>${e.ielts}</b><span>${r.level}: ${e.ieltsRange}</span></div>
          </div>
          <div class="at-ex-row">
            <div class="at-ex-name"><b>TOEFL iBT</b><span>Scale 1–6</span></div>
            ${scale(1, 6, tl, th2 || tl, +e.toefl, [1, 2, 3, 4, 5, 6])}
            <div class="at-ex-val"><b>${e.toefl}</b><span>≈ ${e.toeflOld} (0–120)</span></div>
          </div>
          <p class="at-meta">Worked out from your CEFR level using the IELTS–CEFR table published by IELTS and the TOEFL iBT 1–6 scale introduced by ETS in January 2026 (0–120 figures from ETS's comparison table). Your position within the level sets the value. An estimate for planning, not an IELTS or TOEFL score. For a full IELTS-format practice, try our <a href="ielts-mock">IELTS practice test</a>.</p>
        </section>

        <div class="at-cols">
          <section class="at-sec">
            <h3>Strengths</h3>
            <ul class="at-list">${(r.strong.length ? r.strong : ["No clear strengths yet in this attempt."]).map((t) => `<li>${esc(t.charAt(0).toUpperCase() + t.slice(1))}</li>`).join("")}</ul>
          </section>
          <section class="at-sec">
            <h3>Areas to develop</h3>
            <ul class="at-list">${(r.tips.length ? r.tips : ["vocab"]).map((t) => `<li>${esc(TIP_TEXT[t] || t)}</li>`).join("")}</ul>
          </section>
        </div>

        <section class="at-sec" aria-labelledby="at-h-next">
          <h3 id="at-h-next">Recommended courses</h3>
          <ul class="at-courses">${progs.map((p) => `<li><a href="${p[1]}"><b>${p[0]}</b><span>${p[2]}</span></a></li>`).join("")}</ul>
          <div class="btn-row">
            <a class="btn at-btn" href="${contact}">Book a level check with a teacher ${arrow}</a>
            <button type="button" class="btn btn--ghost" data-again>Take the test again</button>
          </div>
        </section>

        <section class="at-sec lt-report" hidden>
          <div class="lt-report-img"><img alt="Your YORK ENGLISH advanced test score report"></div>
          <div>
            <h3>Score report</h3>
            <p class="at-meta">Download your score report as an image to keep or show our team when you join.</p>
            <button type="button" class="btn btn--ghost" data-report>Download score report</button>
          </div>
        </section>

        <p class="at-note"><b>About this result.</b> For placement in a YORK ENGLISH programme. It is not an official qualification, and the York score is not a score from any other test. Writing and speaking are marked automatically from length, spelling, range of words, linking words and grammar patterns, so a teacher will confirm your level before you start a class.${r.speakFail ? " Speech could not be detected in the speaking part, so speaking is not included." : ""}${r.away ? ` Warnings during the test: ${r.away}.` : ""}</p>
        <p class="at-note" data-saved-note></p>
      </div>`;
    $("[data-again]").addEventListener("click", () => { state = null; intro(); app.scrollIntoView({ behavior: "smooth", block: "start" }); });
    showReport(r);
    const note = $("[data-saved-note]");
    const savedNow = () => { const s = readSaved(); return !!(s && s.id === r.id); };
    const paint = () => {
      note.innerHTML = savedNow()
        ? '<b>Privacy.</b> This result is saved on this device only. <button type="button" class="lt-link" data-delete>Delete it from this device</button>'
        : "<b>Privacy.</b> This result is not saved. Download the score report if you want to keep it.";
      const del = $("[data-delete]", note);
      if (del) del.addEventListener("click", () => { deleteSaved(); paint(); });
    };
    paint();
    app.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  intro();
})();
