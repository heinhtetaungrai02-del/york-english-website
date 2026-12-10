/* =========================================================
   YORK ENGLISH — Smart word trainer (spaced repetition)

   How it works
   - Each word is a flashcard. The student sees the word in a sentence,
     tries to remember what it means, then shows the answer and says how
     well they knew it: Forgot, Hard, Got it or Easy.
   - The trainer remembers every answer and brings each word back just
     before the student would forget it (spaced repetition, a version of
     the SM-2 method used by memory apps). New words come back after a
     few minutes, then after 1 day, 3 days, a week, a month…
     Words the student finds hard come back sooner; easy ones come back
     rarely. A word is "mastered" once it is 3+ weeks between reviews.
   - New words are picked at the student's level (from a saved level test
     result, or the level they choose), starting with the topics the level
     test said to work on.
   - Everything is saved on this device only (localStorage "york-words-v1").
     Nothing is sent anywhere. "Listen" uses voices built into the device
     and is only shown when one is available offline.

   To add words, add to WORDS below:
     { w: "word", l: 0–5 (A1 … C2), t: "topic", m: "meaning", ex: "Example sentence using the word." }
   Use a topic from the level test (e.g. "phrasal verbs", "idioms") so the
   learning path can match words to the topics a student needs. Never
   change a word's spelling once it is live: its saved progress is linked
   to the spelling.
   ========================================================= */
