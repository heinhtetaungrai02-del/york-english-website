/* =========================================================
   YORK ENGLISH — York Library (library.html)

   Short original stories and texts for every level, A1 to C2.
   - Tap an underlined word to see what it means.
   - "Listen" reads the text aloud with the browser's own voice.
   - A short quiz checks understanding. Scores are saved on this
     device only (localStorage "york-library-v1"). Nothing is sent anywhere.

   To add a story, add to STORIES below:
     { id: "short-id", title: "Title", level: 0–5 (A1, A2, B1, B2, C1, C2),
       type: "Story" | "Non-fiction" | "Opinion" | "Essay", blurb: "One line",
       text: ["Paragraph one.", "Paragraph two."],
       words: { "word as it appears in the text": "simple meaning" },
       quiz: [{ q: "Question?", a: ["CORRECT ANSWER FIRST", "wrong", "wrong", "wrong"] }] }
   Answers are shuffled on screen, so always put the correct one first.
   Only use texts we wrote ourselves or have permission to use.
   ========================================================= */
(function () {
  const app = document.getElementById("lib-app");
  if (!app) return;

  const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const NAMES = ["Beginner", "Elementary", "Intermediate", "Upper intermediate", "Advanced", "Proficient"];
  const COLOURS = ["#0FA394", "#2F6FEB", "#7B5CFF", "#E59A00", "#E50920", "#071B3A"];

  const STORIES = [
    {
      id: "market-morning", title: "Market Morning", level: 0, type: "Story",
      blurb: "Thida and her grandmother go to a busy market on Saturday.",
      text: [
        "It is Saturday morning. Thida and her grandmother go to the market. The market is big and busy. There are many stalls. One stall sells fruit. Another stall sells fish.",
        "Grandmother wants mangoes. “How much are the mangoes?” she asks. “Two thousand kyat for one kilo,” says the man. Grandmother buys one kilo.",
        "Thida is hungry. She sees a stall with hot noodles. “Can I have some noodles, please?” she asks. Grandmother smiles and says yes.",
        "They sit on small blue chairs and eat. The noodles are hot and delicious. Thida is happy. She loves Saturday mornings."
      ],
      words: {
        busy: "full of people who are doing things",
        stalls: "small tables or shops in a market where people sell things",
        kilo: "a kilogram: 1,000 grams",
        hungry: "wanting to eat",
        delicious: "very good to eat"
      },
      quiz: [
        { q: "What day is it?", a: ["Saturday", "Sunday", "Monday", "Friday"] },
        { q: "What does Grandmother buy?", a: ["Mangoes", "Fish", "Noodles", "Bananas"] },
        { q: "How does Thida feel at the end?", a: ["Happy", "Sad", "Tired", "Angry"] }
      ]
    },
    {
      id: "umbrella-on-the-train", title: "The Umbrella on the Train", level: 1, type: "Story",
      blurb: "Daniel finds a green umbrella on the train and does the right thing.",
      text: [
        "Every morning, Daniel takes the train to work. It is usually crowded, so he stands near the door and listens to music.",
        "One rainy Tuesday, he noticed a green umbrella on an empty seat. Nobody was sitting near it. “Someone forgot it,” he thought. He picked it up and looked around, but everyone was busy with their phones.",
        "Daniel didn’t want to keep it. When he arrived at his station, he took the umbrella to the station office. A friendly officer wrote down the time and the train line. “People often lose umbrellas when it rains,” she laughed. “Thank you for bringing it.”",
        "That evening, it was raining hard again. Daniel walked out of his office and stopped. He had no umbrella! He was going to get very wet.",
        "Then his phone rang. It was the station office. “The owner of the green umbrella came to collect it,” said the officer. “She was so happy that she left a small gift for you.”",
        "The next morning, Daniel went to the office. The gift was a new umbrella. It was blue."
      ],
      words: {
        crowded: "full of people",
        noticed: "saw something for the first time",
        empty: "with nothing or nobody in it",
        officer: "a person who works for a company or the government, often in a uniform",
        owner: "the person something belongs to",
        collect: "to go and get something",
        gift: "a present"
      },
      quiz: [
        { q: "Where did Daniel find the umbrella?", a: ["On an empty seat on the train", "At the station office", "In his office", "In a shop"] },
        { q: "What did Daniel do with the umbrella?", a: ["He took it to the station office.", "He kept it.", "He gave it to a friend.", "He left it on the train."] },
        { q: "What was the gift?", a: ["A blue umbrella", "A green umbrella", "A new phone", "Some music"] }
      ]
    },
    {
      id: "learning-to-swim", title: "Learning to Swim at Thirty", level: 2, type: "Story",
      blurb: "A secret fear, a patient teacher, and a lesson for any learner.",
      text: [
        "For most of my life, I had a secret: I couldn’t swim. When my friends went to the beach, I always had an excuse. “I’ve just eaten,” I’d say, or “I’m not feeling well.” The truth was that deep water scared me.",
        "Last year, I turned thirty, and I decided that enough was enough. I found a swimming class for adults at a pool near my flat. On the first evening, I almost turned around and went home. But when I walked in, I saw seven other adults standing nervously in the shallow end. Some were older than me. I relaxed a little.",
        "Our teacher, Ms Lin, was patient and calm. For the first two lessons, we didn’t swim at all. We just practised breathing: putting our faces in the water and blowing bubbles. It felt silly, but it worked. Slowly, I stopped panicking when water got in my ears.",
        "By the fifth week, I could float on my back. By the eighth, I swam a whole length of the pool without stopping. When I reached the end, everyone clapped, and I was so proud that I nearly cried.",
        "I’m not a fast swimmer, and I probably never will be. But last month I went to the beach with my friends, and for the first time, I didn’t need an excuse. I went straight into the sea.",
        "If there’s something you’ve always been afraid to try, my advice is simple: find a good teacher, start small and be patient with yourself. It’s never too late."
      ],
      words: {
        excuse: "a reason you give for not doing something, often not the real one",
        nervously: "in a worried way",
        shallow: "not deep",
        patient: "able to wait calmly without getting angry",
        panicking: "suddenly feeling so afraid that you can’t think clearly",
        float: "to stay on top of water without sinking",
        length: "one trip from one end of a pool to the other",
        proud: "pleased about something you did"
      },
      quiz: [
        { q: "Why did the writer avoid going to the beach?", a: ["They were afraid of deep water.", "They didn’t have time.", "They didn’t like the sun.", "Their friends didn’t invite them."] },
        { q: "What did the class do in the first two lessons?", a: ["They practised breathing in the water.", "They swam lengths of the pool.", "They learned to float.", "They swam in the sea."] },
        { q: "What is the writer’s main advice?", a: ["Start small and be patient with yourself.", "Learn new things only when you are young.", "Practise every day for hours.", "Only try new things with friends."] }
      ]
    },
    {
      id: "cafe-with-no-wifi", title: "The Café With No Wi-Fi", level: 3, type: "Opinion",
      blurb: "Everyone said it would fail. Two years later, there’s a queue outside.",
      text: [
        "When a small café in the city centre put up a sign saying “No Wi-Fi: talk to each other”, many people assumed it would close within months. In a world where customers often choose a café because of its internet connection, the decision seemed almost reckless.",
        "Two years later, the café is still open, and at weekends there is often a queue outside. So what happened?",
        "According to the owner, the idea came from watching her customers. “I noticed that groups of friends would sit together for an hour without saying a word,” she explains. “Everyone was looking at a screen. It felt like a waiting room, not a café.”",
        "At first, some regulars complained and stopped coming. However, a different kind of customer gradually replaced them: people who wanted a break from their phones. Students began meeting there to study together, and a local book club now meets there every Thursday evening.",
        "Not everyone is convinced, of course. Critics argue that the policy is unfair to people who need to work remotely, and that a café should not tell adults how to spend their time. “It’s a nice idea for a weekend,” one office worker commented online, “but I can’t answer emails over a conversation.”",
        "The owner accepts this criticism. “We’re not trying to change the world,” she says. “There are plenty of places with Wi-Fi. We just wanted to offer an alternative.”",
        "Perhaps that is the real lesson. The café succeeded not by pleasing everyone, but by being clear about what it offered and who it was for. In a crowded market, being different can be more valuable than being popular."
      ],
      words: {
        assumed: "believed something was true without checking",
        reckless: "doing something risky without thinking about what might happen",
        regulars: "customers who come to the same place often",
        gradually: "slowly, over a period of time",
        convinced: "completely sure that something is true or right",
        critics: "people who say what they think is wrong with something",
        remotely: "from a place away from the office, using the internet",
        criticism: "comments about what is wrong with something",
        alternative: "a different choice"
      },
      quiz: [
        { q: "Why did the owner remove the Wi-Fi?", a: ["Customers were looking at screens instead of talking.", "The internet was too expensive.", "Students made too much noise.", "A book club asked her to."] },
        { q: "What do critics say about the policy?", a: ["It’s unfair to people who need to work remotely.", "The coffee is too expensive.", "The café is too small.", "The book club is too loud."] },
        { q: "What is the writer’s main point?", a: ["Being clearly different can be worth more than pleasing everyone.", "Every café should remove its Wi-Fi.", "Phones are bad for students.", "Cafés need book clubs to succeed."] }
      ]
    },
    {
      id: "why-we-forget", title: "Why We Forget (and How to Remember)", level: 4, type: "Non-fiction",
      blurb: "A 140-year-old experiment that can change the way you learn words.",
      text: [
        "In the 1880s, the German psychologist Hermann Ebbinghaus carried out an unusual experiment on himself. He memorised long lists of nonsense syllables, meaningless combinations such as “DAX” or “BOK”, and then tested how many he could recall after different periods of time. The results, which became known as the “forgetting curve”, were sobering: much of what he had learnt disappeared within the first day, and the decline continued, more slowly, over the following week.",
        "Ebbinghaus deliberately used meaningless material so that his existing knowledge would not interfere with the results. Real learning is rarely so bleak, because new information that connects to what we already know tends to stick far better. Nevertheless, the basic pattern he described has been confirmed many times: unless we revisit what we have learnt, much of it fades.",
        "The encouraging part of his research is what happened when he reviewed the lists. Each time he relearnt the material, it took less effort than before, and the memory lasted longer. This insight lies behind a technique now called spaced repetition: rather than studying something many times in one session, you review it at gradually increasing intervals, perhaps after a day, then three days, then a week, then a month.",
        "Spaced repetition works hand in hand with another well-researched principle, known as retrieval practice. Simply rereading notes creates a comforting sense of familiarity, but it is a poor guide to what you will actually remember. Trying to recall information from memory, by testing yourself, for example, is harder, yet that very difficulty appears to strengthen the memory.",
        "For language learners, the implications are clear. Cramming fifty new words the night before a test may get you through the test, but most of those words are likely to vanish within a fortnight. Reviewing ten words a day, and testing yourself on older words before they are completely forgotten, is slower at first but far more effective in the long run.",
        "Forgetting, in other words, is not a sign of failure. It is simply how memory works. The trick is to come back to what you have learnt just as it begins to slip away."
      ],
      words: {
        syllables: "parts of a word that each have one vowel sound, like “ba” and “na” in “banana”",
        recall: "to remember something",
        sobering: "making you feel serious, because the facts are not good",
        deliberately: "on purpose",
        interfere: "to affect something in a way that stops it working properly",
        bleak: "without much hope",
        intervals: "periods of time between two events",
        retrieval: "the act of getting information back, for example from your memory",
        familiarity: "the feeling that you know something well",
        cramming: "studying a lot in a very short time, usually just before an exam",
        fortnight: "two weeks"
      },
      quiz: [
        { q: "Why did Ebbinghaus use nonsense syllables?", a: ["So that his existing knowledge would not affect the results", "Because they were easier to remember", "To make the experiment more fun", "Because real words were too long"] },
        { q: "What does the text say about rereading notes?", a: ["It feels familiar but is a poor guide to what you’ll remember.", "It is the best way to learn.", "It works better than testing yourself.", "It should always be done at night."] },
        { q: "Which study plan does the writer recommend?", a: ["Ten words a day, and testing yourself on older words", "Fifty words the night before a test", "Rereading word lists once a month", "Learning only words that connect to each other"] }
      ]
    },
    {
      id: "lost-in-translation", title: "Lost in Translation?", level: 5, type: "Essay",
      blurb: "What really happens when words cross from one language to another.",
      text: [
        "Anyone who has tried to translate a joke knows the feeling: the words survive the journey, but the laughter does not. Translation is often imagined as a straightforward exchange, as if every word in one language had an exact twin in another, waiting patiently to be swapped in. In practice, translators spend much of their time negotiating between what a text says and what it means, and the two are rarely identical.",
        "Consider the humble problem of politeness. Burmese, like many languages, encodes respect through forms of address that reflect age, status and relationship. English largely does not. A translator rendering a conversation between a student and an elderly teacher must decide how to convey that deference without the grammatical tools that carried it in the original. Add too much and the English sounds stilted, even sarcastic; add too little and the relationship flattens into a casual familiarity that was never there.",
        "Idioms pose a subtler challenge. Translated word for word, they often become nonsense; replaced with a local equivalent, they may carry associations the author never intended. The translator is forced to choose between fidelity to the words and fidelity to the effect, knowing that something will be sacrificed either way.",
        "It is tempting to conclude that translation is therefore a kind of loss, an inevitably inferior copy of the original. Yet this view overlooks what translators add. A skilled translation does not merely transport meaning; it reconstructs it, finding new rhythms and images that allow a text to live in a different culture. Many readers first encountered the world’s great literature in translation, and for them, the translation was the work.",
        "Machine translation has made the mechanical side of this process remarkably fast, and for a menu or a train timetable, that is often all one needs. But where tone, humour or cultural nuance matter, the questions remain fundamentally human ones: Who is speaking? To whom? What do they want the listener to feel?",
        "For language learners, there is a lesson here too. Fluency is not the ability to swap words between languages, but the ability to think within each one. The moment you stop asking “How do I say this in English?” and start asking “What would an English speaker say here?”, you have taken a significant step: from translating to communicating."
      ],
      words: {
        negotiating: "finding a way between two different needs",
        encodes: "shows a meaning through a system of signs or forms",
        rendering: "changing something into another language or form",
        deference: "polite respect for someone older or more important",
        stilted: "too formal, so it doesn’t sound natural",
        idioms: "fixed phrases whose meaning is different from the meanings of the single words",
        fidelity: "being faithful and accurate",
        inevitably: "in a way that cannot be avoided",
        nuance: "a very small difference in meaning or feeling"
      },
      quiz: [
        { q: "Why is politeness hard to translate from Burmese into English?", a: ["Burmese shows respect through forms of address that English mostly lacks.", "English has many more polite words than Burmese.", "Burmese has no word for “teacher”.", "English speakers are less polite."] },
        { q: "What is the writer’s view of translation?", a: ["A good translation reconstructs meaning, not just loses it.", "It is always an inferior copy of the original.", "Machines will soon do it perfectly.", "Idioms should always be translated word for word."] },
        { q: "What advice does the writer give language learners?", a: ["Learn to think within English rather than translating.", "Use machine translation for everything.", "Learn as many idioms by heart as possible.", "Avoid telling jokes in a new language."] }
      ]
    }
  ];

  const STORE = "york-library-v1";
  const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } };
  const data = load();
  data.done = data.done || {};
  data.size = Math.max(-1, Math.min(2, +data.size || 0));
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(data)); } catch (e) { /* private mode: progress just isn't kept */ } };

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const arrow = window.YORK_ARROW || "";
  const wordCount = (s) => s.text.join(" ").split(/\s+/).length;
  const mins = (s) => Math.max(1, Math.round(wordCount(s) / (s.level <= 1 ? 100 : 150)));
  const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const track = (name, params) => { if (typeof window.gtag === "function") window.gtag("event", name, params || {}); };
  let filter = "all";
  let closePop = () => {};
  document.addEventListener("click", (e) => { if (!e.target.closest(".lib-word") && !e.target.closest(".lib-pop")) closePop(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePop(); });

  /* ---------- Read aloud (the browser's own voice) ---------- */
  const canSpeak = "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function";
  let speaking = false;
  function stopSpeech() {
    if (canSpeak) window.speechSynthesis.cancel();
    speaking = false;
    const b = app.querySelector("[data-listen]");
    if (b) { b.setAttribute("aria-pressed", "false"); b.textContent = "Listen"; }
  }
  function speak(s, btn) {
    if (!canSpeak) return;
    if (speaking) { stopSpeech(); return; }
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((v) => /^en-GB/i.test(v.lang)) || voices.find((v) => /^en/i.test(v.lang));
    /* One sentence at a time: some browsers stop long texts part-way */
    const parts = [];
    s.text.forEach((p) => (p.match(/[^.!?]+[.!?]+[”’"')]*\s*|[^.!?]+$/g) || [p]).forEach((t) => { if (t.trim()) parts.push(t.trim()); }));
    window.speechSynthesis.cancel();
    parts.forEach((t, i) => {
      const u = new SpeechSynthesisUtterance(t);
      u.lang = "en-GB";
      u.rate = s.level <= 1 ? 0.85 : 0.95;
      if (voice) u.voice = voice;
      if (i === parts.length - 1) u.onend = () => { if (speaking) stopSpeech(); };
      window.speechSynthesis.speak(u);
    });
    speaking = true;
    btn.setAttribute("aria-pressed", "true");
    btn.textContent = "Stop";
    track("library_listen", { story: s.id });
  }
  window.addEventListener("pagehide", stopSpeech);

  /* ---------- The bookshelf ---------- */
  /* Each book gets its own warm, flat cover colour (no gradients). */
  const COVERS = ["#E07A3F", "#2E8B7A", "#3B6FB6", "#B8483E", "#7A5AA6", "#A8741A", "#D4577A", "#5E8C3A"];
  const HEIGHTS = [100, 91, 96, 88, 100, 93, 97, 90];
  const coverOf = (s) => COVERS[STORIES.indexOf(s) % COVERS.length];
  const callNo = (s) => String(STORIES.filter((x) => x.level === s.level).indexOf(s) + 1).padStart(2, "0");

  function book(s) {
    const d = data.done[s.id];
    const n = STORIES.indexOf(s);
    return `<div class="lib-slot">
        <a class="lib-book${d ? " is-read" : ""}" href="#${s.id}" style="--c:${coverOf(s)};--h:${HEIGHTS[n % HEIGHTS.length]}">
          <span class="lib-cover">
            <span class="lib-type">${esc(s.type)}</span>
            <span class="lib-name">${esc(s.title)}</span>
            <span class="lib-label" aria-hidden="true"><b>${LEVELS[s.level]}</b>${callNo(s)}</span>
            ${d ? '<span class="lib-ribbon" aria-hidden="true"></span>' : ""}
          </span>
          <span class="sr-only">. Level ${LEVELS[s.level]}, ${esc(s.type)}, ${mins(s)} minute read.${d ? ` Read, quiz ${d.score} of ${s.quiz.length}.` : ""}</span>
        </a>
        <span class="lib-cap" aria-hidden="true">${LEVELS[s.level]} · ${mins(s)} min${d ? " · ✓" : ""}</span>
      </div>`;
  }
  /* Fill the last shelf with empty space so every shelf is a full plank */
  function fillShelf() {
    const sh = app.querySelector(".lib-shelf");
    if (!sh) return;
    sh.querySelectorAll(".lib-slot.is-empty").forEach((x) => x.remove());
    const cols = getComputedStyle(sh).gridTemplateColumns.split(" ").filter(Boolean).length || 1;
    const n = sh.querySelectorAll(".lib-slot").length;
    const extra = (cols - (n % cols)) % cols;
    for (let k = 0; k < extra; k++) sh.insertAdjacentHTML("beforeend", '<div class="lib-slot is-empty" aria-hidden="true"></div>');
  }
  let resizeTimer;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(fillShelf, 120); });

  function libraryCard() {
    const read = STORIES.filter((s) => data.done[s.id]);
    return `<section class="lib-card" aria-labelledby="lib-card-title">
        <div class="lib-card-head"><h3 id="lib-card-title">My library card</h3><span>${read.length} of ${STORIES.length} read</span></div>
        ${read.length
          ? `<ul class="lib-stamps">${read.map((s, k) => `<li style="--c:${coverOf(s)};--r:${[-8, 6, -3, 9, -6, 4][k % 6]}deg"><b>${LEVELS[s.level]}</b><span>${esc(s.title)}</span></li>`).join("")}</ul>`
          : `<p>Your card is empty. Read a book and answer its questions to get your first stamp.</p>`}
        <p class="lib-card-note">Kept on this device only.</p>
      </section>`;
  }

  function shelf() {
    stopSpeech();
    closePop = () => {};
    document.title = "York Library — YORK ENGLISH";
    const list = STORIES.filter((s) => filter === "all" || s.level === +filter);
    app.innerHTML = `
      <div class="lib-bar">
        <div class="lib-filter" role="group" aria-label="Show books for one level">
          <button type="button" data-f="all" aria-pressed="${filter === "all"}">All shelves</button>
          ${LEVELS.map((l, i) => `<button type="button" data-f="${i}" aria-pressed="${filter === String(i)}">${l}</button>`).join("")}
        </div>
        <p class="lib-count">Not sure of your level? <a href="level-test">Take the free level test</a>.</p>
      </div>
      <div class="lib-room">
        <div class="lib-case">
          <p class="lib-sign">${filter === "all" ? "All books · A1 to C2" : `${LEVELS[+filter]} · ${NAMES[+filter]}`}</p>
          <div class="lib-shelf">${list.map(book).join("")}</div>
        </div>
        ${libraryCard()}
      </div>`;
    app.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => { filter = b.dataset.f; shelf(); }));
    fillShelf();
  }

  /* ---------- Reading a text ---------- */
  function reader(s) {
    stopSpeech();
    document.title = `${s.title} — York Library — YORK ENGLISH`;
    const keys = Object.keys(s.words);
    const used = new Set();
    const pattern = new RegExp("\\b(" + keys.slice().sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")\\b", "gi");
    const para = (t) => esc(t).replace(pattern, (m) => {
      const k = keys.find((x) => x.toLowerCase() === m.toLowerCase());
      if (!k || used.has(k)) return m;
      used.add(k);
      return `<button type="button" class="lib-word" data-w="${esc(k)}">${m}</button>`;
    });
    const i = STORIES.indexOf(s);
    const next = STORIES[(i + 1) % STORIES.length];
    app.innerHTML = `
      <article class="lib-reader" style="--c:${coverOf(s)};--lv:${COLOURS[s.level]}">
        <a class="lib-back" href="#">← Back to the shelves</a>
        <span class="lib-bookmark" aria-hidden="true"></span>
        <p class="lib-tag"><b>${LEVELS[s.level]}</b> ${NAMES[s.level]} · ${esc(s.type)} · ${mins(s)} min read</p>
        <h2 class="lib-title" tabindex="-1">${esc(s.title)}</h2>
        <div class="lib-tools">
          ${canSpeak ? '<button type="button" class="lib-tool" data-listen aria-pressed="false">Listen</button>' : ""}
          <button type="button" class="lib-tool" data-size="-1" aria-label="Smaller text">A−</button>
          <button type="button" class="lib-tool" data-size="1" aria-label="Bigger text">A+</button>
          <span class="lib-hint">Tap an underlined word to see what it means.</span>
        </div>
        <div class="lib-text" data-size-now="${data.size}">${s.text.map((p) => `<p>${para(p)}</p>`).join("")}</div>
        <div class="lib-pop" role="status" aria-live="polite" hidden></div>

        <section class="lib-box" aria-labelledby="lib-words-title">
          <h3 id="lib-words-title">Words in this text</h3>
          <dl class="lib-gloss">${keys.map((k) => `<div><dt>${esc(k)}</dt><dd>${esc(s.words[k])}</dd></div>`).join("")}</dl>
        </section>

        <section class="lib-box lib-quiz" aria-labelledby="lib-quiz-title">
          <h3 id="lib-quiz-title">Check your understanding</h3>
          ${s.quiz.map((q, n) => `
            <fieldset class="lib-q" data-q="${n}">
              <legend>${n + 1}. ${esc(q.q)}</legend>
              <div class="lib-opts">${shuffle(q.a.map((a, j) => ({ a, ok: j === 0 }))).map((o) => `<button type="button" data-ok="${o.ok ? 1 : 0}">${esc(o.a)}</button>`).join("")}</div>
            </fieldset>`).join("")}
          <p class="lib-score" aria-live="polite"></p>
        </section>

        <div class="btn-row lib-next">
          <a class="btn btn--navy" href="#${next.id}">Next: ${esc(next.title)} ${arrow}</a>
          <a class="btn btn--ghost" href="#">Back to the shelves</a>
        </div>
      </article>`;

    const text = app.querySelector(".lib-text");
    const pop = app.querySelector(".lib-pop");
    const article = app.querySelector(".lib-reader");
    closePop = () => { pop.hidden = true; app.querySelectorAll(".lib-word.is-open").forEach((w) => w.classList.remove("is-open")); };
    text.addEventListener("click", (e) => {
      const w = e.target.closest(".lib-word");
      if (!w) return;
      const open = w.classList.contains("is-open");
      closePop();
      if (open) return;
      w.classList.add("is-open");
      pop.innerHTML = `<b>${esc(w.dataset.w)}</b> ${esc(s.words[w.dataset.w])}`;
      pop.hidden = false;
      const r = w.getBoundingClientRect(), a = article.getBoundingClientRect();
      const left = Math.max(0, Math.min(r.left - a.left, a.width - pop.offsetWidth));
      pop.style.left = left + "px";
      pop.style.top = (r.bottom - a.top + 8) + "px";
    });

    const listen = app.querySelector("[data-listen]");
    if (listen) listen.addEventListener("click", () => speak(s, listen));
    app.querySelectorAll("[data-size]").forEach((b) => b.addEventListener("click", () => {
      data.size = Math.max(-1, Math.min(2, data.size + +b.dataset.size));
      text.dataset.sizeNow = data.size;
      closePop();
      save();
    }));

    let answered = 0, right = 0;
    app.querySelectorAll(".lib-q").forEach((fs) => {
      fs.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b || fs.classList.contains("is-done")) return;
        fs.classList.add("is-done");
        const ok = b.dataset.ok === "1";
        b.classList.add(ok ? "is-right" : "is-wrong");
        b.setAttribute("aria-label", `${b.textContent}: ${ok ? "correct" : "not quite"}`);
        if (!ok) { const c = fs.querySelector('[data-ok="1"]'); c.classList.add("is-right"); c.setAttribute("aria-label", `${c.textContent}: the right answer`); }
        fs.querySelectorAll("button").forEach((x) => { x.disabled = true; });
        answered++; if (ok) right++;
        if (answered === s.quiz.length) {
          const best = Math.max(right, (data.done[s.id] || {}).score || 0);
          data.done[s.id] = { score: best, at: Date.now() };
          save();
          track("library_quiz_complete", { story: s.id, level: LEVELS[s.level], score: right });
          app.querySelector(".lib-score").innerHTML = right === s.quiz.length
            ? `<b>${right} of ${s.quiz.length}. Excellent!</b> You understood the text well. Try the next one.`
            : `<b>${right} of ${s.quiz.length}.</b> Read the text again and look at the words you weren't sure about.`;
        }
      });
    });
  }

  /* ---------- Simple page router: library#story-id opens a text ---------- */
  function route(scroll) {
    const id = decodeURIComponent(location.hash.slice(1));
    const s = STORIES.find((x) => x.id === id);
    if (s) {
      reader(s);
      track("library_open", { story: s.id, level: LEVELS[s.level] });
      if (scroll) { app.scrollIntoView({ block: "start" }); const h = app.querySelector(".lib-title"); if (h) h.focus({ preventScroll: true }); }
      return true;
    }
    if (!id) { shelf(); if (scroll) app.scrollIntoView({ block: "start" }); return true; }
    return false; /* another link on the page (e.g. #main): leave the library as it is */
  }
  window.addEventListener("hashchange", () => route(true));
  if (!route(false)) shelf();
})();
