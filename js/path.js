/* =========================================================
   YORK ENGLISH — Personal learning path

   Turns a saved level test result, the word trainer and quiz scores
   into a plan for each student:
   - their level and skills (from the level test)
   - "Work on next": the topics the level test found, each with the best
     thing on the site to practise it (a grammar guide, a quiz, the words
     for that topic in the word trainer, or an article)
   - "Today": a short daily plan that ticks itself off as they do it
     (review due words, learn new words, one round on their weakest skill)

   Shown in full on progress.html (<div data-path>) and as a small
   "Your plan today" card on the home and Learning pages (<div data-path-mini>),
   which only appears once the student has a saved test result or has
   started the word trainer.

   Everything is read from this device (level test result, word trainer,
   progress). Nothing is sent anywhere. Path ticks are saved in
   localStorage "york-path-v1".

   To link a level test topic to a different page, edit GUIDES below.
   ========================================================= */
(function () {
  const full = document.querySelector("[data-path]");
  const minis = document.querySelectorAll("[data-path-mini]");
  if (!full && !minis.length) return;

  const W = window.YorkWords, P = window.YorkProgress;
  if (!W || !P) return;
  const KEY = "york-path-v1";
  const TEST_KEY = "york-level-test-v1";
  const DAY = 864e5;
  const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const NAMES = ["Beginner", "Elementary", "Intermediate", "Upper intermediate", "Advanced", "Proficient"];
  const SKILLS = { g: "Grammar", v: "Vocabulary", r: "Reading" };
  const arrow = window.YORK_ARROW || "";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const today = () => W.dayKey();

  /* Level test topics that have a grammar guide on resources.html */
  const GUIDES = {
    "present perfect": "Present perfect vs past simple",
    "past simple": "Present perfect vs past simple",
    "first conditional": "The four conditionals",
    "second conditional": "The four conditionals",
    "third conditional": "The four conditionals",
    "conditional inversion": "The four conditionals",
    "modal verbs": "Modal verbs of obligation",
    "comparatives": "Comparatives & superlatives",
    "complex comparisons": "Comparatives & superlatives"
  };
  /* Level test topics by skill (anything else is treated as grammar) */
  const READING = ["reading for detail", "reading signs and notices", "understanding feelings", "understanding reasons", "applying information",
    "finding the main problem", "identifying the main idea", "inference", "understanding opinion", "following an argument",
    "reading between the lines", "tone and implication"];
  const wordTags = new Set(W.WORDS.map((x) => x.t));
  const skillOf = (t) => wordTags.has(t) ? "v" : READING.includes(t) ? "r" : "g";

  function readState() { try { return Object.assign({ read: "", topics: {} }, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return { read: "", topics: {} }; } }
  function saveState(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function testResult() { try { return JSON.parse(localStorage.getItem(TEST_KEY)); } catch (e) { return null; } }
  function testTime(t) {
    if (!t) return null;
    if (t.at) return t.at;
    const p = Date.parse(t.date);
    return isNaN(p) ? null : p;
  }
  function ago(day) {
    if (!day) return "";
    if (day === today()) return "today";
    const n = Math.round((new Date(today()) - new Date(day)) / DAY);
    return n === 1 ? "yesterday" : `${n} days ago`;
  }
  function streak(days) {
    const set = new Set(days);
    let n = 0, t = Date.now();
    if (!set.has(W.dayKey(t))) t -= DAY;
    while (set.has(W.dayKey(t))) { n++; t -= DAY; }
    return n;
  }
  const roundsToday = (prog, cats) => prog.log.filter((l) => W.dayKey(l.at) === today() && (!cats || cats.includes(l.cat))).length;

  /* ---------- Work out the plan ---------- */
  function plan() {
    const t = testResult();
    const ws = W.stats();
    const prog = P.read();
    const st = readState();
    const level = t && typeof t.idx === "number" ? t.idx : ws.level;

    /* Weakest skill from the test (lowest estimate) */
    let weakest = null;
    if (t && t.skills) weakest = Object.keys(SKILLS).filter((s) => t.skills[s]).sort((a, b) => t.skills[a].th - t.skills[b].th)[0] || null;

    const items = [];
    if (ws.level === null) {
      items.push({ t: "Set up your word trainer", d: "Pick your level to get a few new words each day.", href: "learning.html#words", cta: "Set up", done: false });
    } else {
      if (ws.due > 0) items.push({ t: `Review ${ws.due} word${ws.due === 1 ? "" : "s"}`, d: `They're due now. About ${Math.max(1, Math.round(ws.due / 6))} min.`, href: "learning.html#words", cta: "Review", done: false });
      else if (ws.reviewedToday > 0 || ws.started) items.push({ t: "Review your words", d: ws.reviewedToday ? "All reviews done for now." : "Nothing due right now.", done: true });
      const unseen = ws.total - ws.seen;
      if (ws.newLeft > 0 && unseen > 0) items.push({ t: `Learn ${Math.min(ws.newLeft, unseen)} new word${Math.min(ws.newLeft, unseen) === 1 ? "" : "s"}`, d: `${ws.newToday} of ${ws.perDay} done today${ws.focus.length ? ` · starting with ${ws.focus[0]}` : ""}.`, href: "learning.html#words", cta: "Learn", done: false });
      else items.push({ t: "Learn new words", d: unseen ? `${ws.newToday} new word${ws.newToday === 1 ? "" : "s"} today. Well done!` : "You've seen every word in the trainer!", done: true });
    }
    if (weakest === "r") {
      items.push({ t: "Read one article", d: "Reading is your skill to grow. Then say its main idea in one sentence.", href: "resources.html#articles", cta: "Read", done: st.read === today(), mark: "read" });
    } else if (weakest === "g" || weakest === "v") {
      const cat = weakest === "g" ? "grammar" : "vocab";
      const n = roundsToday(prog, [cat]);
      items.push({ t: weakest === "g" ? "Play one grammar challenge" : "Play one vocabulary quiz", d: n ? `${n} round${n === 1 ? "" : "s"} today.` : `${SKILLS[weakest]} is your skill to grow.`, href: `learning.html?quiz=${cat}#arena`, cta: "Play", done: n > 0 });
    } else {
      const n = roundsToday(prog, ["vocab", "grammar", "gk", "geo", "mixed"]);
      items.push({ t: "Play one quiz round", d: n ? `${n} round${n === 1 ? "" : "s"} today.` : "Any topic. Five questions is enough.", href: "learning.html#arena", cta: "Play", done: n > 0 });
    }

    /* Work on next: the weak topics from the test */
    const cards = W.read().cards;
    const topics = ((t && t.weak) || []).map((name) => {
      const s = skillOf(name);
      const out = { name, skill: s, last: st.topics[name] || "" };
      if (s === "v") {
        const words = W.WORDS.filter((x) => x.t === name);
        out.learned = words.filter((x) => cards[x.id] && cards[x.id].s === -1).length;
        out.total = words.length;
        out.how = `${out.learned} of ${out.total} words learned in the word trainer.`;
        out.href = "learning.html#words"; out.cta = "Practise words";
      } else if (s === "r") {
        out.how = "Read an article slowly, then answer: what is the writer's main point, and how do they feel about it?";
        out.href = "resources.html#articles"; out.cta = "Read an article";
      } else if (GUIDES[name]) {
        out.how = `Read the guide "${GUIDES[name]}", then test yourself with a grammar challenge.`;
        out.href = "resources.html#grammar"; out.cta = "Read the guide";
      } else {
        out.how = "Play a grammar challenge and read each explanation carefully. Ask your teacher for extra practice on this one.";
        out.href = "learning.html?quiz=grammar#arena"; out.cta = "Grammar challenge";
      }
      return out;
    });

    const at = testTime(t);
    const testAge = at ? Math.floor((Date.now() - at) / DAY) : null;
    const days = Array.from(new Set(prog.days.concat(ws.days)));
    return { t, ws, prog, level, weakest, items, topics, testAge, streak: streak(days), active: !!(t || ws.started || prog.games) };
  }

  function mark(key, name) {
    const s = readState();
    if (key === "read") s.read = today();
    if (key === "topic") s.topics[name] = today();
    saveState(s);
  }

  /* ---------- Full path (progress.html) ---------- */
  function todayList(p) {
    const done = p.items.filter((i) => i.done).length;
    return `
      <div class="lp-today">
        <div class="lp-sub"><h3>Today</h3><span>${done} of ${p.items.length} done</span></div>
        <div class="lp-track" aria-hidden="true"><i style="width:${Math.round((done / p.items.length) * 100)}%"></i></div>
        <ol class="lp-items">
          ${p.items.map((i) => `
            <li class="${i.done ? "is-done" : ""}">
              <span class="lp-tick" aria-hidden="true"></span>
              <span class="lp-what"><b>${esc(i.t)}</b><span>${esc(i.d)}</span></span>
              ${i.done ? '<span class="sr-only">Done</span>' : i.href ? `<a class="lp-go" href="${i.href}"${i.mark ? ` data-mark="${i.mark}"` : ""}>${esc(i.cta)}</a>` : ""}
            </li>`).join("")}
        </ol>
        ${done === p.items.length ? '<p class="lp-yay">Today\'s plan is done. See you tomorrow.</p>' : ""}
      </div>`;
  }

  function renderFull() {
    const p = plan();
    const t = p.t;
    if (!p.active) {
      full.innerHTML = `
        <div class="lp lp--start">
          <div>
            <p class="lp-kicker">Your learning path</p>
            <h2 class="lp-title">Get a plan made for you.</h2>
            <p class="lp-p">Take the free 8-minute level test and tick <b>"save my result"</b>. Your path will show your level, the topics to work on next and a short plan for every day, all saved on this device only.</p>
            <div class="btn-row"><a class="btn" href="level-test.html">Take the level test ${arrow}</a><a class="btn btn--ghost-light" href="learning.html#words">Try the word trainer</a></div>
          </div>
        </div>`;
      return;
    }
    const lvl = p.level;
    const name = t && t.name ? esc(t.name) : "";
    const skills = t && t.skills ? Object.keys(SKILLS).map((s) => `
      <div class="lp-skill${s === p.weakest ? " is-weak" : ""}">
        <span>${SKILLS[s]}${s === p.weakest ? " <em>grow this</em>" : ""}</span>
        <span class="lp-meter"><i style="width:${Math.max(6, Math.min(100, ((t.skills[s].th + 3) / 6) * 100))}%"></i></span>
        <b>${esc(t.skills[s].lvl)}</b>
      </div>`).join("") : "";
    const next = lvl !== null && lvl < 5 ? LEVELS[lvl + 1] : null;
    const words = lvl !== null ? p.ws.atLevel(lvl) : null;
    const retake = t && p.testAge !== null && p.testAge >= 28;
    full.innerHTML = `
      <div class="lp">
        <div class="lp-head">
          <div>
            <p class="lp-kicker">Your learning path${p.streak ? ` · <span class="lp-streak">${p.streak}-day streak</span>` : ""}</p>
            <h2 class="lp-title">${name ? `${name}, here's your plan.` : "Here's your plan."}</h2>
          </div>
        </div>
        <div class="lp-grid">
          <div class="lp-level">
            ${lvl !== null ? `
              <div class="lp-badge"><b>${LEVELS[lvl]}</b><span>${NAMES[lvl]}</span></div>
              <p class="lp-small">${t ? `From your level test${t.date ? ` on ${esc(t.date)}` : ""}.` : "The level you chose in the word trainer."}</p>` : ""}
            ${skills ? `<div class="lp-skills">${skills}</div>` : ""}
            ${words ? `
              <p class="lp-small lp-words">${LEVELS[lvl]} words: <b>${words.learned} of ${words.total}</b> learned · ${words.mastered} mastered</p>
              <div class="lp-track" aria-hidden="true"><i style="width:${Math.round((words.learned / words.total) * 100)}%"></i></div>` : ""}
            ${next && t ? `<p class="lp-small">Next goal: <b>${next}</b>.${retake ? "" : " Retake the test about 4 weeks after the last one to see how far you've come."}</p>` : ""}
            ${!t ? `<a class="lp-cta" href="level-test.html">Take the level test for a full plan ${arrow}</a>` : ""}
          </div>
          ${todayList(p)}
        </div>
        ${p.topics.length ? `
          <div class="lp-topics">
            <div class="lp-sub"><h3>Work on next</h3><span>from your level test</span></div>
            <div class="lp-topic-grid">
              ${p.topics.map((x) => `
                <div class="lp-topic lp-topic--${x.skill}">
                  <span class="lp-tag">${SKILLS[x.skill]}</span>
                  <h4>${esc(x.name)}</h4>
                  <p>${esc(x.how)}</p>
                  ${x.total ? `<div class="lp-track" aria-hidden="true"><i style="width:${Math.round((x.learned / x.total) * 100)}%"></i></div>` : ""}
                  <div class="lp-topic-foot">
                    <a class="lp-go" href="${x.href}" data-topic="${esc(x.name)}">${esc(x.cta)}</a>
                    <span>${x.last ? `Practised ${ago(x.last)}` : "Not practised yet"}</span>
                  </div>
                </div>`).join("")}
            </div>
          </div>` : ""}
        ${retake ? `
          <div class="lp-retake">
            <p><b>It's been ${Math.round(p.testAge / 7)} weeks since your level test.</b> Take it again to see your progress and get new topics to work on.</p>
            <a class="btn btn--white" href="level-test.html">Retake the level test ${arrow}</a>
          </div>` : ""}
        <p class="lp-note">Your path is made on this device from your saved level test result, word trainer and quiz scores. Nothing is sent to us. A teacher will always confirm your level before you start a class.</p>
      </div>`;
    wire(full);
  }

  /* ---------- Small card (home and Learning pages) ---------- */
  function renderMini(el) {
    const p = plan();
    const t = p.t;
    if (!t && !p.ws.started) { el.hidden = true; el.innerHTML = ""; return; }
    const done = p.items.filter((i) => i.done).length;
    const nextItem = p.items.find((i) => !i.done && i.href);
    el.hidden = false;
    el.innerHTML = `
      <div class="lp-mini">
        ${p.level !== null ? `<div class="lp-badge lp-badge--sm"><b>${LEVELS[p.level]}</b></div>` : ""}
        <div class="lp-mini-text">
          <p class="lp-kicker">${t && t.name ? `Welcome back, ${esc(t.name)}` : "Welcome back"}${p.streak ? ` · ${p.streak}-day streak` : ""}</p>
          <p class="lp-mini-title">${done === p.items.length ? "Today's plan is done. Great work!" : `Your plan today: <b>${done} of ${p.items.length}</b> done`}</p>
          <p class="lp-mini-next">${nextItem ? `Next: ${esc(nextItem.t)}` : "Come back tomorrow for new words."}</p>
        </div>
        <div class="lp-mini-actions">
          ${nextItem ? `<a class="btn" href="${nextItem.href}"${nextItem.mark ? ` data-mark="${nextItem.mark}"` : ""}>${esc(nextItem.cta)} ${arrow}</a>` : ""}
          <a class="btn btn--ghost" href="progress.html#path">My learning path</a>
        </div>
      </div>`;
    wire(el);
  }

  function wire(el) {
    el.querySelectorAll("[data-mark]").forEach((a) => a.addEventListener("click", () => mark(a.dataset.mark)));
    el.querySelectorAll("[data-topic]").forEach((a) => a.addEventListener("click", () => mark("topic", a.dataset.topic)));
  }

  function render() {
    if (full) renderFull();
    minis.forEach(renderMini);
  }
  render();
  /* Refresh when coming back to the page (words may have become due) */
  document.addEventListener("visibilitychange", () => { if (!document.hidden) render(); });
  window.addEventListener("pageshow", (e) => { if (e.persisted) render(); });
  window.addEventListener("york-progress", render);
  window.YorkPath = { render };
})();
