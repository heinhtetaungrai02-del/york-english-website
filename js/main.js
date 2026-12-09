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
      const today = new Date().toISOString().slice(0, 10);
      if (!d.days.includes(today)) d.days.push(today);
      d.log.unshift({ cat: entry.cat, label: entry.label, correct: entry.correct, total: entry.total, points: entry.points, at: Date.now() });
      d.log = d.log.slice(0, 20);
      Progress.save(d);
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
    const fromHash = buttons.find((b) => b.id === "tab-" + location.hash.slice(1));
    if (fromHash) {
      select(fromHash);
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

  /* ---------- Student reviews: the review galaxy ----------
     The aliens orbit a planet. Tap one to read their review, use the
     arrows (or ← →), or let it play by itself. Built from the review
     cards in the page, which stay as the plain list ("Read all as a list"). */
  const wall = document.querySelector(".review-wall");
  const more = wall && wall.querySelector(".review-more");
  if (more) more.addEventListener("click", () => {
    const open = !wall.classList.contains("is-open");
    wall.classList.toggle("is-open", open);
    more.setAttribute("aria-expanded", String(open));
    more.textContent = open ? "Hide the list" : `Read all ${wall.querySelectorAll(".review-card").length} reviews as a list`;
  });
  const gx = wall && wall.querySelector("[data-galaxy]");
  if (gx) {
    const people = [];
    wall.querySelectorAll(".review-card").forEach((card) => {
      const name = card.querySelector("figcaption strong").textContent;
      const course = card.querySelector("figcaption small");
      const r = { html: card.querySelector("blockquote").innerHTML, translated: !!card.querySelector(".review-card__tag") };
      let p = people.find((x) => x.name === name);
      if (!p) {
        p = { name, course: course ? course.textContent : "", color: card.style.getPropertyValue("--c"),
              avatar: card.querySelector(".review-card__avatar").innerHTML, reviews: [] };
        people.push(p);
      }
      p.reviews.push(r);
    });
    const inner = people.slice(0, 7), outer = people.slice(7);
    const orbit = (list, cls) => `<div class="galaxy-ring ${cls}">${list.map((p, i) => {
      const n = people.indexOf(p);
      return `<button class="galaxy-alien" type="button" data-i="${n}" style="--a:${(360 / list.length) * i}deg;--c:${p.color}" aria-label="Read ${p.name}'s review"><span>${p.avatar}</span></button>`;
    }).join("")}</div>`;
    gx.innerHTML = `
      <div class="galaxy-stage">
        <div class="galaxy-planet" aria-hidden="true"><b>${people.length}</b><small>happy<br>learners</small></div>
        ${orbit(inner, "ring-1")}${orbit(outer, "ring-2")}
      </div>
      <div class="galaxy-card" aria-live="polite">
        <div class="galaxy-card__top">
          <span class="galaxy-card__avatar" aria-hidden="true"></span>
          <span><strong class="galaxy-card__name"></strong><small class="galaxy-card__course"></small></span>
          <span class="galaxy-card__count"></span>
        </div>
        <blockquote class="galaxy-card__text"></blockquote>
        <div class="galaxy-card__foot">
          <span class="review-card__tag galaxy-card__tag" hidden>Translated from Burmese</span>
          <span class="galaxy-card__other" hidden></span>
          <div class="galaxy-card__btns">
            <button class="galaxy-love" type="button" aria-label="Send love to this review">❤️</button>
            <button class="galaxy-nav" type="button" data-step="-1" aria-label="Previous review">←</button>
            <button class="galaxy-nav" type="button" data-step="1" aria-label="Next review">→</button>
          </div>
        </div>
        <div class="galaxy-timer" aria-hidden="true"><i></i></div>
      </div>`;
    gx.hidden = false;
    const card = gx.querySelector(".galaxy-card");
    const $c = (s) => card.querySelector(s);
    const aliens = [...gx.querySelectorAll(".galaxy-alien")];
    let cur = 0, part = 0, timer = 0, auto = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function show(i, j = 0, user = false) {
      cur = (i + people.length) % people.length; part = j;
      const p = people[cur], r = p.reviews[part];
      card.classList.remove("is-in"); void card.offsetWidth; card.classList.add("is-in");
      card.style.setProperty("--c", p.color);
      $c(".galaxy-card__avatar").innerHTML = p.avatar;
      $c(".galaxy-card__name").textContent = p.name;
      $c(".galaxy-card__course").textContent = p.course;
      $c(".galaxy-card__count").textContent = `${cur + 1} / ${people.length}`;
      $c(".galaxy-card__text").innerHTML = r.html;
      $c(".galaxy-card__tag").hidden = !r.translated;
      const other = $c(".galaxy-card__other");
      other.hidden = p.reviews.length < 2;
      if (p.reviews.length > 1) other.innerHTML = `<button type="button">Read ${p.name}'s other review</button>`;
      aliens.forEach((a) => { const on = +a.dataset.i === cur; a.classList.toggle("is-on", on); a.setAttribute("aria-pressed", String(on)); });
      if (user) stopAuto();
      else restartTimer();
    }
    function restartTimer() {
      clearTimeout(timer);
      const bar = $c(".galaxy-timer");
      bar.classList.remove("is-running"); void bar.offsetWidth;
      if (!auto) return;
      bar.classList.add("is-running");
      timer = setTimeout(() => show(cur + 1), 9000);
    }
    function stopAuto() { auto = false; clearTimeout(timer); $c(".galaxy-timer").classList.remove("is-running"); gx.classList.add("is-manual"); }
    aliens.forEach((a) => a.addEventListener("click", () => {
      show(+a.dataset.i, 0, true);
      // on phones the card sits under the galaxy: bring it into view
      const r = card.getBoundingClientRect();
      if (r.top > window.innerHeight - 120) card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }));
    card.addEventListener("click", (e) => {
      const nav = e.target.closest(".galaxy-nav");
      if (nav) show(cur + +nav.dataset.step, 0, true);
      if (e.target.closest(".galaxy-card__other button")) show(cur, (part + 1) % people[cur].reviews.length, true);
      const love = e.target.closest(".galaxy-love");
      if (love) {
        love.classList.remove("is-pop"); void love.offsetWidth; love.classList.add("is-pop");
        for (let k = 0; k < 7; k++) {
          const h = document.createElement("span");
          h.className = "galaxy-heart"; h.textContent = ["❤️", "💕", "💖", "✨"][k % 4];
          h.style.setProperty("--x", `${(Math.random() - 0.5) * 120}px`);
          h.style.setProperty("--d", `${k * 0.05}s`);
          love.appendChild(h);
          setTimeout(() => h.remove(), 1400);
        }
      }
    });
    gx.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); show(cur + (e.key === "ArrowRight" ? 1 : -1), 0, true); }
    });
    // pause while the visitor hovers or the galaxy is off screen
    gx.addEventListener("mouseenter", () => { clearTimeout(timer); $c(".galaxy-timer").classList.add("is-paused"); });
    gx.addEventListener("mouseleave", () => { $c(".galaxy-timer").classList.remove("is-paused"); if (auto) restartTimer(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => {
        gx.classList.toggle("is-off", !en.isIntersecting);
        if (!en.isIntersecting) clearTimeout(timer); else if (auto) restartTimer();
      }).observe(gx);
    }
    show(0);
  }
})();
