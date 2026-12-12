/* =========================================================
   YORK ENGLISH — Interactive motion
   - Scroll progress bar
   - Gentle parallax drift for lion / YORK watermarks
   Everything is skipped when the visitor prefers reduced motion.
   ========================================================= */
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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

  /* The custom cursor, magnetic buttons, 3D card tilt and mouse-follow
     illustrations were removed for a calmer, more formal look (December 2026). */
})();
