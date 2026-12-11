/* Page script for programmes.html (moved out of the page so the security policy can block inline scripts). */
(function () {
  const LEVELS = [
    { t: "A1 · Beginner", d: "Understand and use familiar everyday expressions and very basic phrases. Introduce yourself and ask simple personal questions.", f: "General English, Young Learners, Grammar & Writing Foundations" },
    { t: "A2 · Elementary", d: "Communicate in simple, routine tasks. Describe your background, your surroundings and immediate needs.", f: "General English, Speaking & Pronunciation, Teens English, Grammar & Writing Foundations" },
    { t: "B1 · Intermediate", d: "Deal with most situations while travelling. Describe experiences, events, hopes and ambitions, and give brief reasons for opinions.", f: "General English, Speaking & Pronunciation, Business English, IELTS Preparation" },
    { t: "B2 · Upper-intermediate", d: "Interact with fluency and spontaneity. Understand complex texts and produce clear, detailed writing on a wide range of subjects.", f: "IELTS Preparation, Academic English, Business English, Teens English" },
    { t: "C1 · Advanced", d: "Use language flexibly and effectively for social, academic and professional purposes. Produce clear, well-structured, detailed text on complex subjects.", f: "Academic English, IELTS Preparation, Business English, Speaking & Pronunciation" },
    { t: "C2 · Proficient", d: "Understand virtually everything heard or read. Express yourself spontaneously, very fluently and precisely, even in complex situations.", f: "Advanced study: speak to our team about tailored options" }
  ];
  const wrap = document.querySelector("[data-cefr]");
  const panel = document.querySelector("[data-cefr-panel]");
  const btns = Array.from(wrap.querySelectorAll("button"));
  function select(i) {
    btns.forEach((b, k) => { b.setAttribute("aria-selected", String(k === i)); b.tabIndex = k === i ? 0 : -1; });
    const L = LEVELS[i];
    panel.innerHTML = `<h3>${L.t}</h3><p>${L.d}</p><p class="fit"><strong>Suggested programmes:</strong> ${L.f}</p>`;
  }
  btns.forEach((b, i) => {
    b.addEventListener("click", () => select(i));
    b.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); const n = (i + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length; select(n); btns[n].focus(); }
    });
  });
  select(0);
})();
