/* =========================================================
   YORK ENGLISH — Shared components (header, menu, footer, CTA)
   Edit navigation and contact details here once; every page
   picks them up. Pages mark themselves with <body data-page="...">.
   ========================================================= */
(function () {
  const SITE = {
    /* Google Analytics 4 Measurement ID, e.g. "G-ABC123XYZ".
       Leave empty to switch Analytics (and the cookie banner) off. */
    analyticsId: "G-88K71BW966",
    /* Christmas theme: "auto" = on from 1 December to 6 January,
       true = always on, false = always off. */
    christmas: false,
    email: "nest@yorkedu.study",
    /* Newsletter sign-up box in the footer. Sign-ups are posted to this
       Formspree form and arrive in your inbox with the subject
       "Newsletter sign-up". Leave empty to hide the box. */
    newsletter: "https://formspree.io/f/mqpqrnrn",
    /* Likes and comments on student reviews (Supabase). Paste your project's
       URL and "anon public" key here to switch them on; leave empty to hide them.
       Set up the database first with supabase/review-comments-and-likes.sql. */
    reviewsDb: { url: "", key: "" },
    /* Teacher portal (teachers.html): Supabase project URL and "anon public" key.
       Leave empty to use reviewsDb above (one project can hold both).
       Set up the database first with supabase/teacher-portal.sql. */
    teacherPortal: { url: "https://rtxpdgqqhhicylzfoisu.supabase.co", key: "sb_publishable_LhlB23rLkS6UaKdmiZZdqQ_qPk1mWZ8" },
    nav: [
      { id: "home", label: "Home", href: "/" },
      { id: "about", label: "About Us", href: "about" },
      { id: "programmes", label: "Programmes", href: "programmes" },
      { id: "learning", label: "Learning", href: "learning" },
      { id: "games", label: "Games", href: "games" },
      { id: "resources", label: "Resources", href: "resources" },
      { id: "announcements", label: "Announcements", short: "News", href: "announcements" },
      { id: "progress", label: "My Progress", href: "progress" },
      { id: "contact", label: "Contact", href: "contact" }
    ]
  };
  window.YORK_SITE = SITE;

  const page = document.body.dataset.page || "";

  /* Clean addresses: show yorkedu.study/about, not /about.html, even when someone
     opens an old link. Only the address bar changes; the page doesn't reload. */
  const tidyPath = location.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
  if (tidyPath !== location.pathname && /^https?:$/.test(location.protocol)) {
    history.replaceState(history.state, "", tidyPath + location.search + location.hash);
  }

  /* Teacher invitation and password-reset emails may open any page with the
     sign-in in the address (#access_token=…); send them on to the teacher portal. */
  if (page !== "teachers" && /(^#|&)(access_token|error_code)=/.test(location.hash)) {
    location.replace("teachers" + location.hash);
    return;
  }

  const SECTION = { whiteboard: "games", play: "games", library: "learning" }; /* sub-pages light up their menu item */
  const cur = (id) => (id === (SECTION[page] || page) ? ' aria-current="page"' : "");
  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  window.YORK_ARROW = arrow;

  /* Header */
  const header = document.getElementById("site-header");

  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="wrap">
        <a class="brand" href="/" aria-label="York English — home">
          <img src="assets/img/logo.svg" alt="York English" width="184" height="92">
        </a>
        <nav class="nav" aria-label="Main">
          ${SITE.nav.map((n) => `<a href="${n.href}"${cur(n.id)}>${n.short || n.label}</a>`).join("")}
        </nav>
        <div class="header-actions">
          <button class="search-btn" type="button" data-search-open aria-label="Search the website" title="Search (/)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button>
          <div class="login-menu">
            <button class="search-btn teacher-btn${page === "student" || page === "teachers" ? " is-current" : ""}" type="button" aria-expanded="false" aria-controls="login-pop" aria-label="Log in: students and teachers" title="Log in" data-login-btn><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg></button>
            <div class="login-pop" id="login-pop" hidden>
              <p class="login-pop__title">Log in</p>
              <a href="student"${cur("student")}><span class="login-pop__icon" aria-hidden="true">🎓</span><span><b>Student login</b><small>Next class, Join class, homework, reports</small></span></a>
              <a href="teachers"${cur("teachers")}><span class="login-pop__icon" aria-hidden="true">🦁</span><span><b>Teacher login</b><small>Classes, attendance, marks, school office</small></span></a>
            </div>
          </div>
          <a class="btn header-cta" href="contact#enquire">Enquire ${arrow}</a>
          <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu"><span></span></button>
        </div>
      </div>`;

    const mm = document.createElement("div");
    mm.className = "mobile-menu";
    mm.id = "mobile-menu";
    mm.setAttribute("aria-label", "Mobile navigation");
    mm.innerHTML = `
      <img class="mm-lion" src="assets/img/lion-white.svg" alt="">
      ${SITE.nav.map((n, i) => `<a class="mm-link" href="${n.href}"${cur(n.id)} style="transition-delay:${0.05 + i * 0.04}s">${n.label}</a>`).join("")}
      <div class="mm-foot">
        <a class="mm-app" href="app"><img src="assets/img/icon-192.png" alt="" width="22" height="22"> Get the app</a>
        <a class="mm-today" href="today"><span aria-hidden="true">🔥</span> Today's lesson</a>
        <a href="help"${cur("help")}>Help Centre</a>
        <a href="student"${cur("student")}>Student login</a>
        <a href="teachers"${cur("teachers")}>Teacher login</a>
        <a href="mailto:${SITE.email}">${SITE.email}</a>
      </div>`;
    header.after(mm);

    /* The person button opens a small "Log in" menu: Student login or Teacher login. */
    const loginBtn = header.querySelector("[data-login-btn]"), loginPop = header.querySelector("#login-pop");
    const setLogin = (open, focusBack) => {
      loginPop.hidden = !open;
      loginBtn.setAttribute("aria-expanded", String(open));
      if (open) loginPop.querySelector("a").focus();
      else if (focusBack) loginBtn.focus();
    };
    loginBtn.addEventListener("click", () => setLogin(loginPop.hidden));
    document.addEventListener("click", (e) => { if (!loginPop.hidden && !e.target.closest(".login-menu")) setLogin(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !loginPop.hidden) setLogin(false, true); });
    loginPop.addEventListener("focusout", (e) => { if (!loginPop.hidden && !e.currentTarget.closest(".login-menu").contains(e.relatedTarget)) setLogin(false); });
  }

  /* Knitted supporters' scarf, shown just above every enquiry band */
  const scarf = () => {
    const unit = '<span>YORK</span><img src="assets/img/lion-white.svg" alt=""><span class="r">ENGLISH</span><i></i><span>LION POWER</span><i></i><span class="r">COME ON YORK!</span><i></i>';
    return `<div class="scarf" aria-hidden="true"><div class="scarf-knit">${unit.repeat(6)}</div></div>`;
  };

  /* Enquiry CTA band (pages include <section data-cta></section>) */
  document.querySelectorAll("[data-cta]").forEach((el) => {
    el.insertAdjacentHTML("beforebegin", scarf());
    const title = el.dataset.title || 'Start your<br>English journey.';
    el.className = "section cta";
    el.innerHTML = `
      <img class="lion-mark" src="assets/img/lion-white.svg" alt="" aria-hidden="true">
      <div class="wrap cta-inner">
        <div class="reveal">
          <p class="eyebrow">Join the pride</p>
          <h2 class="display display--md">${title}</h2>
          <p class="mt-2">Tell us about your goals and current level. Our team will recommend the right programme and next steps.</p>
          <div class="btn-row mt-2">
            <a class="btn btn--white" href="contact#enquire">Send an enquiry ${arrow}</a>
            <a class="btn btn--ghost-light" href="programmes">View programmes</a>
          </div>
        </div>
        <div class="cta-contacts reveal" style="--d:.15s">
          <a href="mailto:${SITE.email}"><small>Email</small>${SITE.email}</a>
        </div>
      </div>`;
  });

  /* Footer */
  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    const year = new Date().getFullYear();
    footer.innerHTML = `
      <img class="lion-mark" src="assets/img/lion-white.svg" alt="" aria-hidden="true">
      <div class="wrap">
        ${SITE.newsletter ? `
        <form class="foot-news" id="newsletter-form" data-endpoint="${SITE.newsletter}" novalidate>
          <div class="foot-news__text">
            <h3 id="news-title">Get York English news</h3>
            <p>New lessons, podcast episodes and intake dates, sent to your inbox. Unsubscribe any time.</p>
          </div>
          <div class="foot-news__form">
            <label class="sr-only" for="news-email">Your email address</label>
            <input id="news-email" type="email" name="email" placeholder="Your email address" autocomplete="email" required aria-describedby="news-note news-status">
            <input type="hidden" name="_subject" value="Newsletter sign-up">
            <input type="hidden" name="form" value="Newsletter">
            <button class="btn" type="submit">Subscribe</button>
          </div>
          <p class="foot-news__status" id="news-status" role="status" aria-live="polite"></p>
          <p class="foot-news__note" id="news-note">By subscribing you agree to receive emails from YORK ENGLISH. See our <a href="privacy#newsletter">privacy policy</a>.</p>
        </form>` : ""}
        <div class="foot-grid">
          <div class="foot-brand">
            <img src="assets/img/logo-white.svg" alt="York English" width="128" height="64">
            <div>
              <p class="foot-slogan">Connect with the world.<br><span>Grow beyond borders.</span></p>
              <p class="foot-roar">Lion power. Every learner, every day.</p>
            </div>
          </div>
          ${[
            ["Explore", [["/", "Home"], ["about", "About Us"], ["programmes", "Programmes"], ["instructors", "Our instructors"], ["level-test", "Free level test"]]],
            ["Learn", [["today", "Today's lesson"], ["learning", "Learning"], ["library", "York Library"], ["games", "York Games"], ["resources", "Resources"], ["resources#podcast", "Podcast: The York Lounge"], ["progress", "My Progress"], ["app", "Get the app"]]],
            ["Help", [["announcements", "Announcements"], ["faq", "FAQ"], ["help", "Help Centre"], ["safety", "Student safety"], ["esg", "Our ESG commitments"], ["contact", "Contact"]]]
          ].map(([title, links]) => `
          <div class="foot-col">
            <h3>${title}</h3>
            <ul>${links.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join("")}</ul>
          </div>`).join("")}
          <div class="foot-contact">
            <h3>Contact</h3>
            <a class="foot-mail" href="mailto:${SITE.email}">${SITE.email}</a>
            <p>Live online English classes, with a maximum of 10 students.</p>
            <a class="btn" href="contact#enquire">Send an enquiry</a>
          </div>
        </div>
        <div class="foot-bottom">
          <ul class="foot-trust" aria-label="Our promises">
            <li><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><span><b>Secure site</b> Every page uses HTTPS</span></span></li>
            <li><a href="privacy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v6c0 4.5-3 8-7 9-4-1-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg><span><b>Privacy first</b> We never sell your data</span></a></li>
            <li><a href="safety"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg><span><b>Student safety</b> Our commitments</span></a></li>
          </ul>
          <span>© ${year} YORK ENGLISH. All rights reserved.</span>
          <span class="foot-legal"><a href="privacy">Privacy</a><a href="student">Student login</a><a href="teachers">Teacher login</a>${SITE.analyticsId ? '<button type="button" data-cookie-settings>Cookie settings</button>' : ""}</span>
          <p class="foot-credit">Website system developed by students from Coventry University Singapore</p>
        </div>
      </div>`;
  }

  /* Newsletter sign-up (footer)
     Always shows a message: "Sending…", then thank-you or an error.
     No hidden anti-spam field here: phone auto-fill can fill it and the
     sign-up would be lost. Formspree filters spam on its side. */
  const news = document.getElementById("newsletter-form");
  if (news) {
    const input = news.elements.email;
    const status = news.querySelector(".foot-news__status");
    const btn = news.querySelector('button[type="submit"]');
    const say = (cls, msg) => {
      status.className = "foot-news__status " + cls;
      status.innerHTML = msg;
      status.scrollIntoView({ block: "nearest", behavior: "smooth" });
    };
    news.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (btn.disabled) return;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())) {
        input.setAttribute("aria-invalid", "true");
        say("bad", "Please enter a valid email address.");
        input.focus();
        return;
      }
      input.removeAttribute("aria-invalid");
      input.blur(); // close the phone keyboard so the message can be seen
      btn.disabled = true;
      btn.textContent = "Sending…";
      say("wait", "Sending…");
      const ctrl = "AbortController" in window ? new AbortController() : null;
      const timer = setTimeout(() => ctrl && ctrl.abort(), 15000);
      try {
        const r = await fetch(news.dataset.endpoint, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(news), signal: ctrl ? ctrl.signal : undefined });
        if (!r.ok) throw new Error(r.status);
        news.reset();
        say("ok", "<strong>Thank you!</strong> You're on the list.");
        if (window.yorkTrack) window.yorkTrack("sign_up", { method: "newsletter" });
      } catch (err) {
        say("bad", `Sorry, that didn't work. Please try again or email <a href="mailto:${SITE.email}">${SITE.email}</a>.`);
      } finally {
        clearTimeout(timer);
        btn.disabled = false;
        btn.textContent = "Subscribe";
      }
    });
  }

  /* Brand watermarks: faint lion and "YORK" lettering.
     Add to any section, e.g. <section data-wm="lion:left york:bottom-right">
     Positions: left, right, top-right, top-left, bottom-left, bottom-right. */
  document.querySelectorAll("[data-wm]").forEach((sec) => {
    sec.classList.add("has-wm");
    const dark = sec.matches(".section--navy, .section--red, .page-hero, .cta");
    sec.dataset.wm.trim().split(/\s+/).reverse().forEach((token) => {
      const [kind, pos = "right"] = token.split(":");
      let el;
      if (kind === "lion") {
        el = document.createElement("img");
        el.src = `assets/img/lion-${dark ? "white" : "navy"}.svg`;
        el.alt = "";
        el.className = `wm-lion wm-${pos}`;
      } else if (kind === "york") {
        // The giant "YORK" words were retired in December 2026: a faded lion instead
        el = document.createElement("img");
        el.src = `assets/img/lion-${dark ? "white" : "navy"}.svg`;
        el.alt = "";
        el.className = `wm-lion wm-${pos}`;
      }
      if (el) { el.setAttribute("aria-hidden", "true"); sec.prepend(el); }
    });
  });

  /* Page-header laptop drawings were removed in December 2026: page tops are now red with a large faded lion. */

  /* ---------- Christmas theme ----------
     Turns on by itself from 1 December to 6 January (SITE.christmas "auto").
     Set SITE.christmas to true (always on) or false (always off).
     Preview any time by adding ?xmas=on (or ?xmas=off) to a page address.
     Adds: snow, coloured lights under the header, a Santa hat on the logo,
     and Santa hats and presents on the drawings. */
  const xmasQ = new URLSearchParams(location.search).get("xmas");
  const today = new Date();
  const xmasSeason = today.getMonth() === 11 || (today.getMonth() === 0 && today.getDate() <= 6);
  const xmasOn = xmasQ === "on" ? true : xmasQ === "off" ? false : SITE.christmas === "auto" ? xmasSeason : !!SITE.christmas;
  if (xmasOn) {
    document.documentElement.classList.add("is-xmas");
    const bulbs = ["#E50920", "#FFC845", "#2BB673", "#3D8BFF", "#FF5DA2", "#FF8A3D"];
    if (header) {
      const lights = document.createElement("div");
      lights.className = "xmas-lights";
      lights.setAttribute("aria-hidden", "true");
      lights.innerHTML = Array.from({ length: 36 }, (_, i) => `<i style="--c:${bulbs[i % bulbs.length]};--dl:${(-(i % 4) * 0.4).toFixed(1)}s"></i>`).join("");
      header.appendChild(lights);
      const brand = header.querySelector(".brand");
      if (brand) brand.insertAdjacentHTML("beforeend", '<svg class="brand-hat" viewBox="0 0 100 64" aria-hidden="true"><path d="M4 46C8 18 34-2 70 4c12 2 22 12 26 24-12-6-22-2-26 18z" fill="#E50920"/><rect x="-2" y="40" width="80" height="18" rx="9" fill="#fff" stroke="#E9EEF4" stroke-width="2"/><circle cx="90" cy="30" r="9" fill="#fff" stroke="#E9EEF4" stroke-width="2"/></svg>');
    }
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const snow = document.createElement("div");
      snow.className = "snow";
      snow.setAttribute("aria-hidden", "true");
      const flakes = window.innerWidth < 700 ? 18 : 34;
      const rnd = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
      snow.innerHTML = Array.from({ length: flakes }, () =>
        `<i style="left:${rnd(0, 100)}%;--s:${rnd(4, 9)}px;--o:${rnd(.5, .95)};--t:${rnd(9, 18)}s;--dl:${rnd(-18, 0)}s;--dx:${rnd(-60, 60)}px"></i>`).join("");
      document.body.appendChild(snow);
    }
  }

  /* Back-to-top + page veil */
  const top = document.createElement("button");
  top.className = "to-top";
  top.type = "button";
  top.setAttribute("aria-label", "Back to top");
  top.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  document.body.appendChild(top);
  const veil = document.createElement("div");
  veil.className = "page-veil";
  veil.setAttribute("aria-hidden", "true");
  document.body.appendChild(veil);

  /* FAQ helper chat bubble (js/faq-helper.js) and site search (js/search.js), on every page */
  ["js/faq-helper.js?v=20261210-2", "js/search.js?v=20261212-6"].forEach((src) => {
    const s = document.createElement("script");
    s.src = src;
    s.defer = true;
    document.body.appendChild(s);
  });

  /* ---------- Google Analytics 4 with consent ----------
     - Nothing loads unless SITE.analyticsId is set.
     - Uses Google Consent Mode: analytics cookies stay OFF until the
       visitor clicks Accept. Advertising features are always denied.
     - The visitor's choice is saved on their device; "Cookie settings"
       in the footer lets them change it. */
  const GA_ID = SITE.analyticsId;
  const CONSENT_KEY = "york-consent-v1";
  const readConsent = () => { try { return JSON.parse(localStorage.getItem(CONSENT_KEY) || "null"); } catch (e) { return null; } };

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.yorkTrack = function (name, params) { if (GA_ID) gtag("event", name, params || {}); };

  let banner = null;
  function removeGaCookies() {
    const host = location.hostname;
    const root = host.split(".").slice(-2).join(".");
    document.cookie.split(";").map((c) => c.split("=")[0].trim()).filter((n) => n === "_ga" || n.startsWith("_ga_")).forEach((n) => {
      [host, "." + host, "." + root, ""].forEach((d) => {
        document.cookie = `${n}=; Max-Age=0; path=/${d ? "; domain=" + d : ""}`;
      });
    });
  }
  function setConsent(granted) {
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify({ analytics: granted, at: new Date().toISOString() })); } catch (e) {}
    gtag("consent", "update", { analytics_storage: granted ? "granted" : "denied" });
    if (!granted) removeGaCookies();
    hideBanner();
  }
  function hideBanner() { if (banner) { banner.classList.remove("is-open"); const b = banner; setTimeout(() => b.remove(), 300); banner = null; } }
  function showBanner() {
    if (banner || !GA_ID) return;
    banner = document.createElement("div");
    banner.className = "consent";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-labelledby", "consent-title");
    banner.setAttribute("aria-describedby", "consent-text");
    banner.innerHTML = `
      <p class="consent-title" id="consent-title">Cookies &amp; privacy</p>
      <p id="consent-text">We'd like to use Google Analytics cookies to understand how visitors use our website, so we can improve it. We don't use advertising cookies. <a href="privacy">Read our privacy policy</a>.</p>
      <div class="consent-actions">
        <button class="btn btn--navy" type="button" data-consent="reject">Reject</button>
        <button class="btn" type="button" data-consent="accept">Accept</button>
      </div>`;
    document.body.appendChild(banner);
    banner.querySelector('[data-consent="accept"]').addEventListener("click", () => setConsent(true));
    banner.querySelector('[data-consent="reject"]').addEventListener("click", () => setConsent(false));
    setTimeout(() => banner && banner.classList.add("is-open"), 30);
  }
  window.YorkConsent = { open: showBanner, read: readConsent };
  document.querySelectorAll("[data-cookie-settings]").forEach((b) => b.addEventListener("click", showBanner));

  if (GA_ID) {
    const saved = readConsent();
    gtag("consent", "default", {
      ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
      analytics_storage: saved && saved.analytics ? "granted" : "denied",
      wait_for_update: 500
    });
    gtag("js", new Date());
    gtag("config", GA_ID);
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
    if (!saved) showBanner();

    /* Email / phone link clicks */
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="mailto:"], a[href^="tel:"]');
      if (!a) return;
      const isMail = a.getAttribute("href").startsWith("mailto:");
      window.yorkTrack("contact_click", { method: isMail ? "email" : "phone", link_text: a.textContent.trim().slice(0, 60), page: page || "home" });
    });
  }
})();

