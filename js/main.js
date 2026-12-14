/* =========================================================
   YORK ENGLISH — Site behaviour
   Navigation, scroll reveals, accordions, filters, tabs,
   modal, enquiry form and the shared progress store.
   ========================================================= */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Progress store (localStorage) ---------- */
  const KEY = "york-progress-v1";
  const Progress = {
    read() {
      try { return Object.assign(Progress.blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); }
      catch (e) { return Progress.blank(); }
    },
    blank() { return { xp: 0, games: 0, correct: 0, answered: 0, best: {}, cats: {}, days: [], log: [], goals: {} }; },
    save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* storage unavailable */ } },
    record(entry) {
      // entry: { cat, label, correct, total, points }
      const d = Progress.read();
      d.xp += entry.points || 0;
      d.games += 1;
      d.correct += entry.correct || 0;
      d.answered += entry.total || 0;
      const c = d.cats[entry.cat] || { correct: 0, total: 0, games: 0 };
      c.correct += entry.correct || 0; c.total += entry.total || 0; c.games += 1;
      d.cats[entry.cat] = c;
      d.best[entry.cat] = Math.max(d.best[entry.cat] || 0, entry.points || 0);
      const now = new Date(); /* the learner's own local day, not UTC */
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      if (!d.days.includes(today)) d.days.push(today);
      d.log.unshift({ cat: entry.cat, label: entry.label, correct: entry.correct, total: entry.total, points: entry.points, at: Date.now() });
      d.log = d.log.slice(0, 20);
      Progress.save(d);
      /* lets the learning path (js/path.js) tick off today's plan straight away */
      try { window.dispatchEvent(new CustomEvent("york-progress", { detail: entry })); } catch (e) {}
      return d;
    },
    reset() { try { localStorage.removeItem(KEY); } catch (e) {} }
  };
  window.YorkProgress = Progress;

  /* ---------- Header scroll state + back to top ---------- */
  const header = $(".site-header");
  const toTop = $(".to-top");
  // On phones the floating buttons (back to top, "Ask us") step aside while you scroll down
  // to read, so they don't cover text or prices, and come back when you scroll up or reach the end.
  const phone = window.matchMedia("(max-width: 759px)");
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    header && header.classList.toggle("is-scrolled", y > 8);
    toTop && toTop.classList.toggle("is-visible", y > 900);
    if (Math.abs(y - lastY) < 8) return;
    const atEnd = y + window.innerHeight > document.documentElement.scrollHeight - 160;
    document.documentElement.classList.toggle("fab-away", phone.matches && y > lastY && y > 300 && !atEnd);
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop && toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---------- Mobile menu ---------- */
  const menuBtn = $(".menu-btn");
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  if (menuBtn) {
    menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setMenu(false); menuBtn.focus(); } });
    window.addEventListener("resize", () => { if (window.innerWidth >= 1080) setMenu(false); });
  }

  /* ---------- Page transitions (same-site links only) ---------- */
  if (!reduceMotion) {
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target === "_blank") return;
      const href = a.getAttribute("href");
      if (!href || href.startsWith("#") || /^(mailto|tel|https?):/i.test(href) || a.hasAttribute("download")) return;
      const url = new URL(href, location.href);
      if (url.pathname === location.pathname) return; // same page anchor
      e.preventDefault();
      document.body.classList.add("is-leaving");
      setTimeout(() => { location.href = url.href; }, 360);
    });
    window.addEventListener("pageshow", (e) => { if (e.persisted) document.body.classList.remove("is-leaving"); });
  }

  /* ---------- Scroll reveal ---------- */
  // Cards fade in even where the page doesn't mark them (unless a parent already fades in).
  const AUTO_REVEAL = ".res-card, .mv-card, .principle, .stat, .c-card, .teacher-strip, .nf-link, .why-item, .update, .trust-grid li, .pod-episodes > li";
  $$(AUTO_REVEAL).forEach((el) => {
    if (!el.classList.contains("reveal") && !(el.parentElement && el.parentElement.closest(".reveal, .hero, .page-hero"))) el.classList.add("reveal");
  });
  const revealEls = $$(".reveal, .reveal-line");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      let n = 0;
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        // Items that come into view together follow one another, unless the page sets its own delay.
        if (el.classList.contains("reveal") && !el.style.getPropertyValue("--d")) el.style.setProperty("--d", `${Math.min(n++, 6) * 0.08}s`);
        // Once faded in, a card goes back to its own (quicker) hover transitions.
        if (el.classList.contains("reveal")) el.addEventListener("transitionend", function done(e) {
          if (e.target !== el || e.propertyName !== "opacity") return;
          el.removeEventListener("transitionend", done);
          el.classList.remove("reveal");
        });
        el.classList.add("is-in");
        io.unobserve(el);
      });
    }, { threshold: 0, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- Count-up numbers ---------- */
  const counters = $$("[data-count]");
  const runCount = (el) => {
    const end = parseFloat(el.dataset.count);
    if (reduceMotion) { el.textContent = end; return; }
    const t0 = performance.now(), dur = 1400;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (counters.length && "IntersectionObserver" in window) {
    const co = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { runCount(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => co.observe(c));
  }

  /* ---------- Accordions ---------- */
  $$("[data-accordion]").forEach((acc) => {
    const single = acc.dataset.accordion === "single";
    $$(".acc-item", acc).forEach((item) => {
      const btn = $(".acc-btn", item);
      btn.addEventListener("click", () => {
        const open = !item.classList.contains("is-open");
        if (single) $$(".acc-item.is-open", acc).forEach((o) => { if (o !== item) { o.classList.remove("is-open"); $(".acc-btn", o).setAttribute("aria-expanded", "false"); } });
        item.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
      });
    });
  });
  /* Open the question a link points to (help.html#enquiry, faq.html#fees), used by the site search */
  const openFromHash = () => {
    let id = "";
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    const item = id && document.getElementById(id);
    if (!item || !item.classList.contains("acc-item")) return;
    if (!item.classList.contains("is-open")) $(".acc-btn", item).click();
    requestAnimationFrame(() => item.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" }));
  };
  openFromHash();
  window.addEventListener("hashchange", openFromHash);

  /* ---------- Programme cards: expand details + level filter ---------- */
  $$("[data-prog-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".prog-card");
      const open = card.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
      $(".btn-label", btn).textContent = open ? "Hide details" : "Course details";
      if (open) window.yorkTrack && window.yorkTrack("view_programme_details", { programme: $("h3", card).textContent });
    });
  });
  const filterWrap = $("[data-filters]");
  if (filterWrap) {
    const chips = $$(".chip", filterWrap);
    const cards = $$(".prog-card[data-levels]");
    const count = $("[data-filter-count]");
    chips.forEach((chip) => chip.addEventListener("click", () => {
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      const f = chip.dataset.filter;
      let shown = 0;
      cards.forEach((card) => {
        const ok = f === "all" || card.dataset.levels.split(" ").includes(f);
        card.classList.toggle("is-hidden", !ok);
        if (ok) shown++;
      });
      if (count) count.textContent = `${shown} programme${shown === 1 ? "" : "s"}`;
    }));
  }

  /* ---------- Tabs ---------- */
  $$("[data-tabs]").forEach((tabs) => {
    const buttons = $$('[role="tab"]', tabs);
    /* When the row is wider than the screen, fade the edge that has more tabs behind it */
    const edges = () => {
      tabs.classList.toggle("more-left", tabs.scrollLeft > 4);
      tabs.classList.toggle("more-right", tabs.scrollLeft + tabs.clientWidth < tabs.scrollWidth - 4);
    };
    tabs.addEventListener("scroll", edges, { passive: true });
    window.addEventListener("resize", edges);
    edges();
    /* On phones the tab row scrolls sideways: bring the chosen tab into view */
    const showTab = (btn) => {
      const left = btn.offsetLeft - tabs.offsetLeft, right = left + btn.offsetWidth;
      if (left < tabs.scrollLeft || right > tabs.scrollLeft + tabs.clientWidth) tabs.scrollLeft = Math.max(0, left - 16);
    };
    const select = (btn, focus) => {
      buttons.forEach((b) => {
        const on = b === btn;
        b.setAttribute("aria-selected", String(on));
        b.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(b.getAttribute("aria-controls"));
        if (panel) {
          panel.hidden = !on;
          if (!on) panel.querySelectorAll("video").forEach((v) => v.pause());
        }
      });
      if (focus) btn.focus();
      showTab(btn);
      if (history.replaceState) history.replaceState(null, "", "#" + btn.id.replace("tab-", ""));
    };
    buttons.forEach((b, i) => {
      b.addEventListener("click", () => select(b));
      b.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const n = buttons[(i + (e.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length];
          select(n, true);
        }
      });
    });
    let fromHash = buttons.find((b) => b.id === "tab-" + location.hash.slice(1));
    /* A link to something inside a tab (e.g. resources.html#a-day-in-sydney) opens that tab and scrolls to it */
    let target = null;
    if (!fromHash && location.hash.length > 1) {
      try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { target = null; }
      const panel = target && target.closest('[role="tabpanel"]');
      fromHash = panel ? buttons.find((b) => b.getAttribute("aria-controls") === panel.id) : null;
    }
    if (fromHash) {
      select(fromHash);
      if (target) {
        if (history.replaceState) history.replaceState(null, "", "#" + target.id);
        const go = () => target.scrollIntoView({ block: "start" });
        requestAnimationFrame(go);
        window.addEventListener("load", go);
      }
      /* Tab widths change once the fonts arrive, so check again after loading */
      window.addEventListener("load", () => showTab(fromHash));
    }
  });

  /* ---------- Lesson video: big play button, hidden once the video starts ---------- */
  $$(".video-feature").forEach((card) => {
    const v = $("video", card), btn = $(".video-feature__play", card);
    if (!v || !btn) return;
    btn.addEventListener("click", () => { v.play(); v.focus(); });
    v.addEventListener("play", () => card.classList.add("is-started"));
  });

  /* ---------- Flip cards ---------- */
  $$(".vocab-card").forEach((c) => c.addEventListener("click", () => {
    c.classList.toggle("is-flipped");
    c.setAttribute("aria-pressed", String(c.classList.contains("is-flipped")));
  }));

  /* ---------- Modal (resource reader) ---------- */
  const modal = $("#modal");
  if (modal) {
    const box = $(".modal-box", modal);
    const body = $("[data-modal-body]", modal);
    let lastFocus = null;
    const close = () => { modal.hidden = true; document.body.style.overflow = ""; lastFocus && lastFocus.focus(); };
    $$("[data-open]").forEach((btn) => btn.addEventListener("click", () => {
      const tpl = document.getElementById(btn.dataset.open);
      if (!tpl) return;
      lastFocus = btn;
      body.innerHTML = tpl.innerHTML;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      $(".modal-close", modal).focus();
    }));
    $(".modal-close", modal).addEventListener("click", close);
    modal.addEventListener("click", (e) => { if (!box.contains(e.target)) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) close(); });
  }

  /* ---------- Enquiry form ----------
     Works on GitHub Pages without a backend:
     - If the <form> has data-endpoint (e.g. a Formspree URL), it POSTs there.
     - Otherwise it opens the visitor's email app with the enquiry pre-filled. */
  const form = $("#enquiry-form");
  if (form) {
    const status = $(".form-status", form);
    const params = new URLSearchParams(location.search);
    if (params.get("programme")) {
      const sel = form.elements.programme;
      const val = params.get("programme");
      if (sel && Array.from(sel.options).some((o) => o.value === val)) sel.value = val;
    }
    /* From the level test: ?level=B1&message=... */
    const lvl = params.get("level");
    if (lvl && form.elements.level) {
      const band = /^A/.test(lvl) ? "Beginner" : /^B/.test(lvl) ? "Intermediate" : /^C/.test(lvl) ? "Advanced" : "";
      const opt = Array.from(form.elements.level.options).find((o) => band && o.text.startsWith(band));
      if (opt) form.elements.level.value = opt.value || opt.text;
    }
    if (params.get("message") && form.elements.message && !form.elements.message.value) {
      form.elements.message.value = params.get("message").slice(0, 600);
    }
    const rules = {
      name: (v) => v.trim().length >= 2 || "Please enter your full name.",
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Please enter a valid email address.",
      programme: (v) => !!v || "Please choose a programme or topic.",
      message: (v) => v.trim().length >= 10 || "Please tell us a little more (at least 10 characters).",
      consent: (_, el) => el.checked || "Please confirm we may contact you."
    };
    const check = (name) => {
      const el = form.elements[name];
      if (!el) return true;
      const res = rules[name](el.value, el);
      const field = el.closest(".field") || el.closest(".check");
      const err = field && $(".err", field);
      const ok = res === true;
      field && field.classList.toggle("has-error", !ok);
      el.setAttribute("aria-invalid", String(!ok));
      if (err) err.textContent = ok ? "" : res;
      return ok;
    };
    Object.keys(rules).forEach((n) => {
      const el = form.elements[n];
      el && el.addEventListener("blur", () => check(n));
      el && el.addEventListener("change", () => { if ((el.closest(".field") || el.closest(".check") || {}).classList?.contains("has-error")) check(n); });
    });
    const show = (cls, msg) => { status.hidden = false; status.className = "form-status " + cls; status.innerHTML = msg; };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (form.elements._gotcha && form.elements._gotcha.value) return; // bot trap
      const results = Object.keys(rules).map(check);
      if (results.includes(false)) {
        const firstBad = form.querySelector('[aria-invalid="true"]');
        firstBad && firstBad.focus();
        show("bad", "Please check the highlighted fields.");
        return;
      }
      const data = Object.fromEntries(new FormData(form).entries());
      delete data._gotcha;
      const endpoint = form.dataset.endpoint;
      const btn = form.querySelector('button[type="submit"]');
      if (endpoint) {
        btn.disabled = true;
        try {
          const r = await fetch(endpoint, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
          if (!r.ok) throw new Error(r.status);
          window.yorkTrack && window.yorkTrack("generate_lead", { method: "form", programme: data.programme });
          form.reset();
          show("ok", "<strong>Thank you.</strong> Your enquiry has been sent. Our team will reply within two working days.");
        } catch (err) {
          show("bad", `Sorry, we couldn't send your enquiry just now. Please email us at <a href="mailto:${window.YORK_SITE.email}">${window.YORK_SITE.email}</a>.`);
        } finally { btn.disabled = false; }
        return;
      }
      const subject = `Enquiry: ${data.programme} — ${data.name}`;
      const lines = [
        `Name: ${data.name}`, `Email: ${data.email}`,
        `Location: ${data.location || "-"}`, `Programme / topic: ${data.programme}`,
        `Current level: ${data.level || "Not sure"}`, `Preferred contact: ${data.contact_pref || "Email"}`, "", data.message
      ];
      const mailto = `mailto:${window.YORK_SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
      window.yorkTrack && window.yorkTrack("generate_lead", { method: "email_app", programme: data.programme });
      window.location.href = mailto;
      show("ok", `<strong>Almost done.</strong> Your email app should open with your enquiry ready to send. If it doesn't, email us at <a href="mailto:${window.YORK_SITE.email}">${window.YORK_SITE.email}</a>.`);
    });
  }

  /* ---------- Student reviews: the spacecraft ----------
     Each review arrives as a transmission: the student's alien flies in
     in their saucer, the name decodes and the message scans onto the
     ship's screen. ◀ ▶ (or the arrow keys) move between transmissions,
     🚀 Warp jumps to a random one through hyperspace. Built from the
     review cards, which stay as the plain list ("Read all as a list"). */
  const wall = document.querySelector(".review-wall");
  const more = wall && wall.querySelector(".review-more");
  const ship = wall && wall.querySelector("[data-ship]");
  const total = wall ? wall.querySelectorAll(".review-card").length : 0;
  if (more) more.addEventListener("click", () => {
    if (!ship) {   // no spacecraft: the old "show all" behaviour
      wall.classList.add("is-open"); more.setAttribute("aria-expanded", "true"); return;
    }
    const open = !wall.classList.contains("is-open");
    wall.classList.toggle("is-open", open);
    more.setAttribute("aria-expanded", String(open));
    more.textContent = open ? "Hide the list" : `Read all ${total} reviews as a list`;
  });
  if (ship) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const T = [...wall.querySelectorAll(".review-card")].map((c) => ({
      name: c.querySelector("figcaption strong").textContent,
      course: (c.querySelector("figcaption small") || {}).textContent || "",
      html: c.querySelector("blockquote").innerHTML,
      translated: !!c.querySelector(".review-card__tag"),
      proof: (c.querySelector(".review-proof code") || {}).textContent || "",
      color: c.style.getPropertyValue("--c") || "var(--red)",
      avatar: c.querySelector(".review-card__avatar").innerHTML,
    }));
    wall.classList.add("has-ship");
    more.textContent = `Read all ${total} reviews as a list`;
    ship.innerHTML = `
      <div class="ship-window">
        <canvas class="ship-stars" aria-hidden="true"></canvas>
        <div class="ship-planet" aria-hidden="true"></div>
        <div class="ship-ufo" aria-hidden="true">
          <div class="ship-dome"><span class="ship-pilot"></span></div>
          <svg class="ship-saucer" viewBox="0 0 160 52"><ellipse cx="80" cy="22" rx="78" ry="20" fill="#C9D3E0"/><ellipse cx="80" cy="18" rx="78" ry="14" fill="#E9EEF4"/><ellipse cx="80" cy="32" rx="44" ry="9" fill="#8FA3BF"/>
            <g class="ship-lights"><circle cx="22" cy="24" r="4.5" fill="#FFC845"/><circle cx="50" cy="29" r="4.5" fill="#FF5D73"/><circle cx="80" cy="31" r="4.5" fill="#7FE3C4"/><circle cx="110" cy="29" r="4.5" fill="#3D8BFF"/><circle cx="138" cy="24" r="4.5" fill="#FFC845"/></g></svg>
          <div class="ship-beam"></div>
        </div>
        <div class="ship-hud" aria-hidden="true"><span class="ship-rec">● LIVE</span><span class="ship-coords"></span></div>
      </div>
      <div class="ship-console">
        <div class="ship-screen" tabindex="0" aria-live="polite" aria-label="Student review">
          <p class="ship-label"><span class="ship-signal" aria-hidden="true"><i></i><i></i><i></i><i></i></span> Incoming transmission <span class="ship-num"></span></p>
          <p class="ship-from"><span class="ship-from-av" aria-hidden="true"></span><span><strong class="ship-name"></strong><small class="ship-course"></small></span></p>
          <blockquote class="ship-text"></blockquote>
          <p class="ship-foot"><span class="ship-proof"></span><span class="review-card__tag ship-tag" hidden>Translated from Burmese</span></p>
        </div>
        <div class="ship-controls">
          <button class="ship-btn" type="button" data-go="-1" aria-label="Previous review">◀</button>
          <button class="ship-btn ship-warp" type="button" data-go="warp">🚀 Warp</button>
          <button class="ship-btn" type="button" data-go="1" aria-label="Next review">▶</button>
        </div>
        <div class="ship-crew" aria-label="Choose a student">${T.map((t, i) => `<button class="ship-crew-btn" type="button" data-i="${i}" style="--c:${t.color}" aria-label="Read ${t.name}'s review${T.filter((x) => x.name === t.name).length > 1 ? ` (${T.slice(0, i + 1).filter((x) => x.name === t.name).length})` : ""}">${t.avatar}</button>`).join("")}</div>
      </div>`;
    ship.hidden = false;
    const $ = (s) => ship.querySelector(s);
    const crew = [...ship.querySelectorAll(".ship-crew-btn")];
    const ufo = $(".ship-ufo"), screen = $(".ship-screen");

    /* starfield on a canvas, with a hyperspace warp */
    const cv = $(".ship-stars"), cx = cv.getContext("2d");
    let W = 0, H = 0, stars = [], speed = 0.6, target = 0.6, raf = 0, visible = true;
    function size() {
      const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.width = Math.round(r.width * dpr); H = cv.height = Math.round(r.height * dpr);
      stars = Array.from({ length: Math.round(W * H / 2600) }, () => ({ x: (Math.random() - .5) * W, y: (Math.random() - .5) * H, z: Math.random() * W }));
      if (reduce) draw();
    }
    function draw() {
      speed += (target - speed) * 0.08;
      cx.fillStyle = speed > 3 ? "rgba(4,16,39,.35)" : "#041027"; cx.fillRect(0, 0, W, H);
      for (const s of stars) {
        const pz = s.z; s.z -= speed * (W / 400);
        if (s.z < 1) { s.x = (Math.random() - .5) * W; s.y = (Math.random() - .5) * H; s.z = W; continue; }
        const k = W / 2 / s.z, x = W / 2 + s.x * k, y = H / 2 + s.y * k;
        const pk = W / 2 / pz, px = W / 2 + s.x * pk, py = H / 2 + s.y * pk;
        const b = Math.min(1, 1.4 - s.z / W);
        cx.strokeStyle = `rgba(207,224,255,${b})`; cx.lineWidth = Math.max(1, 2.2 * (1 - s.z / W));
        cx.beginPath(); cx.moveTo(px, py); cx.lineTo(x + (speed < 1.5 ? 0.6 : 0), y); cx.stroke();
      }
      if (!reduce && visible) raf = requestAnimationFrame(draw);
    }
    size(); window.addEventListener("resize", size);
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => {
      visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible && !reduce) raf = requestAnimationFrame(draw);
    }).observe(ship);
    else if (!reduce) raf = requestAnimationFrame(draw);

    /* the name decodes from alien symbols */
    const GLYPHS = "⌖⟁⋔⍜⎔⏃⟟⋉⍀⌰☍⏚△◇";
    let decodeT = 0;
    function decode(el, text) {
      clearInterval(decodeT);
      if (reduce) { el.textContent = text; return; }
      let n = 0;
      decodeT = setInterval(() => {
        n += 0.5;
        el.textContent = [...text].map((ch, i) => (i < n ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join("");
        if (n >= text.length) clearInterval(decodeT);
      }, 40);
    }

    let cur = -1;
    function show(i) {
      cur = (i + T.length) % T.length;
      const t = T[cur];
      ship.style.setProperty("--c", t.color);
      $(".ship-num").textContent = `${String(cur + 1).padStart(2, "0")} / ${T.length}`;
      $(".ship-pilot").innerHTML = t.avatar; $(".ship-from-av").innerHTML = t.avatar;
      decode($(".ship-name"), t.name);
      $(".ship-course").textContent = t.course;
      $(".ship-text").innerHTML = t.html;
      $(".ship-proof").innerHTML = t.proof ? `<span aria-hidden="true">🛰️</span> Signal verified · Proof ID <code>${t.proof}</code>` : "";
      $(".ship-tag").hidden = !t.translated;
      $(".ship-coords").textContent = `SECTOR ${String.fromCharCode(65 + (cur % 26))}-${(cur * 37 + 11) % 97}`;
      crew.forEach((b, k) => { const on = k === cur; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", String(on)); });
      [ufo, screen].forEach((el) => { el.classList.remove("is-in"); void el.offsetWidth; el.classList.add("is-in"); });
      /* slide only the row of avatars: scrollIntoView would move the whole page down to the reviews on load */
      const on = crew[cur], row = on && on.closest(".ship-crew");
      if (row) {
        const a = on.getBoundingClientRect(), b = row.getBoundingClientRect();
        row.scrollTo({ left: row.scrollLeft + a.left - b.left - (b.width - a.width) / 2, behavior: reduce ? "auto" : "smooth" });
      }
    }
    function warp(to) {
      if (reduce) { show(to); return; }
      target = 45; ship.classList.add("is-warping");
      setTimeout(() => { target = 0.6; ship.classList.remove("is-warping"); show(to); }, 650);
    }
    ship.querySelector(".ship-controls").addEventListener("click", (e) => {
      const b = e.target.closest("[data-go]"); if (!b) return;
      if (b.dataset.go === "warp") { let r; do { r = Math.floor(Math.random() * T.length); } while (r === cur && T.length > 1); warp(r); }
      else show(cur + +b.dataset.go);
    });
    crew.forEach((b) => b.addEventListener("click", () => warp(+b.dataset.i)));
    ship.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); show(cur + (e.key === "ArrowRight" ? 1 : -1)); }
    });
    // swipe on the screen to move between transmissions
    let sx = null;
    screen.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
    screen.addEventListener("touchend", (e) => {
      if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
    });
    show(0);
  }

  /* ---------- Likes and comments on student reviews ----------
     Saved in Supabase (see supabase/review-comments-and-likes.sql).
     Switched on by SITE.reviewsDb in js/components.js; hidden while it is empty.
     Each browser gets a random device code so it can like a review once. */
  (function () {
    const db = (window.YORK_SITE || {}).reviewsDb || {};
    const cards = document.querySelectorAll(".review-card[data-review]");
    if (!cards.length) return;
    window.YorkReviews = { start };
    if (db.url && db.key) start(db);

    function start(cfg) {
      const store = {
        get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
        set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
      };
      let device = store.get("york-device", null);
      if (!device) {
        device = window.crypto && crypto.randomUUID ? crypto.randomUUID()
          : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (c ^ Math.random() * 16 >> c / 4).toString(16));
        store.set("york-device", device);
      }
      const liked = new Set(store.get("york-liked", []));
      const rpc = (fn, body) => fetch(`${cfg.url.replace(/\/$/, "")}/rest/v1/rpc/${fn}`, {
        method: "POST",
        headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, "Content-Type": "application/json" },
        body: JSON.stringify(body || {}),
      }).then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.message || "Something went wrong.");
        return data;
      });
      const ago = (iso) => {
        const s = (Date.now() - new Date(iso)) / 1000, rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
        for (const [u, n] of [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]])
          if (s >= n) return rtf.format(-Math.floor(s / n), u);
        return "just now";
      };
      const CARD = {};
      cards.forEach((card) => {
        const id = card.dataset.review, name = card.querySelector("figcaption strong").textContent;
        const bar = document.createElement("div");
        bar.className = "review-actions";
        bar.innerHTML = `
          <button class="ra-like" type="button" aria-pressed="false"><span class="ra-heart" aria-hidden="true"></span><span class="ra-n">0</span><span class="sr-only"> likes. Like ${name}'s review</span></button>
          <button class="ra-com" type="button" aria-expanded="false" aria-controls="rc-${id}"><span aria-hidden="true">💬</span> <span class="ra-n">0</span> <span class="ra-label">comments</span></button>`;
        const box = document.createElement("div");
        box.className = "review-comments"; box.id = `rc-${id}`; box.hidden = true;
        box.innerHTML = `
          <ul class="rc-list"></ul>
          <p class="rc-empty">No comments yet. Say something kind to ${name}!</p>
          <form class="rc-form" novalidate>
            <label class="sr-only" for="rcn-${id}">Your nickname</label>
            <input id="rcn-${id}" name="name" maxlength="30" autocomplete="nickname" placeholder="Your nickname" required>
            <label class="sr-only" for="rcb-${id}">Your comment</label>
            <textarea id="rcb-${id}" name="body" maxlength="500" rows="2" placeholder="Write a kind comment…" required></textarea>
            <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
            <div class="rc-row"><small>Comments are public. Please don't share personal details.</small><button class="btn rc-post" type="submit">Post</button></div>
            <p class="rc-status" role="status" aria-live="polite"></p>
          </form>`;
        card.append(bar, box);
        const nameIn = box.querySelector("[name=name]");
        nameIn.value = store.get("york-comment-name", "");
        CARD[id] = { card, bar, box, list: box.querySelector(".rc-list"), likes: 0, comments: [] };

        const likeBtn = bar.querySelector(".ra-like");
        likeBtn.addEventListener("click", async () => {
          const c = CARD[id], was = liked.has(id);
          setLike(id, !was, c.likes + (was ? -1 : 1));
          likeBtn.classList.remove("is-pop"); void likeBtn.offsetWidth; if (!was) likeBtn.classList.add("is-pop");
          try {
            const r = await rpc("toggle_review_like", { p_review: id, p_device: device });
            setLike(id, r.liked, r.count);
          } catch (e) { setLike(id, was, c.likes + (was ? 1 : -1)); }
        });
        const comBtn = bar.querySelector(".ra-com");
        comBtn.addEventListener("click", () => {
          const open = box.hidden;
          box.hidden = !open; comBtn.setAttribute("aria-expanded", String(open));
          if (open && !nameIn.value) nameIn.focus(); else if (open) box.querySelector("textarea").focus();
        });
        box.querySelector(".rc-form").addEventListener("submit", async (e) => {
          e.preventDefault();
          const f = e.currentTarget, st = f.querySelector(".rc-status"), btn = f.querySelector(".rc-post");
          if (f.website.value) return;                                  // bots fill the hidden box
          const n = f.name.value.trim(), b = f.body.value.trim();
          if (!n || !b) { st.textContent = "Please add your nickname and a comment."; st.className = "rc-status is-bad"; return; }
          btn.disabled = true; st.textContent = "Posting…"; st.className = "rc-status";
          try {
            const row = await rpc("add_review_comment", { p_review: id, p_name: n, p_body: b, p_device: device });
            store.set("york-comment-name", n);
            CARD[id].comments.push(row); renderComments(id);
            f.body.value = ""; st.textContent = "Thank you! Your comment is posted."; st.className = "rc-status is-ok";
          } catch (err) {
            st.textContent = /wait/i.test(err.message) ? err.message : "Sorry, your comment couldn't be posted. Please try again.";
            st.className = "rc-status is-bad";
          }
          btn.disabled = false;
        });
      });

      function setLike(id, on, count) {
        const c = CARD[id]; c.likes = Math.max(0, count);
        on ? liked.add(id) : liked.delete(id); store.set("york-liked", [...liked]);
        const b = c.bar.querySelector(".ra-like");
        b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", String(on));
        b.querySelector(".ra-n").textContent = c.likes;
      }
      function renderComments(id) {
        const c = CARD[id];
        c.list.innerHTML = "";
        c.comments.forEach((row) => {
          const li = document.createElement("li");
          const av = document.createElement("span"); av.className = "rc-av"; av.textContent = (row.name || "?").trim().charAt(0).toUpperCase(); av.setAttribute("aria-hidden", "true");
          const wrap = document.createElement("div");
          const head = document.createElement("p"); head.className = "rc-head";
          const who = document.createElement("strong"); who.textContent = row.name;
          const when = document.createElement("time"); when.dateTime = row.created_at; when.textContent = ago(row.created_at);
          head.append(who, " · ", when);
          const body = document.createElement("p"); body.className = "rc-body"; body.textContent = row.body;
          wrap.append(head, body); li.append(av, wrap); c.list.append(li);
        });
        c.box.querySelector(".rc-empty").hidden = c.comments.length > 0;
        c.bar.querySelector(".ra-com .ra-n").textContent = c.comments.length;
        c.bar.querySelector(".ra-label").textContent = c.comments.length === 1 ? "comment" : "comments";
      }

      document.documentElement.classList.add("has-review-db");
      Object.keys(CARD).forEach((id) => { setLike(id, liked.has(id), 0); renderComments(id); });
      const load = () => rpc("review_feed").then((feed) => {
        Object.values(CARD).forEach((c) => { c.comments = []; });
        (feed.comments || []).forEach((row) => { if (CARD[row.review_id]) CARD[row.review_id].comments.push(row); });
        Object.keys(CARD).forEach((id) => { setLike(id, liked.has(id), (feed.likes || {})[id] || 0); renderComments(id); });
      }).catch(() => document.documentElement.classList.remove("has-review-db"));
      const wall = document.querySelector(".review-wall");
      if ("IntersectionObserver" in window && wall) {
        const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: "400px" });
        io.observe(wall);
      } else load();
    }
  })();

  /* A Proof ID opens "How we check reviews" */
  document.querySelectorAll('a[href="#review-check"]').forEach((a) => a.addEventListener("click", () => {
    const d = document.getElementById("review-check");
    if (d) d.open = true;
  }));

  /* ---------- Check a review proof (Help Centre #check-proof) ----------
     Works out the SHA-256 fingerprint of a chosen file inside the browser
     (nothing is uploaded) and looks it up in review-proofs.json. */
  document.querySelectorAll("[data-proof-check]").forEach((box) => {
    const input = box.querySelector("input[type=file]"), drop = box.querySelector(".proof-drop"), out = box.querySelector(".proof-result");
    let record = null;
    // review-proofs.json is timestamped, so its ids stay as they are; this turns each id into the student's real name
    const NAMES = {
      "zyrra": "Dabria", "kepler-x": "Kant KawHaling", "lumora-1": "Lin Phyu Phyu Thaw (1)", "lumora-2": "Lin Phyu Phyu Thaw (2)",
      "dazzra": "Nang Thandar Linn", "nebbix": "Eaindra", "aelyx": "Ei KhaingAmt", "kryx": "Estella Emma", "vexalia": "Zun Phyu Phyo",
      "quorra": "Kavita", "orrin-7": "Myint Myat Hmuu Thar", "pixxel": "Ngwe Yu May", "lyxi": "Su Lei Lei Naing",
      "thraxon": "Htoo Myat Naung", "solara": "Nan Nan", "jovrin": "Lai Ým Oo", "zorvak": "Bhone Pyae Naing"
    };
    const nice = (id) => NAMES[id] || id;
    async function check(file) {
      if (!file) return;
      out.className = "proof-result is-busy"; out.innerHTML = `<span class="proof-spin" aria-hidden="true"></span> Scanning ${file.name}…`;
      try {
        if (!window.crypto || !crypto.subtle) throw new Error("This browser can't make fingerprints. Please try Chrome, Safari or Edge.");
        const [buf, rec] = await Promise.all([file.arrayBuffer(), record || fetch("review-proofs.json", { cache: "no-cache" }).then((r) => r.json())]);
        record = rec;
        const hex = [...new Uint8Array(await crypto.subtle.digest("SHA-256", buf))].map((b) => b.toString(16).padStart(2, "0")).join("");
        const hits = rec.reviews.filter((r) => r.sha256 === hex);
        await new Promise((r) => setTimeout(r, 700));   // a moment for the scan animation
        if (hits.length) {
          out.className = "proof-result is-ok";
          out.innerHTML = `<span class="proof-seal" aria-hidden="true">✓</span><div><strong>It's a match! 🎉</strong> This is the original of ${hits.map((h) => `<b>${nice(h.id)}</b>'s review`).join(" and ")}.<small>Proof ID ${hits[0].proof_id.replace(/(.{4})(?=.)/g, "$1 ")} · ${hits[0].source} · checked ${hits[0].checked}</small><code>${hex}</code></div>`;
        } else {
          out.className = "proof-result is-bad";
          out.innerHTML = `<span class="proof-seal" aria-hidden="true">✕</span><div><strong>No match, sorry.</strong> This file isn't one of our originals. Please use the exact file we sent you: re-saving, cropping or sending a picture through Messenger changes its fingerprint.<code>${hex}</code></div>`;
        }
      } catch (e) {
        out.className = "proof-result is-bad";
        out.textContent = e.message || "Sorry, something went wrong. Please try again.";
      }
    }
    input.addEventListener("change", () => check(input.files[0]));
    ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("is-over"); }));
    ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("is-over"); }));
    drop.addEventListener("drop", (e) => check(e.dataTransfer.files[0]));
  });
})();
