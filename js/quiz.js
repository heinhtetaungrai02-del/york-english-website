/* =========================================================
   YORK ENGLISH — Quiz arena + learning games
   Add questions to BANK below: { q, a: [4 options], c: index of correct, x: explanation }
   ========================================================= */
(function () {
  const BANK = {
    vocab: {
      label: "Vocabulary",
      color: "#2F6FEB",
      items: [
        { q: "Choose the closest meaning of <mark>reluctant</mark>.", a: ["Eager", "Unwilling", "Confused", "Exhausted"], c: 1, x: "Reluctant means unwilling or hesitant to do something." },
        { q: "Which word means <mark>to make something better</mark>?", a: ["Deteriorate", "Improve", "Neglect", "Postpone"], c: 1, x: "Improve = make better. Deteriorate is the opposite." },
        { q: "A <mark>colleague</mark> is…", a: ["A person you work with", "A university course", "A type of college", "A close relative"], c: 0, x: "A colleague is someone you work with, especially in a profession." },
        { q: "Choose the opposite of <mark>generous</mark>.", a: ["Kind", "Wealthy", "Mean", "Polite"], c: 2, x: "Mean (meaning unwilling to share) is the opposite of generous." },
        { q: "Which word best completes: <mark>The museum was so ___ that we spent the whole day there.</mark>", a: ["fascinating", "fascinated", "fascinate", "fascination"], c: 0, x: "-ing adjectives describe the thing that causes the feeling: the museum was fascinating." },
        { q: "<mark>Ubiquitous</mark> means…", a: ["Very rare", "Found everywhere", "Extremely old", "Difficult to understand"], c: 1, x: "Ubiquitous describes something that seems to be everywhere, like smartphones." },
        { q: "Which phrasal verb means <mark>to continue</mark>?", a: ["Give up", "Carry on", "Put off", "Turn down"], c: 1, x: "Carry on = continue. Give up = stop trying. Put off = postpone. Turn down = refuse." },
        { q: "A <mark>milestone</mark> is…", a: ["A heavy stone", "An important stage in progress", "A unit of distance only", "A type of monument"], c: 1, x: "Figuratively, a milestone is a significant point in development." },
        { q: "Choose the word that means <mark>to say something is true without proof</mark>.", a: ["Claim", "Prove", "Deny", "Confirm"], c: 0, x: "To claim is to state something is true, usually without giving proof." },
        { q: "Which word describes someone who is <mark>easy to talk to</mark>?", a: ["Approachable", "Arrogant", "Anxious", "Ambitious"], c: 0, x: "Approachable people are friendly and easy to talk to." },
        { q: "<mark>Meticulous</mark> work is…", a: ["Careless", "Very careful and precise", "Quickly finished", "Expensive"], c: 1, x: "Meticulous means showing great attention to detail." },
        { q: "Which word means <mark>a short journey for pleasure</mark>?", a: ["Voyage", "Commute", "Excursion", "Migration"], c: 2, x: "An excursion is a short trip, usually for leisure or education." }
      ]
    },
    grammar: {
      label: "Grammar",
      color: "#0FA394",
      items: [
        { q: "She ___ in Singapore since 2020.", a: ["lives", "is living", "has lived", "lived"], c: 2, x: "Use the present perfect with 'since' for actions continuing to now." },
        { q: "If I ___ more time, I would learn another language.", a: ["have", "had", "will have", "would have"], c: 1, x: "Second conditional: if + past simple, would + base verb." },
        { q: "Choose the correct sentence.", a: ["He don't like coffee.", "He doesn't likes coffee.", "He doesn't like coffee.", "He not like coffee."], c: 2, x: "Third person singular negative: doesn't + base verb (like)." },
        { q: "This is ___ book I told you about.", a: ["a", "an", "the", "—"], c: 2, x: "Use 'the' when both speakers know which specific book." },
        { q: "By the time we arrived, the film ___.", a: ["already started", "had already started", "has already started", "was already start"], c: 1, x: "Past perfect shows an action completed before another past action." },
        { q: "There are ___ students in the library today.", a: ["much", "a little", "few", "a lot"], c: 2, x: "'Few' is used with countable plural nouns. 'A lot' needs 'of'." },
        { q: "The report ___ by the team last week.", a: ["was written", "wrote", "has written", "is writing"], c: 0, x: "Passive voice in the past: was/were + past participle." },
        { q: "She asked me where ___.", a: ["do I live", "I lived", "did I live", "I am live"], c: 1, x: "Reported questions use statement word order and usually backshift tense." },
        { q: "I'm looking forward ___ you.", a: ["to meet", "meeting", "to meeting", "meet"], c: 2, x: "'Look forward to' is followed by a noun or -ing form: to meeting." },
        { q: "Neither the teacher nor the students ___ ready.", a: ["was", "were", "is", "be"], c: 1, x: "With neither…nor, the verb agrees with the nearer subject (students → were)." },
        { q: "Which sentence uses the comparative correctly?", a: ["This task is more easier.", "This task is easier.", "This task is most easy.", "This task is easiest than that."], c: 1, x: "Short adjectives take -er: easy → easier. Never 'more easier'." },
        { q: "You ___ wear a uniform. It's optional.", a: ["mustn't", "don't have to", "can't", "shouldn't to"], c: 1, x: "'Don't have to' = not necessary. 'Mustn't' = not allowed." }
      ]
    },
    gk: {
      label: "General Knowledge",
      color: "#E59A00",
      items: [
        { q: "How many continents are there on Earth?", a: ["5", "6", "7", "8"], c: 2, x: "The seven continents: Africa, Antarctica, Asia, Australia/Oceania, Europe, North America and South America." },
        { q: "Which planet is known as the Red Planet?", a: ["Venus", "Mars", "Jupiter", "Mercury"], c: 1, x: "Iron oxide on its surface gives Mars its reddish colour." },
        { q: "What gas do plants absorb from the air for photosynthesis?", a: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"], c: 2, x: "Plants take in carbon dioxide and release oxygen." },
        { q: "Which is the largest ocean?", a: ["Atlantic", "Indian", "Arctic", "Pacific"], c: 3, x: "The Pacific covers about a third of Earth's surface." },
        { q: "Water boils at ___ °C at sea level.", a: ["90", "100", "110", "120"], c: 1, x: "At standard atmospheric pressure, water boils at 100 °C." },
        { q: "How many sides does a hexagon have?", a: ["5", "6", "7", "8"], c: 1, x: "Hexa- means six. Honeycomb cells are hexagons." },
        { q: "Which organ pumps blood around the human body?", a: ["Lungs", "Liver", "Heart", "Brain"], c: 2, x: "The heart pumps blood through the circulatory system." },
        { q: "What is the hardest natural substance?", a: ["Gold", "Iron", "Diamond", "Quartz"], c: 2, x: "Diamond, a form of carbon, is the hardest natural material." },
        { q: "Light travels fastest through…", a: ["Water", "Glass", "A vacuum", "Air"], c: 2, x: "Light travels at about 300,000 km per second in a vacuum." },
        { q: "Which of these is a renewable energy source?", a: ["Coal", "Solar", "Natural gas", "Oil"], c: 1, x: "Solar energy is naturally replenished; fossil fuels are not." },
        { q: "How many minutes are there in a day?", a: ["1,440", "1,240", "3,600", "960"], c: 0, x: "24 hours × 60 minutes = 1,440." }
      ]
    },
    geo: {
      label: "World Geography",
      color: "#7B5CFF",
      items: [
        { q: "What is the capital city of Australia?", a: ["Sydney", "Melbourne", "Canberra", "Perth"], c: 2, x: "Canberra was purpose-built as the capital as a compromise between Sydney and Melbourne." },
        { q: "Which river flows through Yangon and much of Myanmar?", a: ["Mekong", "Ayeyarwady", "Ganges", "Yangtze"], c: 1, x: "The Ayeyarwady (Irrawaddy) is Myanmar's largest and most important river." },
        { q: "Singapore is located at the southern tip of which peninsula?", a: ["Malay Peninsula", "Arabian Peninsula", "Korean Peninsula", "Iberian Peninsula"], c: 0, x: "Singapore lies just off the southern tip of the Malay Peninsula." },
        { q: "Which is the longest river in the world?", a: ["Amazon", "Mississippi", "Nile", "Yangtze"], c: 2, x: "The Nile is traditionally measured as the longest, though the Amazon is close." },
        { q: "Mount Everest lies on the border of Nepal and…", a: ["India", "China", "Bhutan", "Pakistan"], c: 1, x: "Everest sits on the Nepal–China (Tibet) border." },
        { q: "Which country has the largest population in South America?", a: ["Argentina", "Colombia", "Brazil", "Peru"], c: 2, x: "Brazil has over 200 million people." },
        { q: "The Sahara Desert is mainly located in…", a: ["Asia", "Africa", "Australia", "South America"], c: 1, x: "The Sahara spans much of North Africa." },
        { q: "What is the capital of Canada?", a: ["Toronto", "Vancouver", "Ottawa", "Montreal"], c: 2, x: "Ottawa, in Ontario, is Canada's capital." },
        { q: "Which line divides Earth into Northern and Southern Hemispheres?", a: ["Prime Meridian", "Equator", "Tropic of Cancer", "International Date Line"], c: 1, x: "The Equator is 0° latitude." },
        { q: "Which country is made up of more than 17,000 islands?", a: ["Philippines", "Japan", "Indonesia", "New Zealand"], c: 2, x: "Indonesia is the world's largest archipelagic country." },
        { q: "Which ocean lies between Africa and Australia?", a: ["Pacific", "Atlantic", "Indian", "Southern"], c: 2, x: "The Indian Ocean stretches from East Africa to Western Australia." },
        { q: "Kenya and Tanzania are home to which famous mountain?", a: ["Kilimanjaro", "Mont Blanc", "Denali", "Fuji"], c: 0, x: "Kilimanjaro, in Tanzania near the Kenyan border, is Africa's highest peak." }
      ]
    }
  };
  window.YORK_BANK = BANK;

  const LIMIT = 20; // seconds per question
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  const plain = (s) => s.replace(/<[^>]+>/g, "");

  /* Build a round: shuffled questions with shuffled answers */
  function buildRound(cats, count) {
    let pool = [];
    cats.forEach((cat) => BANK[cat].items.forEach((it) => pool.push(Object.assign({ cat }, it))));
    return shuffle(pool).slice(0, count).map((it) => {
      const order = shuffle([0, 1, 2, 3]);
      return { cat: it.cat, q: it.q, x: it.x, a: order.map((i) => it.a[i]), c: order.indexOf(it.c) };
    });
  }

  const TROPHY = `<svg class="trophy" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" fill="rgba(255,255,255,.06)"/><path d="M38 26h44v18c0 14-9 26-22 26S38 58 38 44z" fill="#FFC845"/><path d="M38 32H26c0 14 6 22 16 22M82 32h12c0 14-6 22-16 22" fill="none" stroke="#FFC845" stroke-width="5"/><rect x="54" y="68" width="12" height="16" fill="#E59A00"/><path d="M40 84h40l4 12H36z" fill="#FFC845"/><path d="M52 40l5 5 11-11" fill="none" stroke="#071B3A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="22" cy="22" r="3" fill="#7FE3C4"/><circle cx="100" cy="30" r="4" fill="#FF6B5A"/><circle cx="98" cy="96" r="3" fill="#3D8BFF"/></svg>`;

  /* ---------- Quiz arena ---------- */
  function Arena(root, opts) {
    const o = Object.assign({ cats: ["vocab"], count: 8, timer: true, title: "Quiz", record: true, cat: "mixed" }, opts);
    let round = [], i = 0, score = 0, correct = 0, streak = 0, bestStreak = 0, left = LIMIT, tick = null, locked = false;

    root.classList.add("arena");
    root.innerHTML = `
      <div class="arena-top">
        <span class="pill" data-a-title></span>
        <span class="arena-score"><span class="streak" data-a-streak aria-live="polite"></span><span>Score</span> <b data-a-score>0</b></span>
      </div>
      <div class="arena-body" data-a-body></div>
      <div class="toast-points" data-a-toast aria-hidden="true"></div>`;
    const $ = (s) => root.querySelector(s);
    const body = $("[data-a-body]");

    function setTitle(t) { $("[data-a-title]").textContent = t; }
    function setScore() {
      $("[data-a-score]").textContent = score.toLocaleString();
      $("[data-a-streak]").textContent = streak >= 2 ? `🔥 ${streak} in a row` : "";
    }

    function start(newOpts) {
      if (newOpts) Object.assign(o, newOpts);
      clearInterval(tick);
      round = buildRound(o.cats, o.count);
      i = 0; score = 0; correct = 0; streak = 0; bestStreak = 0;
      setTitle(o.title);
      setScore();
      window.yorkTrack && window.yorkTrack("quiz_start", { quiz_topic: o.cat, questions: round.length });
      show();
    }

    function show() {
      locked = false;
      const item = round[i];
      left = LIMIT;
      body.innerHTML = `
        <div class="q-progress" aria-hidden="true"><i style="width:${(i / round.length) * 100}%"></i></div>
        <div class="q-head">
          <div>
            <div class="q-count">Question ${i + 1} of ${round.length} · ${BANK[item.cat].label}</div>
            <h3 class="q-text" id="q-${root.id}-${i}">${item.q}</h3>
          </div>
          ${o.timer ? `<div class="timer" role="timer" aria-label="Time left"><svg viewBox="0 0 62 62"><circle class="t-bg" cx="31" cy="31" r="26"/><circle class="t-fg" cx="31" cy="31" r="26" style="stroke-dashoffset:0"/></svg><b data-a-time>${LIMIT}</b></div>` : ""}
        </div>
        <div class="answers" role="group" aria-labelledby="q-${root.id}-${i}">
          ${item.a.map((txt, k) => `<button class="answer" type="button" data-k="${k}"><span class="key" aria-hidden="true">${"ABCD"[k]}</span><span>${esc(txt)}</span></button>`).join("")}
        </div>
        <div class="feedback" aria-live="polite"></div>`;
      body.querySelectorAll(".answer").forEach((b) => b.addEventListener("click", () => choose(+b.dataset.k)));
      requestAnimationFrame(() => { const bar = body.querySelector(".q-progress i"); if (bar) bar.style.width = `${((i + 1) / round.length) * 100}%`; });
      if (o.timer) {
        const fg = body.querySelector(".t-fg"), tEl = body.querySelector("[data-a-time]"), wrap = body.querySelector(".timer");
        tick = setInterval(() => {
          left -= 1;
          tEl.textContent = Math.max(0, left);
          fg.style.strokeDashoffset = 163.4 * (1 - left / LIMIT);
          wrap.classList.toggle("is-low", left <= 5);
          if (left <= 0) { clearInterval(tick); choose(-1); }
        }, 1000);
      }
    }

    function choose(k) {
      if (locked) return;
      locked = true;
      clearInterval(tick);
      const item = round[i];
      const btns = body.querySelectorAll(".answer");
      body.querySelector(".answers").classList.add("is-locked");
      btns.forEach((b) => (b.disabled = true));
      btns[item.c].classList.add("is-correct");
      btns[item.c].insertAdjacentHTML("beforeend", '<span class="mark" aria-hidden="true">✓</span>');
      const ok = k === item.c;
      let pts = 0;
      if (ok) {
        correct++; streak++; bestStreak = Math.max(bestStreak, streak);
        pts = Math.round(500 + 500 * (o.timer ? left / LIMIT : 1)) + (streak >= 2 ? 100 * Math.min(streak - 1, 5) : 0);
        score += pts;
        const toast = $("[data-a-toast]");
        toast.textContent = `+${pts}`;
        toast.classList.remove("go"); void toast.offsetWidth; toast.classList.add("go");
      } else {
        streak = 0;
        if (k >= 0) { btns[k].classList.add("is-wrong"); btns[k].insertAdjacentHTML("beforeend", '<span class="mark" aria-hidden="true">✕</span>'); }
      }
      setScore();
      const last = i === round.length - 1;
      const head = ok ? "Roar! Correct!" : k < 0 ? "Time's up." : "Not quite.";
      body.querySelector(".feedback").innerHTML = `
        <p><strong>${head}</strong> ${item.x}</p>
        <button class="btn btn--white" type="button" data-a-next>${last ? "See results" : "Next question"} ${window.YORK_ARROW || ""}</button>`;
      const next = body.querySelector("[data-a-next]");
      next.addEventListener("click", () => { if (last) finish(); else { i++; show(); body.querySelector(".answer")?.focus(); } });
      next.focus({ preventScroll: true });
    }

    function finish() {
      const pct = Math.round((correct / round.length) * 100);
      const msg = pct === 100 ? "Perfect round. Lion power!" : pct >= 75 ? "Excellent. You roared through it." : pct >= 50 ? "Good effort. A little more practice and you'll master it." : "Every expert started here. Try again and watch your score grow.";
      window.yorkTrack && window.yorkTrack("quiz_complete", { quiz_topic: o.cat, score, correct, total: round.length, accuracy: pct });
      if (o.record && window.YorkProgress) window.YorkProgress.record({ cat: o.cat, label: o.title, correct, total: round.length, points: score });
      body.innerHTML = `
        <div class="results">
          ${TROPHY}
          <h3>Round complete</h3>
          <div class="score-big">${score.toLocaleString()}</div>
          <div class="result-stats"><span>${correct}/${round.length} correct</span><span>${pct}% accuracy</span><span>Best streak: ${bestStreak}</span></div>
          <p>${msg}</p>
          <div class="btn-row">
            <button class="btn" type="button" data-a-again>Play again</button>
            <a class="btn btn--ghost-light" href="progress.html">View my progress</a>
          </div>
        </div>`;
      body.querySelector("[data-a-again]").addEventListener("click", () => start());
      body.querySelector("[data-a-again]").focus({ preventScroll: true });
    }

    function intro(html) {
      setTitle(o.title);
      body.innerHTML = html;
      const s = body.querySelector("[data-a-start]");
      s && s.addEventListener("click", () => start());
    }

    return { start, intro, opts: o };
  }
  window.YorkArena = Arena;

  /* ---------- Sentence scramble ---------- */
  const SENTENCES = [
    "Learning a language opens doors to the world",
    "She has been studying English for three years",
    "Could you tell me where the library is",
    "We should respect different points of view",
    "If it rains tomorrow we will stay inside",
    "Reading every day helps you build vocabulary",
    "The students were asked to present their ideas",
    "I would rather walk than take the bus"
  ];
  function Scramble(root) {
    const target = root.querySelector("[data-s-target]");
    const pool = root.querySelector("[data-s-pool]");
    const msg = root.querySelector("[data-s-msg]");
    const counter = root.querySelector("[data-s-count]");
    let order = shuffle(SENTENCES), idx = 0, solved = 0, tries = 0;

    function tile(word, i) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "word-tile"; b.textContent = word; b.dataset.i = i;
      b.addEventListener("click", () => {
        (b.parentElement === pool ? target : pool).appendChild(b);
        target.classList.remove("is-wrong", "is-right");
        msg.textContent = "";
      });
      return b;
    }
    function load() {
      const words = order[idx].split(" ");
      target.innerHTML = ""; pool.innerHTML = "";
      target.classList.remove("is-wrong", "is-right");
      let mixed = shuffle(words.map((w, i) => [w, i]));
      if (mixed.every((m, k) => m[1] === k)) mixed = mixed.reverse();
      mixed.forEach(([w, i]) => pool.appendChild(tile(w, i)));
      msg.textContent = "Tap the words in the correct order.";
      counter.textContent = `Sentence ${idx + 1} of ${order.length} · Solved ${solved}`;
    }
    root.querySelector("[data-s-check]").addEventListener("click", () => {
      const built = Array.from(target.children).map((b) => b.textContent).join(" ");
      tries++;
      if (built === order[idx]) {
        solved++;
        target.classList.add("is-right");
        msg.textContent = "Roar! Well built.";
        window.yorkTrack && window.yorkTrack("game_complete", { game: "sentence_scramble" });
        counter.textContent = `Sentence ${idx + 1} of ${order.length} · Solved ${solved}`;
        if (window.YorkProgress) window.YorkProgress.record({ cat: "games", label: "Sentence Scramble", correct: 1, total: 1, points: tries === 1 ? 300 : 150 });
        tries = 0;
      } else {
        target.classList.remove("is-wrong"); void target.offsetWidth; target.classList.add("is-wrong");
        msg.textContent = pool.children.length ? "Use all the words first." : "Not quite — try moving a few words.";
      }
    });
    root.querySelector("[data-s-reset]").addEventListener("click", load);
    root.querySelector("[data-s-next]").addEventListener("click", () => { idx = (idx + 1) % order.length; tries = 0; load(); });
    load();
  }
  window.YorkScramble = Scramble;

  /* ---------- Word match ---------- */
  const PAIRS = [
    ["Brave", "Showing courage"], ["Fragile", "Easily broken"], ["Curious", "Eager to learn"], ["Ancient", "Very old"],
    ["Vivid", "Bright and clear"], ["Humble", "Not proud"], ["Rapid", "Very fast"], ["Scarce", "In short supply"],
    ["Diligent", "Hard-working"], ["Candid", "Honest and direct"], ["Vast", "Extremely large"], ["Cautious", "Careful to avoid risk"]
  ];
  function Match(root) {
    const grid = root.querySelector("[data-m-grid]");
    const msg = root.querySelector("[data-m-msg]");
    let picked = null, found = 0, moves = 0, set = [];
    function load() {
      set = shuffle(PAIRS).slice(0, 4);
      found = 0; moves = 0; picked = null;
      const tiles = shuffle(set.flatMap(([w, d], i) => [{ t: w, id: i, word: true }, { t: d, id: i, word: false }]));
      grid.innerHTML = "";
      tiles.forEach((tl) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "match-tile" + (tl.word ? " is-word" : ""); b.textContent = tl.t; b.dataset.id = tl.id;
        b.addEventListener("click", () => pick(b));
        grid.appendChild(b);
      });
      msg.textContent = "Match each word with its meaning.";
    }
    function pick(b) {
      if (b.classList.contains("is-done") || b === picked) return;
      if (!picked) { picked = b; b.classList.add("is-picked"); return; }
      moves++;
      const a = picked; picked = null;
      a.classList.remove("is-picked");
      const isPair = a.dataset.id === b.dataset.id && a.classList.contains("is-word") !== b.classList.contains("is-word");
      if (isPair) {
        [a, b].forEach((x) => { x.classList.add("is-done"); x.disabled = true; });
        found++;
        msg.textContent = found === set.length ? `All matched in ${moves} moves. Lion power!` : `Nice! ${set.length - found} to go.`;
        if (found === set.length) window.yorkTrack && window.yorkTrack("game_complete", { game: "word_match", moves });
        if (found === set.length && window.YorkProgress) window.YorkProgress.record({ cat: "games", label: "Word Match", correct: set.length, total: set.length, points: Math.max(100, 600 - (moves - set.length) * 60) });
      } else {
        [a, b].forEach((x) => x.classList.add("is-miss"));
        msg.textContent = "Not a match — try again.";
        setTimeout(() => [a, b].forEach((x) => x.classList.remove("is-miss")), 600);
      }
    }
    root.querySelector("[data-m-new]").addEventListener("click", load);
    load();
  }
  window.YorkMatch = Match;
})();
