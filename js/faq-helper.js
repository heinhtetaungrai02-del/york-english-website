/* =========================================================
   YORK ENGLISH — FAQ helper (chat bubble, no AI)
   - Answers come straight from faq.html, so editing the FAQ
     page updates the helper automatically.
   - Runs entirely in the visitor's browser: questions are never
     sent anywhere. Analytics only records whether an answer was
     found (and which FAQ question), never the typed text.
   - To teach it new words, add them to SYNONYMS below.
   ========================================================= */
(function () {
  if (document.querySelector(".helper-launch")) return;
  const site = window.YORK_SITE || {};
  const email = site.email || "nest@yorkedu.study";
  const phones = site.phones || [];
  const track = (name, params) => { if (window.yorkTrack) window.yorkTrack(name, params); };

  /* Words people might use -> the word the FAQ uses */
  const PHRASES = [
    [/how much/g, " fee "], [/sign ?up/g, " join "], [/start learning/g, " join "],
    [/placement test/g, " level "], [/(level|english|online) test/g, " level "], [/band score/g, " ielts "], [/study abroad/g, " ielts "],
    [/get in touch/g, " contact "], [/look after/g, " safe "]
  ];
  const SYNONYMS = {
    fee: "fee fees cost costs price prices pay paying payment money expensive cheap tuition charge charges afford",
    start: "start starts begin begins schedule timetable time times when date dates long duration hour hours intake",
    where: "where location located address office offices branch branches campus school centre center yangon myanmar singapore map",
    join: "join joining enrol enroll enrolment enrollment register registration apply application admission admissions",
    level: "level levels placement assessment cefr a1 a2 b1 b2 c1 beginner beginners elementary intermediate advanced",
    child: "child children kid kids son daughter young teen teens teenager teenagers age ages adult adults",
    ielts: "ielts exam exams score scores university abroad",
    work: "work job jobs business career professional company meeting meetings",
    safe: "safe safety bully bullying bullied protect protection harassment rules rule conduct",
    free: "free quiz quizzes game games play",
    resource: "resource resources download downloads material materials worksheet worksheets guide guides article articles",
    progress: "progress saved save badge badges xp",
    privacy: "privacy private data information cookie cookies personal",
    contact: "contact call phone email reply replies respond response message",
    programme: "programme programmes program programs course courses class classes lesson lessons",
    speak: "speak speaking pronunciation conversation fluent fluency",
    grammar: "grammar writing write"
  };
  const CANON = {};
  Object.entries(SYNONYMS).forEach(([k, words]) => words.split(" ").forEach((w) => (CANON[w] = k)));
  const STOP = new Set("a an the and or but of to in on at for with by from is are am be been was were do does did doing i me my we our you your it its this that these those there here what which who whom how can could would should will shall may might must have has had having about into than then so if not no yes please any some more most also just very get got".split(" "));

  function tokens(text) {
    let s = " " + String(text).toLowerCase().replace(/[^a-z0-9\s]/g, " ") + " ";
    PHRASES.forEach(([re, rep]) => { s = s.replace(re, rep); });
    const out = new Set();
    s.split(/\s+/).forEach((w) => {
      if (!w || STOP.has(w)) return;
      let t = CANON[w];
      if (!t && w.length > 4) { const stem = w.replace(/(ies|es|s|ing|ed)$/, ""); t = CANON[stem] || stem; }
      out.add(t || w);
    });
    return out;
  }

  /* ---------- Load the FAQ ---------- */
  let faq = null;
  async function loadFaq() {
    if (faq) return faq;
    let doc = document;
    if (document.body.dataset.page !== "faq") {
      const res = await fetch("faq.html", { credentials: "same-origin" });
      if (!res.ok) throw new Error("FAQ not available");
      doc = new DOMParser().parseFromString(await res.text(), "text/html");
    }
    const items = Array.from(doc.querySelectorAll(".faq .acc-item")).map((it) => {
      const group = it.closest(".faq-group");
      const q = it.querySelector(".t").textContent.trim();
      const inner = it.querySelector(".inner").cloneNode(true);
      inner.querySelectorAll("*").forEach((n) => { for (const a of Array.from(n.attributes)) if (/^on/i.test(a.name)) n.removeAttribute(a.name); });
      return { q, html: inner.innerHTML.replace(/<!--[\s\S]*?-->/g, "").trim(), group: group ? group.id : "", qTok: tokens(q), aTok: tokens(inner.textContent) };
    });
    // Rare words count more than common ones
    const df = {};
    items.forEach((it) => new Set([...it.qTok, ...it.aTok]).forEach((t) => (df[t] = (df[t] || 0) + 1)));
    faq = { items, df, idf: (t) => Math.log(1 + items.length / (df[t] || items.length)) };
    return faq;
  }

  /* Score each FAQ item. A good match must share a word with the FAQ question
     itself and cover most of the meaningful words the visitor typed. Words that
     appear nowhere in the FAQ (e.g. "9", "years") are ignored. */
  function search(text) {
    const known = Array.from(tokens(text)).filter((t) => faq.df[t]);
    const total = known.reduce((n, t) => n + faq.idf(t), 0);
    return faq.items.map((it) => {
      let score = 0, inQ = 0, covered = 0;
      known.forEach((t) => {
        const w = faq.idf(t);
        if (it.qTok.has(t)) { score += 3 * w; inQ += 1; }
        if (it.aTok.has(t)) score += w;
        if (it.qTok.has(t) || it.aTok.has(t)) covered += w;
      });
      return { it, score, good: inQ > 0 && total > 0 && covered / total >= 0.5 };
    }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score);
  }

  /* ---------- UI ---------- */
  const chatIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.8A8 8 0 1 1 21 12z"/><path d="M9 10.5h.01M12 10.5h.01M15 10.5h.01" stroke-width="3"/></svg>';
  const closeIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const sendIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  const launch = document.createElement("button");
  launch.type = "button";
  launch.className = "helper-launch";
  launch.setAttribute("aria-expanded", "false");
  launch.setAttribute("aria-controls", "york-helper");
  launch.innerHTML = `<span class="hl-open">${chatIcon}<b>Ask us</b></span><span class="hl-close">${closeIcon}</span><span class="sr-only" data-hl-label>Open question helper</span>`;

  const panel = document.createElement("section");
  panel.className = "helper";
  panel.id = "york-helper";
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-labelledby", "helper-title");
  panel.hidden = true;
  panel.innerHTML = `
    <header class="helper-head">
      <img src="assets/img/lion-white.svg" alt="" aria-hidden="true">
      <div><p class="helper-title" id="helper-title">YORK Helper</p><p class="helper-sub">Quick answers from our FAQ</p></div>
      <button type="button" class="helper-x" aria-label="Close question helper">${closeIcon}</button>
    </header>
    <div class="helper-log" role="log" aria-live="polite"></div>
    <form class="helper-form" autocomplete="off">
      <label class="sr-only" for="helper-input">Type your question</label>
      <input id="helper-input" type="text" maxlength="200" placeholder="Type your question…">
      <button type="submit" class="helper-send" aria-label="Send question">${sendIcon}</button>
    </form>
    <p class="helper-note">Automatic answers from our FAQ. Your question stays on this device.</p>`;
  document.body.append(launch, panel);

  const log = panel.querySelector(".helper-log");
  const input = panel.querySelector("#helper-input");
  const TOPICS = [
    ["How do I join?", "How do I join YORK ENGLISH?"],
    ["Which programme?", "Which programme is right for me?"],
    ["Fees", "How much do the programmes cost?"],
    ["Find my level", "I don't know my English level"],
    ["Children & teens", "Are your programmes for children or adults?"],
    ["Contact us", "__contact"]
  ];

  function add(who, html) {
    const m = document.createElement("div");
    m.className = "hm hm--" + who;
    if (who === "user") m.textContent = html; else m.innerHTML = html;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function chips(list) {
    const wrap = document.createElement("div");
    wrap.className = "helper-chips";
    list.forEach(([label, q]) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "helper-chip"; b.textContent = label;
      b.addEventListener("click", () => ask(q, label));
      wrap.appendChild(b);
    });
    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
  }
  const contactHtml = () => `<p><strong>Talk to our team</strong></p><ul>
      <li>Email: <a href="mailto:${email}">${email}</a></li>
      ${phones.map((p) => `<li>${p.label}: <a href="tel:${p.tel}">${p.display}</a></li>`).join("")}
      <li><a href="contact.html#enquire">Send an enquiry</a></li></ul>`;
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  async function ask(text, shown) {
    text = String(text || "").trim();
    if (!text) return;
    add("user", shown || text);
    if (text === "__contact") { add("bot", contactHtml()); track("faq_helper_question", { matched: true, question: "Contact us" }); return; }
    if (/^\s*(hi|hello|hey|hii+|good (morning|afternoon|evening)|mingalaba)\b/i.test(text) && text.split(/\s+/).length <= 4) {
      add("bot", "<p>Hello! 👋 What would you like to know? Pick a topic or type your question.</p>");
      chips(TOPICS); return;
    }
    if (/\b(thank|thanks|thx)\b/i.test(text)) { add("bot", "<p>You're welcome! Good luck with your English. 🦁</p>"); return; }
    if (!/[a-z0-9]/i.test(text)) {
      add("bot", "<p>Sorry, I can only read questions in English for now. Our team is happy to help in Myanmar language too:</p>" + contactHtml());
      track("faq_helper_question", { matched: false }); return;
    }
    try { await loadFaq(); }
    catch (e) { add("bot", "<p>Sorry, I couldn't load our answers right now.</p>" + contactHtml()); return; }
    const results = search(text);
    const best = results[0];
    if (best && best.good) {
      add("bot", `<p class="hm-q">${esc(best.it.q)}</p>${best.it.html}<p class="hm-more"><a href="faq.html#${best.it.group}">See all FAQs</a></p>`);
      track("faq_helper_question", { matched: true, question: best.it.q.slice(0, 90) });
      const related = results.slice(1, 3).filter((r) => r.good && r.score >= best.score * 0.5);
      if (related.length) {
        add("bot", "<p class='hm-small'>Related questions:</p>");
        chips(related.map((r) => [r.it.q, r.it.q]));
      }
    } else {
      const mail = `mailto:${email}?subject=${encodeURIComponent("Question from the website")}&body=${encodeURIComponent(text)}`;
      add("bot", `<p>I couldn't find an answer to that in our FAQ. Our team will be glad to help:</p><ul><li><a href="${mail}">Email your question to us</a></li>${phones.map((p) => `<li>${p.label}: <a href="tel:${p.tel}">${p.display}</a></li>`).join("")}</ul><p class="hm-small">Or try one of these topics:</p>`);
      chips(TOPICS);
      track("faq_helper_question", { matched: false });
    }
  }

  let started = false;
  function setOpen(open) {
    panel.hidden = !open;
    launch.classList.toggle("is-open", open);
    launch.setAttribute("aria-expanded", String(open));
    launch.querySelector("[data-hl-label]").textContent = open ? "Close question helper" : "Open question helper";
    document.documentElement.classList.toggle("helper-open", open);
    if (open) {
      if (!started) {
        started = true;
        add("bot", "<p>Hi! I'm the <strong>YORK Helper</strong>. Ask me about our programmes, levels, joining or student safety.</p>");
        chips(TOPICS);
        loadFaq().catch(() => {});
        track("faq_helper_open");
      }
      requestAnimationFrame(() => panel.classList.add("is-in"));
      if (window.matchMedia("(hover: hover)").matches) input.focus();
    } else {
      panel.classList.remove("is-in");
      launch.focus();
    }
  }
  /* On phones the cookie banner covers the bottom corner: lift the
     button above it until the visitor has made their choice. */
  function liftAboveBanner() {
    const c = document.querySelector(".consent");
    const open = c && c.classList.contains("is-open");
    if (!open) { launch.style.bottom = ""; return; }
    const cr = c.getBoundingClientRect(), lr = launch.getBoundingClientRect();
    const overlapsSideways = cr.right > lr.left && cr.left < lr.right;
    launch.style.bottom = overlapsSideways ? `${c.offsetHeight + 16 + 12}px` : "";
  }
  let bannerWatch = null, watched = null;
  function watchBanner() {
    const c = document.querySelector(".consent");
    if (c !== watched) {
      if (bannerWatch) bannerWatch.disconnect();
      bannerWatch = null; watched = c;
      if (c) { bannerWatch = new MutationObserver(liftAboveBanner); bannerWatch.observe(c, { attributes: true, attributeFilter: ["class"] }); }
    }
    liftAboveBanner();
  }
  new MutationObserver(watchBanner).observe(document.body, { childList: true });
  window.addEventListener("resize", liftAboveBanner);
  watchBanner();

  launch.addEventListener("click", () => setOpen(panel.hidden));
  panel.querySelector(".helper-x").addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) setOpen(false); });
  panel.querySelector(".helper-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const v = input.value;
    input.value = "";
    ask(v);
  });
})();
