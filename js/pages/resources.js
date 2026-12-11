/* Page script for resources.html (moved out of the page so the security policy can block inline scripts). */
/* Illustrated thumbnails generated from data-thumb="bg,accent,pattern" */
(function () {
  const P = {
    bubbles: (a) => `<circle cx="70" cy="60" r="34" fill="${a}" opacity=".9"/><circle cx="210" cy="120" r="54" fill="${a}" opacity=".35"/><rect x="120" y="40" width="90" height="40" rx="20" fill="#fff"/><path d="M140 76l-6 16 18-14z" fill="#fff"/><rect x="40" y="110" width="70" height="30" rx="15" fill="#fff" opacity=".85"/>`,
    lines: (a) => `<rect x="60" y="30" width="170" height="120" rx="10" fill="#fff"/><path d="M80 60h120M80 80h130M80 100h90M80 120h110" stroke="${a === "#fff" ? "#C9D3E0" : a}" stroke-width="8" stroke-linecap="round"/><circle cx="250" cy="40" r="22" fill="${a}" opacity=".8"/>`,
    blocks: (a) => `<rect x="50" y="90" width="50" height="50" rx="6" fill="${a}"/><rect x="104" y="90" width="50" height="50" rx="6" fill="#fff"/><rect x="158" y="90" width="50" height="50" rx="6" fill="${a}" opacity=".6"/><rect x="80" y="34" width="50" height="50" rx="6" fill="#fff" opacity=".7" transform="rotate(-8 105 59)"/><circle cx="250" cy="50" r="18" fill="#fff" opacity=".6"/>`,
    waves: (a) => `<path d="M0 110c40-30 80-30 120 0s80 30 120 0 60-20 80-10v80H0z" fill="${a}" opacity=".35"/><path d="M0 130c40-24 80-24 120 0s80 24 120 0 60-16 80-8v60H0z" fill="${a}"/><circle cx="230" cy="50" r="26" fill="#fff"/>`,
    circles: (a) => `<circle cx="160" cy="90" r="70" fill="${a}" opacity=".25"/><circle cx="160" cy="90" r="44" fill="${a}" opacity=".6"/><circle cx="160" cy="90" r="20" fill="#fff"/><circle cx="40" cy="40" r="6" fill="#fff"/><circle cx="280" cy="140" r="8" fill="#fff" opacity=".6"/>`
  };
  document.querySelectorAll("[data-thumb]").forEach((el) => {
    const [bg, a, p] = el.dataset.thumb.split(",");
    el.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="180" fill="${bg}"/>${P[p](a)}</svg>`);
  });

  /* Vocabulary flip cards */
  const WORDS = [
    ["Resilient", "adjective", "Able to recover quickly from difficulties.", "She stayed resilient after failing her first exam."],
    ["Perspective", "noun", "A particular way of thinking about something.", "Travel gave him a new perspective on life."],
    ["Collaborate", "verb", "To work together with others.", "Students collaborate on a group project."],
    ["Articulate", "adjective", "Able to express ideas clearly.", "He gave an articulate answer in the interview."],
    ["Diverse", "adjective", "Including many different types.", "Singapore has a diverse population."],
    ["Integrity", "noun", "The quality of being honest and having strong principles.", "She is a leader of great integrity."],
    ["Curious", "adjective", "Eager to know or learn something.", "Curious learners ask great questions."],
    ["Empathy", "noun", "The ability to understand others' feelings.", "Good teachers show empathy."],
    ["Accomplish", "verb", "To succeed in doing something.", "You can accomplish a lot in 20 minutes a day."]
  ];
  const host = document.querySelector("[data-vocab]");
  host.innerHTML = WORDS.map(([w, pos, d, ex]) => `
    <button class="vocab-card" type="button" aria-pressed="false" aria-label="${w}: show meaning">
      <span class="vocab-inner">
        <span class="vocab-face vocab-front"><span class="vocab-tag">Word of the week</span><span class="w">${w}</span><span class="pos">${pos}</span><span class="hint">Tap to reveal</span></span>
        <span class="vocab-face vocab-back"><b>${w}</b><span>${d}</span><i>“${ex}”</i></span>
      </span>
    </button>`).join("");
})();
