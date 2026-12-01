/* =========================================================
   YORK ENGLISH — Interactive motion
   - Scroll progress bar
   - Parallax drift for lion / YORK watermarks
   - Custom cursor, magnetic buttons, 3D card tilt,
     mouse-follow hero illustrations (mouse/trackpad only)
   Everything is skipped when the visitor prefers reduced motion.
   ========================================================= */
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const root = document.documentElement;

  /* ---------- Scroll progress + watermark parallax ---------- */
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);

  const drifters = Array.from(document.querySelectorAll(".wm-lion, .ghost, .lion-mark, .hero .petals"));
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = root.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
      const vh = window.innerHeight;
      drifters.forEach((el) => {
        const host = el.parentElement;
        if (!host) return;
        const r = host.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const d = (r.top + r.height / 2 - vh / 2); // distance of section centre from viewport centre
        if (el.classList.contains("ghost")) el.style.translate = `${(d * -0.12).toFixed(1)}px 0`;
        else el.style.translate = `0 ${(d * -0.08).toFixed(1)}px`;
      });
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  if (!finePointer) return;

  /* ---------- Custom cursor ---------- */
  root.classList.add("has-cursor");
  const dot = document.createElement("div");
  const ring = document.createElement("div");
  dot.className = "cursor-dot";
  ring.className = "cursor-ring";
  [dot, ring].forEach((el) => { el.setAttribute("aria-hidden", "true"); document.body.appendChild(el); });

  let mx = -100, my = -100, rx = mx, ry = my;
  const INTERACTIVE = "a, button, [role='tab'], label, select, summary, .answer, .match-tile, .word-tile, .vocab-card";
  const DARK = ".section--navy, .page-hero, .cta, .site-footer, .arena, .mobile-menu, .mode, .prog-art, .mv-card.navy, .panel.navy, .marquee, .vocab-front";
  const TEXT = "input:not([type='checkbox']):not([type='radio']), textarea";

  window.addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px)`;
    root.classList.add("cursor-on");
  }, { passive: true });
  document.addEventListener("mouseleave", () => root.classList.remove("cursor-on"));
  document.addEventListener("mouseover", (e) => {
    const t = e.target instanceof Element ? e.target : null;
    if (!t) return;
    ring.classList.toggle("is-hover", !!t.closest(INTERACTIVE));
    ring.classList.toggle("on-dark", !!t.closest(DARK));
    root.classList.toggle("cursor-text", !!t.closest(TEXT));
  });
  window.addEventListener("mousedown", () => ring.classList.add("is-down"));
  window.addEventListener("mouseup", () => ring.classList.remove("is-down"));
  (function follow() {
    rx += (mx - rx) * 0.2;
    ry += (my - ry) * 0.2;
    ring.style.transform = `translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px)`;
    requestAnimationFrame(follow);
  })();

  /* ---------- Magnetic buttons ---------- */
  let magnet = null;
  document.addEventListener("mousemove", (e) => {
    const b = e.target instanceof Element ? e.target.closest(".btn") : null;
    if (magnet && magnet !== b) { magnet.style.translate = ""; magnet = null; }
    if (!b || b.disabled) return;
    magnet = b;
    const r = b.getBoundingClientRect();
    const x = Math.max(-10, Math.min(10, (e.clientX - r.left - r.width / 2) * 0.15));
    const y = Math.max(-6, Math.min(6, (e.clientY - r.top - r.height / 2) * 0.25));
    b.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  }, { passive: true });

  /* ---------- 3D tilt cards ---------- */
  const TILT = ".prog-card, .mode, .principle, .res-card, .mv-card";
  let tilted = null;
  function resetTilt(card) { card.style.transform = ""; card.classList.remove("is-tilting"); }
  document.addEventListener("mousemove", (e) => {
    const card = e.target instanceof Element ? e.target.closest(TILT) : null;
    if (tilted && tilted !== card) { resetTilt(tilted); tilted = null; }
    if (!card) return;
    tilted = card;
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const max = card.classList.contains("mv-card") ? 3 : 6;
    card.classList.add("tilt", "is-tilting");
    card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    card.style.transform = `perspective(900px) rotateX(${((0.5 - py) * max).toFixed(2)}deg) rotateY(${((px - 0.5) * max).toFixed(2)}deg) translateY(-6px)`;
  }, { passive: true });
  document.addEventListener("mouseleave", () => { if (tilted) { resetTilt(tilted); tilted = null; } });

  /* ---------- Hero illustrations follow the mouse ---------- */
  document.querySelectorAll(".hero-art, .page-hero-art").forEach((art) => {
    const host = art.closest("section");
    host.addEventListener("mousemove", (e) => {
      const r = host.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      art.style.translate = `${(dx * 22).toFixed(1)}px ${(dy * 16).toFixed(1)}px`;
    });
    host.addEventListener("mouseleave", () => { art.style.translate = ""; });
  });
})();
