/* =========================================================
   YORK ENGLISH: home page screens (css/screens.css)
   1. [data-dev]  as you scroll, the big words slide apart and the
                  computer, laptop and phone rise into place.
   2. [data-cmp]  a laptop with a line to drag (mouse, touch or arrow
                  keys) between messy notes and the student portal.
   With "reduce motion" on, the first one stays still.
   ========================================================= */
(function () {
  "use strict";
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const part = (p, from, to) => clamp((p - from) / (to - from));   // how far p is between from and to
  const ease = (t) => 1 - Math.pow(1 - t, 3);

  /* ---------- 1. every screen ---------- */
  const dev = document.querySelector("[data-dev]");
  if (dev) {
    const orbs = [...dev.querySelectorAll(".orbs i")];
    let queued = false;
    const draw = () => {
      queued = false;
      if (calm.matches) return;
      const r = dev.getBoundingClientRect(), vh = window.innerHeight;
      if (r.bottom < -80 || r.top > vh + 80) return;
      const p = clamp(-r.top / Math.max(1, r.height - vh));
      const open = ease(part(p, 0.06, 0.6)), set = (k, v) => dev.style.setProperty(k, v);
      set("--w", (open * 46).toFixed(2));
      set("--wo", (1 - part(p, 0.12, 0.55) * 0.9).toFixed(3));
      set("--dy", ((1 - open) * 34).toFixed(2));
      set("--ds", (0.72 + open * 0.28).toFixed(4));
      set("--do", part(p, 0.04, 0.18).toFixed(3));
      set("--lo", ease(part(p, 0.5, 0.72)).toFixed(3));
      // Links that can't be seen yet can't be clicked or tabbed to.
      const links = dev.querySelector(".dev__links"); links.style.visibility = p < 0.48 ? "hidden" : "";
      orbs.forEach((o, i) => { o.style.transform = `translate3d(${((i - 1) * p * 5).toFixed(2)}vw, ${((i % 2 ? 1 : -1) * p * 12).toFixed(2)}vh, 0)`; });
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    const mode = () => {
      dev.classList.toggle("is-live", !calm.matches);
      if (calm.matches) { dev.removeAttribute("style"); dev.querySelector(".dev__links").style.visibility = ""; }
      draw();
    };
    mode();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    if (calm.addEventListener) calm.addEventListener("change", mode);
  }

  /* ---------- 2. drag to compare ---------- */
  const cmp = document.querySelector("[data-cmp]");
  if (cmp) {
    const range = cmp.querySelector("input");
    let touched = false;
    const show = (v) => {
      cmp.style.setProperty("--x", `${v}%`);
      range.setAttribute("aria-valuetext", `${Math.round(v)}% York English, ${Math.round(100 - v)}% messy notes`);
    };
    range.addEventListener("input", () => { touched = true; show(Number(range.value)); });
    // Dragging is done here and not by the slider itself: on iPhones a slider
    // only moves when the finger lands exactly on its handle.
    const at = (e) => { const b = cmp.getBoundingClientRect(), v = clamp((e.clientX - b.left) / b.width) * 100; range.value = v; show(v); };
    cmp.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      touched = true; cmp.setPointerCapture(e.pointerId); at(e); e.preventDefault(); range.focus({ preventScroll: true, focusVisible: false });
    });
    cmp.addEventListener("pointermove", (e) => { if (cmp.hasPointerCapture(e.pointerId)) at(e); });
    show(Number(range.value));

    // The first time it comes into view, the line slides across once to show it can move.
    if (!calm.matches && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((seen) => {
        if (!seen.some((s) => s.isIntersecting)) return;
        io.disconnect();
        let t0 = null;
        const step = (t) => {
          if (touched) return;
          if (t0 === null) t0 = t;
          const k = clamp((t - t0) / 1900), v = 12 + 44 * ease(k);
          range.value = v; show(v);
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, { threshold: 0.55 });
      io.observe(cmp);
    }
  }
})();
