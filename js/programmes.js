/* =========================================================
   YORK ENGLISH — Programme data (single source of truth)
   Used by the home page (featured) and programmes page (all).
   Edit programmes here. levels: beginner | intermediate | advanced | young | exam
   ========================================================= */
(function () {
  const ART = {
    general: `<rect width="320" height="200" fill="#2F6FEB"/><circle cx="250" cy="40" r="90" fill="#3D8BFF"/><circle cx="160" cy="118" r="62" fill="#1D4FD1"/><path d="M118 92c14-8 30-4 38 6s4 22-8 26-22 14-14 26c-20-2-34-18-34-36 0-8 6-16 18-22zM176 70c14 2 30 14 34 30-10 4-22-2-28 6s-2 20-12 22c-6-12 4-24-2-34s0-22 8-24z" fill="#7FE3C4"/><ellipse cx="160" cy="118" rx="100" ry="26" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2" stroke-dasharray="4 6" transform="rotate(-14 160 118)"/><g><rect x="214" y="46" width="76" height="34" rx="17" fill="#fff"/><path d="M226 78l-6 12 16-10z" fill="#fff"/><text x="252" y="68" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="13" fill="#071B3A">Hello!</text></g><g><rect x="28" y="132" width="70" height="30" rx="15" fill="#FFC845"/><path d="M86 160l8 10-2-14z" fill="#FFC845"/><text x="63" y="152" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="12" fill="#071B3A">Hola</text></g><circle cx="40" cy="40" r="3" fill="#fff"/><circle cx="292" cy="160" r="4" fill="#FFC845"/>`,
    speaking: `<rect width="320" height="200" fill="#FF6B5A"/><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M150 70a40 40 0 0 1 0 60" opacity=".9"/><path d="M172 50a70 70 0 0 1 0 100" opacity=".6"/><path d="M194 30a100 100 0 0 1 0 140" opacity=".35"/></g><rect x="70" y="58" width="80" height="62" rx="20" fill="#071B3A"/><path d="M92 118l-10 22 30-22z" fill="#071B3A"/><g fill="#fff"><circle cx="94" cy="89" r="6"/><circle cx="110" cy="89" r="6"/><circle cx="126" cy="89" r="6"/></g><rect x="214" y="118" width="70" height="44" rx="16" fill="#FFC845"/><path d="M264 160l12 14-2-18z" fill="#FFC845"/><path d="M230 134h38M230 146h24" stroke="#071B3A" stroke-width="5" stroke-linecap="round"/><circle cx="270" cy="40" r="22" fill="#FF8E80"/><circle cx="40" cy="170" r="30" fill="#FF8E80"/>`,
    ielts: `<rect width="320" height="200" fill="#7B5CFF"/><circle cx="270" cy="170" r="80" fill="#6A49F0"/><rect x="92" y="38" width="120" height="146" rx="8" fill="#5536D6" transform="rotate(-8 152 111)"/><rect x="104" y="30" width="120" height="146" rx="8" fill="#fff"/><path d="M122 58h70M122 76h84M122 94h60" stroke="#C9D3E0" stroke-width="7" stroke-linecap="round"/><path d="M122 122l10 10 20-22" fill="none" stroke="#12B5A6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M162 122h40M162 142h30" stroke="#C9D3E0" stroke-width="7" stroke-linecap="round"/><circle cx="246" cy="64" r="30" fill="#FFC845"/><circle cx="246" cy="64" r="22" fill="#fff"/><path d="M246 50v14l9 7" stroke="#071B3A" stroke-width="4" stroke-linecap="round" fill="none"/><text x="52" y="70" font-family="Bebas Neue,Impact,sans-serif" font-size="44" fill="#fff" opacity=".9">7.5</text><text x="34" y="160" font-family="Bebas Neue,Impact,sans-serif" font-size="30" fill="#FFC845">B2+</text>`,
    academic: `<rect width="320" height="200" fill="#0FA394"/><circle cx="60" cy="30" r="70" fill="#12B5A6"/><g transform="translate(96 108)"><rect x="0" y="40" width="130" height="20" rx="3" fill="#071B3A"/><rect x="10" y="20" width="118" height="20" rx="3" fill="#FFC845"/><rect x="-6" y="0" width="122" height="20" rx="3" fill="#FF6B5A"/><path d="M8 46h100M18 26h90M2 6h96" stroke="#fff" stroke-opacity=".5" stroke-width="2"/></g><path d="M100 70l64-26 64 26-64 26z" fill="#071B3A"/><path d="M128 82v22c0 8 16 14 36 14s36-6 36-14V82l-36 14z" fill="#16386b"/><path d="M220 74v34" stroke="#FFC845" stroke-width="4"/><circle cx="220" cy="112" r="6" fill="#FFC845"/><circle cx="276" cy="50" r="5" fill="#fff"/><circle cx="292" cy="140" r="8" fill="#7FE3C4"/>`,
    business: `<rect width="320" height="200" fill="#0D2a55"/><circle cx="250" cy="60" r="36" fill="#E50920"/><g fill="#16386b"><rect x="20" y="96" width="40" height="104"/><rect x="66" y="70" width="34" height="130"/><rect x="106" y="110" width="44" height="90"/><rect x="156" y="56" width="30" height="144"/><rect x="192" y="88" width="46" height="112"/><rect x="244" y="120" width="56" height="80"/></g><g fill="#3D8BFF" opacity=".7"><rect x="74" y="82" width="6" height="8"/><rect x="86" y="82" width="6" height="8"/><rect x="74" y="98" width="6" height="8"/><rect x="164" y="70" width="5" height="8"/><rect x="174" y="70" width="5" height="8"/><rect x="164" y="86" width="5" height="8"/><rect x="200" y="100" width="6" height="8"/><rect x="214" y="100" width="6" height="8"/></g><path d="M26 150l52-24 44 12 58-44 52 14 60-50" fill="none" stroke="#FFC845" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="292" cy="58" r="8" fill="#FFC845"/>`,
    young: `<rect width="320" height="200" fill="#FFC845"/><circle cx="262" cy="52" r="28" fill="#fff"/><path d="M0 160c60-40 110-40 170-10s110 20 150-10v60H0z" fill="#12B5A6"/><path d="M0 178c70-26 140-20 200 0s90 6 120-8v30H0z" fill="#0FA394"/><path d="M92 40l34 28-28 34-34-28z" fill="#E50920"/><path d="M92 40l6 62M64 74l62-6" stroke="#fff" stroke-width="2"/><path d="M98 102c10 16-6 26 4 40s-4 20 2 30" fill="none" stroke="#071B3A" stroke-width="2"/><g font-family="Bebas Neue,Impact,sans-serif" font-size="34"><text x="188" y="120" fill="#071B3A">A</text><text x="214" y="132" fill="#E50920">B</text><text x="240" y="118" fill="#2F6FEB">C</text></g><circle cx="40" cy="40" r="5" fill="#fff"/>`,
    teens: `<rect width="320" height="200" fill="#12B5A6"/><circle cx="60" cy="170" r="90" fill="#0FA394"/><path d="M60 150c60-30 120-70 200-104" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="round"/><path d="M226 40l60-14-30 54-10-22z" fill="#fff"/><path d="M246 58l10 22 4-18z" fill="#C9D3E0"/><g fill="#FFC845"><path d="M80 50l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z"/></g><circle cx="150" cy="40" r="4" fill="#fff"/><circle cx="182" cy="120" r="6" fill="#7B5CFF"/><rect x="110" y="96" width="62" height="42" rx="10" fill="#071B3A"/><path d="M120 110h40M120 122h28" stroke="#7FE3C4" stroke-width="5" stroke-linecap="round"/>`,
    grammar: `<rect width="320" height="200" fill="#E9EEF4"/><circle cx="270" cy="30" r="70" fill="#fff"/><g font-family="Bebas Neue,Impact,sans-serif" font-size="46" text-anchor="middle"><rect x="70" y="120" width="60" height="60" rx="6" fill="#071B3A"/><text x="100" y="166" fill="#fff">S</text><rect x="134" y="120" width="60" height="60" rx="6" fill="#E50920"/><text x="164" y="166" fill="#fff">V</text><rect x="198" y="120" width="60" height="60" rx="6" fill="#2F6FEB"/><text x="228" y="166" fill="#fff">O</text><rect x="104" y="56" width="60" height="60" rx="6" fill="#FFC845" transform="rotate(-10 134 86)"/><text x="134" y="102" fill="#071B3A" transform="rotate(-10 134 86)">+</text></g><path d="M200 70c20-20 50-20 60 6" fill="none" stroke="#071B3A" stroke-width="3" stroke-dasharray="5 6"/><path d="M256 70l6 10 6-12" fill="none" stroke="#071B3A" stroke-width="3" stroke-linecap="round"/>`
  };

  const PROGRAMMES = [
    {
      id: "general", name: "General English", art: "general", accent: "#2F6FEB",
      level: "A1 – C1", levels: "beginner intermediate advanced", featured: true,
      desc: "A complete, level-by-level programme that builds all four skills for everyday communication, study and work.",
      objectives: ["Communicate confidently in daily situations", "Build accurate grammar and wide vocabulary", "Develop listening, speaking, reading and writing together"],
      details: { "Who it's for": "Learners at any stage who want strong, well-rounded English.", "Focus": "Speaking, listening, reading, writing, grammar and vocabulary.", "Approach": "Structured lessons, guided practice, interactive quizzes and regular progress reviews.", "Outcome": "Clear progress from one CEFR level to the next." }
    },
    {
      id: "speaking", name: "Speaking & Pronunciation", art: "speaking", accent: "#FF6B5A",
      level: "A2 – C1", levels: "beginner intermediate advanced",
      desc: "Focused speaking practice to help learners express ideas clearly, accurately and with confidence.",
      objectives: ["Speak fluently with natural rhythm and stress", "Express opinions respectfully and persuasively", "Improve clarity and pronunciation"],
      details: { "Who it's for": "Learners who understand English but want to speak with more confidence.", "Focus": "Fluency, pronunciation, discussion and presentation skills.", "Approach": "Discussions, debates, role-plays and individual feedback.", "Outcome": "Clear, confident and accurate spoken English." }
    },
    {
      id: "ielts", name: "IELTS Preparation", art: "ielts", accent: "#7B5CFF",
      level: "B1 – C1", levels: "intermediate advanced exam", featured: true,
      desc: "Strategic preparation for all four IELTS papers, combining exam technique with genuine language development.",
      objectives: ["Understand every IELTS task type", "Apply proven strategies under timed conditions", "Raise band scores in writing and speaking"],
      details: { "Who it's for": "Learners preparing for study, work or migration abroad.", "Focus": "Listening, Reading, Writing (Tasks 1 & 2) and Speaking.", "Approach": "Skills lessons, timed practice tests and detailed feedback on writing and speaking.", "Outcome": "Confidence on test day and a clear plan to reach your target band." }
    },
    {
      id: "academic", name: "Academic English", art: "academic", accent: "#0FA394",
      level: "B2 – C1", levels: "intermediate advanced exam",
      desc: "Prepares learners for university-level study: academic reading, essay writing, research and seminar skills.",
      objectives: ["Write structured, well-argued essays", "Read and evaluate academic sources critically", "Take part in seminars and present research"],
      details: { "Who it's for": "Learners planning undergraduate or postgraduate study in English.", "Focus": "Academic writing, critical reading, note-taking, referencing and presentations.", "Approach": "Project-based tasks modelled on real university assignments.", "Outcome": "The skills and independence to succeed in English-medium study." }
    },
    {
      id: "business", name: "Business English", art: "business", accent: "#16386b",
      level: "B1 – C1", levels: "intermediate advanced",
      desc: "Professional English for meetings, emails, presentations and negotiations in international workplaces.",
      objectives: ["Write clear, professional emails and reports", "Lead meetings and give presentations", "Negotiate and network with confidence"],
      details: { "Who it's for": "Working professionals and learners preparing for international careers.", "Focus": "Workplace communication, professional writing and presentation skills.", "Approach": "Case studies, simulations and real workplace scenarios.", "Outcome": "Polished, confident English for professional life." }
    },
    {
      id: "young", name: "Young Learners", art: "young", accent: "#E59A00",
      level: "Ages 7 – 12 · Pre-A1 – A2", levels: "young beginner", featured: true,
      desc: "Playful, structured lessons that build a strong English foundation, curiosity and good learning habits.",
      objectives: ["Build core vocabulary and phonics", "Gain confidence in speaking and listening", "Develop curiosity, manners and teamwork"],
      details: { "Who it's for": "Children aged 7 to 12.", "Focus": "Phonics, vocabulary, simple grammar, reading and speaking.", "Approach": "Stories, games, songs, projects and interactive quizzes.", "Outcome": "A love of English and a solid foundation for future learning." }
    },
    {
      id: "teens", name: "Teens English", art: "teens", accent: "#12B5A6",
      level: "Ages 13 – 17 · A2 – B2", levels: "young intermediate",
      desc: "Engaging English for teenagers that builds academic skills, critical thinking and global awareness.",
      objectives: ["Strengthen grammar, writing and reading", "Discuss real-world topics with confidence", "Prepare for school exams and future study"],
      details: { "Who it's for": "Teenagers aged 13 to 17.", "Focus": "Integrated skills, critical thinking and global topics.", "Approach": "Projects, debates, media and interactive challenges.", "Outcome": "Confident communicators ready for higher study." }
    },
    {
      id: "grammar", name: "Grammar & Writing Foundations", art: "grammar", accent: "#E50920",
      level: "A1 – B1", levels: "beginner intermediate",
      desc: "A clear, step-by-step course that makes English grammar understandable and turns it into accurate writing.",
      objectives: ["Master essential tenses and sentence structure", "Avoid the most common grammar mistakes", "Write clear paragraphs, emails and short texts"],
      details: { "Who it's for": "Learners who want a secure grammar foundation.", "Focus": "Tenses, sentence structure, articles, prepositions and paragraph writing.", "Approach": "Short explanations, guided practice and grammar challenges.", "Outcome": "Accurate, confident written English." }
    }
  ];
  window.YORK_PROGRAMMES = PROGRAMMES;

  /* Courses now open, with real fees. Edit here: name, weeks, fee (MMK),
     cat (dev | speaking | grammar | pro), teacher (a key of INSTRUCTORS, or a list of keys), desc and points.
     No fee yet? Leave out fee and set feeNote instead. Optional: start (shown in the header).
     Every class has a maximum of MAX_CLASS students. */
  const MAX_CLASS = 10;
  const INSTRUCTORS = {
    stellar: { name: "Stella", title: "Senior English Language Instructor", href: "instructors#stellar", place: "Yangon, Myanmar" },
    david: { name: "David Chen", title: "English Language Instructor", href: "instructors#david-chen", place: "Singapore, Singapore" }
  };
  const CATS = {
    dev: { name: "English Language Development", accent: "#3D8BFF" },
    speaking: { name: "Speaking Development", accent: "#FF6B5A" },
    grammar: { name: "Grammar & Vocabulary", accent: "#9B84FF" },
    pro: { name: "Business & Professional English", accent: "#12B5A6" }
  };
  const COURSES = [
    {
      id: "grammar-vocabulary-mastery", name: "Grammar & Vocabulary Mastery", weeks: 8, fee: 100000, start: "Starts 4 Jan 2027", cat: "grammar", teacher: "stellar",
      desc: "A structured course that strengthens the grammar and vocabulary learners need for accurate, natural English. Each lesson pairs a clear grammar focus with practical, topic-based vocabulary, followed by guided practice and review.",
      points: ["Use key tenses and sentence structures accurately", "Build and remember useful everyday vocabulary", "Correct common mistakes in speaking and writing"]
    },
    {
      id: "elementary-english", name: "Elementary English", weeks: 10, fee: 120000, start: "Starts 4 Jan 2027", cat: "dev", teacher: "stellar",
      desc: "A foundation course for learners with basic English who want to communicate in everyday situations. Learners build core grammar, essential vocabulary and simple speaking, listening, reading and writing skills, step by step.",
      points: ["Introduce yourself and talk about daily life", "Understand simple conversations and texts", "Write short messages and descriptions"]
    },
    {
      id: "speak-with-confidence", name: "Speak with Confidence", weeks: 8, fee: 100000, cat: "speaking", teacher: "stellar",
      desc: "A speaking course for learners who understand English but hesitate to use it. Through discussions, role-plays and short presentations, learners practise expressing their ideas clearly and receive individual feedback from the teacher.",
      points: ["Speak more fluently, with less hesitation", "Share opinions and take part in discussions", "Improve clarity and pronunciation"]
    },
    {
      id: "pre-intermediate-english", name: "Pre-Intermediate English", weeks: 10, fee: 140000, start: "Starts 8 Jan 2027", cat: "dev", teacher: "stellar",
      desc: "Builds on elementary English to help learners communicate with greater range and accuracy. The course develops all four skills, expands grammar and vocabulary, and prepares learners for intermediate study.",
      points: ["Talk about past experiences and future plans", "Follow longer conversations and texts", "Write clear paragraphs and emails"]
    },
    {
      id: "intermediate-english", name: "Intermediate English", weeks: 10, fee: 160000, start: "Starts 8 Jan 2027", cat: "dev", teacher: "stellar",
      desc: "For learners who manage everyday English and want to express themselves more fully and accurately. The course focuses on more complex grammar, a wider vocabulary and the confidence to discuss ideas, opinions and real-world topics.",
      points: ["Discuss a wide range of topics with confidence", "Understand the main ideas of authentic texts", "Write structured, well-organised texts"]
    },
    {
      id: "speak-with-ease", name: "Speak with Ease", weeks: 8, fee: 90000, start: "Starts 6 Jan 2027", cat: "speaking", teacher: "stellar",
      desc: "A supportive speaking course for learners who want to feel comfortable using English in daily life. Short, practical speaking tasks help learners respond naturally in common situations such as shopping, travel and small talk.",
      points: ["Handle everyday conversations comfortably", "Ask and answer questions naturally", "Build confidence speaking in a small group"]
    },
    {
      id: "business-english-finance", name: "Business English for Finance", weeks: 8, feeNote: "Fee to be announced", start: "Starts Feb or Mar 2027", cat: "pro", teacher: "david",
      desc: "Professional English for learners working, or planning to work, in banking, accounting and finance. The course builds the language needed to discuss financial information, write clear workplace emails and reports, and communicate confidently with clients and colleagues.",
      points: ["Use key finance and business vocabulary accurately", "Explain figures, trends and financial results", "Write professional emails and short reports"]
    },
    {
      id: "idiomatic-language", name: "Idiomatic Language", weeks: 8, fee: 250000, cat: "grammar", teacher: "stellar",
      desc: "A focused course on the idioms, phrasal verbs and everyday expressions that make English sound natural. Learners discover what common expressions really mean, when to use them, and practise them in real conversations and short writing tasks.",
      points: ["Understand common idioms and phrasal verbs", "Use natural expressions in the right situations", "Sound more fluent and confident in conversation"]
    }
  ];
  window.YORK_COURSES = COURSES;

  const mmk = (n) => "MMK " + n.toLocaleString("en-US");
  /* Small laptop on each course card: classes are live and online */
  const LAPTOP = '<svg class="course-laptop" viewBox="0 0 80 56" aria-hidden="true"><rect x="10" y="2" width="60" height="40" rx="4" fill="#fff"/><rect x="14" y="6" width="52" height="32" rx="2" style="fill:var(--accent)"/><circle cx="31" cy="18" r="5" fill="#fff"/><path d="M23 34c0-6 4-9 8-9s8 3 8 9z" fill="#fff"/><rect x="43" y="12" width="18" height="4" rx="2" fill="#fff" opacity=".8"/><rect x="43" y="20" width="12" height="4" rx="2" fill="#fff" opacity=".55"/><path d="M2 44h76l-4 8a3 3 0 0 1-3 2H9a3 3 0 0 1-3-2z" fill="#C9D3E0"/><g class="xmas-only" transform="translate(2 -10) rotate(-16) scale(.3)"><path d="M4 46C8 18 34-2 70 4c12 2 22 12 26 24-12-6-22-2-26 18z" fill="#E50920"/><rect x="-2" y="40" width="80" height="18" rx="9" fill="#fff"/><circle cx="97" cy="30" r="10" fill="#fff"/></g></svg>';

  const firstSentence = (t) => (t.match(/^.*?[.!?](\s|$)/) || [t])[0].trim();
  const NOTICE = 'Fees are in Myanmar kyat (MMK) and may change for future courses. Class times are in Myanmar time.';

  /* Full course details, shown in the pop-up */
  function courseDetails(c) {
    const cat = CATS[c.cat];
    const team = [].concat(c.teacher).map((k) => INSTRUCTORS[k]);
    return `
      <p class="cm-cat" style="color:${cat.accent}">${cat.name}</p>
      <h2 id="cm-title">${c.name}</h2>
      <dl class="cm-facts">
        <div><dt>Duration</dt><dd>${c.weeks} weeks</dd></div>
        <div><dt>Course fee</dt><dd>${c.fee ? mmk(c.fee) : c.feeNote}</dd></div>
        <div><dt>Class size</dt><dd>Maximum ${MAX_CLASS} students</dd></div>
        <div><dt>Format</dt><dd>${c.start ? c.start + ", live online" : "Live online"}</dd></div>
      </dl>
      <p>${c.desc}</p>
      <h3>You will learn to</h3>
      <ul>${c.points.map((p) => `<li>${p}</li>`).join("")}</ul>
      <h3>${team.length > 1 ? "Instructors" : "Instructor"}</h3>
      <p>${team.map((t) => `<a href="${t.href}">${t.name}</a>, ${t.title} (${t.place})`).join("<br>")}</p>
      <p class="cm-notice">${NOTICE}</p>
      <div class="btn-row"><a class="btn" href="contact?programme=${encodeURIComponent(c.name)}#enquire">Enquire about this course ${window.YORK_ARROW || ""}</a></div>`;
  }

  /* A simple pop-up shared by course and programme cards */
  const pop = document.createElement("div");
  pop.className = "modal course-modal";
  pop.hidden = true;
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-modal", "true");
  pop.setAttribute("aria-labelledby", "cm-title");
  pop.innerHTML = '<div class="modal-box"><button class="modal-close" type="button" aria-label="Close">&times;</button><div data-pop-body></div></div>';
  let popFrom = null;
  const closePop = () => { pop.hidden = true; document.body.style.overflow = ""; popFrom && popFrom.focus(); };
  const openPop = (html, from, name) => {
    pop.querySelector("[data-pop-body]").innerHTML = html;
    popFrom = from;
    pop.hidden = false;
    document.body.style.overflow = "hidden";
    pop.querySelector(".modal-box").scrollTop = 0;
    pop.querySelector(".modal-close").focus();
    window.yorkTrack && window.yorkTrack("view_course_details", { course: name });
  };
  pop.querySelector(".modal-close").addEventListener("click", closePop);
  pop.addEventListener("click", (e) => { if (!pop.querySelector(".modal-box").contains(e.target)) closePop(); });
  document.addEventListener("keydown", (e) => {
    if (pop.hidden) return;
    if (e.key === "Escape") closePop();
    if (e.key === "Tab") {   // keep the keyboard inside the pop-up
      const f = [...pop.querySelectorAll("a[href], button")];
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  document.body.appendChild(pop);

  function courseCard(c, i) {
    const cat = CATS[c.cat];
    const team = [].concat(c.teacher).map((k) => INSTRUCTORS[k]);
    return `
      <article class="course-card reveal" style="--accent:${cat.accent};--d:${(i % 3) * 0.08}s" data-cat="${c.cat}" id="${c.id}">
        <div class="course-top">
          <img class="course-lion" src="assets/img/lion-white.svg" alt="" aria-hidden="true">
          ${LAPTOP}
          <div class="course-tags"><span class="course-num">Course ${String(i + 1).padStart(2, "0")}</span><span class="course-live${c.start ? " is-soon" : ""}"><i aria-hidden="true"></i>${c.start || "Live online"}</span></div>
          <p class="course-cat">${cat.name}</p>
          <h3>${c.name}</h3>
        </div>
        <div class="course-body">
          <p class="course-desc">${firstSentence(c.desc)}</p>
          <ul class="course-chips">
            <li><b>${c.weeks}</b> weeks</li>
            <li>${c.fee ? `<b>${mmk(c.fee)}</b>` : `<span class="course-tba">${c.feeNote}</span>`}</li>
            <li>Max <b>${MAX_CLASS}</b> students</li>
          </ul>
          <p class="course-by">${team.length > 1 ? "Instructors" : "Instructor"}: ${team.map((t) => `<a href="${t.href}">${t.name}</a>`).join(" &amp; ")}</p>
          <div class="course-actions">
            <button class="btn btn--navy" type="button" data-course-open="${c.id}" aria-haspopup="dialog">Course details</button>
            <a class="btn btn--ghost" href="contact?programme=${encodeURIComponent(c.name)}#enquire">Enquire</a>
          </div>
        </div>
      </article>`;
  }

  const courseGrid = document.querySelector("[data-courses]");
  if (courseGrid) {
    courseGrid.innerHTML = COURSES.map(courseCard).join("");
    courseGrid.addEventListener("click", (e) => {
      const b = e.target.closest("[data-course-open]");
      if (!b) return;
      const c = COURSES.find((x) => x.id === b.dataset.courseOpen);
      openPop(courseDetails(c), b, c.name);
    });
    const chips = document.querySelectorAll("[data-course-filters] .chip");
    const count = document.querySelector("[data-course-count]");
    if (count) count.textContent = `${COURSES.length} courses`;
    chips.forEach((chip) => chip.addEventListener("click", () => {
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      let shown = 0;
      courseGrid.querySelectorAll(".course-card").forEach((card) => {
        const ok = chip.dataset.cat === "all" || card.dataset.cat === chip.dataset.cat;
        card.classList.toggle("is-hidden", !ok);
        if (ok) shown++;
      });
      if (count) count.textContent = `${shown} course${shown === 1 ? "" : "s"}`;
    }));
  }


  /* =========================================================
     Class timetable (programmes#timetable)
     Edit the classes here. days: 0 = Mon … 6 = Sun. Times are
     Myanmar time (24-hour). course: the id of a course in COURSES
     (its fee, weeks and details are used). first: the first class.
     ========================================================= */
  const TIMETABLE = [
    { course: "elementary-english", title: "Elementary (Beginner) Four Skills English", short: "Elementary", level: "Beginner", days: [0, 1, 2], start: "20:00", end: "21:30", weeks: 10, first: "2027-01-04", colour: "#E50920" },
    { course: "pre-intermediate-english", title: "Pre-intermediate Four Skills English", short: "Pre-intermediate", level: "Pre-intermediate", days: [4, 5, 6], start: "17:30", end: "19:00", weeks: 10, first: "2027-01-08", colour: "#2A2C86" },
    { course: "intermediate-english", title: "Intermediate Four Skills English", short: "Intermediate", level: "Intermediate", days: [4, 5, 6], start: "19:30", end: "21:00", weeks: 10, first: "2027-01-08", colour: "#6E1B5F" },
    { course: "grammar-vocabulary-mastery", title: "Grammar and Vocabulary Mastery", short: "Grammar & Vocabulary", level: "Basic to Intermediate", days: [0, 1], start: "18:00", end: "19:30", weeks: 8, first: "2027-01-04", colour: "#2F6FEB" },
    { course: "speak-with-ease", title: "Speak with Ease", short: "Speak with Ease", level: "Basic to Intermediate", days: [2, 3], start: "18:00", end: "19:30", first: "2027-01-06", colour: "#0FA394" }
  ];
  const ttRoot = document.querySelector("[data-timetable]");
  if (ttRoot) {
    const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    const ZONES = { mm: { name: "Myanmar time", shift: 0 }, sg: { name: "Singapore time", shift: 90 } };
    const MM_OFFSET = 390; // Myanmar is UTC+6:30
    const DAY_MS = 864e5;
    let zone = "mm";
    const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
    const clock = (min) => { const h = Math.floor(min / 60) % 24, m = min % 60; return { t: `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}`, ap: h < 12 ? "AM" : "PM" }; };
    const range = (c) => {
      const a = clock(toMin(c.start) + ZONES[zone].shift), b = clock(toMin(c.end) + ZONES[zone].shift);
      return a.ap === b.ap ? `${a.t}–${b.t} ${b.ap}` : `${a.t} ${a.ap}–${b.t} ${b.ap}`;
    };
    const utcDay = (iso) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d); };
    const dayName = (ms, opts) => new Date(ms).toLocaleDateString("en-GB", Object.assign({ timeZone: "UTC" }, opts || { weekday: "short", day: "numeric", month: "short" }));
    const weekday = (ms) => (new Date(ms).getUTCDay() + 6) % 7;
    const classes = TIMETABLE.map((c) => {
      const course = COURSES.find((x) => x.id === c.course) || {};
      const weeks = c.weeks || course.weeks;
      const firstDay = utcDay(c.first);
      let last = firstDay, left = weeks * c.days.length;
      for (let d = firstDay; left > 0; d += DAY_MS) if (c.days.includes(weekday(d))) { last = d; left--; }
      const kick = firstDay + (toMin(c.start) - MM_OFFSET) * 6e4;
      const whistle = last + (toMin(c.end) - MM_OFFSET) * 6e4;
      return Object.assign({}, c, { course: course, weeks: weeks, firstDay: firstDay, lastDay: last, kick: kick, whistle: whistle });
    });
    const status = (c) => {
      const now = Date.now();
      if (now < c.kick) { const n = Math.ceil((c.kick - now) / DAY_MS); return { cls: "is-soon", text: n <= 1 ? "Starts today" : `Starts in ${n} days` }; }
      if (now <= c.whistle) return { cls: "is-live", text: `Week ${Math.min(c.weeks, Math.floor((now - c.firstDay) / (7 * DAY_MS)) + 1)} of ${c.weeks}` };
      return { cls: "is-done", text: "Finished" };
    };
    const enquire = (c) => `contact?programme=${encodeURIComponent(c.course.name || c.title)}#enquire`;
    /* "Book a place" opens a chat with our Facebook page in Messenger, with the class already typed in. */
    const MESSENGER = "https://m.me/yorkenglish.mm";
    const book = (c) => `${MESSENGER}?text=${encodeURIComponent(`Hi York English! I'd like to book a place in ${c.title} (starts ${dayName(c.firstDay)}).`)}`;

    function kickoff() {
      const next = classes.filter((c) => c.kick > Date.now()).sort((a, b) => a.kick - b.kick)[0];
      const el = ttRoot.querySelector("[data-tt-kickoff]");
      if (!next) { el.innerHTML = '<p class="tt-ko__label">Classes are running</p><p class="tt-ko__next">Ask us about joining a class or about the next intake.</p>'; return; }
      const left = next.kick - Date.now();
      const tile = (n, label) => `<span class="tt-tile"><b>${String(n).padStart(2, "0")}</b><small>${label}</small></span>`;
      el.innerHTML = `
        <p class="tt-ko__label">Classes start in</p>
        <div class="tt-ko__tiles" role="timer" aria-label="Time until the first class">${tile(Math.floor(left / DAY_MS), "Days")}${tile(Math.floor(left / 36e5) % 24, "Hours")}${tile(Math.floor(left / 6e4) % 60, "Mins")}</div>
        <p class="tt-ko__next">First class: <b>${next.title}</b><br>${dayName(next.firstDay, { weekday: "long", day: "numeric", month: "long" })} · ${range(next)} ${ZONES[zone].name}</p>`;
    }

    function board() {
      const today = weekday(Date.now() + MM_OFFSET * 6e4);
      return DAYS.map((d, i) => {
        const on = classes.filter((c) => c.days.includes(i)).sort((a, b) => toMin(a.start) - toMin(b.start));
        return `<li class="tt-row${on.length ? "" : " is-rest"}${i === today ? " is-today" : ""}">
          <span class="tt-day"><b>${d.slice(0, 3)}</b>${i === today ? "<small>Today</small>" : ""}</span>
          <span class="tt-fixtures">${on.length ? on.map((c) => `<a class="tt-fix" href="#tt-${c.course.id}" style="--c:${c.colour}"><b>${range(c)}</b><span>${c.short}</span></a>`).join("") : '<span class="tt-rest">No classes</span>'}</span>
        </li>`;
      }).join("");
    }

    function cards() {
      return classes.map((c, i) => {
        const st = status(c);
        return `<article class="tt-card" id="tt-${c.course.id}" style="--c:${c.colour}">
          <header class="tt-card__top">
            <span class="tt-num">${String(i + 1).padStart(2, "0")}</span>
            <span class="tt-level">${c.level}</span>
            <span class="tt-status ${st.cls}"><i aria-hidden="true"></i>${st.text}</span>
          </header>
          <h3>${c.title}</h3>
          <ol class="tt-days" aria-label="Class days: ${c.days.map((d) => DAYS[d]).join(", ")}">${DAYS.map((d, k) => `<li${c.days.includes(k) ? ' class="is-on"' : ""} aria-hidden="true">${d.slice(0, 2)}</li>`).join("")}</ol>
          <dl class="tt-score">
            <div><dt>Time</dt><dd>${range(c)}</dd></div>
            <div><dt>Length</dt><dd>${c.weeks} weeks</dd></div>
            <div><dt>Starts</dt><dd>${dayName(c.firstDay)}</dd></div>
          </dl>
          <p class="tt-meta">${c.days.length * c.weeks} classes of 90 minutes · last class ${dayName(c.lastDay, { weekday: "short", day: "numeric", month: "short", year: "numeric" })} (planned)${c.course.fee ? ` · <b>${mmk(c.course.fee)}</b>` : ""}</p>
          <div class="tt-actions">
            ${c.course.id ? `<button class="btn btn--navy" type="button" data-tt-open="${c.course.id}" aria-haspopup="dialog">Course details</button>` : ""}
            <a class="btn" href="${book(c)}" target="_blank" rel="noopener" data-book="${c.course.id || ""}" aria-label="Book a place in ${c.title}: chat with us on Facebook Messenger (opens in a new tab)">Book a place</a>
          </div>
        </article>`;
      }).join("");
    }

    function draw() {
      kickoff();
      ttRoot.querySelector("[data-tt-board]").innerHTML = board();
      ttRoot.querySelector("[data-tt-cards]").innerHTML = cards();
      ttRoot.querySelectorAll("[data-tz]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tz === zone)));
      ttRoot.querySelectorAll("[data-tt-zone-name]").forEach((el) => { el.textContent = ZONES[zone].name; });
    }
    ttRoot.addEventListener("click", (e) => {
      const z = e.target.closest("[data-tz]");
      if (z) { zone = z.dataset.tz; draw(); return; }
      const b = e.target.closest("[data-tt-open]");
      if (b) { const c = COURSES.find((x) => x.id === b.dataset.ttOpen); openPop(courseDetails(c), b, c.name); }
    });
    draw();
    setInterval(kickoff, 30000);
  }

  /* Full programme details, shown in the pop-up */
  function progDetails(p) {
    const details = Object.entries(p.details).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
    return `
      <p class="cm-cat" style="color:${p.accent}">Programme · ${p.level}</p>
      <h2 id="cm-title">${p.name}</h2>
      <p>${p.desc}</p>
      <h3>Learning objectives</h3>
      <ul>${p.objectives.map((o) => `<li>${o}</li>`).join("")}</ul>
      <dl class="cm-facts cm-facts--wide">${details}</dl>
      <p class="cm-notice">${NOTICE}</p>
      <div class="btn-row"><a class="btn" href="contact?programme=${encodeURIComponent(p.name)}#enquire">Enquire about this programme ${window.YORK_ARROW || ""}</a></div>`;
  }

  function card(p, i, opts) {
    const n = String(i + 1).padStart(2, "0");
    return `
      <article class="prog-card reveal" style="--accent:${p.accent};--d:${(i % 3) * 0.08}s" data-levels="${p.levels}" id="${p.id}">
        <div class="prog-art">
          <span class="prog-num">${n}</span>
          <span class="level-pill">${p.level}</span>
          <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ART[p.art]}</svg>
        </div>
        <div class="prog-body">
          <h3>${p.name}</h3>
          <p>${p.desc}</p>
          <div class="prog-actions">
            ${opts.compact ? `<a class="btn btn--navy" href="programmes#${p.id}">Programme details ${window.YORK_ARROW}</a>` : `
            <button class="btn btn--navy" type="button" data-prog-open="${p.id}" aria-haspopup="dialog">Programme details</button>
            <a class="btn btn--ghost" href="contact?programme=${encodeURIComponent(p.name)}#enquire">Enquire</a>`}
          </div>
        </div>
      </article>`;
  }

  document.querySelectorAll("[data-programmes]").forEach((el) => {
    const mode = el.dataset.programmes;
    const list = mode === "featured" ? PROGRAMMES.filter((p) => p.featured) : PROGRAMMES;
    el.innerHTML = list.map((p, i) => card(p, i, { compact: mode === "featured" })).join("");
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-prog-open]");
      if (!b) return;
      const p = PROGRAMMES.find((x) => x.id === b.dataset.progOpen);
      openPop(progDetails(p), b, p.name);
    });
  });

  // Fill programme <select> on contact form
  const sel = document.querySelector("select[data-programme-options]");
  if (sel) {
    const opts = (list) => list.map((p) => `<option value="${p.name}">${p.name}</option>`).join("");
    sel.insertAdjacentHTML("beforeend", `<optgroup label="Courses now open">${opts(COURSES)}</optgroup><optgroup label="Programmes">${opts(PROGRAMMES)}</optgroup>`);
    sel.insertAdjacentHTML("beforeend", '<optgroup label="Other"><option value="Level assessment">Level assessment</option><option value="General question">General question</option></optgroup>');
  }

  // A link to a course or programme (programmes.html#ielts) scrolls to its card and opens its details
  if (location.hash) {
    const target = document.getElementById(location.hash.slice(1));
    const btn = target && target.querySelector("[data-course-open], [data-prog-open]");
    if (btn) requestAnimationFrame(() => { target.scrollIntoView({ block: "center" }); btn.click(); });
  }
})();