(function () {
  const WORDS = [
    /* ---------- A1 ---------- */
    { w: "breakfast", l: 0, t: "everyday words", m: "the first meal of the day", ex: "I have breakfast at seven o'clock." },
    { w: "tired", l: 0, t: "everyday words", m: "feeling that you need to rest or sleep", ex: "She is tired after a long day at school." },
    { w: "hungry", l: 0, t: "everyday words", m: "wanting to eat", ex: "Can we eat now? I'm hungry." },
    { w: "busy", l: 0, t: "everyday words", m: "having a lot of things to do", ex: "My dad is very busy on Mondays." },
    { w: "favourite", l: 0, t: "everyday words", m: "the one you like best", ex: "Blue is my favourite colour." },
    { w: "kitchen", l: 0, t: "everyday words", m: "the room where you cook food", ex: "Mum is cooking dinner in the kitchen." },
    { w: "tomorrow", l: 0, t: "days and times", m: "the day after today", ex: "See you tomorrow!" },
    { w: "weekend", l: 0, t: "days and times", m: "Saturday and Sunday", ex: "We go to the park at the weekend." },
    { w: "early", l: 0, t: "days and times", m: "before the usual or expected time", ex: "I get up early on school days." },
    { w: "midnight", l: 0, t: "days and times", m: "twelve o'clock at night", ex: "The shop closes at midnight." },
    { w: "often", l: 0, t: "days and times", m: "many times; again and again", ex: "I often walk to work." },
    { w: "never", l: 0, t: "days and times", m: "not at any time", ex: "He never drinks coffee." },
    { w: "cheap", l: 0, t: "opposites", m: "costing only a little money (opposite: expensive)", ex: "This bag is cheap: only five dollars." },
    { w: "expensive", l: 0, t: "opposites", m: "costing a lot of money (opposite: cheap)", ex: "Taxis are expensive in the city centre." },
    { w: "empty", l: 0, t: "opposites", m: "with nothing or nobody inside (opposite: full)", ex: "The bus was empty at six in the morning." },
    { w: "full", l: 0, t: "opposites", m: "with no space left inside (opposite: empty)", ex: "My glass is full of water." },
    { w: "quiet", l: 0, t: "opposites", m: "making very little noise (opposite: noisy)", ex: "The library is a quiet place to study." },
    { w: "noisy", l: 0, t: "opposites", m: "making a lot of noise (opposite: quiet)", ex: "The street outside my window is very noisy." },

    /* ---------- A2 ---------- */
    { w: "friendly", l: 1, t: "describing people", m: "kind and pleasant to other people", ex: "Our new neighbour is very friendly." },
    { w: "shy", l: 1, t: "describing people", m: "nervous about talking to people you don't know", ex: "He was shy on his first day at the new school." },
    { w: "curly", l: 1, t: "describing people", m: "(of hair) with lots of curves and rings", ex: "My sister has long, curly hair." },
    { w: "bossy", l: 1, t: "describing people", m: "always telling other people what to do", ex: "Don't be so bossy! It's my turn to choose." },
    { w: "hard-working", l: 1, t: "describing people", m: "putting a lot of effort into your work", ex: "She is a hard-working student." },
    { w: "worried", l: 1, t: "feelings", m: "thinking a lot about a problem, so you can't feel calm", ex: "I'm worried about the exam on Friday." },
    { w: "proud", l: 1, t: "feelings", m: "happy about something good that you or someone close to you did", ex: "Her parents were proud of her results." },
    { w: "bored", l: 1, t: "feelings", m: "not interested, because there is nothing to do or it is dull", ex: "The children were bored on the long journey." },
    { w: "surprised", l: 1, t: "feelings", m: "feeling that something happened that you didn't expect", ex: "I was surprised to see my teacher at the cinema." },
    { w: "pharmacy", l: 1, t: "places in town", m: "a shop that sells medicine", ex: "You can buy something for your headache at the pharmacy." },
    { w: "post office", l: 1, t: "places in town", m: "the place where you send letters and parcels", ex: "I need to go to the post office to send this parcel." },
    { w: "crossroads", l: 1, t: "places in town", m: "a place where two roads cross each other", ex: "Turn left at the crossroads." },
    { w: "bakery", l: 1, t: "places in town", m: "a shop that makes and sells bread and cakes", ex: "The bakery on our street opens at six." },
    { w: "make a mistake", l: 1, t: "verb + noun phrases", m: "do or say something wrong without meaning to", ex: "Everyone makes mistakes when they learn a language." },
    { w: "take a photo", l: 1, t: "verb + noun phrases", m: "make a picture with a camera or phone", ex: "Could you take a photo of us, please?" },
    { w: "do your homework", l: 1, t: "verb + noun phrases", m: "do the work your teacher gives you to do at home", ex: "I do my homework after dinner." },
    { w: "have a shower", l: 1, t: "verb + noun phrases", m: "wash your body under running water", ex: "I have a shower every morning." },
    { w: "catch a bus", l: 1, t: "verb + noun phrases", m: "get on a bus to travel somewhere", ex: "I catch the bus outside my house at 7:30." },

    /* ---------- B1 ---------- */
    { w: "confusing", l: 2, t: "-ed / -ing adjectives", m: "difficult to understand (it makes you feel confused)", ex: "The instructions were really confusing." },
    { w: "exhausted", l: 2, t: "-ed / -ing adjectives", m: "extremely tired", ex: "After the marathon, I was exhausted." },
    { w: "disappointing", l: 2, t: "-ed / -ing adjectives", m: "not as good as you hoped (it makes you feel disappointed)", ex: "The ending of the film was disappointing." },
    { w: "embarrassed", l: 2, t: "-ed / -ing adjectives", m: "feeling silly or uncomfortable in front of other people", ex: "I felt embarrassed when I called my teacher 'Mum'." },
    { w: "make progress", l: 2, t: "collocations", m: "get better at something or move forward", ex: "You're making great progress with your English." },
    { w: "pay attention", l: 2, t: "collocations", m: "watch, listen or think about something carefully", ex: "Please pay attention to the instructions." },
    { w: "keep in touch", l: 2, t: "collocations", m: "stay in contact with someone", ex: "Let's keep in touch after the course ends." },
    { w: "heavy rain", l: 2, t: "collocations", m: "a lot of rain (we say heavy rain, not strong rain)", ex: "Heavy rain closed several roads this morning." },
    { w: "look forward to", l: 2, t: "phrasal verbs", m: "feel happy and excited about something that is going to happen", ex: "I'm looking forward to the holidays." },
    { w: "find out", l: 2, t: "phrasal verbs", m: "discover a fact or piece of information", ex: "I found out the answer on the school website." },
    { w: "give up", l: 2, t: "phrasal verbs", m: "stop trying to do something", ex: "Don't give up. You're nearly there!" },
    { w: "set off", l: 2, t: "phrasal verbs", m: "start a journey", ex: "We set off early to avoid the traffic." },
    { w: "put off", l: 2, t: "phrasal verbs", m: "decide to do something later; delay", ex: "Stop putting off your homework!" },
    { w: "luggage", l: 2, t: "travel words", m: "the bags and cases you take on a journey", ex: "How much luggage can I take on the plane?" },
    { w: "boarding pass", l: 2, t: "travel words", m: "a card or code that lets you get on a plane", ex: "Please show your boarding pass at the gate." },
    { w: "delay", l: 2, t: "travel words", m: "a time when something happens later than planned", ex: "There's a two-hour delay on our flight." },
    { w: "sightseeing", l: 2, t: "travel words", m: "visiting famous or interesting places as a tourist", ex: "We spent the afternoon sightseeing in Singapore." },
    { w: "accommodation", l: 2, t: "travel words", m: "a place to stay, such as a hotel or flat", ex: "The price includes accommodation and breakfast." },

    /* ---------- B2 ---------- */
    { w: "take into account", l: 3, t: "collocations", m: "think about something when you make a decision", ex: "We need to take the cost into account." },
    { w: "raise awareness", l: 3, t: "collocations", m: "help people know more about a problem", ex: "The campaign aims to raise awareness of plastic waste." },
    { w: "meet a deadline", l: 3, t: "collocations", m: "finish work by the time it has to be done", ex: "We worked late to meet the deadline." },
    { w: "affect", l: 3, t: "commonly confused words", m: "(verb) to change or influence something. Compare: effect (noun)", ex: "Lack of sleep can affect your concentration." },
    { w: "effect", l: 3, t: "commonly confused words", m: "(noun) a result or change caused by something. Compare: affect (verb)", ex: "The new timetable had a positive effect on attendance." },
    { w: "economical", l: 3, t: "commonly confused words", m: "saving money; not wasteful. Compare: economic (about the economy)", ex: "This car is very economical on fuel." },
    { w: "obtain", l: 3, t: "formal verbs", m: "(formal) to get something", ex: "You must obtain a visa before you travel." },
    { w: "require", l: 3, t: "formal verbs", m: "(formal) to need something", ex: "This job requires good communication skills." },
    { w: "assist", l: 3, t: "formal verbs", m: "(formal) to help someone", ex: "Our staff will be happy to assist you with your application." },
    { w: "purchase", l: 3, t: "formal verbs", m: "(formal) to buy something", ex: "Tickets can be purchased online." },
    { w: "come up with", l: 3, t: "phrasal verbs", m: "think of an idea, plan or answer", ex: "She came up with a brilliant solution." },
    { w: "carry out", l: 3, t: "phrasal verbs", m: "do or complete a task, test or piece of research", ex: "The scientists carried out a series of experiments." },
    { w: "turn down", l: 3, t: "phrasal verbs", m: "say no to an offer or request", ex: "He turned down the job because the pay was too low." },
    { w: "point out", l: 3, t: "phrasal verbs", m: "tell someone about a fact they may not have noticed", ex: "My teacher pointed out a mistake in my essay." },
    { w: "reliable", l: 3, t: "word forms", m: "that you can trust or depend on (rely → reliable → reliability)", ex: "We need a reliable internet connection for online classes." },
    { w: "responsibility", l: 3, t: "word forms", m: "a duty to deal with or look after something (responsible → responsibility)", ex: "Feeding the cat is my responsibility." },
    { w: "unexpectedly", l: 3, t: "word forms", m: "in a way that surprises you (expect → unexpected → unexpectedly)", ex: "Prices rose unexpectedly last month." },
    { w: "decision", l: 3, t: "word forms", m: "a choice you make after thinking (decide → decision → decisive)", ex: "Choosing a university is a big decision." },

    /* ---------- C1 ---------- */
    { w: "meticulous", l: 4, t: "advanced adjectives", m: "very careful about every small detail", ex: "She keeps meticulous notes in every lesson." },
    { w: "resilient", l: 4, t: "advanced adjectives", m: "able to recover quickly from difficulties", ex: "Children are often more resilient than we think." },
    { w: "ambiguous", l: 4, t: "advanced adjectives", m: "having more than one possible meaning", ex: "The question was ambiguous, so the answers varied." },
    { w: "inevitable", l: 4, t: "advanced adjectives", m: "certain to happen; impossible to avoid", ex: "Some mistakes are inevitable when you learn a language." },
    { w: "compelling", l: 4, t: "advanced adjectives", m: "so interesting or convincing that you have to pay attention", ex: "He made a compelling argument for change." },
    { w: "undermine", l: 4, t: "advanced verbs", m: "gradually make something weaker or less effective", ex: "Constant criticism can undermine your confidence." },
    { w: "alleviate", l: 4, t: "advanced verbs", m: "make pain or a problem less severe", ex: "The new bridge should alleviate traffic congestion." },
    { w: "advocate", l: 4, t: "advanced verbs", m: "publicly support an idea, plan or policy", ex: "She advocates free education for every child." },
    { w: "scrutinise", l: 4, t: "advanced verbs", m: "examine something very carefully", ex: "The committee scrutinised every detail of the plan." },
    { w: "bear in mind", l: 4, t: "collocations", m: "remember a fact and think about it when you decide", ex: "Bear in mind that the office closes early on Fridays." },
    { w: "draw a conclusion", l: 4, t: "collocations", m: "decide what is true after thinking about the facts", ex: "It's too early to draw any conclusions from the data." },
    { w: "pose a threat", l: 4, t: "collocations", m: "be a possible danger", ex: "Rising sea levels pose a threat to coastal cities." },
    { w: "gain insight", l: 4, t: "collocations", m: "come to understand something more deeply", ex: "The trip helped me gain insight into local culture." },
    { w: "hit the nail on the head", l: 4, t: "idioms", m: "describe exactly what is causing a situation or problem", ex: "You've hit the nail on the head: the real problem is time." },
    { w: "a blessing in disguise", l: 4, t: "idioms", m: "something that seems bad at first but turns out to be good", ex: "Missing that train was a blessing in disguise." },
    { w: "cut corners", l: 4, t: "idioms", m: "do something quickly or cheaply by ignoring rules or quality", ex: "Never cut corners when it comes to safety." },
    { w: "get the hang of", l: 4, t: "idioms", m: "learn how to do something, usually after some practice", ex: "You'll get the hang of it after a few lessons." },
    { w: "the ball is in your court", l: 4, t: "idioms", m: "it is now your turn to decide or act", ex: "I've made my offer, so the ball is in your court." },

    /* ---------- C2 ---------- */
    { w: "exacerbate", l: 5, t: "advanced verbs", m: "make a bad situation even worse", ex: "The drought exacerbated the food shortage." },
    { w: "circumvent", l: 5, t: "advanced verbs", m: "find a way around a rule or problem", ex: "They tried to circumvent the new regulations." },
    { w: "corroborate", l: 5, t: "advanced verbs", m: "give evidence that supports a statement or idea", ex: "Two witnesses corroborated her account." },
    { w: "extrapolate", l: 5, t: "advanced verbs", m: "use known facts to estimate something you don't know", ex: "You can't extrapolate from such a small sample." },
    { w: "epitomise", l: 5, t: "advanced verbs", m: "be a perfect example of something", ex: "Her career epitomises hard work and determination." },
    { w: "mitigate", l: 5, t: "advanced verbs", m: "make something less harmful or serious", ex: "Planting trees can mitigate the effects of extreme heat." },
    { w: "flout", l: 5, t: "easily confused words", m: "openly break a rule or law. Compare: flaunt", ex: "Some drivers flout the speed limit." },
    { w: "flaunt", l: 5, t: "easily confused words", m: "show something off proudly so others notice it. Compare: flout", ex: "He likes to flaunt his expensive watch." },
    { w: "infer", l: 5, t: "easily confused words", m: "(the listener) reach a conclusion from hints or evidence. Compare: imply", ex: "From her tone, I inferred that she was upset." },
    { w: "imply", l: 5, t: "easily confused words", m: "(the speaker) suggest something without saying it directly. Compare: infer", ex: "Are you implying that I'm late on purpose?" },
    { w: "discreet", l: 5, t: "easily confused words", m: "careful not to attract attention or give away secrets. Compare: discrete", ex: "Please be discreet: it's a surprise party." },
    { w: "discrete", l: 5, t: "easily confused words", m: "separate and distinct. Compare: discreet", ex: "The course is divided into six discrete units." },
    { w: "fastidious", l: 5, t: "precise adjectives", m: "very concerned that everything is exactly right", ex: "He is fastidious about grammar and punctuation." },
    { w: "ostensible", l: 5, t: "precise adjectives", m: "appearing or claimed to be true, but possibly not", ex: "The ostensible reason for the trip was business." },
    { w: "cogent", l: 5, t: "precise adjectives", m: "clear, logical and convincing", ex: "She presented a cogent case for reform." },
    { w: "tenuous", l: 5, t: "precise adjectives", m: "very weak or slight", ex: "The link between the two events is tenuous at best." },
    { w: "judicious", l: 5, t: "precise adjectives", m: "showing good judgement", ex: "A judicious choice of examples makes an essay stronger." },
    { w: "pragmatic", l: 5, t: "precise adjectives", m: "dealing with problems in a sensible, practical way", ex: "We need a pragmatic solution, not a perfect one." }
  ];
  const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const LEVEL_NAMES = ["Beginner", "Elementary", "Intermediate", "Upper intermediate", "Advanced", "Proficient"];
  const KEY = "york-words-v1";
  const TEST_KEY = "york-level-test-v1";
  const MIN = 60e3, HOUR = 36e5, DAY = 864e5;
  const STEPS = [1, 10];          /* learning steps for new words, in minutes */
  const MASTERED = 21;            /* days between reviews for a word to count as mastered */
  const SESSION_MAX = 30;         /* most cards in one session, so it stays short */

  const idOf = (w) => w.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  WORDS.forEach((x) => { x.id = idOf(x.w); });
  const BY_ID = {};
  WORDS.forEach((x) => { BY_ID[x.id] = x; });

  /* ---------- Dates (the student's local day) ---------- */
  const dayKey = (t) => { const d = new Date(t === undefined ? Date.now() : t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  /* Day-long gaps end at 4 a.m. on the due day, so a word due "tomorrow" is ready first thing */
  const dueInDays = (now, days) => { const d = new Date(now); d.setHours(4, 0, 0, 0); return d.getTime() + days * DAY; };

  /* ---------- Saved state ---------- */
  function blank() { return { v: 1, cards: {}, level: null, perDay: 10, hist: {}, newDays: {} }; }
  function read() {
    try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); }
    catch (e) { return blank(); }
  }
  function save(s) {
    /* keep the history short: the last 60 days */
    const keys = Object.keys(s.hist).sort();
    keys.slice(0, Math.max(0, keys.length - 60)).forEach((k) => delete s.hist[k]);
    Object.keys(s.newDays).forEach((k) => { if (k !== dayKey()) delete s.newDays[k]; });
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage unavailable */ }
  }
  function reset() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function testResult() { try { return JSON.parse(localStorage.getItem(TEST_KEY)); } catch (e) { return null; } }

  /* ---------- Scheduler (SM-2 style, with learning steps) ----------
     card: { d: due time, i: days between reviews, e: ease, r: reviews,
             l: times forgotten, s: learning step (-1 once learned), f: first seen }
     grade: 1 Forgot, 2 Hard, 3 Got it, 4 Easy */
  function schedule(card, grade, now) {
    const c = Object.assign({ d: now, i: 0, e: 2.5, r: 0, l: 0, s: 0, f: now }, card || {});
    /* a little spread (±5%) so words learned together don't all come back on the same day;
       worked out from the card itself, so the times shown on the buttons are exactly what happens */
    const fuzz = (days) => days < 3 ? days : Math.round(days * (0.95 + ((c.r * 37 + c.i * 11) % 11) / 100));
    if (c.s >= 0) {
      /* new or relearning */
      if (grade === 1) { c.s = 0; c.d = now + STEPS[0] * MIN; }
      else if (grade === 2) { c.d = now + (c.s === 0 ? 6 : STEPS[1]) * MIN; }
      else if (grade === 3) {
        c.s += 1;
        if (c.s >= STEPS.length) { c.s = -1; c.i = c.l ? Math.max(1, c.i) : 1; c.d = dueInDays(now, c.i); }
        else c.d = now + STEPS[c.s] * MIN;
      } else { c.s = -1; c.i = c.l ? Math.max(2, c.i) : 4; c.d = dueInDays(now, c.i); }
    } else {
      /* a learned word coming back for review */
      if (grade === 1) { c.l += 1; c.e = Math.max(1.3, c.e - 0.2); c.i = Math.max(1, Math.round(c.i * 0.5)); c.s = 1; c.d = now + STEPS[1] * MIN; }
      else {
        /* Hard < Got it < Easy, always */
        const good = Math.max(c.i + 1, Math.round(c.i * c.e));
        if (grade === 2) { c.e = Math.max(1.3, c.e - 0.15); c.i = Math.min(good, Math.max(c.i + 1, Math.round(c.i * 1.2))); }
        else if (grade === 3) c.i = fuzz(good);
        else { c.e += 0.15; c.i = Math.max(fuzz(good) + 1, fuzz(Math.round(c.i * c.e * 1.3))); }
        c.i = Math.min(365, c.i);
        c.d = dueInDays(now, c.i);
      }
    }
    c.r += 1;
    return c;
  }
  /* Short label for when a word will come back after each answer */
  function preview(card, grade, now) {
    const next = schedule(card, grade, now);
    const ms = next.d - now;
    if (ms < HOUR) return `${Math.max(1, Math.round(ms / MIN))} min`;
    const days = next.s === -1 ? next.i : Math.round(ms / DAY);
    if (days <= 1) return "1 day";
    if (days < 30) return `${days} days`;
    if (days < 365) return `${Math.round(days / 30)} mo`;
    return "1 year";
  }

  /* ---------- Level and focus topics ---------- */
  function levelInfo(s) {
    const t = testResult();
    if (typeof s.level === "number") return { idx: s.level, from: "choice", test: t };
    if (t && typeof t.idx === "number") return { idx: t.idx, from: "test", test: t };
    return { idx: null, from: null, test: t };
  }
  function focusTopics(test) {
    const tags = new Set(WORDS.map((x) => x.t));
    return ((test && test.weak) || []).filter((t) => tags.has(t));
  }

  /* ---------- Queue ---------- */
  function dueIds(s, now) {
    return Object.keys(s.cards).filter((id) => BY_ID[id] && s.cards[id].d <= now).sort((a, b) => s.cards[a].d - s.cards[b].d);
  }
  function newLeft(s) { return Math.max(0, s.perDay - (s.newDays[dayKey()] || 0)); }
  /* New words: at the student's level, focus topics first, then the next level up, then lower levels */
  function newCandidates(s, idx, focus) {
    const unseen = WORDS.filter((x) => !s.cards[x.id]);
    const order = [idx, idx + 1, idx - 1, idx + 2, idx - 2, idx + 3, idx - 3, idx + 4, idx - 4, idx + 5, idx - 5].filter((l) => l >= 0 && l <= 5);
    const out = [];
    order.forEach((l) => {
      const at = unseen.filter((x) => x.l === l);
      at.filter((x) => focus.includes(x.t)).forEach((x) => out.push(x));
      at.filter((x) => !focus.includes(x.t)).forEach((x) => out.push(x));
    });
    return out;
  }

  /* ---------- Stats (used by the trainer and the learning path) ---------- */
  function stats(now) {
    now = now || Date.now();
    const s = read();
    const ids = Object.keys(s.cards).filter((id) => BY_ID[id]);
    const learned = ids.filter((id) => s.cards[id].s === -1);
    const mastered = learned.filter((id) => s.cards[id].i >= MASTERED);
    const lv = levelInfo(s);
    const nextDue = ids.map((id) => s.cards[id].d).filter((d) => d > now).sort((a, b) => a - b)[0] || null;
    const atLevel = (l) => {
      const all = WORDS.filter((x) => x.l === l);
      return { total: all.length, learned: all.filter((x) => s.cards[x.id] && s.cards[x.id].s === -1).length, mastered: all.filter((x) => s.cards[x.id] && s.cards[x.id].s === -1 && s.cards[x.id].i >= MASTERED).length };
    };
    const tomorrow = dueInDays(now, 1) + DAY - 4 * HOUR; /* until the end of tomorrow */
    return {
      started: ids.length > 0,
      seen: ids.length, learned: learned.length, mastered: mastered.length, total: WORDS.length,
      due: dueIds(s, now).length,
      dueTomorrow: ids.filter((id) => s.cards[id].d > now && s.cards[id].d <= tomorrow).length,
      nextDue,
      newToday: s.newDays[dayKey(now)] || 0, perDay: s.perDay, newLeft: newLeft(s),
      reviewedToday: s.hist[dayKey(now)] || 0,
      days: Object.keys(s.hist),
      level: lv.idx, levelFrom: lv.from, atLevel,
      focus: focusTopics(lv.test)
    };
  }

  window.YorkWords = { WORDS, LEVELS, stats, read, reset, schedule, dayKey };

  /* =========================================================
     The trainer (learning.html#words)
     ========================================================= */
  const root = document.getElementById("word-trainer");
  if (!root) return;

  const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const arrow = window.YORK_ARROW || "";
  const track = (n, p) => window.yorkTrack && window.yorkTrack(n, p);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hover = window.matchMedia("(hover: hover)").matches;
  const GRADES = [
    { g: 1, label: "Forgot", cls: "wt-g1" },
    { g: 2, label: "Hard", cls: "wt-g2" },
    { g: 3, label: "Got it", cls: "wt-g3" },
    { g: 4, label: "Easy", cls: "wt-g4" }
  ];

  /* Highlight the word (or its forms) in the example sentence */
  function highlight(x) {
    const ex = esc(x.ex);
    const parts = x.w.toLowerCase().split(/\s+/).filter((p) => !["a", "the", "your", "is", "in", "to", "of", "on"].includes(p));
    if (!parts.length) return ex;
    const stem = (p) => p.length >= 5 ? p.slice(0, Math.max(4, p.length - 2)) : p;
    const re = new RegExp(`\\b(${parts.map((p) => stem(p).replace(/[.*+?^${}()|[\]\\-]/g, "\\$&")).join("|")})[a-z'-]*`, "gi");
    return ex.replace(re, (m) => `<mark>${m}</mark>`);
  }

  /* "Listen": only with a voice built into the device, so nothing is sent online */
  let voice = null;
  function pickVoice() {
    if (!("speechSynthesis" in window)) return null;
    const vs = speechSynthesis.getVoices().filter((v) => v.localService && /^en[-_]/i.test(v.lang));
    voice = vs.find((v) => /en[-_]GB/i.test(v.lang)) || vs.find((v) => /en[-_]US/i.test(v.lang)) || vs[0] || null;
    root.classList.toggle("wt-can-speak", !!voice);
    return voice;
  }
  if ("speechSynthesis" in window) {
    pickVoice();
    speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", pickVoice);
  }
  function speak(text) {
    if (!voice && !pickVoice()) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = voice.lang; u.rate = 0.9;
    speechSynthesis.speak(u);
  }

  let session = null;

  function when(t, now) {
    const ms = t - now;
    if (ms <= 0) return "now";
    if (ms < HOUR) return `in ${Math.max(1, Math.round(ms / MIN))} min`;
    if (dayKey(t) === dayKey(now)) return `today at ${new Date(t).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
    if (dayKey(t) === dayKey(now + DAY)) return "tomorrow";
    const days = Math.round((t - now) / DAY);
    return `in ${days} days`;
  }

  /* ---------- Home screen of the trainer ---------- */
  function home() {
    session = null;
    const s = read();
    const now = Date.now();
    const st = stats(now);
    const lv = levelInfo(s);
    root.classList.remove("is-session");

    if (lv.idx === null) {
      root.innerHTML = `
        <div class="wt-home">
          <p class="wt-kicker">Step 1 · choose your level</p>
          <h3 class="wt-title">Which words should we start with?</h3>
          <p class="wt-p">Pick your level and the trainer gives you new words at that level, a few each day, and brings them back just before you'd forget them.</p>
          <div class="wt-levels" role="group" aria-label="Your English level">
            ${LEVELS.map((c, i) => `<button type="button" class="wt-level" data-level="${i}"><b>${c}</b><span>${LEVEL_NAMES[i]}</span></button>`).join("")}
          </div>
          <p class="wt-small">Not sure? <a href="level-test.html">Take the free level test</a> and tick "save my result": the trainer will use your level and the topics you need most.</p>
        </div>`;
      root.querySelectorAll("[data-level]").forEach((b) => b.addEventListener("click", () => {
        const x = read(); x.level = +b.dataset.level; save(x);
        track("word_trainer_level", { level: LEVELS[x.level] });
        home();
      }));
      return;
    }

    const due = dueIds(s, now);
    const fresh = newCandidates(s, lv.idx, st.focus).slice(0, newLeft(s));
    const count = Math.min(SESSION_MAX, due.length + fresh.length);
    const allDone = !count;
    const lvl = st.atLevel(lv.idx);
    const streak = streakDays(st.days, now);
    const focusNote = st.focus.length
      ? `<p class="wt-focus"><span>Focus from your level test</span>${st.focus.map((t) => `<b>${esc(t)}</b>`).join("")}</p>` : "";
    root.innerHTML = `
      <div class="wt-home">
        <div class="wt-home-top">
          <div>
            <p class="wt-kicker">${LEVELS[lv.idx]} · ${LEVEL_NAMES[lv.idx]}${lv.from === "test" ? " (from your level test)" : ""}</p>
            <h3 class="wt-title">${allDone ? (st.seen ? "All done for now. Roar!" : "No words left at this level.") : st.seen ? "Ready for today's words?" : "Let's learn your first words."}</h3>
          </div>
          <button type="button" class="wt-change" data-change>Change level</button>
        </div>
        <div class="wt-stats">
          <div><b>${due.length}</b><span>to review</span></div>
          <div><b>${fresh.length}</b><span>new today</span></div>
          <div><b>${st.learned}</b><span>words learned</span></div>
          <div><b>${st.mastered}</b><span>mastered</span></div>
          <div><b>${streak}</b><span>day streak</span></div>
        </div>
        ${focusNote}
        <div class="wt-meter" aria-label="${lvl.learned} of ${lvl.total} ${LEVELS[lv.idx]} words learned"><i style="width:${Math.round((lvl.learned / lvl.total) * 100)}%"></i></div>
        <p class="wt-small">${lvl.learned} of ${lvl.total} ${LEVELS[lv.idx]} words learned · ${lvl.mastered} mastered</p>
        <div class="btn-row wt-actions">
          ${allDone
            ? `<p class="wt-p" style="margin:0">${st.nextDue ? `Your next review is <b>${when(st.nextDue, now)}</b>.` : ""} Come back then. Short daily reviews beat long ones.</p>`
            : `<button type="button" class="btn" data-start>Start · ${count} card${count === 1 ? "" : "s"} ${arrow}</button>`}
        </div>
        <details class="wt-settings">
          <summary>Settings</summary>
          <div class="wt-set-row" role="group" aria-label="New words each day">
            <span>New words each day</span>
            ${[5, 10, 15, 20].map((n) => `<button type="button" class="chip" data-per="${n}" aria-pressed="${s.perDay === n}">${n}</button>`).join("")}
          </div>
          <p class="wt-small">Saved on this device only. <button type="button" class="wt-link" data-wipe>Reset the word trainer</button></p>
        </details>
      </div>`;
    const startBtn = root.querySelector("[data-start]");
    if (startBtn) startBtn.addEventListener("click", start);
    root.querySelector("[data-change]").addEventListener("click", () => {
      const x = read(); x.level = null; save(x);
      /* With a saved test result, "change level" still lets them pick */
      if (testResult()) { chooseLevel(); return; }
      home();
    });
    root.querySelectorAll("[data-per]").forEach((b) => b.addEventListener("click", () => {
      const x = read(); x.perDay = +b.dataset.per; save(x); home();
      root.querySelector(".wt-settings").open = true;
    }));
    root.querySelector("[data-wipe]").addEventListener("click", () => {
      if (confirm("Reset the word trainer? All your saved words and review dates on this device will be deleted.")) { reset(); home(); }
    });
  }

  function chooseLevel() {
    root.innerHTML = `
      <div class="wt-home">
        <p class="wt-kicker">Change level</p>
        <h3 class="wt-title">Which level of words?</h3>
        <div class="wt-levels" role="group" aria-label="Your English level">
          ${LEVELS.map((c, i) => `<button type="button" class="wt-level" data-level="${i}"><b>${c}</b><span>${LEVEL_NAMES[i]}</span></button>`).join("")}
        </div>
      </div>`;
    root.querySelectorAll("[data-level]").forEach((b) => b.addEventListener("click", () => {
      const x = read(); x.level = +b.dataset.level; save(x); home();
    }));
  }

  function streakDays(days, now) {
    const set = new Set(days.concat((window.YorkProgress && window.YorkProgress.read().days) || []));
    let n = 0, t = now;
    if (!set.has(dayKey(t))) t -= DAY; /* today not done yet: the streak still counts until tonight */
    while (set.has(dayKey(t))) { n++; t -= DAY; }
    return n;
  }

  /* ---------- A session ---------- */
  function start() {
    const s = read();
    const now = Date.now();
    const st = stats(now);
    const due = dueIds(s, now);
    const fresh = newCandidates(s, st.level, st.focus).slice(0, newLeft(s));
    /* Reviews first (they matter most), then mix in the new words */
    const queue = due.slice(0, SESSION_MAX).map((id) => ({ id, isNew: false }));
    fresh.slice(0, Math.max(0, SESSION_MAX - queue.length)).forEach((x) => queue.push({ id: x.id, isNew: true }));
    session = { queue, done: 0, total: queue.length, firstTry: {}, remembered: 0, reviewed: 0, newCount: 0, t0: now };
    root.classList.add("is-session");
    track("word_trainer_start", { cards: queue.length, due: due.length });
    next();
  }

  function next() {
    const now = Date.now();
    if (!session.queue.length) return finish();
    /* Show a word that is due now; if only short-gap words are waiting, show the soonest one early */
    session.queue.sort((a, b) => (a.at || 0) - (b.at || 0));
    const item = session.queue.find((q) => !q.at || q.at <= now) || session.queue[0];
    session.cur = item;
    const x = BY_ID[item.id];
    const left = session.queue.length;
    root.innerHTML = `
      <div class="wt-session">
        <div class="wt-bar"><span>${item.isNew && !session.firstTry[item.id] ? '<b class="wt-new">New word</b>' : "Review"} · ${LEVELS[x.l]} · ${esc(x.t)}</span><span>${left} left</span></div>
        <div class="wt-progress" aria-hidden="true"><i style="width:${Math.round((session.done / (session.done + left)) * 100)}%"></i></div>
        <div class="wt-card" data-card>
          <div class="wt-front">
            <p class="wt-word">${esc(x.w)} <button type="button" class="wt-say" data-say aria-label="Listen to ${esc(x.w)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg></button></p>
            <p class="wt-ex">${highlight(x)}</p>
          </div>
          <div class="wt-back" data-back hidden>
            <p class="wt-label">Meaning</p>
            <p class="wt-mean">${esc(x.m)}</p>
          </div>
        </div>
        <div class="wt-controls" data-controls>
          <p class="wt-hint">What does it mean? Say it in your head, then check.</p>
          <button type="button" class="btn btn--white" data-show>Show meaning <kbd>Space</kbd></button>
        </div>
        <button type="button" class="wt-link wt-quit" data-quit>Finish for now</button>
      </div>`;
    root.querySelector("[data-show]").addEventListener("click", reveal);
    root.querySelector("[data-quit]").addEventListener("click", finish);
    root.querySelector("[data-say]").addEventListener("click", () => speak(x.w));
    if (hover) root.querySelector("[data-show]").focus({ preventScroll: true });
  }

  function reveal() {
    if (!session || session.shown) return;
    session.shown = true;
    const x = BY_ID[session.cur.id];
    const card = read().cards[x.id];
    const now = Date.now();
    root.querySelector("[data-back]").hidden = false;
    root.querySelector("[data-card]").classList.add("is-flipped");
    const ctr = root.querySelector("[data-controls]");
    ctr.innerHTML = `
      <p class="wt-hint">How well did you know it?</p>
      <div class="wt-grades" role="group" aria-label="How well did you know it?">
        ${GRADES.map((g) => `<button type="button" class="wt-grade ${g.cls}" data-g="${g.g}"><b>${g.label}</b><span>${preview(card, g.g, now)}</span><kbd>${g.g}</kbd></button>`).join("")}
      </div>`;
    ctr.querySelectorAll("[data-g]").forEach((b) => b.addEventListener("click", () => grade(+b.dataset.g)));
    if (hover) ctr.querySelector('[data-g="3"]').focus({ preventScroll: true });
  }

  function grade(g) {
    if (!session || !session.shown) return;
    session.shown = false;
    const now = Date.now();
    const s = read();
    const item = session.cur;
    const before = s.cards[item.id];
    const c = schedule(before, g, now);
    s.cards[item.id] = c;
    const today = dayKey(now);
    s.hist[today] = (s.hist[today] || 0) + 1;
    if (!before) s.newDays[today] = (s.newDays[today] || 0) + 1;
    save(s);
    if (!session.firstTry[item.id]) {
      session.firstTry[item.id] = g;
      session.reviewed += 1;
      if (g >= 3) session.remembered += 1;
      if (item.isNew) session.newCount += 1;
    }
    /* Still learning (comes back within the hour)? Keep it in this session */
    session.queue = session.queue.filter((q) => q !== item);
    if (c.d - now < HOUR) session.queue.push({ id: item.id, isNew: item.isNew, at: c.d });
    else session.done += 1;
    next();
  }

  function finish() {
    if (!session) return home();
    const sess = session;
    session = null;
    root.classList.remove("is-session");
    if (!sess.reviewed) return home();
    const pct = Math.round((sess.remembered / sess.reviewed) * 100);
    const points = sess.reviewed * 50 + sess.newCount * 50;
    if (window.YorkProgress) window.YorkProgress.record({ cat: "words", label: "Word trainer", correct: sess.remembered, total: sess.reviewed, points });
    track("word_trainer_complete", { cards: sess.reviewed, new_words: sess.newCount, remembered: pct });
    const st = stats();
    root.innerHTML = `
      <div class="wt-home wt-done">
        <p class="wt-kicker">Session complete</p>
        <h3 class="wt-title">${pct >= 80 ? "Brilliant memory. Lion power!" : pct >= 50 ? "Nice work. It's sticking." : "Good start. Forgetting is part of learning."}</h3>
        <div class="wt-stats">
          <div><b>${sess.reviewed}</b><span>words practised</span></div>
          <div><b>${sess.newCount}</b><span>new words</span></div>
          <div><b>${pct}%</b><span>remembered first time</span></div>
          <div><b>+${points.toLocaleString()}</b><span>XP</span></div>
        </div>
        <p class="wt-p">${st.due ? `${st.due} more word${st.due === 1 ? " is" : "s are"} ready to review.` : st.nextDue ? `Your next review is <b>${when(st.nextDue, Date.now())}</b>. The trainer will have your words ready.` : ""}</p>
        <div class="btn-row wt-actions">
          ${st.due || st.newLeft ? `<button type="button" class="btn" data-more>Keep going ${arrow}</button>` : ""}
          <a class="btn btn--ghost-light" href="progress.html#path">See my learning path</a>
        </div>
      </div>`;
    const more = root.querySelector("[data-more]");
    if (more) more.addEventListener("click", start);
    root.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
  }

  /* Keyboard: Space/Enter shows the meaning, 1–4 answers */
  document.addEventListener("keydown", (e) => {
    if (!session || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || document.documentElement.classList.contains("search-open")) return;
    /* Only while the trainer is on screen, so Space still scrolls the rest of the page */
    const r = root.getBoundingClientRect();
    if (r.bottom < 80 || r.top > window.innerHeight - 80) return;
    if (!session.shown && (e.key === " " || e.key === "Enter") && (!e.target.closest || !e.target.closest("button, a") || e.target.matches("[data-show]"))) { e.preventDefault(); reveal(); }
    else if (session.shown && /^[1-4]$/.test(e.key)) { e.preventDefault(); grade(+e.key); }
  });

  home();
})();