/* ---------- App: offline support and the install button ----------
   sw.js saves pages on the phone so the site opens fast and works offline.
   On Android/Chrome, any button with [data-install] opens the install prompt.
   <html> gets: .is-app when opened from the home screen,
   .can-install when the browser can show its install prompt. */
(function () {
  const root = document.documentElement;
  const isApp = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (isApp) root.classList.add("is-app");

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", () => { navigator.serviceWorker.register("/sw.js").catch(() => {}); });
  }

  let prompt = null;
  const track = (name, params) => { if (window.yorkTrack) window.yorkTrack(name, params); };
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    prompt = e;
    root.classList.add("can-install");
  });
  window.addEventListener("appinstalled", () => {
    prompt = null;
    root.classList.remove("can-install");
    document.querySelectorAll("[data-install-status]").forEach((el) => { el.textContent = "Installed. Open YORK ENGLISH from your home screen."; });
    track("app_installed");
  });
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-install]");
    if (!btn || !prompt) return;
    prompt.prompt();
    const choice = await prompt.userChoice;
    track("app_install_prompt", { outcome: choice.outcome });
    if (choice.outcome === "accepted") { prompt = null; root.classList.remove("can-install"); }
  });
})();

/* ---------- Sports motion on page tops and the enquiry band ----------
   A giant YORK that scrolls slowly behind the content (outline and faint
   fill alternating), light streaks that sweep across now and then, and
   blinking broadcast chevrons. Decorative only; the CSS block
   "Sports motion" styles it and keeps it still when motion is reduced. */
