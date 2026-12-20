/* =========================================================
   YORK ENGLISH — Site search (the magnifying glass in the header)
   - Opens with the header button, "/" or Ctrl/⌘ + K.
   - Searches:
       PAGES below (pages and their main sections),
       help.html topics, faq.html questions, resources.html cards
       and the courses and programmes in js/programmes.js.
     Help, FAQ, resources and courses are read from those files when
     search is first opened, so new ones are found automatically.
     Help and FAQ topics need an id to be linked (help.html#enquiry).
   - Runs entirely in the visitor's browser: what they type is never
     sent anywhere, and nothing is recorded in Analytics.
   - To help people find a page with other words, add them to its
     "k" (keywords) below, or to SYNONYMS.
   ========================================================= */
(function () {
  if (window.YorkSearch) return;

  /* Pages and sections. t: title, d: short description, u: link, k: extra words people might type */
  const PAGES = [
    { t: "Home", d: "Start here: our programmes, the logo film and a quick English challenge.", u: "/", k: "home start main welcome" },
    { t: "Student reviews", d: "Read 17 reviews from Teacher Stella's students, or write your own.", u: "/#reviews", k: "reviews review testimonials feedback rating stars rate opinion stella teacher students say" },
    { t: "About us", d: "Our story, mission, vision, values and the YORK promise.", u: "about", k: "about story mission vision who company school history" },
    { t: "Our teaching philosophy", d: "How we encourage learners to think freely, globally and responsibly.", u: "about#philosophy", k: "philosophy values beliefs approach" },
    { t: "Our values", d: "What YORK ENGLISH stands for.", u: "about#values", k: "values principles" },
    { t: "The YORK promise", d: "What every student can expect from us.", u: "about#promise", k: "promise guarantee quality" },
    { t: "Programmes", d: "All our programmes, with filters by level and goal.", u: "programmes", k: "programmes programs courses classes lessons study" },
    { t: "Courses & fees", d: "Courses now open with their length, fee, class size and teacher.", u: "programmes#courses", k: "courses fees fee price prices cost costs mmk tuition pay payment weeks duration class size open now" },
    { t: "CEFR level guide", d: "What the levels A1, A2, B1, B2, C1 and C2 mean.", u: "programmes#cefr-title", k: "cefr levels level a1 a2 b1 b2 c1 c2 beginner intermediate advanced" },
    { t: "Learning: quizzes and games", d: "Free vocabulary, grammar, general knowledge and geography quizzes.", u: "learning", k: "learning learn practise practice quiz quizzes games play free" },
    { t: "Quiz arena", d: "Choose a topic and 5, 8 or 10 questions, then play.", u: "learning#arena", k: "quiz quizzes vocabulary grammar general knowledge geography mixed points streak test yourself" },
    { t: "Learning games", d: "Sentence scramble and Word match.", u: "learning#games", k: "games sentence scramble word match matching pairs" },
    { t: "Smart word trainer", d: "Learn new words a few minutes a day. Each word comes back just before you'd forget it.", u: "learning#words", k: "word trainer words vocabulary flashcards flash cards memorise memorize remember review spaced repetition daily new words anki" },
    { t: "My learning path", d: "Your level, the topics to work on next and a short plan for every day.", u: "progress#path", k: "learning path plan my plan study plan daily plan today personal weak topics what next next steps recommend" },
    { t: "Resources", d: "Free learning materials, grammar guides, vocabulary cards, articles, videos and the podcast.", u: "resources", k: "resources materials free download worksheets" },
    { t: "Learning materials", d: "Phrase packs, email templates, planners and more.", u: "resources#materials", k: "materials worksheets templates planner phrases" },
    { t: "Grammar guides", d: "Short explanations with examples.", u: "resources#grammar", k: "grammar guides tenses rules explanations" },
    { t: "Vocabulary cards", d: "Tap a card to see its meaning and an example.", u: "resources#vocabulary", k: "vocabulary words flashcards cards meanings" },
    { t: "Articles", d: "Articles on learning, thinking and the world.", u: "resources#articles", k: "articles reading blog read" },
    { t: "Lesson videos", d: "Free English lesson videos.", u: "resources#videos", k: "videos video watch lessons youtube" },
    { t: "Podcast: The York Lounge", d: "Our podcast, coming soon.", u: "resources#podcast", k: "podcast audio listen episodes york lounge" },
    { t: "Announcements", d: "News, the January 2027 intake and the latest website updates.", u: "announcements", k: "announcements news updates new latest what's whats" },
    { t: "January 2027 intake", d: "Registration opens 16 December 2026. Classes start in the first week of January.", u: "announcements#january-2027", k: "january 2027 intake register registration enrol enroll dates start new classes" },
    { t: "My Progress", d: "Your XP, level, accuracy, badges and weekly goals, saved in this browser.", u: "progress", k: "progress my score scores xp level badges goals stats results" },
    { t: "York Salon: create your avatar", d: "Style your own avatar and download it.", u: "progress#avatar", k: "avatar salon profile picture character animal create" },
    { t: "Contact us", d: "Email us or send an enquiry. Our team replies by email or WhatsApp.", u: "contact", k: "contact email phone call telephone number whatsapp address location myanmar singapore reach" },
    { t: "Send an enquiry", d: "Tell us about your goals and we'll recommend a programme.", u: "contact#enquire", k: "enquire enquiry inquiry form message apply join sign up signup register booking book" },
    { t: "York Games", d: "All our English games in one place: York Quiz Live for class, plus quizzes and word games to play on your own.", u: "games", k: "games york games play fun quiz word games arena scramble match kids" },
    { t: "York Whiteboard", d: "A free online whiteboard for class. Draw together: type the code from your teacher to join the class board.", u: "whiteboard", k: "whiteboard white board draw drawing board class tool teacher pen write sketch together shared code join collaborate" },
    { t: "Join York Quiz Live", d: "In class? Type the game PIN from your teacher's screen and your name, and pick an animal avatar.", u: "play", k: "live quiz game pin join play class game kahoot quiz competition" },
    { t: "Free level test", d: "22 questions, 8 minutes, your level from A1 to C2.", u: "level-test", k: "level test placement test assessment exam check my level english test free cefr" },
    { t: "IELTS practice test", d: "A free IELTS-style mock test, Academic or General Training: Listening, Reading, Writing and Speaking with band scores.", u: "ielts-mock", k: "ielts mock test practice test ielts academic general training band score listening reading writing speaking exam preparation sample test" },
    { t: "Advanced English test", d: "All four skills in about 30 minutes: reading, listening, writing and speaking. Your level, a score from 10 to 160 and a result for each skill.", u: "advanced-test", k: "advanced test english test four skills 4 skills reading listening writing speaking duolingo ielts toefl practice score 160 exam mock test full test" },
    { t: "York Library", d: "Free short stories and texts from A1 to C2. Tap a word for its meaning, listen, then take a quick quiz.", u: "library", k: "library reading read stories story books book texts graded readers reading practice listen a1 a2 b1 b2 c1 c2" },
    { t: "Our instructors", d: "Teacher profiles and our Instructor Selection and Quality Standards.", u: "instructors", k: "instructors teachers teacher tutors staff stella david chen standards quality" },
    { t: "FAQ", d: "Answers to common questions.", u: "faq", k: "faq questions answers frequently asked" },
    { t: "Help Centre", d: "Step-by-step help for everything on this website.", u: "help", k: "help support how guide instructions problem trouble" },
    { t: "Student safety", d: "Our commitments, class rules, online safety and reporting a concern.", u: "safety", k: "safety safe rules bullying protection child safeguarding" },
    { t: "Our ESG commitments", d: "How we line up with environmental, social and governance (ESG) goals and UN SDG 4, Quality Education.", u: "esg", k: "esg environment environmental social governance sustainability sustainable sdg un goals green responsible csr" },
    { t: "Report a concern", d: "How to tell us if something feels wrong.", u: "safety#report", k: "report concern complaint bullying harassment emergency" },
    { t: "Get the app", d: "Install YORK ENGLISH on your phone. Free, no app store needed.", u: "app", k: "app install download phone iphone android mobile home screen offline" },
    { t: "Privacy policy", d: "How we use enquiries, cookies and your learning data.", u: "privacy", k: "privacy policy data cookies personal information gdpr" }
  ];

  /* Shown before anything is typed */
  const POPULAR = ["level-test", "programmes#courses", "contact#enquire", "announcements#january-2027", "help", "app"];

  /* Words people might use -> words the site uses */
  const SYNONYMS = {
    fee: "fees cost costs price prices pay payment tuition mmk money charge",
    join: "enrol enroll register registration sign signup apply admission enquire enquiry",
    level: "placement assessment cefr",
    teacher: "teachers instructor instructors tutor tutors",
    app: "install download phone mobile",
    contact: "call phone email whatsapp",
    course: "courses programme programmes program programs class classes lesson lessons",
    video: "videos watch",
    quiz: "quizzes game games test",
    help: "how support guide",
    safety: "safe bullying concern"
  };
  const EXPAND = {};
  Object.entries(SYNONYMS).forEach(([k, words]) => {
    const group = [k].concat(words.split(" "));
    group.forEach((w) => { EXPAND[w] = (EXPAND[w] || []).concat(group.filter((x) => x !== w)); });
  });

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clean = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const norm = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const stem = (w) => (w.length > 4 ? w.replace(/(ies|es|s|ing|ed)$/, "") : w);
  const words = (s) => norm(s).split(" ").filter(Boolean);

  /* ---------- Index ---------- */
  let ITEMS = [];
  const add = (type, t, d, u, k, text) => {
    const item = { type, t: clean(t), d: clean(d), u, text: clean(text || d) };
    item.tw = words(item.t);
    item.kw = words(k || "");
    item.xw = words(item.text);
    ITEMS.push(item);
  };
  PAGES.forEach((p) => add("Page", p.t, p.d, p.u, p.k));

  let loading = null;
  const getDoc = async (url) => {
    const page = url.replace(/[?#].*$/, "");
    if (location.pathname.split("/").pop() === page) return document;
    const res = await fetch(url, { credentials: "same-origin" });
    if (!res.ok) throw new Error(url);
    return new DOMParser().parseFromString(await res.text(), "text/html");
  };
  const loadScript = (src) => new Promise((ok) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = ok;
    document.head.appendChild(s);
  });
  const firstSentence = (s) => { const m = clean(s).match(/^.{20,160}?[.!?](\s|$)/); return m ? m[0].trim() : clean(s).slice(0, 140) + (clean(s).length > 140 ? "…" : ""); };

  function loadMore() {
    if (loading) return loading;
    const jobs = [
      getDoc("help").then((doc) => {
        doc.querySelectorAll(".faq .acc-item[id]").forEach((it) => {
          const inner = it.querySelector(".inner");
          const group = it.closest(".faq-group");
          const g = group && group.querySelector("h2");
          add("Help", it.querySelector(".t").textContent, firstSentence(inner.textContent), "help#" + it.id, g ? g.textContent : "", inner.textContent);
        });
      }),
      getDoc("faq").then((doc) => {
        doc.querySelectorAll(".faq .acc-item[id]").forEach((it) => {
          const inner = it.querySelector(".inner");
          add("FAQ", it.querySelector(".t").textContent, firstSentence(inner.textContent), "faq#" + it.id, "", inner.textContent);
        });
      }),
      getDoc("resources").then((doc) => {
        doc.querySelectorAll('.res-panel[role="tabpanel"]').forEach((panel) => {
          const tab = panel.id.replace(/^p-/, "");
          const label = clean((doc.getElementById("tab-" + tab) || {}).textContent || "Resources");
          panel.querySelectorAll(".res-card h3, .video-feature h3, .acc-item .t").forEach((h) => {
            const t = clean(h.textContent);
            if (!t || /^coming soon$/i.test(t)) return;
            const card = h.closest(".res-card, .video-feature, .acc-item");
            const soon = card && /coming soon/i.test(card.textContent) && !/coming soon/i.test(t) ? " (coming soon)" : "";
            const body = card ? card.querySelector(".res-body, .video-feature__body, .inner") || card : null;
            const p = body && body.querySelector("p:not(.res-type)");
            add("Resource", t + soon, label + (p ? " · " + firstSentence(p.textContent) : ""), "resources#" + tab, label, body ? body.textContent : t);
          });
        });
      }),
      (window.YORK_COURSES ? Promise.resolve() : loadScript("js/programmes.js")).then(() => {
        const mmk = (n) => "MMK " + Number(n).toLocaleString("en-US");
        (window.YORK_COURSES || []).forEach((c) => {
          add("Course", c.name, `${c.weeks} weeks · ${c.fee ? mmk(c.fee) : c.feeNote || "fee to be announced"} · ${c.desc}`, "programmes#" + c.id, "course courses fee fees price class", [c.desc].concat(c.points || []).join(" "));
        });
        (window.YORK_PROGRAMMES || []).forEach((p) => {
          add("Programme", p.name, `${p.level} · ${p.desc}`, "programmes#" + p.id, "programme programmes " + (p.levels || ""), [p.desc].concat(p.objectives || [], Object.values(p.details || {})).join(" "));
        });
      })
    ].map((j) => j.catch(() => {}));
    loading = Promise.all(jobs);
    return loading;
  }

  /* ---------- Matching ---------- */
  const TYPE_BOOST = { Page: 2, Help: 1.5, Course: 1.5, FAQ: 1, Programme: 1, Resource: 0.5 };
  function hit(list, variants, prefixOk) {
    let best = 0;
    for (const w of list) {
      for (const v of variants) {
        if (w === v || stem(w) === stem(v)) return 2;
        if (prefixOk && v.length >= 2 && w.startsWith(v)) best = 1;
      }
    }
    return best;
  }
  /* Small words that don't help find anything ("how much is …") */
  const STOP = new Set("a an the and or of to in on at for with by from is are am be do does did i me my we our you your it its this that what which who how can could would should will about much many there here please want need get".split(" "));
  function search(q) {
    const all = words(q);
    if (!all.length) return [];
    const kept = all.filter((w) => !STOP.has(w));
    const qs = kept.length ? kept : all;
    const full = norm(q);
    const out = [];
    ITEMS.forEach((it) => {
      let score = 0;
      for (let i = 0; i < qs.length; i++) {
        const w = qs[i];
        const variants = [w].concat(EXPAND[w] || EXPAND[stem(w)] || []);
        const last = i === qs.length - 1;
        const prefixOk = last || w.length >= 4;
        const s = hit(it.tw, variants, prefixOk) * 6 + hit(it.kw, variants, prefixOk) * 3 + hit(it.xw, variants, prefixOk);
        if (!s) return; // every word must match somewhere
        score += s;
      }
      const title = norm(it.t);
      if (title === full) score += 20;
      else if (title.startsWith(full)) score += 10;
      else if (title.includes(full)) score += 6;
      out.push({ it, score: score + (TYPE_BOOST[it.type] || 0) });
    });
    out.sort((a, b) => b.score - a.score || a.it.t.length - b.it.t.length);
    const seen = new Set();
    return out.filter(({ it }) => { const key = it.u + "|" + it.t; if (seen.has(key)) return false; seen.add(key); return true; }).slice(0, 8).map((r) => r.it);
  }
  /* Highlight the typed words */
  function mark(text, q) {
    const qs = words(q).filter((w) => w.length >= 2);
    let html = esc(text);
    if (!qs.length) return html;
    const re = new RegExp("\\b(" + qs.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
    return html.replace(/(<[^>]*>)|([^<]+)/g, (m, tag, txt) => tag || txt.replace(re, "<mark>$1</mark>"));
  }
  /* A short piece of text around the first matching word */
  function snippet(it, q) {
    const qs = words(q).filter((w) => w.length >= 2);
    const d = it.d.toLowerCase();
    const title = it.t.toLowerCase();
    if (!qs.length || qs.some((w) => d.includes(w) || title.includes(w))) return it.d;
    const lower = it.text.toLowerCase();
    const at = qs.map((w) => lower.indexOf(w)).filter((i) => i >= 0).sort((x, y) => x - y)[0];
    if (at === undefined) return it.d;
    const start = at > 50 ? it.text.lastIndexOf(" ", at - 50) + 1 : 0;
    const piece = it.text.slice(start, start + 150).trim();
    return (start > 0 ? "…" : "") + piece + (start + 150 < it.text.length ? "…" : "");
  }

  /* ---------- Dialog ---------- */
  let box = null, input, list, status, active = -1, results = [], lastFocus = null;
  const ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

  function build() {
    box = document.createElement("div");
    box.className = "search";
    box.hidden = true;
    box.innerHTML = `
      <div class="search-panel" role="dialog" aria-modal="true" aria-label="Search the website">
        <div class="search-field">
          ${ICON}
          <input type="search" role="combobox" aria-expanded="false" aria-controls="search-results" aria-autocomplete="list" aria-label="Search the website" placeholder="Search courses, help, FAQ…" autocomplete="off" spellcheck="false" enterkeyhint="search">
          <button class="search-close" type="button" aria-label="Close search"><span aria-hidden="true">×</span></button>
        </div>
        <p class="search-label" data-search-label>Popular</p>
        <ul class="search-results" id="search-results" role="listbox" aria-label="Search results"></ul>
        <p class="search-status sr-only" role="status" aria-live="polite"></p>
        <div class="search-foot">
          <span>Can't find it? <a href="help">Help Centre</a> · <a href="faq">FAQ</a> · <a href="contact#enquire">Ask our team</a></span>
          <span class="search-keys" aria-hidden="true"><kbd>↑</kbd><kbd>↓</kbd> to move · <kbd>Enter</kbd> to open · <kbd>Esc</kbd> to close</span>
        </div>
      </div>`;
    document.body.appendChild(box);
    input = box.querySelector("input");
    list = box.querySelector(".search-results");
    status = box.querySelector(".search-status");

    input.addEventListener("input", render);
    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!results.length) return;
        move(e.key === "ArrowDown" ? 1 : -1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        const a = list.querySelectorAll("a")[active < 0 ? 0 : active];
        if (a) a.click();
      }
    });
    box.querySelector(".search-close").addEventListener("click", close);
    box.addEventListener("click", (e) => { if (e.target === box) close(); });
    box.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      if (e.key === "Tab") { // keep focus inside the search
        const f = Array.from(box.querySelectorAll("input, button, a[href]"));
        const first = f[0], lastEl = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
      }
    });
    list.addEventListener("click", (e) => {
      const a = e.target.closest("a");
      if (!a) return;
      const url = new URL(a.href, location.href);
      close(false);
      if (url.pathname === location.pathname) {
        /* Same page: open the tab the link points to (resources.html#videos) */
        setTimeout(() => {
          const tab = document.getElementById("tab-" + url.hash.slice(1));
          if (tab && tab.getAttribute("role") === "tab") { tab.click(); tab.scrollIntoView({ block: "start" }); }
        }, 0);
      }
    });
  }

  function move(step) {
    const n = results.length;
    active = active < 0 ? (step > 0 ? 0 : n - 1) : (active + step + n) % n;
    paintActive();
  }
  function paintActive() {
    list.querySelectorAll('[role="option"]').forEach((li, i) => li.setAttribute("aria-selected", String(i === active)));
    const cur = list.querySelector(`[role="option"][aria-selected="true"]`);
    if (cur) { input.setAttribute("aria-activedescendant", cur.id); cur.scrollIntoView({ block: "nearest" }); }
    else input.removeAttribute("aria-activedescendant");
  }

  function render() {
    const q = input.value;
    const label = box.querySelector("[data-search-label]");
    if (!q.trim()) {
      results = POPULAR.map((u) => ITEMS.find((it) => it.u === u)).filter(Boolean);
      label.textContent = "Popular";
    } else {
      results = search(q);
      label.textContent = results.length ? `Results for “${q.trim()}”` : "";
    }
    active = q.trim() && results.length ? 0 : -1;
    input.setAttribute("aria-expanded", String(results.length > 0));
    if (!results.length) {
      list.innerHTML = `<li class="search-empty"><strong>No results for “${esc(q.trim())}”.</strong> Try another word, such as <em>fees</em>, <em>level test</em> or <em>app</em>, or look in the <a href="help">Help Centre</a>.</li>`;
      status.textContent = "No results";
      paintActive();
      return;
    }
    list.innerHTML = results.map((it, i) => `
      <li role="option" id="sr-${i}" aria-selected="false">
        <a href="${esc(it.u)}" tabindex="-1">
          <span class="search-type search-type--${it.type.toLowerCase()}">${esc(it.type)}</span>
          <span class="search-t">${mark(it.t, q)}</span>
          <span class="search-d">${mark(q.trim() ? snippet(it, q) : it.d, q)}</span>
        </a>
      </li>`).join("");
    list.querySelectorAll('[role="option"]').forEach((li, i) => li.addEventListener("mousemove", () => { if (active !== i) { active = i; paintActive(); } }));
    status.textContent = q.trim() ? `${results.length} result${results.length === 1 ? "" : "s"}` : "";
    paintActive();
  }

  function open() {
    if (!box) build();
    if (!box.hidden) return;
    lastFocus = document.activeElement;
    document.body.classList.remove("menu-open");
    box.hidden = false;
    document.documentElement.classList.add("search-open");
    input.value = "";
    render();
    input.focus(); // straight away, so phones show the keyboard
    requestAnimationFrame(() => box.classList.add("is-open"));
    loadMore().then(() => { if (!box.hidden) render(); });
  }
  function close(restore = true) {
    if (!box || box.hidden) return;
    box.classList.remove("is-open");
    box.hidden = true;
    document.documentElement.classList.remove("search-open");
    if (restore && lastFocus && lastFocus.focus) lastFocus.focus();
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-search-open]")) { e.preventDefault(); open(); }
  });
  document.addEventListener("keydown", (e) => {
    const t = e.target;
    const typing = t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName));
    if ((e.key === "k" || e.key === "K") && (isMac ? e.metaKey : e.ctrlKey) && !e.altKey) { e.preventDefault(); open(); }
    else if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); open(); }
  });
  /* Pages drawn by JavaScript (course cards) aren't there when the browser first
     looks for #course-id, so look again once the page has loaded. */
  window.addEventListener("load", () => {
    const id = location.hash.slice(1);
    const el = id && /^[\w-]+$/.test(id) && document.getElementById(id);
    if (el && !el.classList.contains("acc-item") && !el.matches('[role="tabpanel"]')) {
      const r = el.getBoundingClientRect();
      if (r.top < 0 || r.top > window.innerHeight * 0.6) el.scrollIntoView({ block: "start" });
    }
  });

  window.YorkSearch = { open, close, search: (q) => loadMore().then(() => search(q)) };
})();
