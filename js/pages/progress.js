/* Page script for progress.html (moved out of the page so the security policy can block inline scripts). */
(function () {
  const P = window.YorkProgress;
  const XP_PER_LEVEL = 2000;
  const TOPICS = [
    { id: "vocab", label: "Vocabulary", c: "#2F6FEB" },
    { id: "grammar", label: "Grammar", c: "#0FA394" },
    { id: "gk", label: "General knowledge", c: "#E59A00" },
    { id: "geo", label: "World geography", c: "#7B5CFF" },
    { id: "mixed", label: "Mixed challenges", c: "#071B3A" },
    { id: "games", label: "Learning games", c: "#E50920" },
    { id: "words", label: "Word trainer", c: "#12B5A6" }
  ];
  const GOALS = ["Play 3 quiz rounds", "Learn 8 new words", "Read one grammar guide", "Record a 1-minute speaking answer", "Read one article"];
  const icon = (c, shape) => `<svg viewBox="0 0 54 54" aria-hidden="true"><path d="M27 3l20 9v15c0 12-9 21-20 24C16 48 7 39 7 27V12z" fill="${c}"/>${shape}</svg>`;
  const BADGES = [
    { t: "First steps", d: "Finish a round", c: "#2F6FEB", s: '<path d="M19 28l6 6 11-12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', ok: (d) => d.games >= 1 },
    { t: "Word wise", d: "3 vocabulary rounds", c: "#2F6FEB", s: '<text x="27" y="34" text-anchor="middle" font-family="Bebas Neue,Impact" font-size="18" fill="#fff">Aa</text>', ok: (d) => (d.cats.vocab?.games || 0) >= 3 },
    { t: "Grammar guru", d: "80% over 10+ grammar answers", c: "#0FA394", s: '<path d="M18 22h18M18 28h12M18 34h16" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>', ok: (d) => { const c = d.cats.grammar; return c && c.total >= 10 && c.correct / c.total >= 0.8; } },
    { t: "Globetrotter", d: "3 geography rounds", c: "#7B5CFF", s: '<circle cx="27" cy="28" r="9" fill="none" stroke="#fff" stroke-width="3"/><path d="M18 28h18" stroke="#fff" stroke-width="2.5"/>', ok: (d) => (d.cats.geo?.games || 0) >= 3 },
    { t: "Curious mind", d: "3 knowledge rounds", c: "#E59A00", s: '<circle cx="27" cy="26" r="7" fill="#fff"/><rect x="24" y="33" width="6" height="5" fill="#fff"/>', ok: (d) => (d.cats.gk?.games || 0) >= 3 },
    { t: "Perfect round", d: "100% in a 5+ question round", c: "#E50920", s: '<path d="M27 17l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#fff"/>', ok: (d) => d.log.some((l) => l.total >= 5 && l.correct === l.total) },
    { t: "Consistent", d: "Active on 3 days", c: "#12B5A6", s: '<rect x="17" y="19" width="20" height="18" rx="3" fill="none" stroke="#fff" stroke-width="3"/><path d="M17 25h20" stroke="#fff" stroke-width="3"/>', ok: (d) => d.days.length >= 3 },
    { t: "High flyer", d: "Earn 10,000 XP", c: "#071B3A", s: '<path d="M16 32l22-12-8 18-3-6z" fill="#fff"/>', ok: (d) => d.xp >= 10000 },
    { t: "Word collector", d: "Learn 25 words in the word trainer", c: "#12B5A6", s: '<rect x="18" y="18" width="18" height="20" rx="3" fill="#fff"/><path d="M22 25h10M22 30h7" stroke="#12B5A6" stroke-width="2.5" stroke-linecap="round"/>', ok: () => !!window.YorkWords && window.YorkWords.stats().learned >= 25 }
  ];

  function ago(ts) {
    const m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return "just now"; if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60); if (h < 24) return `${h} h ago`;
    return `${Math.round(h / 24)} d ago`;
  }

  function render() {
    const d = P.read();
    const level = Math.floor(d.xp / XP_PER_LEVEL) + 1;
    const into = d.xp % XP_PER_LEVEL;
    document.querySelector("[data-empty]").hidden = d.games > 0;
    document.querySelector("[data-level]").textContent = level;
    document.querySelector("[data-xp]").textContent = `${d.xp.toLocaleString()} XP`;
    document.querySelector("[data-next]").textContent = `${(XP_PER_LEVEL - into).toLocaleString()} XP to level ${level + 1}`;
    document.querySelector("[data-ring-label]").setAttribute("aria-label", `Level ${level}, ${Math.round((into / XP_PER_LEVEL) * 100)}% to next level`);
    requestAnimationFrame(() => { document.querySelector("[data-ring]").style.strokeDashoffset = 339.3 * (1 - into / XP_PER_LEVEL); });

    const best = Math.max(0, ...Object.values(d.best));
    document.querySelector('[data-k="games"]').textContent = d.games;
    document.querySelector('[data-k="acc"]').textContent = d.answered ? Math.round((d.correct / d.answered) * 100) + "%" : "–";
    document.querySelector('[data-k="days"]').textContent = d.days.length;
    document.querySelector('[data-k="best"]').textContent = best.toLocaleString();

    document.querySelector("[data-skills]").innerHTML = TOPICS.map((t) => {
      const c = d.cats[t.id];
      const pct = c && c.total ? Math.round((c.correct / c.total) * 100) : 0;
      const label = c ? `${pct}% · ${c.games} round${c.games === 1 ? "" : "s"}` : "Not started";
      return `<div class="skill"><div class="skill-top">${t.label}<span>${label}</span></div><div class="bar" role="progressbar" aria-label="${t.label} accuracy" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="--c:${t.c}" data-w="${pct}"></i></div></div>`;
    }).join("");
    requestAnimationFrame(() => document.querySelectorAll("[data-w]").forEach((i) => (i.style.width = i.dataset.w + "%")));

    const topicOf = (id) => TOPICS.find((t) => t.id === id) || TOPICS[0];
    document.querySelector("[data-activity]").innerHTML = d.log.length
      ? d.log.slice(0, 6).map((l) => `<li><span class="dot" style="background:${topicOf(l.cat).c}"></span><span><strong>${l.label}</strong> · ${l.correct}/${l.total} correct · ${l.points.toLocaleString()} pts</span><time>${ago(l.at)}</time></li>`).join("")
      : '<li style="grid-template-columns:1fr"><span class="muted">Your latest rounds will appear here.</span></li>';

    document.querySelector("[data-badges]").innerHTML = BADGES.map((b) => {
      const ok = b.ok(d);
      return `<div class="badge${ok ? " is-earned" : ""}">${icon(b.c, b.s)}<b>${b.t}</b><span>${ok ? "Earned" : b.d}</span></div>`;
    }).join("");

    const goals = document.querySelector("[data-goals]");
    goals.innerHTML = GOALS.map((g, i) => `<li><label><input type="checkbox" data-goal="${i}" ${d.goals[i] ? "checked" : ""}><span>${g}</span></label></li>`).join("");
    const done = GOALS.filter((_, i) => d.goals[i]).length;
    document.querySelector("[data-goal-count]").textContent = `${done}/${GOALS.length}`;
    goals.querySelectorAll("input").forEach((cb) => cb.addEventListener("change", () => {
      const s = P.read(); s.goals[cb.dataset.goal] = cb.checked; P.save(s);
      document.querySelector("[data-goal-count]").textContent = `${GOALS.filter((_, i) => s.goals[i]).length}/${GOALS.length}`;
    }));
  }

  document.querySelector("[data-reset]").addEventListener("click", () => {
    if (confirm("Reset all your saved scores, badges and goals on this device? (Your word trainer and level test result are kept.)")) { P.reset(); render(); window.YorkPath && window.YorkPath.render(); }
  });
  render();
})();
