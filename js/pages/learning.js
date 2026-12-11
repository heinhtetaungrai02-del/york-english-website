/* Page script for learning.html (moved out of the page so the security policy can block inline scripts). */
(function () {
  const B = window.YORK_BANK;
  /* learning.html?quiz=grammar#arena opens that topic (used by the learning path) */
  const asked = new URLSearchParams(location.search).get("quiz");
  let mode = B[asked] ? asked : "vocab", count = 8, mixed = false;
  const arena = YorkArena(document.getElementById("main-arena"), { cats: [mode], count, title: B[mode].label, cat: mode });
  document.querySelectorAll("[data-mode]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.mode === mode)));

  function intro() {
    const cats = mixed ? Object.keys(B) : [mode];
    const title = mixed ? "Mixed topics" : B[mode].label;
    Object.assign(arena.opts, { cats, count, title, cat: mixed ? "mixed" : mode });
    arena.intro(`
      <div class="results" style="text-align:left">
        <p class="q-count">${count} questions · 20 seconds each</p>
        <h3 class="q-text" style="font-family:var(--f-sub);text-transform:none;font-size:clamp(1.4rem,3vw,2rem);margin-bottom:.6rem">${title}</h3>
        <p>${mixed ? "Questions from vocabulary, grammar, general knowledge and world geography." : document.querySelector(`[data-mode="${mode}"] span`).textContent}</p>
        <div class="btn-row" style="justify-content:flex-start;margin-top:1.4rem">
          <button class="btn" type="button" data-a-start>Start quiz</button>
        </div>
      </div>`);
  }

  document.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
    mode = b.dataset.mode; mixed = false;
    document.querySelectorAll("[data-mode]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    document.querySelector("[data-mix]").setAttribute("aria-pressed", "false");
    intro();
    document.getElementById("play").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }));
  document.querySelectorAll("[data-count]").forEach((b) => b.addEventListener("click", () => {
    count = +b.dataset.count;
    document.querySelectorAll("[data-count]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    intro();
  }));
  document.querySelector("[data-mix]").addEventListener("click", (e) => {
    mixed = !mixed;
    e.currentTarget.setAttribute("aria-pressed", String(mixed));
    document.querySelectorAll("[data-mode]").forEach((x) => x.setAttribute("aria-pressed", String(!mixed && x.dataset.mode === mode)));
    intro();
  });
  intro();
  YorkScramble(document.getElementById("scramble"));
  YorkMatch(document.getElementById("match"));
})();
