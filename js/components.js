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

  const cur =(id) => (id === page ? ' aria-current="page"' : "");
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
          <a class="search-btn teacher-btn" href="teachers" aria-label="Teacher login" title="Teacher login"${cur("teachers")}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg></a>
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
        <a href="help"${cur("help")}>Help Centre</a>
        <a href="teachers"${cur("teachers")}>Teacher login</a>
        <a href="mailto:${SITE.email}">${SITE.email}</a>
      </div>`;
    header.after(mm);
  }

  /* Knitted supporters' scarf, shown just above every enquiry band */
  const scarf = () => {
    const unit = '<span>YORK</span><img src="assets/img/lion-white.svg" alt=""><span class="r">ENGLISH</span><i></i><span>LION POWER</span><i></i><span class="r">COME ON YORK!</span><i></i><span>ROAR!</span><i></i><span class="r">YORK! YORK! YORK!</span><i></i><span>WE ARE YORK!</span><i></i>';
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
          <button class="roar-btn" type="button" data-roar><img src="assets/img/lion-white.svg" alt="" width="40" height="40"><span>Roar for York</span></button>
          <p class="chant" aria-hidden="true"><span>York!</span><span>York!</span><span>York!</span><b>Lion power!</b></p>
          <p class="roar-count" data-roar-count aria-live="polite"></p>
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
            <input class="hp" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
            <button class="btn" type="submit">Subscribe</button>
          </div>
          <p class="foot-news__note" id="news-note">By subscribing you agree to receive emails from YORK ENGLISH. See our <a href="privacy#newsletter">privacy policy</a>.</p>
          <p class="foot-news__status" id="news-status" role="status" aria-live="polite"></p>
        </form>` : ""}
        <div class="foot-grid">
          <div class="foot-brand">
            <img src="assets/img/logo-white.svg" alt="York English" width="128" height="64">
            <p class="foot-slogan">Connect with the world.<br><span>Grow beyond borders.</span></p>
            <p class="foot-roar">Lion power. Every learner, every day.</p>
          </div>
          <div>
            <h3>Explore</h3>
            <ul>${SITE.nav.slice(0, 4).map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join("")}</ul>
          </div>
          <div>
            <h3>Learn</h3>
            <ul>${SITE.nav.slice(4).map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join("")}<li><a href="instructors">Our instructors</a></li><li><a href="level-test">Free level test</a></li><li><a href="resources#podcast">Podcast: The York Lounge</a></li><li><a href="app">Get the app</a></li><li><a href="faq">FAQ</a></li><li><a href="help">Help Centre</a></li><li><a href="safety">Student safety</a></li></ul>
          </div>
          <div>
            <h3>Contact</h3>
            <ul>
              <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
            </ul>
          </div>
        </div>
        <p class="foot-official">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>
          <span><strong>Official website: www.yorkedu.study</strong> · Registered domain, secured with HTTPS. We only email you from <strong>@${SITE.email.split("@")[1]}</strong> addresses.</span>
        </p>
        <div class="foot-bottom">
          <span>© ${year} YORK ENGLISH. All rights reserved.</span>
          <span class="foot-legal"><a href="privacy">Privacy</a><a href="teachers">Teacher login</a>${SITE.analyticsId ? '<button type="button" data-cookie-settings>Cookie settings</button>' : ""}</span>
        </div>
      </div>`;
  }

  /* Newsletter sign-up (footer) */
  const news = document.getElementById("newsletter-form");
  if (news) {
    const input = news.elements.email;
    const status = news.querySelector(".foot-news__status");
    const btn = news.querySelector('button[type="submit"]');
    const say = (cls, msg) => { status.className = "foot-news__status " + cls; status.innerHTML = msg; };
    news.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (news.elements._gotcha.value) return; // bot trap
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())) {
        input.setAttribute("aria-invalid", "true");
        say("bad", "Please enter a valid email address.");
        input.focus();
        return;
      }
      input.removeAttribute("aria-invalid");
      btn.disabled = true;
      try {
        const r = await fetch(news.dataset.endpoint, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(news) });
        if (!r.ok) throw new Error(r.status);
        news.reset();
        say("ok", "<strong>Thank you!</strong> You're on the list.");
        if (window.yorkTrack) window.yorkTrack("sign_up", { method: "newsletter" });
      } catch (err) {
        say("bad", `Sorry, that didn't work. Please try again or email <a href="mailto:${SITE.email}">${SITE.email}</a>.`);
      } finally { btn.disabled = false; }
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
  ["js/faq-helper.js?v=20261210-2", "js/search.js?v=20261210-4"].forEach((src) => {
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
      <i class="mane"></i>
    </div>`;
  document.querySelectorAll(".hero, .page-hero, .cta").forEach((el) => el.insertAdjacentHTML("afterbegin", fx));
})();


/* ---------- Matchday ticker and goal confetti ----------
   The ticker sits under the header on every public page, like the
   scores bar on a sports broadcast. Edit TICKER below. Before the
   intake starts it counts down to kick-off; afterwards it shows the
   "term under way" lines. window.yorkGoal() throws gold, red and
   navy confetti (used when an enquiry is sent and a level test ends).
   Styles: "Matchday look" in css/style.css. */
(function () {
  const page = document.body.dataset.page || "";
  const KICKOFF = Date.UTC(2027, 0, 4, 11, 30); /* Mon 4 Jan 2027, 6:00 PM Myanmar time */
  const TERM_END = Date.UTC(2027, 2, 15);
  const days = Math.ceil((KICKOFF - Date.now()) / 864e5);
  const TICKER = Date.now() < KICKOFF ? [
    `<b>${days <= 1 ? "Kick-off today" : days + " days"}</b>${days <= 1 ? "" : " to kick-off"}`,
    "<b>Jan 2027 intake</b> Five live online classes",
    "<b>Mon · Tue · Wed</b> Elementary 8:00 PM",
    "<b>Fri · Sat · Sun</b> Pre-intermediate 5:30 PM · Intermediate 7:30 PM",
    "<b>Mon · Tue</b> Grammar &amp; Vocabulary 6:00 PM",
    "<b>Wed · Thu</b> Speak with Ease 6:00 PM",
    "<b>Max 10</b> students in every class",
    "<b>York! York! York!</b> Lion power, every learner, every day",
    '<a href="level-test">Free level test</a>',
    "<b>Come on York!</b> We are York",
    '<a href="programmes#timetable">Join the pride: book your place</a>'
  ] : Date.now() < TERM_END ? [
    "<b>Term under way</b> January 2027 classes are live",
    "<b>York! York! York!</b> Lion power, every learner, every day",
    "<b>Max 10</b> students in every class",
    '<a href="level-test">Free level test</a>',
    '<a href="contact#enquire">Ask about the next intake</a>'
  ] : [
    "<b>Live online</b> English classes",
    "<b>York! York! York!</b> Lion power, every learner, every day",
    "<b>Max 10</b> students in every class",
    '<a href="level-test">Free level test</a>',
    '<a href="contact#enquire">Ask about the next intake</a>'
  ];
  const header = document.getElementById("site-header");
  if (header && !["teachers", "student", "offline"].includes(page)) {
    const run = TICKER.map((t) => `<span>${t}</span>`).join("");
    header.insertAdjacentHTML("afterend", `
      <div class="ticker" role="region" aria-label="Class news">
        <a class="ticker-tag" href="programmes#timetable"><img src="assets/img/lion-white.svg" alt="" width="22" height="22"><span>Lion power</span></a>
        <div class="ticker-run"><div class="ticker-track">${run}${run.replace(/<a /g, '<a tabindex="-1" aria-hidden="true" ')}</div></div>
      </div>`);
  }

  window.yorkGoal = function (word) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fx = document.createElement("div");
    fx.className = "goal-fx"; fx.setAttribute("aria-hidden", "true");
    const cols = ["#E50920", "#FFC845", "#071B3A", "#2A2C86", "#fff", "#12B5A6"];
    let html = word ? `<div class="goal-word${word.length > 9 ? " is-long" : ""}"><img src="assets/img/lion-white.svg" alt="">${word}</div>` : "";
    const fall = () => `left:${Math.random() * 100}%;--x:${(Math.random() - .5) * 240}px;--r:${(Math.random() - .5) * 1080}deg;--t:${1.6 + Math.random() * 1.6}s;animation-delay:${Math.random() * .4}s`;
    for (let i = 0; i < 70; i++) html += `<i style="${fall()};--c:${cols[i % cols.length]}"></i>`;
    for (let i = 0; i < 10; i++) html += `<img class="goal-lion" src="assets/img/lion-${i % 2 ? "navy" : "red"}.svg" alt="" style="${fall().replace(/--r:[^;]+/, "--r:" + (Math.random() - .5) * 90 + "deg")}">`;
    fx.innerHTML = html;
    document.body.appendChild(fx);
    setTimeout(() => fx.remove(), 3800);
  };

  /* "Give a lion roar" in every enquiry band: confetti, a shake and a
     running count kept on this device only. */
  const ROARS = "york-roars";
  /* The chants, in order: each press shows the next one. */
  const CHANTS = ["Roar!", "York! York! York!", "Lion power!", "Come on York!", "We are York!", "Roar, York, roar!"];
  const said = (n) => n === 1 ? "You roared once for York. Lion power!" : `You've roared ${n} times for York. Lion power!`;
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-roar]");
    if (!b) return;
    let n = 0;
    try { n = (+localStorage.getItem(ROARS) || 0) + 1; localStorage.setItem(ROARS, n); } catch (err) { n = 1; }
    window.yorkGoal(CHANTS[(n - 1) % CHANTS.length]);
    const band = b.closest(".cta");
    if (band && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      band.classList.remove("is-roaring"); void band.offsetWidth; band.classList.add("is-roaring");
      setTimeout(() => band.classList.remove("is-roaring"), 700);
    }
    const out = band && band.querySelector("[data-roar-count]");
    if (out) out.textContent = said(n);
    window.yorkTrack && window.yorkTrack("lion_roar", { count: n });
  });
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
