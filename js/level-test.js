/* =========================================================
   YORK ENGLISH — Free level test (level-test.html)

   How it works
   - 22 questions: grammar (g), vocabulary (v) and short reading (r).
   - Adaptive: each answer updates an estimate of the student's level, and the
     next question is picked to match it. Right answers bring harder questions,
     wrong ones bring easier questions, so 22 questions are enough.
   - Scoring uses a standard test model (item response theory, with a guessing
     allowance for 4-option questions). "Not sure" counts as not knowing,
     with no guessing credit.
   - 8-minute limit. Most people finish in 5–7 minutes.
   - Nothing is sent anywhere. The last result is saved on the student's own
     device only if they tick "save my result", and they can delete it.

   To add questions, add to BANK below:
     { s: "g" | "v" | "r", l: 0–5 (A1, A2, B1, B2, C1, C2), t: "topic",
       q: "question", a: ["CORRECT ANSWER FIRST", "wrong", "wrong", "wrong"],
       p: "reading text (reading questions only)" }
   Answers are shuffled on screen, so always put the correct one first.
   ========================================================= */
(function () {
  const app = document.getElementById("lt-app");
  if (!app) return;

  const BANK = [
    /* ---------- A1 ---------- */
    { s: "g", l: 0, t: "the verb 'to be'", q: "My sister ___ a nurse.", a: ["is", "are", "am", "be"] },
    { s: "g", l: 0, t: "present simple", q: "He ___ football every Saturday.", a: ["plays", "play", "playing", "is play"] },
    { s: "g", l: 0, t: "there is / there are", q: "There ___ two cats in the garden.", a: ["are", "is", "am", "be"] },
    { s: "g", l: 0, t: "simple questions", q: "Where ___ you from?", a: ["are", "is", "do", "am"] },
    { s: "v", l: 0, t: "everyday words", q: "Which one is a fruit?", a: ["banana", "chair", "shoe", "window"] },
    { s: "v", l: 0, t: "opposites", q: "The opposite of <b>hot</b> is…", a: ["cold", "big", "fast", "old"] },
    { s: "v", l: 0, t: "everyday words", q: "I sleep in a ___.", a: ["bed", "table", "cup", "door"] },
    { s: "v", l: 0, t: "days and times", q: "Which day comes after Tuesday?", a: ["Wednesday", "Thursday", "Monday", "Sunday"] },
    { s: "r", l: 0, t: "reading for detail", p: "Hi! I'm Mia. I'm 12 years old. I live in Yangon with my mum, my dad and my little brother. I love cats, but we have a dog called Max.", q: "What pet does Mia have?", a: ["A dog", "A cat", "A bird", "No pet"] },
    { s: "r", l: 0, t: "reading signs and notices", p: "SHOP OPENING TIMES — Monday to Friday: 9am to 6pm. Saturday: 9am to 1pm. Sunday: CLOSED.", q: "When can you NOT go to the shop?", a: ["On Sunday", "On Saturday morning", "On Monday at 10am", "On Friday afternoon"] },
    { s: "r", l: 0, t: "reading for detail", p: "Tom gets up at 7 o'clock. He has breakfast, and then he walks to school. School starts at half past eight.", q: "How does Tom go to school?", a: ["He walks.", "By bus.", "By car.", "By bike."] },

    /* ---------- A2 ---------- */
    { s: "g", l: 1, t: "past simple", q: "We ___ to the beach last weekend.", a: ["went", "go", "goes", "have gone"] },
    { s: "g", l: 1, t: "present continuous", q: "Look! It ___ outside.", a: ["is raining", "rains", "rain", "raining"] },
    { s: "g", l: 1, t: "comparatives", q: "My brother is ___ than me.", a: ["taller", "more tall", "tallest", "the tallest"] },
    { s: "g", l: 1, t: "future with 'going to'", q: "I'm going ___ my grandmother tomorrow.", a: ["to visit", "visit", "visiting", "visited"] },
    { s: "v", l: 1, t: "feelings", q: "I'm really ___. Can I have a sandwich?", a: ["hungry", "thirsty", "sleepy", "bored"] },
    { s: "v", l: 1, t: "places in town", q: "You can borrow books from a ___.", a: ["library", "bakery", "pharmacy", "bookshop"] },
    { s: "v", l: 1, t: "verb + noun phrases", q: "Please ___ the light off when you leave.", a: ["turn", "do", "make", "close"] },
    { s: "v", l: 1, t: "describing people", q: "My sister is very ___. She always helps other people.", a: ["kind", "lazy", "rude", "boring"] },
    { s: "r", l: 1, t: "understanding reasons", p: "Dear Anna, thanks for the birthday present! I wore the scarf yesterday when I went to the park with Lucy. It was really cold, so it was perfect. See you next week! Love, Sara", q: "Why was the present useful yesterday?", a: ["The weather was cold.", "It was Sara's birthday.", "Lucy wanted it.", "Sara went to a party."] },
    { s: "r", l: 1, t: "reading signs and notices", p: "NOTICE: The swimming pool will be closed on Wednesday for cleaning. Wednesday's swimming lessons will move to Thursday at the same time.", q: "What will happen to Wednesday's lessons?", a: ["They will be on Thursday.", "They are cancelled.", "They will start later on Wednesday.", "They will be in a different pool."] },
    { s: "r", l: 1, t: "understanding feelings", p: "Ko Min used to live in a small village, but last year he moved to the city for a new job. He misses the quiet life, but he really enjoys the restaurants and cinemas.", q: "How does Ko Min feel about the city?", a: ["He likes some things but misses the village.", "He hates it.", "He wants to go back to the village now.", "He doesn't like the restaurants."] },

    /* ---------- B1 ---------- */
    { s: "g", l: 2, t: "present perfect", q: "I ___ here since 2019.", a: ["have lived", "live", "am living", "lived"] },
    { s: "g", l: 2, t: "first conditional", q: "If it rains tomorrow, we ___ at home.", a: ["will stay", "would stay", "stayed", "would have stayed"] },
    { s: "g", l: 2, t: "the passive", q: "This bridge ___ in 1932.", a: ["was built", "built", "has built", "is building"] },
    { s: "g", l: 2, t: "past continuous", q: "I was cooking dinner when the phone ___.", a: ["rang", "was ringing", "rings", "has rung"] },
    { s: "g", l: 2, t: "modal verbs", q: "You ___ ride a motorbike without a helmet. It's against the law.", a: ["mustn't", "don't have to", "needn't", "might not"] },
    { s: "v", l: 2, t: "collocations", q: "Can you ___ an eye on my bag for a minute?", a: ["keep", "take", "have", "put"] },
    { s: "v", l: 2, t: "travel words", q: "Our flight was ___ because of the storm.", a: ["cancelled", "rejected", "removed", "refused"] },
    { s: "v", l: 2, t: "phrasal verbs", q: "My dad is trying to ___ smoking.", a: ["give up", "give in", "give out", "give away"] },
    { s: "v", l: 2, t: "-ed / -ing adjectives", q: "She's really ___ in learning Japanese.", a: ["interested", "interesting", "keen", "excited"] },
    { s: "r", l: 2, t: "finding the main problem", p: "Many people think working from home saves time. It's true that you don't have to travel, but some workers say they find it harder to stop working in the evening, because their office is always just a few steps away.", q: "What problem does the text mention?", a: ["It can be hard to finish work for the day.", "Travelling to work takes longer.", "Offices are too far away.", "Workers have less to do."] },
    { s: "r", l: 2, t: "understanding feelings", p: "I'd been looking forward to the concert for months, so when the singer cancelled an hour before the start, I was gutted. Still, the support band played for longer, and to be honest, they were brilliant.", q: "How did the writer feel by the end of the evening?", a: ["Pleasantly surprised", "Still very disappointed", "Angry with the support band", "Bored"] },
    { s: "r", l: 2, t: "applying information", p: "The museum is free for students on the first Monday of every month. On other days, students get 50% off with a valid student card. Group visits must be booked at least a week in advance.", q: "A student visits alone on the second Monday of the month and shows a student card. What do they pay?", a: ["Half the normal price", "Nothing", "The full price", "They can't visit without booking"] },

    /* ---------- B2 ---------- */
    { s: "g", l: 3, t: "second conditional", q: "If I ___ you, I'd talk to her about it.", a: ["were", "am", "would be", "had been"] },
    { s: "g", l: 3, t: "reported speech", q: "She told me that she ___ the film already.", a: ["had seen", "has seen", "sees", "was see"] },
    { s: "g", l: 3, t: "future continuous", q: "This time next week, I ___ on a beach in Bali.", a: ["will be lying", "will lie", "lie", "will have lain"] },
    { s: "g", l: 3, t: "'be used to' + -ing", q: "I'm not used to ___ up so early.", a: ["getting", "get", "got", "have got"] },
    { s: "g", l: 3, t: "relative clauses", q: "The man ___ car was stolen called the police.", a: ["whose", "who", "which", "whom"] },
    { s: "v", l: 3, t: "formal verbs", q: "The company decided to ___ the meeting until next week.", a: ["postpone", "prevent", "pretend", "persuade"] },
    { s: "v", l: 3, t: "collocations", q: "He's ___ a lot of progress this term.", a: ["made", "done", "got", "taken"] },
    { s: "v", l: 3, t: "word forms", q: "Her argument was very ___. Everyone agreed with her.", a: ["convincing", "convinced", "considerate", "conscious"] },
    { s: "v", l: 3, t: "phrasal verbs", q: "I can't ___ up with this noise any longer.", a: ["put", "keep", "come", "catch"] },
    { s: "v", l: 3, t: "commonly confused words", q: "The new law will have a big ___ on small businesses.", a: ["impact", "affect", "effort", "outcome"] },
    { s: "r", l: 3, t: "identifying the main idea", p: "Although electric cars produce no exhaust fumes, critics point out that their environmental benefit depends largely on how the electricity that charges them is generated. In countries that still rely heavily on coal, the advantage is considerably smaller.", q: "What is the main point of the text?", a: ["Electric cars are only as clean as the power they use.", "Electric cars cause more pollution than petrol cars.", "Most countries are replacing coal.", "Critics want electric cars banned."] },
    { s: "r", l: 3, t: "understanding opinion", p: "The app promised to help users 'learn a language in just ten minutes a day'. Reviewers agreed it was fun and well designed, yet several noted that after months of daily use they could recognise plenty of words but still struggled to hold a basic conversation.", q: "What do the reviewers suggest about the app?", a: ["It's enjoyable but not enough to become fluent.", "It's badly designed.", "It teaches conversation better than vocabulary.", "It takes much longer than ten minutes a day."] },
    { s: "r", l: 3, t: "inference", p: "When the café first opened, the owners were determined not to compromise on quality, even if that meant higher prices. Three years on, the queue outside every morning suggests that customers are more than willing to pay for it.", q: "What can we infer from the text?", a: ["The café's approach has been successful.", "The café has lowered its prices.", "Customers complain about the prices.", "The café is struggling to find customers."] },

    /* ---------- C1 ---------- */
    { s: "g", l: 4, t: "third conditional", q: "If she had left earlier, she ___ the train.", a: ["would have caught", "would catch", "will catch", "had caught"] },
    { s: "g", l: 4, t: "inversion", q: "Not only ___ late, but he also forgot the tickets.", a: ["was he", "he was", "he is", "did he be"] },
    { s: "g", l: 4, t: "'would rather' + past", q: "I'd rather you ___ smoke in here.", a: ["didn't", "don't", "won't", "not"] },
    { s: "g", l: 4, t: "modals of deduction", q: "She ___ the email. She replied an hour ago.", a: ["must have read", "must read", "must had read", "must to have read"] },
    { s: "g", l: 4, t: "'it's time' + past", q: "It's high time we ___ a decision.", a: ["made", "make", "will make", "have made"] },
    { s: "v", l: 4, t: "advanced adjectives", q: "The evidence was ___. Nobody could argue with it.", a: ["irrefutable", "implausible", "inconclusive", "irrelevant"] },
    { s: "v", l: 4, t: "collocations", q: "Her speech ___ a lot of criticism.", a: ["drew", "made", "gave", "put"] },
    { s: "v", l: 4, t: "advanced verbs", q: "The minister tried to ___ the importance of the scandal.", a: ["downplay", "outrun", "undergo", "uphold"] },
    { s: "v", l: 4, t: "idioms", q: "To ___ a long story short, we missed the flight.", a: ["cut", "make", "keep", "take"] },
    { s: "r", l: 4, t: "following an argument", p: "Supporters of the four-day week argue that productivity rises when employees are well rested. Sceptics counter that the trials published so far have been small, short and largely limited to office-based firms that volunteered to take part — hardly a representative sample.", q: "What is the sceptics' main concern?", a: ["The evidence may not apply to most workplaces.", "Rested employees are less productive.", "The trials lasted too long.", "Office workers don't want a four-day week."] },
    { s: "r", l: 4, t: "understanding opinion", p: "The author's second novel lacks the raw energy of her debut, but what it loses in urgency it more than makes up for in craft: the prose is tighter and the characters more fully realised.", q: "What is the reviewer's overall view of the second novel?", a: ["It's better overall, though less energetic.", "It's worse than the first in every way.", "It's written in exactly the same style.", "The reviewer hasn't decided yet."] },
    { s: "r", l: 4, t: "following an argument", p: "Few would dispute that social media has transformed how news spreads. What is less often acknowledged is that the speed which makes it so valuable in a crisis is precisely what allows misinformation to outpace any attempt at correction.", q: "According to the writer, what is the problem with social media's speed?", a: ["False information can spread before it's corrected.", "It makes news less useful in a crisis.", "It's slower than traditional news.", "Most people disagree that it's fast."] },

    /* ---------- C2 ---------- */
    { s: "g", l: 5, t: "conditional inversion", q: "Were the government ___ taxes again, there would be protests.", a: ["to raise", "raising", "raise", "raised"] },
    { s: "g", l: 5, t: "inversion", q: "No sooner ___ arrived than it started to pour.", a: ["had we", "we had", "did we", "have we"] },
    { s: "g", l: 5, t: "the subjunctive", q: "It is essential that every student ___ the form by Friday.", a: ["submit", "submitted", "to submit", "submitting"] },
    { s: "g", l: 5, t: "complex comparisons", q: "It's not so much the money ___ the principle that upsets me.", a: ["as", "than", "that", "but"] },
    { s: "v", l: 5, t: "precise adjectives", q: "His explanation was so ___ that nobody could follow it.", a: ["convoluted", "concise", "candid", "coherent"] },
    { s: "v", l: 5, t: "precise adjectives", q: "The ending is deliberately ___, leaving readers to decide for themselves.", a: ["ambiguous", "unanimous", "explicit", "meticulous"] },
    { s: "v", l: 5, t: "easily confused words", q: "She has a real ___ for languages. She picked up Italian in months.", a: ["flair", "flare", "fare", "flaw"] },
    { s: "v", l: 5, t: "advanced verbs", q: "The scandal badly ___ the company's reputation.", a: ["tarnished", "polished", "varnished", "furnished"] },
    { s: "r", l: 5, t: "reading between the lines", p: "To call the policy a failure would be to overstate the case; it achieved several of its narrower aims. Yet to hail it as a triumph, as its architects have been quick to do, is to mistake the absence of disaster for the presence of success.", q: "What is the writer's view of the policy?", a: ["A modest result is being presented as a great success.", "It was a complete failure.", "It was a remarkable triumph.", "It led to disaster."] },
    { s: "r", l: 5, t: "reading between the lines", p: "His memoir is, on the face of it, an act of disarming honesty. Look closer, though, and the confessions turn out to be carefully chosen: every admitted flaw is one that flatters, and the genuinely damaging episodes are passed over in a sentence.", q: "What does the writer suggest about the memoir?", a: ["Its honesty is selective and self-serving.", "It is brutally honest about everything.", "It focuses mostly on damaging episodes.", "It is too long and detailed."] },
    { s: "r", l: 5, t: "tone and implication", p: "The committee's report stops short of recommending an outright ban, opting instead for what it calls 'proportionate oversight' — a phrase elastic enough, critics observe, to accommodate almost any course of action, or none at all.", q: "What do critics imply about 'proportionate oversight'?", a: ["It's so vague it may lead to no real action.", "It is stricter than a ban.", "It clearly sets out the next steps.", "It was the critics' own idea."] }
  ];

  const LEVELS = [
    { code: "A1", name: "Beginner", can: "You can understand and use simple everyday phrases, introduce yourself, and ask and answer basic questions about people and places." },
    { code: "A2", name: "Elementary", can: "You can talk about familiar things like family, shopping, school and work, and understand short, simple messages and notices." },
    { code: "B1", name: "Intermediate", can: "You can handle most everyday situations, describe your experiences and plans, and follow the main points of clear texts on familiar topics." },
    { code: "B2", name: "Upper intermediate", can: "You can chat fluently with native speakers on lots of topics, understand fairly complex texts, and explain your point of view clearly." },
    { code: "C1", name: "Advanced", can: "You can express yourself fluently for social, study and work purposes, and understand long, demanding texts, including what's implied." },
    { code: "C2", name: "Proficient", can: "You can understand almost everything you read or hear and express yourself precisely, even on complex subjects. That's top-level English!" }
  ];
  const SKILLS = { g: "Grammar", v: "Vocabulary", r: "Reading" };
  const PLAN = "gvrgvgvrgvgvrgvgvrgvgv"; /* 22 questions: 8 grammar, 9 vocab, 5 reading */
  const TIME_LIMIT = 8 * 60;
  const STORE = "york-level-test-v1";

  /* ---------- Scoring (3-parameter IRT with fixed slope and guessing) ---------- */
  const SLOPE = 1.3, GUESS = 0.22;
  const GRID = [];
  for (let x = -4.5; x <= 4.5001; x += 0.05) GRID.push(x);
  const diff = (it) => it.l - 2.5;               /* A1 = -2.5 … C2 = +2.5 */
  const pKnow = (th, b) => 1 / (1 + Math.exp(-SLOPE * (th - b)));
  const pRight = (th, b) => GUESS + (1 - GUESS) * pKnow(th, b);
  function estimate(resp, mean, sd) {
    let sw = 0, sx = 0, sxx = 0;
    for (const th of GRID) {
      let w = Math.exp(-0.5 * ((th - mean) / sd) ** 2);
      for (const r of resp) {
        const b = diff(r.it);
        w *= r.skip ? 1 - pKnow(th, b) : r.ok ? pRight(th, b) : 1 - pRight(th, b);
      }
      sw += w; sx += w * th; sxx += w * th * th;
    }
    const m = sx / sw;
    return { m, sd: Math.sqrt(Math.max(sxx / sw - m * m, 0)) };
  }
  /* Bands: A1 < -2 ≤ A2 < -1 ≤ B1 < 0 ≤ B2 < 1 ≤ C1 < 2 ≤ C2 */
  const levelOf = (th) => Math.max(0, Math.min(5, Math.floor(th + 3)));
  const START = { new: -2, some: -0.9, good: 0.3, great: 1.4, "": -0.5 };

  function pickNext(state) {
    const skill = PLAN[state.resp.length];
    const target = state.resp.length < 2 ? state.est - 0.6 : state.est; /* gentle warm-up */
    let pool = BANK.filter((it) => it.s === skill && !state.used.has(it));
    if (!pool.length) pool = BANK.filter((it) => !state.used.has(it));
    let best = null, bestScore = Infinity;
    pool.forEach((it) => {
      const score = Math.abs(diff(it) - target) + Math.random() * 0.35;
      if (score < bestScore) { bestScore = score; best = it; }
    });
    return best;
  }

  /* ---------- Helpers ---------- */
  const $ = (s, el = app) => el.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
  const track = (n, p) => window.yorkTrack && window.yorkTrack(n, p);
  const arrow = window.YORK_ARROW || "";
  const stage = $(".lt-stage");

  function readSaved() { try { return JSON.parse(localStorage.getItem(STORE)); } catch (e) { return null; } }

  /* ---------- Screenshot and copy deterrents ----------
     A website can't fully block screenshots (phone screenshot buttons can't be
     detected at all), so we make them much less useful:
     - questions and answers are shuffled for every student
     - the student's name, date and time are watermarked over the test
     - a friendly reminder shows on the first questions (phones can't detect screenshots)
     - the test hides itself when the window loses focus (screenshot tools on
       computers usually take focus) or when screenshot keys are pressed
     - copying, right-click, text selection and printing are switched off */
  /* Friendly warnings. Phones give websites no way to notice screenshots,
     so on phones the same message is shown as a reminder at the start. */
  const EFFORT = "Just do your real best. There's no pass or fail, and we'll help you find your path from wherever you are.";
  const shield = $(".lt-shield");
  let shieldTimer = null;
  function showShield(title, msg, ms) {
    $(".lt-shield b").textContent = title;
    $(".lt-shield p").textContent = msg;
    app.classList.add("is-shielded");
    clearTimeout(shieldTimer);
    if (ms) shieldTimer = setTimeout(() => app.classList.remove("is-shielded"), ms);
    const ok = $(".lt-shield button");
    if (window.matchMedia("(hover: hover)").matches) ok.focus({ preventScroll: true });
  }
  const hideShield = () => { clearTimeout(shieldTimer); app.classList.remove("is-shielded"); };
  /* Only while answering questions. The results page can be screenshotted, copied and printed. */
  const testing = () => app.classList.contains("is-testing");
  ["copy", "cut", "contextmenu", "dragstart", "selectstart"].forEach((ev) =>
    app.addEventListener(ev, (e) => { if (testing() && !e.target.closest("input")) e.preventDefault(); }));
  document.addEventListener("keydown", (e) => {
    const k = (e.key || "").toLowerCase();
    const shot = k === "printscreen" || (e.metaKey && e.shiftKey) || ((e.ctrlKey || e.metaKey) && (k === "p" || k === "s"));
    if (shot && testing()) {
      if (k !== "printscreen") e.preventDefault();
      strike("shot");
    }
  });
  document.addEventListener("keyup", (e) => {
    if ((e.key || "").toLowerCase() === "printscreen" && testing()) {
      strike("shot");
      try { navigator.clipboard && navigator.clipboard.writeText(""); } catch (err) { /* ignore */ }
    }
  });
  window.addEventListener("beforeprint", () => { if (testing()) app.classList.add("is-shielded"); });
  window.addEventListener("afterprint", hideShield);

  /* Warnings: leaving the page or pressing screenshot keys counts once per
     popup. 2 warnings are allowed; the 3rd cancels the test with no result. */
  const MAX_WARNINGS = 2;
  let state = null;
  function strike(kind) {
    if (!state || state.done || state.paused) return;
    state.paused = true;
    state.away += 1;
    if (state.away > MAX_WARNINGS) { cancel(); return; }
    const left = MAX_WARNINGS - state.away;
    const count = left ? ` This is warning ${state.away} of ${MAX_WARNINGS}.` : " This is your last warning: next time, the test will be cancelled.";
    if (kind === "shot") showShield("Hey, no screenshots during the test!", EFFORT + count);
    else showShield("Test paused", "Please do it with your real effort: no help and no searching. We'll help you find your path! The timer's still running." + count);
  }
  const away = () => strike("away");
  window.addEventListener("blur", away);
  document.addEventListener("visibilitychange", () => { if (document.hidden) away(); });
  /* No focus check here: iPhones often report "no focus" just after you
     return from another app, which made this button do nothing. */
  $(".lt-shield button").addEventListener("click", () => {
    if (state) state.paused = false;
    hideShield();
  });

  function watermark(name) {
    const d = new Date();
    const text = `${name} · ${d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} · YORK ENGLISH`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="340" height="170"><text x="0" y="100" transform="rotate(-24 170 85)" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#071B3A" fill-opacity=".075">${esc(text)}</text></svg>`;
    app.style.setProperty("--lt-wm", `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`);
  }

  /* ---------- Screens ----------
     Step 1: rules and privacy notice (both must be agreed).
     Step 2: about you (name, age group, goal, self-rating).
     If you change what the test collects or sends, update the privacy notice
     below AND the "Level test" section of privacy.html. */
  const deleteSaved = () => { try { localStorage.removeItem(STORE); } catch (e) { /* ignore */ } };
  let prefs = { save: false };

  function intro() {
    const saved = readSaved();
    app.classList.remove("is-testing");
    app.style.removeProperty("--lt-wm");
    stage.innerHTML = `
      <div class="lt-intro">
        <p class="eyebrow">Step 1 of 2 · Before you start</p>
        <h2 class="lt-h">Hey! Let's find your level.</h2>
        <p class="lt-lead">No pressure, and no grades. In about 6 minutes, we'll tell you your level from <b>A1</b> to <b>C2</b>, what you're good at and what to work on next. First, two quick things to read.</p>
        <ul class="lt-facts">
          <li><b>22</b><span>quick questions</span></li>
          <li><b>8 min</b><span>time limit</span></li>
          <li><b>A1–C2</b><span>your level</span></li>
        </ul>

        <section class="lt-box lt-box--rules" aria-labelledby="lt-rules-title">
          <h3 id="lt-rules-title">Test rules</h3>
          <ol>
            <li><b>Do it on your own.</b> No help from friends, family or teachers.</li>
            <li><b>No dictionaries, translators, AI or searching.</b> We want <i>your</i> level, not Google's.</li>
            <li><b>Finish in one go.</b> You have 8 minutes, and the timer keeps running if you leave the page.</li>
            <li><b>Two warnings, then it's cancelled.</b> Leaving the test page or trying to take a screenshot gives you a warning. After 2 warnings, the next one cancels the test and you get no result. Tip: turn on Do Not Disturb so calls and messages don't interrupt you.</li>
            <li><b>No going back.</b> The questions change as you go: they get harder when you're doing well.</li>
            <li><b>Not sure? Tap "Not sure".</b> It's better than guessing and makes your result more accurate.</li>
            <li><b>Keep the questions private.</b> Screenshots and copying are switched off while you answer. Please don't share the questions.</li>
            <li><b>For YORK ENGLISH only.</b> Your result helps us place you in the right class. It isn't an official qualification.</li>
          </ol>
        </section>

        <section class="lt-box lt-box--privacy" aria-labelledby="lt-privacy-title">
          <h3 id="lt-privacy-title">Your privacy</h3>
          <p class="lt-box-lead"><b>Your test stays on your device.</b> We don't need your email, phone number or an account, and nothing you type is sent to YORK ENGLISH.</p>
          <ul>
            <li><b>Your name</b> is only used to show your result and your score report. A nickname is fine.</li>
            <li><b>Your answers</b> are checked inside your browser. They are never sent anywhere and disappear when you close the page.</li>
            <li><b>Your result</b> is only saved on this device if you choose to below, and you can delete it any time.</li>
            <li><b>Your score report</b> is made on your device and only downloads if you tap the button.</li>
            <li><b>We only see your result if you send it to us</b> using "Book a level check", which opens our contact form for you to check first.</li>
            <li><b>Website statistics:</b> only if you accepted cookies, Google Analytics records anonymous test statistics, such as that a test was finished and the level reached. It never receives your name or answers.</li>
            <li><b>Under 18?</b> Please ask a parent or guardian to read this with you.</li>
          </ul>
          <p class="lt-small">Read more in our <a href="privacy#level-test">privacy policy</a>.</p>
        </section>

        <form class="lt-agree" novalidate>
          <label class="check"><input type="checkbox" name="rules"><span>I'll follow the test rules.</span></label>
          <label class="check"><input type="checkbox" name="privacy"><span>I've read how my privacy is protected.</span></label>
          <label class="check lt-optional"><input type="checkbox" name="save"><span><b>Optional:</b> save my result on this device so I can see it later and get my own learning path and word trainer plan. <i>Leave this off on a shared or school computer.</i></span></label>
          <p class="err" aria-live="polite"></p>
          <button class="btn" type="submit">Continue ${arrow}</button>
        </form>
        ${saved ? `<p class="lt-last">A result is saved on this device: <b>${esc(saved.level)}</b> on ${esc(saved.date)}. <button type="button" class="lt-link" data-show-last>See it</button> · <button type="button" class="lt-link" data-delete-last>Delete it</button></p>` : ""}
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
      aboutYou();
    });
    const last = $("[data-show-last]");
    if (last) last.addEventListener("click", () => results(saved));
    const del = $("[data-delete-last]");
    if (del) del.addEventListener("click", () => { deleteSaved(); $(".lt-last").textContent = "Done. Your saved result has been deleted from this device."; });
  }

  function aboutYou() {
    stage.innerHTML = `
      <div class="lt-intro">
        <p class="eyebrow">Step 2 of 2 · About you</p>
        <h2 class="lt-h">Nearly there!</h2>
        <p class="lt-lead">This helps us suggest the right classes for you. It stays on your device.</p>
        <form class="lt-form" novalidate>
          <div class="field"><label for="lt-name">Your name or nickname (shown on your result) <span class="req">*</span></label>
            <input id="lt-name" name="name" type="text" maxlength="40" autocomplete="off" placeholder="e.g. Aung Min" required><span class="err" aria-live="polite"></span></div>
          <div class="form-row two">
            <div class="field"><label for="lt-age">You are…</label>
              <select id="lt-age" name="age"><option value="adult">An adult (18+)</option><option value="teen">A teenager (13–17)</option><option value="kid">A child (7–12)</option></select></div>
            <div class="field"><label for="lt-goal">English for…</label>
              <select id="lt-goal" name="goal"><option value="everyday">Everyday life</option><option value="speaking">Speaking with confidence</option><option value="work">Work and career</option><option value="study">Study abroad or IELTS</option><option value="school">School</option></select></div>
          </div>
          <fieldset class="lt-self">
            <legend>How's your English right now?</legend>
            <label><input type="radio" name="self" value="new"><span>Just starting</span></label>
            <label><input type="radio" name="self" value="some"><span>I know some</span></label>
            <label><input type="radio" name="self" value="good"><span>Pretty good</span></label>
            <label><input type="radio" name="self" value="great"><span>Really strong</span></label>
          </fieldset>
          <div class="btn-row">
            <button class="btn" type="submit">Start the test ${arrow}</button>
            <button class="btn btn--ghost" type="button" data-back>Back</button>
          </div>
        </form>
      </div>`;
    const form = $(".lt-form");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const err = $(".err", form);
      if (name.length < 1) { err.textContent = "Add a name or nickname for your result."; form.elements.name.focus(); return; }
      err.textContent = "";
      const self = (form.querySelector("input[name=self]:checked") || {}).value || "";
      start({ name, age: form.elements.age.value, goal: form.elements.goal.value, self, save: prefs.save });
    });
    $("[data-back]").addEventListener("click", intro);
    app.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  let timer = null;
  function start(who) {
    state = { who, resp: [], used: new Set(), est: START[who.self], t0: Date.now(), away: 0, done: false };
    watermark(who.name);
    app.classList.add("is-testing");
    window.addEventListener("beforeunload", warnLeave);
    track("level_test_start", { self_rating: who.self || "none" });
    clearInterval(timer);
    timer = setInterval(tick, 1000);
    app.scrollIntoView({ behavior: "smooth", block: "start" });
    ask();
  }
  function warnLeave(e) { if (state && !state.done) { e.preventDefault(); e.returnValue = ""; } }
  const left = () => TIME_LIMIT - Math.floor((Date.now() - state.t0) / 1000);
  function tick() {
    const t = $(".lt-time");
    const s = left();
    if (t) { t.textContent = mmss(s); t.classList.toggle("is-low", s <= 60); }
    if (s <= 0) finish(true);
  }

  function ask() {
    const it = pickNext(state);
    state.used.add(it);
    state.cur = { it, shown: Date.now() };
    const n = state.resp.length;
    const opts = shuffle(it.a.map((text, i) => ({ text, ok: i === 0 })));
    stage.innerHTML = `
      <div class="lt-bar">
        <span class="lt-count">Question <b>${n + 1}</b> of ${PLAN.length}</span>
        <span class="lt-tag">${SKILLS[it.s]}</span>
        <span class="lt-time" aria-label="Time left">${mmss(left())}</span>
      </div>
      <div class="lt-progress"><span style="width:${(n / PLAN.length) * 100}%"></span></div>
      ${n < 2 ? `<p class="lt-reminder"><img src="assets/img/lion-navy.svg" alt=""><span><b>Do your real best.</b> No help, no searching, no screenshots. We'll help you find your path!</span></p>` : ""}
      <div class="lt-q">
        ${it.p ? `<blockquote class="lt-passage">${esc(it.p)}</blockquote>` : ""}
        <p class="lt-question" id="lt-question">${it.q.replace(/___/g, '<span class="lt-gap">_____</span>')}</p>
        <div class="lt-opts" role="group" aria-labelledby="lt-question">
          ${opts.map((o, i) => `<button type="button" class="lt-opt" data-i="${i}"><kbd>${i + 1}</kbd><span>${esc(o.text)}</span></button>`).join("")}
        </div>
        <button type="button" class="lt-skip">Not sure, skip this one</button>
      </div>`;
    const lock = (btn, ok, skip) => {
      if (state.cur.locked) return;
      state.cur.locked = true;
      stage.querySelectorAll("button").forEach((b) => (b.disabled = true));
      if (btn) btn.classList.add("is-picked");
      answer(ok, skip);
    };
    stage.querySelectorAll(".lt-opt").forEach((b) => b.addEventListener("click", () => lock(b, opts[+b.dataset.i].ok, false)));
    $(".lt-skip").addEventListener("click", () => lock(null, false, true));
    state.keys = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const i = parseInt(e.key, 10) - 1;
      if (i >= 0 && i < opts.length) stage.querySelectorAll(".lt-opt")[i].click();
    };
    if (window.matchMedia("(hover: hover)").matches) $(".lt-opt").focus({ preventScroll: true });
  }
  document.addEventListener("keydown", (e) => { if (state && !state.done && state.keys && testing() && !app.classList.contains("is-shielded")) state.keys(e); });

  function answer(ok, skip) {
    state.resp.push({ it: state.cur.it, ok, skip, ms: Date.now() - state.cur.shown });
    state.est = estimate(state.resp, START[state.who.self], 1.5).m;
    setTimeout(() => (state.resp.length >= PLAN.length ? finish(false) : ask()), 260);
  }

  function finish(timeUp) {
    if (state.done) return;
    state.done = true;
    clearInterval(timer);
    window.removeEventListener("beforeunload", warnLeave);
    app.classList.remove("is-testing");
    hideShield();
    const resp = state.resp;
    const all = estimate(resp, -0.3, 1.8); /* final score ignores the self-rating */
    const idx = levelOf(all.m);
    const skills = {};
    Object.keys(SKILLS).forEach((s) => {
      const rs = resp.filter((r) => r.it.s === s);
      const e = rs.length ? estimate(rs, all.m, 0.8).m : all.m;
      skills[s] = { th: e, lvl: LEVELS[levelOf(e)].code, n: rs.length, right: rs.filter((r) => r.ok).length };
    });
    const pos = all.m + 3 - idx; /* 0–1 inside the band */
    const strong = [], weak = [];
    resp.filter((r) => r.ok).sort((a, b) => b.it.l - a.it.l).forEach((r) => { if (!strong.includes(r.it.t)) strong.push(r.it.t); });
    resp.filter((r) => !r.ok).sort((a, b) => a.it.l - b.it.l).forEach((r) => { if (!weak.includes(r.it.t) && !strong.slice(0, 3).includes(r.it.t)) weak.push(r.it.t); });
    const d = new Date();
    const result = {
      name: state.who.name, age: state.who.age, goal: state.who.goal,
      level: LEVELS[idx].code, idx, th: +all.m.toFixed(2), sd: +all.sd.toFixed(2), pos: +pos.toFixed(2),
      skills, strong: strong.slice(0, 3), weak: weak.slice(0, 3),
      answered: resp.length, right: resp.filter((r) => r.ok).length, skipped: resp.filter((r) => r.skip).length,
      secs: Math.min(TIME_LIMIT, Math.round((Date.now() - state.t0) / 1000)), timeUp, away: state.away,
      date: d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), at: d.getTime(),
      id: makeId(d, LEVELS[idx].code)
    };
    result.saved = !!state.who.save;
    if (result.saved) { try { localStorage.setItem(STORE, JSON.stringify(result)); } catch (e) { result.saved = false; } }
    track("level_test_complete", { level: result.level, answered: result.answered, time_up: timeUp });
    results(result);
  }

  function cancel() {
    state.done = true;
    clearInterval(timer);
    window.removeEventListener("beforeunload", warnLeave);
    app.classList.remove("is-testing");
    app.style.removeProperty("--lt-wm");
    hideShield();
    track("level_test_cancelled", { answered: state.resp.length });
    stage.innerHTML = `
      <div class="lt-intro lt-cancelled">
        <p class="eyebrow">Test cancelled</p>
        <h2 class="lt-h">Let's try that again another time.</h2>
        <p class="lt-lead">You left the test or tried to take a screenshot ${MAX_WARNINGS + 1} times, so we can't give you a fair result this time. No result has been made or saved.</p>
        <p class="lt-lead">No worries! When you're ready, find a quiet moment and do it on your own with your real effort. We'll help you find your path.</p>
        <div class="btn-row mt-2">
          <button type="button" class="btn" data-restart>Start again ${arrow}</button>
          <a class="btn btn--ghost" href="contact?programme=Level%20assessment#enquire">Ask a teacher instead</a>
        </div>
      </div>`;
    $("[data-restart]").addEventListener("click", () => { state = null; intro(); });
    app.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function makeId(d, code) {
    const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    const rnd = Array.from({ length: 4 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");
    return `YE-${ymd}-${code}-${rnd}`;
  }

  /* ---------- Score report image (PNG, drawn on a canvas) ----------
     Shown on the results page. Students can download it with the button
     (nothing downloads automatically) or simply take a screenshot.
     It says clearly that it's for YORK ENGLISH placement only. */
  const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  async function drawReport(r) {
    const W = 2000, H = 1414;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const x = c.getContext("2d");
    try { await Promise.all(['400 80px "Bebas Neue"', '800 40px Montserrat', '400 30px Inter', '600 30px Inter'].map((f) => document.fonts.load(f))); } catch (e) { /* fall back to system fonts */ }
    const [logo, lion] = await Promise.all([loadImg("assets/img/logo-white.svg"), loadImg("assets/img/lion-navy.svg")]);
    const navy = "#071B3A", red = "#E50920", muted = "#55637A", ink = "#2B3A52";
    const spacing = (px) => { if ("letterSpacing" in x) x.letterSpacing = px + "px"; };
    const text = (t, cx, y, f, color, max, align) => { x.font = f; x.fillStyle = color; x.textAlign = align || "center"; x.fillText(t, cx, y, max || W - 300); };
    const label = (t, cx, y, color, align) => { spacing(6); text(t, cx, y, '800 26px Montserrat, Arial, sans-serif', color || muted, 0, align || "left"); spacing(0); };

    x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
    if (lion) { x.globalAlpha = 0.04; x.drawImage(lion, W - 760, H - 800, 680, 680 * 719 / 643); x.globalAlpha = 1; }
    x.fillStyle = navy; x.fillRect(0, 0, W, 210);
    x.fillStyle = red; x.fillRect(0, 210, W, 10);
    /* white-and-red logo (the same one the site footer uses) on the navy band */
    if (logo) { const lw = 330, lh = lw * 719 / 1357; x.drawImage(logo, 90, 105 - lh / 2, lw, lh); }
    spacing(8); text("LEVEL TEST", W - 100, 98, '800 30px Montserrat, Arial, sans-serif', "#9FB0C9", 0, "right");
    text("SCORE REPORT", W - 100, 150, '800 46px Montserrat, Arial, sans-serif', "#fff", 0, "right"); spacing(0);

    label("STUDENT", 100, 320, muted);
    text(r.name, 100, 440, '400 120px "Bebas Neue", Impact, sans-serif', navy, 1150, "left");
    text(`Taken on ${r.date}   ·   ${r.right} of ${r.answered} correct   ·   Time: ${mmss(r.secs)}`, 100, 505, '400 30px Inter, Arial, sans-serif', ink, 1150, "left");

    /* overall level */
    const cx = W - 330, cy = 395, rad = 135;
    x.beginPath(); x.arc(cx, cy, rad + 14, 0, Math.PI * 2); x.fillStyle = "#E9EEF4"; x.fill();
    x.beginPath(); x.arc(cx, cy, rad, 0, Math.PI * 2); x.fillStyle = navy; x.fill();
    x.textBaseline = "middle"; text(r.level, cx, cy + 8, '400 160px "Bebas Neue", Impact, sans-serif', "#fff"); x.textBaseline = "alphabetic";
    text(LEVELS[r.idx].name, cx, cy + rad + 62, '800 32px Montserrat, Arial, sans-serif', navy, 420);
    label("OVERALL LEVEL (CEFR)", cx, cy + rad + 108, muted, "center");

    /* A1–C2 scale */
    const sx = 100, sw = W - 200, sy = 700, cell = sw / 6;
    label("WHERE YOU ARE ON THE SCALE", sx, sy - 40, muted);
    LEVELS.forEach((l, i) => {
      x.fillStyle = i === r.idx ? red : "#E9EEF4"; x.fillRect(sx + i * cell + 3, sy, cell - 6, 70);
      text(l.code, sx + i * cell + cell / 2, sy + 47, '800 30px Montserrat, Arial, sans-serif', i === r.idx ? "#fff" : muted);
    });

    /* skills */
    const ky = 880;
    label("SKILLS", sx, ky, muted);
    [["Grammar", r.skills.g], ["Vocabulary", r.skills.v], ["Reading", r.skills.r]].forEach(([name, sk], i) => {
      const y = ky + 60 + i * 62;
      text(name, sx, y + 12, '600 32px Inter, Arial, sans-serif', navy, 300, "left");
      const bx = sx + 300, bw = 560, pct = Math.max(0.06, Math.min(1, (sk.th + 3) / 6));
      x.fillStyle = "#E9EEF4"; x.fillRect(bx, y - 10, bw, 26);
      x.fillStyle = navy; x.fillRect(bx, y - 10, bw * pct, 26);
      text(sk.lvl, bx + bw + 30, y + 12, '800 32px Montserrat, Arial, sans-serif', navy, 0, "left");
    });

    /* strengths and next steps */
    const col = 1130;
    const list = (title, items, y0, color) => {
      label(title, col, y0, color);
      items.slice(0, 3).forEach((t, i) => text(`•  ${t.charAt(0).toUpperCase()}${t.slice(1)}`, col, y0 + 52 + i * 44, '400 30px Inter, Arial, sans-serif', ink, 760, "left"));
    };
    list("GOOD AT", r.strong.length ? r.strong : ["Giving it a go"], ky, "#0E8F83");
    list("WORK ON NEXT", r.weak.length ? r.weak : ["Harder reading and vocabulary"], ky + 210, red);

    x.fillStyle = "#E9EEF4"; x.fillRect(100, 1250, W - 200, 2);
    text(`Report ID: ${r.id}`, 100, 1305, '600 26px Inter, Arial, sans-serif', muted, 0, "left");
    text("www.yorkedu.study", W - 100, 1305, '600 26px Inter, Arial, sans-serif', muted, 0, "right");
    text("For YORK ENGLISH programme placement only. This is a score report, not a certificate or an official English qualification.", W / 2, 1360, 'italic 400 24px Inter, Arial, sans-serif', muted);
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
      a.download = `YORK-ENGLISH-score-report-${r.level}-${r.name.replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "") || "student"}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      track("level_report_download", { level: r.level });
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
      young: ["Young Learners", "programmes#young", "Fun, active English for ages 7 to 12."],
      teens: ["Teens English", "programmes#teens", "English for school, exams and friends, for ages 13 to 17."],
      grammar: ["Grammar & Writing Foundations", "programmes#grammar", "A strong base in grammar and clear writing."]
    };
    if (r.age === "kid") out.push("young");
    else if (r.age === "teen") out.push("teens");
    if (r.goal === "study") {
      out.push(L >= 2 ? "ielts" : "general");
      if (L >= 3) out.push("academic");
    } else if (r.goal === "work") out.push(L >= 2 ? "business" : "general");
    else if (r.goal === "speaking") out.push(L >= 1 ? "speaking" : "general");
    else out.push("general");
    if (L <= 1) out.push("grammar");
    if (L >= 2 && r.goal !== "speaking") out.push("speaking");
    return Array.from(new Set(out)).slice(0, 2).map((k) => P[k]);
  }

  function results(r) {
    app.style.removeProperty("--lt-wm");
    if (!r.id) r.id = makeId(new Date(), r.level);
    const lv = LEVELS[r.idx];
    const next = LEVELS[Math.min(5, r.idx + 1)];
    const where = r.idx === 5 ? "You're at the very top of the scale." :
      r.pos >= 0.7 ? `You're a <b>high ${lv.code}</b>, so ${next.code} is close!` :
      r.pos <= 0.3 && r.idx > 0 ? `You're an <b>early ${lv.code}</b>: you've just moved up into this level.` :
      `You're a <b>solid ${lv.code}</b>.`;
    const marker = Math.max(1, Math.min(99, ((r.th + 3) / 6) * 100));
    const msg = encodeURIComponent(`Hi! I took the online level test and got ${r.level} (grammar ${r.skills.g.lvl}, vocabulary ${r.skills.v.lvl}, reading ${r.skills.r.lvl}). I'd like to find the right class for me. Report ID: ${r.id}`);
    const contact = `contact?programme=Level%20assessment&level=${r.level}&message=${msg}#enquire`;
    const progs = recommend(r);
    const pathCard = r.saved || (readSaved() && readSaved().id === r.id)
      ? `<section class="lt-card lt-path">
          <div><h3>Your learning path is ready</h3><p>Your level and the topics above are now your personal plan: daily words at ${r.level} in the word trainer, starting with what you need most, plus the right guides and quizzes. It's all on this device.</p></div>
          <div class="btn-row"><a class="btn" href="progress#path">See my learning path ${arrow}</a><a class="btn btn--ghost" href="learning#words">Start the word trainer</a></div>
        </section>` : "";
    stage.innerHTML = `
      <div class="lt-result">
        <p class="eyebrow">${r.timeUp ? "Time's up! Here's your result" : "Done! Here's your result"}</p>
        <div class="lt-hero">
          <div class="lt-badge"><b>${lv.code}</b><span>${lv.name}</span></div>
          <div>
            <h2 class="lt-h">Roar, ${esc(r.name)}! Nice one!</h2>
            <p class="lt-lead">${where} ${lv.can}</p>
          </div>
        </div>

        <div class="lt-scale" aria-label="Your level on the A1 to C2 scale">
          ${LEVELS.map((l, i) => `<span class="${i === r.idx ? "is-you" : ""}">${l.code}</span>`).join("")}
          <i style="left:${marker}%"></i>
        </div>

        <div class="lt-grid">
          <section class="lt-card">
            <h3>Your skills</h3>
            ${Object.keys(SKILLS).map((s) => `
              <div class="lt-skill">
                <span>${SKILLS[s]}</span>
                <span class="lt-meter"><i style="width:${Math.max(6, Math.min(100, ((r.skills[s].th + 3) / 6) * 100))}%"></i></span>
                <b>${r.skills[s].lvl}</b>
              </div>`).join("")}
            <p class="lt-small">You answered ${r.right} of ${r.answered} correctly${r.skipped ? ` and skipped ${r.skipped}` : ""} in ${mmss(r.secs)}. Remember, the questions got harder as you went, so the level matters more than the score.</p>
          </section>
          <section class="lt-card">
            <h3>You're good at</h3>
            <ul class="lt-list lt-list--good">${(r.strong.length ? r.strong : ["giving it a go! Our free quizzes are a great warm-up"]).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
            <h3 class="mt-1">Work on next</h3>
            <ul class="lt-list lt-list--next">${(r.weak.length ? r.weak : [`harder ${next.code} reading and vocabulary`]).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          </section>
        </div>

        ${pathCard}

        <section class="lt-card lt-report" hidden>
          <div class="lt-report-img"><img alt="Your YORK ENGLISH level test score report"></div>
          <div>
            <h3>Your score report</h3>
            <p>Want to keep it? Download the picture or just take a screenshot. Show it to our team when you join, and we'll know where to start.</p>
            <button type="button" class="btn btn--navy" data-report>Download score report ${arrow}</button>
          </div>
        </section>

        <section class="lt-card lt-card--navy">
          <h3>Classes that fit you</h3>
          <div class="lt-progs">
            ${progs.map((p) => `<a class="lt-prog" href="${p[1]}"><b>${p[0]}</b><span>${p[2]}</span></a>`).join("")}
          </div>
          <div class="btn-row mt-2">
            <a class="btn btn--white" href="${contact}">Book a level check with a teacher ${arrow}</a>
            <button type="button" class="btn btn--ghost-light" data-again>Take the test again</button>
          </div>
        </section>

        <section class="lt-card lt-path">
          <div><h3>Want your speaking and writing checked too?</h3><p>Book an <b>Expert level check</b>: a 30-minute live call with a teacher, a marked writing task, and a written report with your level for all four skills.</p></div>
          <div class="btn-row"><a class="btn btn--navy" href="expert-check">See the expert level check ${arrow}</a></div>
        </section>

        <p class="lt-note"><b>Good to know:</b> this result is for placing you in a YORK ENGLISH programme. It's a quick estimate from ${r.answered} questions, not an official qualification for schools, jobs or visas. It checks grammar, vocabulary and reading. Speaking and writing need a real person, so a teacher will confirm your level before you start a class.${r.away ? ` You had ${r.away === 1 ? "1 warning" : r.away + " warnings"} during the test.` : ""}</p>
        <p class="lt-note lt-privacy-note" data-saved-note></p>
      </div>`;
    $("[data-again]").addEventListener("click", () => { state = null; intro(); app.scrollIntoView({ behavior: "smooth", block: "start" }); });
    showReport(r);
    const note = $("[data-saved-note]");
    const savedNow = () => { const x = readSaved(); return !!(x && x.id === r.id); };
    const paintNote = () => {
      note.innerHTML = savedNow()
        ? '<b>Privacy:</b> this result is saved on this device only. <button type="button" class="lt-link" data-delete>Delete it from this device</button>'
        : "<b>Privacy:</b> this result isn't saved anywhere. When you close this page it's gone, so download your score report or take a screenshot if you want to keep it.";
      const del = $("[data-delete]", note);
      if (del) del.addEventListener("click", () => { deleteSaved(); paintNote(); });
    };
    paintNote();
    app.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  intro();
})();