(function () {
  const words = Array.from({ length: 4 }, (_, i) => `<b${i % 2 ? ' class="f"' : ""}>YORK</b>`).join("");
  const fx = `<div class="sport-fx" aria-hidden="true">
      <div class="sport-word"><span>${words}</span><span>${words}</span></div>
      <i class="streak s1"></i><i class="streak s2"></i><i class="streak s3"></i>
      <div class="chevrons"><i></i><i></i><i></i></div>
    </div>`;
  document.querySelectorAll(".hero, .page-hero, .cta").forEach((el) => el.insertAdjacentHTML("afterbegin", fx));
})();

/* ---------- Print / reload buttons and safe new-tab links ----------
   The security policy (Content-Security-Policy in each page) blocks
   inline onclick="..." code, so buttons use data-print / data-reload
   instead. Any link that opens a new tab gets rel="noopener" (plus
   "noreferrer" for other sites), so the other site can't control or
   see this page. */
(function () {
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-print]")) { window.print(); return; }
    if (e.target.closest("[data-reload]")) location.reload();
  });
  const fix = (a) => {
    const rel = new Set((a.rel || "").split(/\s+/).filter(Boolean));
    rel.add("noopener"); if (a.host && a.host !== location.host) rel.add("noreferrer");
    a.rel = [...rel].join(" ");
  };
  const safeLinks = (root) => {
    if (root.matches && root.matches('a[target="_blank"]')) fix(root);
    if (root.querySelectorAll) root.querySelectorAll('a[target="_blank"]').forEach(fix);
  };
  safeLinks(document);
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) safeLinks(n); }))).observe(document.body, { childList: true, subtree: true });
})();
