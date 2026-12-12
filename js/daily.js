/* =========================================================
   YORK ENGLISH — "Today" (today.html): the app's daily screen.
   Word of the day, phrase of the day, a 3-question daily lesson,
   flashcards, a day streak and a calendar reminder.
   Everything is saved on the student's device (localStorage):
   points and practice days go into My Progress (york-progress-v1),
   the rest into york-daily-v1. Nothing is sent anywhere.

   EDITING
   - WORDS: [word, part of speech, level, meaning, example]. Add as
     many as you like; one is chosen per day, in order, and they all
     appear in the flashcards. Keep meanings short (one line).
   - PHRASES: [phrase, meaning]. One per day, in order.
   - VIDEOS: the lesson videos on the Resources page (id = the
     video's id in resources.html).
   ========================================================= */
(function () {
  const WORDS = [
    ["appointment", "noun", "A2", "a time you agree to meet someone", "I have a doctor's appointment at 3 PM."],
    ["borrow", "verb", "A2", "to take something and give it back later", "Can I borrow your pen, please?"],
    ["crowded", "adjective", "A2", "full of people", "The bus was very crowded this morning."],
    ["delicious", "adjective", "A2", "very good to eat or drink", "This mango is delicious!"],
    ["exhausted", "adjective", "B1", "extremely tired", "I was exhausted after the long flight."],
    ["fluent", "adjective", "B1", "able to speak a language easily and well", "She is fluent in English and Burmese."],
    ["generous", "adjective", "B1", "happy to give time, help or money", "Thank you, that's very generous of you."],
    ["habit", "noun", "A2", "something you do often, almost without thinking", "Reading every night is a good habit."],
    ["improve", "verb", "A2", "to get better, or make something better", "Practice will improve your speaking."],
    ["journey", "noun", "A2", "a trip from one place to another", "The journey from Yangon to Mandalay takes 9 hours."],
    ["knowledge", "noun", "B1", "what you know and understand", "Her knowledge of history is amazing."],
    ["luggage", "noun", "A2", "the bags you take when you travel", "Please don't leave your luggage here."],
    ["mistake", "noun", "A2", "something that is wrong", "Everyone makes mistakes when they learn."],
    ["nervous", "adjective", "A2", "a little worried or afraid", "I always feel nervous before an exam."],
    ["opportunity", "noun", "B1", "a chance to do something good", "This job is a great opportunity."],
    ["polite", "adjective", "A2", "speaking and acting kindly and with respect", "It's polite to say please and thank you."],
    ["quiet", "adjective", "A1", "with little or no noise", "The library is a quiet place to study."],
    ["recommend", "verb", "B1", "to say that something is good and worth trying", "Can you recommend a good restaurant?"],
    ["schedule", "noun", "B1", "a plan of times when things will happen", "What's your schedule for next week?"],
    ["temperature", "noun", "A2", "how hot or cold something is", "The temperature today is 32 degrees."],
    ["useful", "adjective", "A2", "helpful for doing something", "This app is very useful for learning words."],
    ["volunteer", "noun", "B1", "a person who helps without being paid", "She works as a volunteer at the hospital."],
    ["weekend", "noun", "A1", "Saturday and Sunday", "What did you do at the weekend?"],
    ["achieve", "verb", "B1", "to succeed in doing something after trying hard", "You can achieve your goals step by step."],
    ["budget", "noun", "B1", "a plan for how much money you will spend", "Our budget for the trip is 500 dollars."],
    ["confident", "adjective", "B1", "sure that you can do something well", "I feel more confident when I speak English now."],
    ["deadline", "noun", "B1", "the last time or day to finish something", "The deadline for the essay is Friday."],
    ["encourage", "verb", "B1", "to give someone hope or confidence to do something", "My teacher encourages me to speak in class."],
    ["familiar", "adjective", "B1", "known to you because you have seen or heard it before", "Her face looks familiar."],
    ["goal", "noun", "A2", "something you want to achieve", "My goal is to pass IELTS this year."],
    ["honest", "adjective", "A2", "always telling the truth", "Please give me your honest opinion."],
    ["interview", "noun", "B1", "a meeting where someone asks you questions, often for a job", "I have a job interview tomorrow."],
    ["join", "verb", "A2", "to become a member of a group or class", "Would you like to join our English club?"],
    ["kind", "adjective", "A1", "friendly and caring", "It was kind of you to help me."],
    ["local", "adjective", "A2", "from or in the area near you", "We ate at a local café."],
    ["memorise", "verb", "B1", "to learn something so you can remember it exactly", "I memorise ten new words every day."],
    ["neighbour", "noun", "A2", "a person who lives near you", "My neighbour has a friendly dog."],
    ["ordinary", "adjective", "B1", "normal, not special", "It was just an ordinary day."],
    ["patient", "adjective", "B1", "able to wait calmly without getting angry", "Be patient, learning takes time."],
    ["receipt", "noun", "B1", "a paper that shows you have paid", "Can I have a receipt, please?"],
    ["suggest", "verb", "B1", "to give an idea for someone to think about", "I suggest we leave early to avoid traffic."],
    ["tidy", "adjective", "A2", "neat, with everything in the right place", "Please keep your desk tidy."],
    ["upset", "adjective", "B1", "unhappy or worried because something bad happened", "He was upset when he lost his phone."],
    ["valuable", "adjective", "B1", "worth a lot of money, or very useful", "Your advice is very valuable to me."],
    ["worried", "adjective", "A2", "thinking that something bad might happen", "Don't be worried, you'll do well."],
    ["advice", "noun", "A2", "an opinion about what someone should do", "Can I ask you for some advice?"],
    ["brave", "adjective", "A2", "not afraid to do something difficult or dangerous", "It was brave of you to speak first."],
    ["celebrate", "verb", "A2", "to do something enjoyable for a special day", "We celebrate Thingyan in April."],
    ["describe", "verb", "A2", "to say what someone or something is like", "Can you describe your hometown?"],
    ["environment", "noun", "B1", "the air, water and land around us", "We must protect the environment."],
    ["forecast", "noun", "B1", "what someone thinks will happen, especially the weather", "The forecast says it will rain tonight."],
    ["grateful", "adjective", "B1", "wanting to thank someone", "I'm grateful for your help."],
    ["hesitate", "verb", "B2", "to stop for a moment before you do or say something", "Don't hesitate to ask questions."],
    ["independent", "adjective", "B1", "not needing other people to help you", "She became independent after university."],
    ["lifestyle", "noun", "B1", "the way a person lives", "He has a very healthy lifestyle."],
    ["motivated", "adjective", "B1", "wanting very much to do something", "I feel motivated after a good class."],
    ["negotiate", "verb", "B2", "to talk to reach an agreement", "We negotiated a lower price."],
    ["persuade", "verb", "B2", "to make someone agree to do something", "She persuaded me to join the course."],
    ["reliable", "adjective", "B1", "can be trusted to do what is expected", "We need a reliable internet connection."],
    ["struggle", "verb", "B1", "to try very hard to do something difficult", "Many learners struggle with pronunciation."],
  ];

  const PHRASES = [
    ["Could you say that again, please?", "a polite way to ask someone to repeat"],
    ["How's it going?", "an informal way to say \"How are you?\""],
    ["I'm on my way.", "I'm coming now"],
    ["It's up to you.", "you can decide"],
    ["Let's call it a day.", "let's stop working for today"],
    ["No worries.", "it's OK, don't worry about it"],
    ["I'm running late.", "I will arrive later than planned"],
    ["Make yourself at home.", "relax and feel comfortable here"],
    ["What do you mean?", "please explain what you said"],
    ["I'll get back to you.", "I'll answer you later"],
    ["Take your time.", "there's no need to hurry"],
    ["That makes sense.", "I understand, that is logical"],
    ["Fingers crossed!", "I hope it goes well"],
    ["It's on me.", "I will pay for it"],
    ["I'm all ears.", "I'm listening carefully"],
    ["Keep in touch!", "let's stay in contact"],
    ["Break a leg!", "good luck (before a show or exam)"],
    ["Same here.", "me too"],
    ["It slipped my mind.", "I forgot"],
    ["Give it a try!", "try it and see"],
    ["Sorry to bother you, but…", "a polite way to start a question"],
    ["I see what you mean.", "I understand your point"],
    ["Let me think about it.", "I need time to decide"],
    ["Better late than never.", "it's good that it happened, even if late"],
    ["You've got this!", "you can do it"],
    ["Could you do me a favour?", "could you help me with something?"],
    ["What a small world!", "said when you meet someone you know in a surprising place"],
    ["I couldn't agree more.", "I agree completely"],
    ["Practice makes perfect.", "if you practise a lot, you get very good"],
    ["Have a good one!", "have a good day (informal goodbye)"],
  ];

  const VIDEOS = [
    { id: "a-day-in-sydney", title: "A day in Sydney", tag: "Travel · A2–B1", poster: "assets/video/a-day-in-sydney-poster.jpg" },
    { id: "a-day-in-central-library", title: "A day in Central Library", tag: "Library · A2–B1", poster: "assets/video/a-day-in-central-library-poster.jpg" },
    { id: "a-laptop-by-marina-bay", title: "How it feels: a laptop by Marina Bay", tag: "Feelings · B1", poster: "assets/video/a-laptop-by-marina-bay-poster.jpg" },
    { id: "a-day-in-oslo", title: "A day in Oslo", tag: "Travel · A2–B1", poster: "assets/video/a-day-in-oslo-poster.jpg" },
    { id: "blooms-taxonomy", title: "Bloom's taxonomy", tag: "Study skills · B1–B2", poster: "assets/video/blooms-taxonomy-poster.jpg" },
    { id: "phrasal-verbs", title: "Phrasal verbs", tag: "Vocabulary · A2–B1", poster: "assets/video/phrasal-verbs-poster.jpg" },
  ];

  const KEY = "york-daily-v1";
  const P = window.YorkProgress;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const store = {
    read() { try { return Object.assign({ done: {}, known: [], remind: "19:00" }, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return { done: {}, known: [], remind: "19:00" }; } },
    save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage unavailable */ } },
  };

  /* ---------- dates (the student's own time zone) ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  const dayKey = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
  const now = new Date(), today = dayKey(now);
  const dayNo = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
  const addDays = (n) => { const d = new Date(now); d.setDate(d.getDate() + n); return d; };

  // a small random generator that gives the same answers all day
  function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
  const rand = rng(dayNo * 7919);
  const shuffle = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const others = (list, keep, n, r) => shuffle(list.filter((x) => x !== keep), r).slice(0, n);

  const word = WORDS[dayNo % WORDS.length], yword = WORDS[(dayNo - 1 + WORDS.length) % WORDS.length];
  const phrase = PHRASES[dayNo % PHRASES.length];

  /* ---------- speech (pronunciation) ---------- */
  const canSpeak = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  function speak(text) {
    if (!canSpeak) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const v = speechSynthesis.getVoices().find((x) => /^en(-|_)GB/i.test(x.lang)) || speechSynthesis.getVoices().find((x) => /^en/i.test(x.lang));
    if (v) u.voice = v;
    u.lang = v ? v.lang : "en-GB"; u.rate = 0.9;
    speechSynthesis.speak(u);
  }
  const speakBtn = (text, label) => canSpeak ? `<button class="say" type="button" data-say="${esc(text)}" aria-label="Listen: ${esc(label || text)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg></button>` : "";
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-say]"); if (b) speak(b.dataset.say); });

  /* ---------- greeting ---------- */
  const h = now.getHours();
  $("[data-greet]").textContent = h < 12 ? "Good morning!" : h < 18 ? "Good afternoon!" : "Good evening!";
  $("[data-date]").textContent = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  /* ---------- streak and week ---------- */
  function renderStreak() {
    const d = P.read(), days = new Set(d.days);
    let n = 0, i = days.has(today) ? 0 : -1;
    while (days.has(dayKey(addDays(i)))) { n++; i--; }
    $("[data-streak]").textContent = n;
    $("[data-streak-label]").textContent = n === 1 ? "day in a row" : "days in a row";
    $("[data-streak-note]").textContent = days.has(today)
      ? (n > 1 ? "Great work! See you tomorrow." : "Nice start! Come back tomorrow to build your streak.")
      : (n > 0 ? "Practise today to keep your streak going." : "Do today's lesson to start a streak.");
    $("[data-week]").innerHTML = [-6, -5, -4, -3, -2, -1, 0].map((k) => {
      const dt = addDays(k), on = days.has(dayKey(dt));
      return `<li class="${on ? "on" : ""}${k === 0 ? " is-today" : ""}"><span>${dt.toLocaleDateString("en-GB", { weekday: "narrow" })}</span><i aria-label="${dt.toLocaleDateString("en-GB", { weekday: "long" })}: ${on ? "practised" : "not practised"}">${on ? "✓" : ""}</i></li>`;
    }).join("");
    $("[data-xp]").textContent = d.xp.toLocaleString();
  }

  /* ---------- word and phrase of the day ---------- */
  function renderWord() {
    const [w, pos, lvl, mean, ex] = word;
    $("[data-word]").innerHTML = `
      <div class="wotd-head"><h3 class="wotd-word">${esc(w)}</h3>${speakBtn(w)}</div>
      <p class="wotd-meta">${esc(pos)} · ${esc(lvl)}</p>
      <p class="wotd-mean">${esc(mean)}</p>
      <p class="wotd-ex">“${esc(ex)}” ${speakBtn(ex, "example sentence")}</p>`;
    $("[data-phrase]").innerHTML = `<b>“${esc(phrase[0])}”</b> ${speakBtn(phrase[0])}<span>= ${esc(phrase[1])}</span>`;
  }

  /* ---------- daily lesson: 3 quick questions ---------- */
  function lessonQuestions() {
    const mean = (x) => x[3];
    return [
      { q: `What does <b>${esc(word[0])}</b> mean?`, a: shuffle([mean(word), ...others(WORDS, word, 3, rand).map(mean)], rand), c: mean(word) },
      { q: `Which word means “${esc(yword[3])}”?`, a: shuffle([yword[0], ...others(WORDS, yword, 3, rand).map((x) => x[0])], rand), c: yword[0], note: "Yesterday's word" },
      { q: `What does <b>“${esc(phrase[0])}”</b> mean?`, a: shuffle([phrase[1], ...others(PHRASES, phrase, 3, rand).map((x) => x[1])], rand), c: phrase[1] },
    ];
  }
  function renderLesson(start) {
    const host = $("[data-lesson]"), s = store.read(), doneToday = s.done[today];
    if (!start) {
      host.innerHTML = doneToday
        ? `<div class="lesson-done"><p class="big">✓ Done for today</p><p>You got ${doneToday.correct}/3 and earned ${doneToday.points} XP. Come back tomorrow for a new word.</p><button class="btn btn--ghost" type="button" data-start>Practise again</button></div>`
        : `<p>Learn today's word and phrase above, then answer 3 quick questions.</p><button class="btn" type="button" data-start>Start today's lesson</button>`;
      $("[data-start]", host).onclick = () => renderLesson(true);
      return;
    }
    const qs = lessonQuestions();
    let i = 0, correct = 0;
    const show = () => {
      if (i >= qs.length) return finish();
      const q = qs[i];
      host.innerHTML = `
        <p class="lesson-step">Question ${i + 1} of ${qs.length}${q.note ? ` · ${q.note}` : ""}</p>
        <p class="lesson-q">${q.q}</p>
        <div class="lesson-opts">${q.a.map((a) => `<button type="button" class="opt" data-a="${esc(a)}">${esc(a)}</button>`).join("")}</div>
        <p class="lesson-fb" aria-live="polite"></p>`;
      host.querySelectorAll(".opt").forEach((b) => b.onclick = () => {
        const ok = b.dataset.a === q.c;
        if (ok) correct++;
        host.querySelectorAll(".opt").forEach((x) => { x.disabled = true; if (x.dataset.a === q.c) x.classList.add("is-right"); });
        if (!ok) b.classList.add("is-wrong");
        $(".lesson-fb", host).innerHTML = `${ok ? "✓ Correct!" : `Not quite. The answer is “${esc(q.c)}”.`} <button class="btn btn--navy" type="button" data-next>${i + 1 < qs.length ? "Next" : "Finish"}</button>`;
        $("[data-next]", host).onclick = () => { i++; show(); };
        $("[data-next]", host).focus();
      });
    };
    const finish = () => {
      const s2 = store.read(), first = !s2.done[today], points = 100 + 50 * correct;
      if (first) {
        s2.done[today] = { correct, points };
        // keep the last 60 days only
        s2.done = Object.fromEntries(Object.entries(s2.done).sort().slice(-60));
        store.save(s2);
        P.record({ cat: "vocab", label: "Daily lesson", correct, total: qs.length, points });
      }
      host.innerHTML = `<div class="lesson-done"><p class="big">${correct === 3 ? "🎉 Perfect!" : "✓ Lesson complete"}</p><p>You got ${correct}/3${first ? ` and earned <b>${points} XP</b>` : " (practice round, no extra XP)"}. See you tomorrow!</p><a class="btn btn--ghost" href="#cards">Practise with flashcards</a></div>`;
      renderStreak();
    };
    show();
  }

  /* ---------- flashcards ---------- */
  const DECK = 10;
  function renderCards() {
    const host = $("[data-cards]"), s = store.read(), known = new Set(s.known);
    $("[data-known]").textContent = `${known.size} / ${WORDS.length} words known`;
    const fresh = shuffle(WORDS.filter((w) => !known.has(w[0]))), review = shuffle(WORDS.filter((w) => known.has(w[0])));
    const deck = [...fresh, ...review].slice(0, DECK);
    let i = 0, got = 0;
    const show = () => {
      if (i >= deck.length) {
        if (window.YorkProgress && got) P.record({ cat: "vocab", label: "Flashcards", correct: got, total: deck.length, points: got * 20 });
        host.innerHTML = `<div class="lesson-done"><p class="big">Deck finished!</p><p>You knew ${got} of ${deck.length} words${got ? ` and earned <b>${got * 20} XP</b>` : ""}.</p><button class="btn" type="button" data-again>New deck</button></div>`;
        $("[data-again]", host).onclick = renderCards;
        renderStreak();
        return;
      }
      const [w, pos, lvl, mean, ex] = deck[i];
      host.innerHTML = `
        <p class="lesson-step">Card ${i + 1} of ${deck.length} · tap the card to turn it over</p>
        <button class="flash" type="button" aria-label="Flashcard: ${esc(w)}. Tap to see the meaning.">
          <span class="flash-in">
            <span class="flash-face flash-front"><b>${esc(w)}</b><small>${esc(pos)} · ${esc(lvl)}</small></span>
            <span class="flash-face flash-back"><b>${esc(mean)}</b><small>“${esc(ex)}”</small></span>
          </span>
        </button>
        <div class="flash-actions" hidden>
          <button class="btn btn--ghost" type="button" data-k="0">Still learning</button>
          <button class="btn" type="button" data-k="1">I knew it</button>
        </div>`;
      const card = $(".flash", host), acts = $(".flash-actions", host);
      card.onclick = () => { card.classList.toggle("is-flipped"); acts.hidden = false; if (card.classList.contains("is-flipped")) speak(w); };
      acts.querySelectorAll("button").forEach((b) => b.onclick = () => {
        const s2 = store.read(), set = new Set(s2.known);
        if (b.dataset.k === "1") { got++; set.add(w); } else set.delete(w);
        s2.known = [...set]; store.save(s2);
        $("[data-known]").textContent = `${set.size} / ${WORDS.length} words known`;
        i++; show();
      });
    };
    show();
  }

  /* ---------- video lessons ---------- */
  function renderVideos() {
    $("[data-videos]").innerHTML = VIDEOS.map((v) => `
      <a class="vid" href="resources.html#${v.id}">
        <span class="vid-thumb"><img src="${v.poster}" alt="" width="1280" height="720" loading="lazy"><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z" fill="currentColor"/></svg></i></span>
        <span class="vid-tag">${esc(v.tag)}</span><b>${esc(v.title)}</b>
      </a>`).join("");
  }

  /* ---------- daily reminder (calendar) ---------- */
  function renderReminder() {
    const s = store.read(), input = $("[data-remind-time]");
    input.value = s.remind || "19:00";
    input.onchange = () => { const s2 = store.read(); s2.remind = input.value || "19:00"; store.save(s2); };
    const when = () => {
      const [hh, mm] = (input.value || "19:00").split(":").map(Number), start = new Date(now);
      start.setHours(hh, mm, 0, 0); if (start < now) start.setDate(start.getDate() + 1);
      const end = new Date(start.getTime() + 10 * 60000);
      const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
      return { start: stamp(start), end: stamp(end) };
    };
    const title = "YORK ENGLISH: today's lesson", url = "https://www.yorkedu.study/today.html";
    const text = "Time for your 3-minute English lesson and flashcards. Keep your streak going!";
    $("[data-ics]").onclick = () => {
      const t = when();
      const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//YORK ENGLISH//Daily lesson//EN", "BEGIN:VEVENT",
        `UID:york-daily-${t.start}@yorkedu.study`, `DTSTAMP:${t.start}`, `DTSTART:${t.start}`, `DTEND:${t.end}`, "RRULE:FREQ=DAILY",
        `SUMMARY:${title}`, `DESCRIPTION:${text} ${url}`, `URL:${url}`,
        "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${title}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
      a.download = "york-english-daily-lesson.ics";
      document.body.appendChild(a); a.click(); a.remove();
      $("[data-remind-status]").textContent = "Open the file to add the reminder to your calendar.";
      if (window.yorkTrack) window.yorkTrack("daily_reminder", { method: "ics" });
    };
    $("[data-gcal]").onclick = () => {
      const t = when();
      const q = new URLSearchParams({ action: "TEMPLATE", text: title, details: `${text}\n${url}`, dates: `${t.start}/${t.end}`, recur: "RRULE:FREQ=DAILY" });
      window.open(`https://calendar.google.com/calendar/render?${q}`, "_blank", "noopener");
      if (window.yorkTrack) window.yorkTrack("daily_reminder", { method: "google" });
    };
  }

  renderStreak(); renderWord(); renderLesson(false); renderCards(); renderVideos(); renderReminder();
})();
