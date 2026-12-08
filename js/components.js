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
    christmas: "auto",
    email: "nest@yorkedu.study",
    /* Newsletter sign-up box in the footer. Sign-ups are posted to this
       Formspree form and arrive in your inbox with the subject
       "Newsletter sign-up". Leave empty to hide the box. */
    newsletter: "https://formspree.io/f/mqpqrnrn",
    nav: [
      { id: "home", label: "Home", href: "index.html" },
      { id: "about", label: "About Us", href: "about.html" },
      { id: "programmes", label: "Programmes", href: "programmes.html" },
      { id: "learning", label: "Learning", href: "learning.html" },
      { id: "resources", label: "Resources", href: "resources.html" },
      { id: "announcements", label: "Announcements", short: "News", href: "announcements.html" },
      { id: "progress", label: "My Progress", href: "progress.html" },
      { id: "contact", label: "Contact", href: "contact.html" }
    ]
  };
  window.YORK_SITE = SITE;

  const page = document.body.dataset.page || "";
  const cur = (id) => (id === page ? ' aria-current="page"' : "");
  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  window.YORK_ARROW = arrow;

  /* Header */
  const header = document.getElementById("site-header");

  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="wrap">
        <a class="brand" href="index.html" aria-label="York English — home">
          <img src="assets/img/logo.svg" alt="York English" width="184" height="92">
        </a>
        <nav class="nav" aria-label="Main">
          ${SITE.nav.map((n) => `<a href="${n.href}"${cur(n.id)}>${n.short || n.label}</a>`).join("")}
        </nav>
        <div class="header-actions">
          <button class="search-btn" type="button" data-search-open aria-label="Search the website" title="Search (/)"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button>
          <a class="btn header-cta" href="contact.html#enquire">Enquire ${arrow}</a>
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
        <a class="mm-app" href="app.html"><img src="assets/img/icon-192.png" alt="" width="22" height="22"> Get the app</a>
        <a href="help.html"${cur("help")}>Help Centre</a>
        <a href="mailto:${SITE.email}">${SITE.email}</a>
      </div>`;
    header.after(mm);
  }

  /* Enquiry CTA band (pages include <section data-cta></section>) */
  document.querySelectorAll("[data-cta]").forEach((el) => {
    const title = el.dataset.title || 'Start your<br>English journey.';
    el.className = "section cta";
    el.innerHTML = `
      <img class="lion-mark" src="assets/img/lion-white.svg" alt="" aria-hidden="true">
      <div class="wrap cta-inner">
        <div class="reveal">
          <p class="eyebrow">Enquiries</p>
          <h2 class="display display--md">${title}</h2>
          <p class="mt-2">Tell us about your goals and current level. Our team will recommend the right programme and next steps.</p>
          <div class="btn-row mt-2">
            <a class="btn btn--white" href="contact.html#enquire">Send an enquiry ${arrow}</a>
            <a class="btn btn--ghost-light" href="programmes.html">View programmes</a>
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
            <input class="hp" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
            <button class="btn" type="submit">Subscribe</button>
          </div>
          <p class="foot-news__note" id="news-note">By subscribing you agree to receive emails from YORK ENGLISH. See our <a href="privacy.html#newsletter">privacy policy</a>.</p>
          <p class="foot-news__status" id="news-status" role="status" aria-live="polite"></p>
        </form>` : ""}
        <div class="foot-grid">
          <div class="foot-brand">
            <img src="assets/img/logo-white.svg" alt="York English" width="128" height="64">
            <p class="foot-slogan">Connect with the world.<br><span>Grow beyond borders.</span></p>
          </div>
          <div>
            <h3>Explore</h3>
            <ul>${SITE.nav.slice(0, 4).map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join("")}</ul>
          </div>
          <div>
            <h3>Learn</h3>
            <ul>${SITE.nav.slice(4).map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join("")}<li><a href="instructors.html">Our instructors</a></li><li><a href="level-test.html">Free level test</a></li><li><a href="resources.html#podcast">Podcast: The York Lounge</a></li><li><a href="app.html">Get the app</a></li><li><a href="faq.html">FAQ</a></li><li><a href="help.html">Help Centre</a></li><li><a href="safety.html">Student safety</a></li></ul>
          </div>
          <div>
            <h3>Contact</h3>
            <ul>
              <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
            </ul>
          </div>
        </div>
        <div class="foot-bottom">
          <span>© ${year} YORK ENGLISH. All rights reserved.</span>
          <span class="foot-legal"><a href="privacy.html">Privacy</a>${SITE.analyticsId ? '<button type="button" data-cookie-settings>Cookie settings</button>' : ""}</span>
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
        el = document.createElement("div");
        el.textContent = "YORK";
        el.className = `ghost wm-${pos}`;
      }
      if (el) { el.setAttribute("aria-hidden", "true"); sec.prepend(el); }
    });
  });

  /* ---------- Colourful laptop drawings for page headers ----------
     Put <div class="page-hero-art" data-laptop="faq"></div> in a page header
     and a laptop in that page's colours is drawn into it. Every laptop gets a
     Santa hat, snow and a present while the Christmas theme is on. */
  const T = (x, y, s, fill, txt, extra) => `<text x="${x}" y="${y}" font-family="Montserrat, sans-serif" font-weight="800" font-size="${s}" fill="${fill}"${extra || ""}>${txt}</text>`;
  const BIG = (x, y, s, fill, txt) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Bebas Neue, Impact, sans-serif" font-size="${s}" fill="${fill}">${txt}</text>`;
  const HEART = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 6C0 0 8-2 10 4C12-2 20 0 20 6C20 13 10 18 10 18S0 13 0 6z" fill="${fill}"/>`;
  const STAR = (x, y, r, fill) => {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r;
      d += (i ? "L" : "M") + (x + rr * Math.cos(a)).toFixed(1) + " " + (y + rr * Math.sin(a)).toFixed(1);
    }
    return `<path d="${d}z" fill="${fill}"/>`;
  };
  const LAPTOPS = {
    resources: {
      lid: "#12B5A6", base: "#CFF5EE", s1: "#FFF6E0", s2: "#FFE3A3", title: "Learning resources",
      alt: "Illustration of a teal laptop showing an open book, a video and learning cards",
      scene: `
        <path d="M86 46c-20-8-44-8-64-2v100c20-6 44-6 64 2z" fill="#fff" stroke="#071B3A" stroke-width="3" stroke-linejoin="round"/>
        <path d="M86 46c20-8 44-8 64-2v100c-20-6-44-6-64 2z" fill="#fff" stroke="#071B3A" stroke-width="3" stroke-linejoin="round"/>
        <path d="M34 66h40M34 80h34M34 94h40M34 108h28M98 66h40M98 80h30M98 94h40M98 108h34" stroke="#C9D3E0" stroke-width="5" stroke-linecap="round"/>
        ${BIG(54, 136, 22, "#E50920", "Aa")}
        <rect x="166" y="40" width="124" height="76" rx="10" fill="#E50920"/>
        <circle cx="228" cy="78" r="20" fill="#fff" opacity=".25"/><path d="M220 66v24l20-12z" fill="#fff"/>
        <rect x="166" y="124" width="124" height="6" rx="3" fill="#071B3A" opacity=".15"/><rect x="166" y="124" width="70" height="6" rx="3" fill="#E50920"/>
        <rect x="18" y="160" width="84" height="26" rx="13" fill="#7B5CFF"/>${T(60, 177, 10, "#fff", "VOCAB", ' text-anchor="middle"')}
        <rect x="110" y="160" width="84" height="26" rx="13" fill="#12B5A6"/>${T(152, 177, 10, "#fff", "PODCAST", ' text-anchor="middle"')}
        <rect x="202" y="160" width="88" height="26" rx="13" fill="#FF6B5A"/>${T(246, 177, 10, "#fff", "ARTICLES", ' text-anchor="middle"')}`,
      sticker: ["#FFC845", `<path d="M-14 4a14 14 0 0 1 28 0" fill="none" stroke="#071B3A" stroke-width="5" stroke-linecap="round"/><rect x="-18" y="0" width="9" height="16" rx="4" fill="#E50920"/><rect x="9" y="0" width="9" height="16" rx="4" fill="#E50920"/>`]
    },
    announcements: {
      lid: "#FF6B5A", base: "#FFDCD6", s1: "#FFFFFF", s2: "#E9EEF4", title: "News & key dates",
      alt: "Illustration of a coral laptop showing a January 2027 calendar and news stories",
      scene: `
        <rect x="20" y="40" width="106" height="112" rx="10" fill="#fff" stroke="#071B3A" stroke-width="3"/>
        <path d="M20 50a10 10 0 0 1 10-10h86a10 10 0 0 1 10 10v22H20z" fill="#E50920" stroke="#071B3A" stroke-width="3"/>
        <rect x="44" y="32" width="8" height="16" rx="4" fill="#071B3A"/><rect x="94" y="32" width="8" height="16" rx="4" fill="#071B3A"/>
        ${BIG(73, 67, 22, "#fff", "JAN")}${BIG(73, 132, 46, "#071B3A", "2027")}
        <rect x="142" y="40" width="148" height="14" rx="5" fill="#071B3A"/>
        <rect x="142" y="62" width="128" height="8" rx="4" fill="#C9D3E0"/><rect x="142" y="76" width="106" height="8" rx="4" fill="#C9D3E0"/>
        <rect x="142" y="94" width="58" height="20" rx="10" fill="#2BB673"/>${T(171, 108, 10, "#fff", "NEW", ' text-anchor="middle"')}
        <rect x="142" y="124" width="148" height="10" rx="5" fill="#071B3A" opacity=".75"/><rect x="142" y="140" width="116" height="8" rx="4" fill="#C9D3E0"/>
        <rect x="20" y="162" width="270" height="26" rx="13" fill="#FFC845"/>${T(155, 179, 11, "#071B3A", "Registration opens 16 December", ' text-anchor="middle"')}`,
      sticker: ["#FFC845", `<path d="M-16-6h8l16-10v32L-8 6h-8z" fill="#E50920"/><path d="M14-8a12 12 0 0 1 0 16" fill="none" stroke="#071B3A" stroke-width="4" stroke-linecap="round"/>`]
    },
    progress: {
      lid: "#7B5CFF", base: "#E4DCFF", s1: "#1F3566", s2: "#0B1730", title: "My progress",
      alt: "Illustration of a purple laptop showing a growing bar chart, a gold medal and points earned",
      scene: `
        <path d="M18 184h160" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>
        <rect x="24" y="142" width="22" height="40" rx="5" fill="#FF6B5A"/>
        <rect x="54" y="120" width="22" height="62" rx="5" fill="#FFC845"/>
        <rect x="84" y="102" width="22" height="80" rx="5" fill="#7FE3C4"/>
        <rect x="114" y="74" width="22" height="108" rx="5" fill="#3D8BFF"/>
        <rect x="144" y="46" width="22" height="136" rx="5" fill="#E50920"/>
        <path d="M30 124l30-22 30-16 30-26 30-26" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M146 26l18 2-4 17" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M222 112l-12 46 14-8 8 14 10-44zM250 112l12 46-14-8-8 14-10-44z" fill="#3D8BFF"/>
        <path d="M226 112l-6 34 10-6 6 10 6-38z" fill="#E50920"/>
        <circle cx="236" cy="86" r="34" fill="#FFC845" stroke="#fff" stroke-width="4"/>
        ${STAR(236, 87, 18, "#fff")}
        <rect x="188" y="160" width="102" height="26" rx="13" fill="#2BB673"/>${T(239, 177, 11, "#fff", "+120 XP", ' text-anchor="middle"')}`,
      sticker: ["#FFC845", BIG(0, 10, 30, "#071B3A", "A+")]
    },
    faq: {
      lid: "#FFC845", base: "#FFF1C4", s1: "#4A95FF", s2: "#1D4FD1", title: "Questions & answers",
      alt: "Illustration of a yellow laptop showing questions and answers in chat bubbles",
      scene: `
        <rect x="18" y="36" width="176" height="40" rx="12" fill="#fff"/>
        <circle cx="40" cy="56" r="12" fill="#E50920"/>${T(40, 61, 14, "#fff", "?", ' text-anchor="middle"')}
        <rect x="60" y="48" width="114" height="7" rx="3.5" fill="#C9D3E0"/><rect x="60" y="61" width="80" height="7" rx="3.5" fill="#C9D3E0"/>
        <rect x="112" y="88" width="178" height="40" rx="12" fill="#FFC845"/>
        <circle cx="268" cy="108" r="12" fill="#2BB673"/><path d="M262 108l4 4 8-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="126" y="100" width="114" height="7" rx="3.5" fill="#071B3A" opacity=".35"/><rect x="126" y="113" width="80" height="7" rx="3.5" fill="#071B3A" opacity=".35"/>
        <rect x="18" y="140" width="156" height="40" rx="12" fill="#fff"/>
        <circle cx="40" cy="160" r="12" fill="#7B5CFF"/>${T(40, 165, 14, "#fff", "?", ' text-anchor="middle"')}
        <rect x="60" y="152" width="94" height="7" rx="3.5" fill="#C9D3E0"/><rect x="60" y="165" width="62" height="7" rx="3.5" fill="#C9D3E0"/>
        ${BIG(240, 192, 70, "#fff", "?")}`,
      sticker: ["#FF6B5A", BIG(0, 13, 40, "#fff", "?")]
    },
    help: {
      lid: "#3D8BFF", base: "#D6E7FF", s1: "#FFFFFF", s2: "#E6F0FF", title: "Help Centre",
      alt: "Illustration of a blue laptop showing a friendly help chat and a search box",
      scene: `
        <circle cx="32" cy="54" r="14" fill="#FF6B5A"/><circle cx="32" cy="50" r="6" fill="#fff"/><path d="M22 64a10 8 0 0 1 20 0" fill="#fff"/>
        <rect x="54" y="38" width="150" height="30" rx="12" fill="#E9EEF4"/>${T(66, 57, 11, "#071B3A", "How can we help?")}
        <rect x="104" y="80" width="186" height="30" rx="12" fill="#3D8BFF"/>${T(116, 99, 10.5, "#fff", "How do I join a class?")}
        <rect x="54" y="122" width="178" height="30" rx="12" fill="#E9EEF4"/>${T(66, 141, 10.5, "#071B3A", "Here's how, step by step")}
        <rect x="18" y="162" width="272" height="26" rx="13" fill="#fff" stroke="#C9D3E0" stroke-width="2"/>
        <circle cx="35" cy="174" r="6" fill="none" stroke="#071B3A" stroke-width="2.5"/><path d="M39 178l5 5" stroke="#071B3A" stroke-width="2.5" stroke-linecap="round"/>
        ${T(52, 179, 10, "#8A97AB", "Search help…")}`,
      sticker: ["#fff", `<circle r="20" fill="none" stroke="#E50920" stroke-width="12" stroke-dasharray="15.7 15.7"/><circle r="20" fill="none" stroke="#071B3A" stroke-opacity=".15" stroke-width="12" stroke-dasharray="15.7 15.7" stroke-dashoffset="15.7"/>`]
    },
    safety: {
      lid: "#2BB673", base: "#D2F3DF", s1: "#F2FFF8", s2: "#C9F2DC", title: "Student safety",
      alt: "Illustration of a green laptop showing a shield with a tick and hearts",
      scene: `
        <path d="M154 34l58 20v42c0 42-26 68-58 80-32-12-58-38-58-80V54z" fill="#2BB673" stroke="#071B3A" stroke-width="3" stroke-linejoin="round"/>
        <path d="M154 48l44 15v33c0 32-20 52-44 62z" fill="#fff" opacity=".2"/>
        <path d="M130 100l16 16 32-34" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
        ${HEART(34, 60, 1.6, "#FF6B5A")}${HEART(252, 128, 1.3, "#E50920")}${HEART(262, 48, .9, "#FF6B5A")}
        <rect x="16" y="150" width="76" height="26" rx="13" fill="#fff" stroke="#2BB673" stroke-width="2"/>${T(54, 167, 10, "#071B3A", "RESPECT", ' text-anchor="middle"')}
        <rect x="216" y="160" width="76" height="26" rx="13" fill="#fff" stroke="#2BB673" stroke-width="2"/>${T(254, 177, 10, "#071B3A", "SUPPORT", ' text-anchor="middle"')}`,
      sticker: ["#fff", HEART(-15, -12, 1.5, "#E50920")]
    },
    privacy: {
      lid: "#FF5DA2", base: "#FFD8EA", s1: "#2D1F63", s2: "#12123A", title: "Privacy",
      alt: "Illustration of a pink laptop showing a padlock, privacy switches and a cookie",
      scene: `
        <path d="M128 84V64a26 26 0 0 1 52 0v20" fill="none" stroke="#FFC845" stroke-width="12"/>
        <rect x="110" y="80" width="88" height="72" rx="14" fill="#FFC845"/>
        <circle cx="154" cy="108" r="9" fill="#2D1F63"/><rect x="150" y="110" width="8" height="22" rx="4" fill="#2D1F63"/>
        <rect x="18" y="46" width="48" height="24" rx="12" fill="#2BB673"/><circle cx="54" cy="58" r="9" fill="#fff"/>
        <rect x="18" y="86" width="48" height="24" rx="12" fill="#5A5A8A"/><circle cx="30" cy="98" r="9" fill="#fff"/>
        <rect x="18" y="126" width="48" height="24" rx="12" fill="#2BB673"/><circle cx="54" cy="138" r="9" fill="#fff"/>
        <circle cx="256" cy="72" r="28" fill="#D9A066"/><path d="M280 58a10 10 0 0 1-8-10 28 28 0 0 1 12 14z" fill="#12123A"/>
        <circle cx="246" cy="62" r="4" fill="#7A4A22"/><circle cx="262" cy="84" r="4" fill="#7A4A22"/><circle cx="244" cy="86" r="3" fill="#7A4A22"/><circle cx="266" cy="66" r="3" fill="#7A4A22"/>
        ${T(154, 182, 12, "#fff", "Your data stays yours", ' text-anchor="middle"')}`,
      sticker: ["#FFC845", `<circle cx="-8" r="10" fill="none" stroke="#071B3A" stroke-width="5"/><path d="M2 0h18M14 0v8M20 0v6" stroke="#071B3A" stroke-width="5" stroke-linecap="round"/>`]
    },
    instructors: {
      lid: "#E50920", base: "#FFD6DA", s1: "#4A95FF", s2: "#1D4FD1", title: "Meet the teachers",
      alt: "Illustration of a red laptop showing a smiling teacher next to a whiteboard",
      scene: `
        <rect x="18" y="36" width="150" height="96" rx="6" fill="#fff"/>
        ${BIG(76, 80, 34, "#E50920", "Hello!")}
        <path d="M32 98h96M32 112h70" stroke="#C9D3E0" stroke-width="5" stroke-linecap="round"/>
        <path d="M176 194c0-40 20-58 52-58s52 18 52 58z" fill="#FFC845"/>
        <path d="M216 138l12 14 12-14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="228" cy="106" r="26" fill="#8D5A3B"/>
        <path d="M202 104c0-20 12-32 26-32s27 12 26 30c-6-10-16-14-26-14s-20 6-26 16z" fill="#1B120C"/>
        <circle cx="219" cy="110" r="2.6" fill="#071B3A"/><circle cx="237" cy="110" r="2.6" fill="#071B3A"/>
        <path d="M220 120q8 7 16 0" fill="none" stroke="#071B3A" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M190 160l-28-40" stroke="#071B3A" stroke-width="4" stroke-linecap="round"/>
        <circle cx="40" cy="166" r="18" fill="#FFC845"/>${STAR(40, 167, 11, "#fff")}
        <rect x="66" y="154" width="92" height="24" rx="12" fill="#071B3A"/>${T(112, 170, 10, "#fff", "QUALIFIED", ' text-anchor="middle"')}`,
      sticker: ["#FFC845", `${STAR(0, -4, 16, "#fff")}<path d="M-10 10l-6 16 8-4 4 7 4-16zM10 10l6 16-8-4-4 7-4-16z" fill="#E50920"/>`]
    },
    "level-test": {
      lid: "#FF8A3D", base: "#FFE2CE", s1: "#FFFFFF", s2: "#EEF3FA", title: "Level test",
      alt: "Illustration of an orange laptop showing a test question and the levels A1 to C2",
      scene: `
        <rect x="18" y="36" width="272" height="12" rx="5" fill="#071B3A" opacity=".85"/><rect x="18" y="54" width="180" height="8" rx="4" fill="#C9D3E0"/>
        <rect x="18" y="72" width="132" height="28" rx="8" fill="#E9EEF4"/>${T(30, 90, 11, "#071B3A", "A  went")}
        <rect x="158" y="72" width="132" height="28" rx="8" fill="#2BB673"/>${T(170, 90, 11, "#fff", "B  have gone")}
        <circle cx="274" cy="86" r="8" fill="#fff"/><path d="M270 86l3 3 5-6" fill="none" stroke="#2BB673" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="18" y="106" width="132" height="28" rx="8" fill="#E9EEF4"/>${T(30, 124, 11, "#071B3A", "C  goes")}
        <rect x="158" y="106" width="132" height="28" rx="8" fill="#E9EEF4"/>${T(170, 124, 11, "#071B3A", "D  going")}
        ${["A1", "A2", "B1", "B2", "C1", "C2"].map((l, i) => `<rect x="${18 + i * 46}" y="146" width="40" height="22" rx="6" fill="${["#FF6B5A", "#FF8A3D", "#FFC845", "#2BB673", "#3D8BFF", "#7B5CFF"][i]}"/>${T(38 + i * 46, 161, 10, "#fff", l, ' text-anchor="middle"')}`).join("")}
        <rect x="18" y="178" width="272" height="8" rx="4" fill="#E9EEF4"/><rect x="18" y="178" width="170" height="8" rx="4" fill="#FF8A3D"/>`,
      sticker: ["#fff", `<circle cy="3" r="17" fill="none" stroke="#071B3A" stroke-width="5"/><rect x="-5" y="-22" width="10" height="7" rx="2" fill="#071B3A"/><path d="M0 3V-7M0 3l7 5" stroke="#E50920" stroke-width="4" stroke-linecap="round"/>`]
    },
    app: {
      lid: "#00B3D6", base: "#CCF3FA", s1: "#FF6B5A", s2: "#7B5CFF", title: "Get the app",
      alt: "Illustration of a cyan laptop showing a phone with the YORK ENGLISH app and a download arrow",
      scene: `
        <rect x="110" y="32" width="88" height="158" rx="14" fill="#071B3A"/>
        <rect x="116" y="44" width="76" height="134" rx="8" fill="#fff"/>
        ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${122 + c * 23}" y="${54 + r * 24}" width="18" height="18" rx="5" fill="${["#E50920", "#FFC845", "#12B5A6", "#3D8BFF", "#FF5DA2", "#2BB673", "#FF8A3D", "#7B5CFF", "#071B3A"][r * 3 + c]}"/>`).join("")).join("")}
        ${BIG(131, 69, 16, "#fff", "Y")}
        <rect x="122" y="130" width="64" height="8" rx="4" fill="#C9D3E0"/><rect x="122" y="144" width="44" height="8" rx="4" fill="#C9D3E0"/>
        <circle cx="54" cy="104" r="32" fill="#fff" opacity=".22"/>
        <path d="M54 84v34M40 106l14 14 14-14M38 130h32" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="222" y="58" width="68" height="24" rx="12" fill="#FFC845"/>${T(256, 74, 10, "#071B3A", "FREE", ' text-anchor="middle"')}
        <rect x="216" y="94" width="80" height="24" rx="12" fill="#fff"/>${T(256, 110, 10, "#071B3A", "OFFLINE", ' text-anchor="middle"')}
        <rect x="222" y="130" width="68" height="24" rx="12" fill="#071B3A"/>${T(256, 146, 10, "#fff", "1 TAP", ' text-anchor="middle"')}`,
      sticker: ["#fff", `<rect x="-11" y="-19" width="22" height="38" rx="5" fill="#071B3A"/><rect x="-7" y="-13" width="14" height="24" rx="2" fill="#00B3D6"/>`]
    },
    "404": {
      lid: "#5C6BFF", base: "#DCE0FF", s1: "#1F3566", s2: "#0B1730", title: "Page not found",
      alt: "Illustration of an indigo laptop showing 404 and a magnifying glass",
      scene: `
        ${BIG(132, 140, 96, "#FFC845", "404")}
        <circle cx="244" cy="96" r="26" fill="#fff" fill-opacity=".15" stroke="#fff" stroke-width="7"/>
        <path d="M263 115l20 20" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
        <path d="M30 172c40-16 80 8 120-6s70-10 96 4" fill="none" stroke="#7FE3C4" stroke-width="3" stroke-dasharray="6 8" stroke-linecap="round"/>
        <circle cx="30" cy="172" r="6" fill="#FF6B5A"/>${T(154, 192, 11, "#fff", "Oops! Let's find your way", ' text-anchor="middle" opacity=".85"')}`,
      sticker: ["#FF6B5A", `<path d="M0 20s-16-14-16-26a16 16 0 0 1 32 0c0 12-16 26-16 26z" fill="#fff"/><circle cy="-6" r="6" fill="#FF6B5A"/>`]
    },
    offline: {
      lid: "#8FA3BF", base: "#E3E9F2", s1: "#E9EEF4", s2: "#C9D3E0", title: "Offline",
      alt: "Illustration of a grey-blue laptop showing a cloud with no Wi-Fi and a list of saved pages",
      scene: `
        <path d="M104 118h104a26 26 0 0 0 0-52 38 38 0 0 0-72-8 32 32 0 0 0-32 60z" fill="#fff"/>
        <g fill="none" stroke="#8FA3BF" stroke-width="6" stroke-linecap="round"><path d="M130 86a34 34 0 0 1 48 0"/><path d="M140 98a20 20 0 0 1 28 0"/></g>
        <circle cx="154" cy="108" r="4" fill="#8FA3BF"/>
        <path d="M126 64l56 50" stroke="#E50920" stroke-width="6" stroke-linecap="round"/>
        <rect x="40" y="134" width="228" height="22" rx="8" fill="#fff"/><circle cx="56" cy="145" r="6" fill="#2BB673"/>${T(70, 149, 10, "#071B3A", "Home · saved")}
        <rect x="40" y="162" width="228" height="22" rx="8" fill="#fff"/><circle cx="56" cy="173" r="6" fill="#2BB673"/>${T(70, 177, 10, "#071B3A", "Programmes · saved")}`,
      sticker: ["#2BB673", `<path d="M-12 0l8 8 16-16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`]
    }
  };
  const KEYS = ["#E50920", "#FF8A3D", "#FFC845", "#2BB673", "#12B5A6", "#3D8BFF", "#7B5CFF", "#FF5DA2"];
  function laptopSVG(key) {
    const L = LAPTOPS[key];
    if (!L) return "";
    const id = "lt-" + key;
    let keys = "";
    for (let r = 0; r < 3; r++) {
      const y = 310 + r * 12, x0 = 76 - r * 14, w = (308 + r * 28) / 14;
      for (let k = 0; k < 14; k++) keys += `<rect x="${(x0 + k * w + 1.5).toFixed(1)}" y="${y}" width="${(w - 3).toFixed(1)}" height="8" rx="2" fill="${KEYS[(k + r * 3) % KEYS.length]}" opacity=".85"/>`;
    }
    let snow = "M62 82V78";
    for (let x = 62; x < 398; x += 24) snow += `q12 -${x % 48 ? 14 : 10} 24 0`;
    snow += "V82z";
    return `<svg viewBox="0 0 460 400" role="img" aria-labelledby="${id}-t"><title id="${id}-t">${L.alt}</title>
      <defs><linearGradient id="${id}-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${L.s1}"/><stop offset="1" stop-color="${L.s2}"/></linearGradient></defs>
      <circle cx="230" cy="210" r="182" fill="#fff" opacity=".05"/><circle cx="230" cy="210" r="140" fill="#fff" opacity=".05"/>
      <path class="twinkle" d="M36 92l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#FFC845"/>
      <path class="twinkle float-d2" d="M440 196l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="${L.lid}"/>
      <circle class="twinkle float-d1" cx="300" cy="30" r="4" fill="#7FE3C4"/>
      <circle class="twinkle float-d3" cx="26" cy="236" r="3.5" fill="#FF6B5A"/>
      <circle class="twinkle" cx="120" cy="34" r="3" fill="#fff"/>
      <ellipse cx="230" cy="364" rx="214" ry="10" fill="#000" opacity=".25"/>
      <rect x="62" y="70" width="336" height="234" rx="18" fill="${L.lid}"/>
      <rect x="63" y="71" width="334" height="232" rx="17" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>
      <rect x="76" y="84" width="308" height="200" rx="8" fill="url(#${id}-g)"/>
      <circle cx="230" cy="77" r="3" fill="#071B3A" opacity=".35"/>
      <g transform="translate(76 84)">
        <path d="M8 0h292a8 8 0 0 1 8 8v16H0V8a8 8 0 0 1 8-8z" fill="#071B3A" opacity=".6"/>
        <circle cx="12" cy="12" r="4" fill="#FF6B5A"/><circle cx="24" cy="12" r="4" fill="#FFC845"/><circle cx="36" cy="12" r="4" fill="#7FE3C4"/>
        ${T(154, 16, 10, "#fff", "YORK ENGLISH · " + L.title, ' text-anchor="middle" opacity=".9"')}
        ${L.scene}
      </g>
      <path d="M54 304h352l40 42a6 6 0 0 1-4.4 10H18.4a6 6 0 0 1-4.4-10z" fill="${L.base}"/>
      ${keys}
      <rect x="12" y="350" width="436" height="10" rx="5" fill="${L.lid}"/>
      <g class="float float-d1"><circle cx="404" cy="112" r="34" fill="${L.sticker[0]}" stroke="#071B3A" stroke-width="3"/><g transform="translate(404 112)">${L.sticker[1]}</g></g>
      <g class="xmas-only" aria-hidden="true">
        <path d="${snow}" fill="#fff"/>
        <g transform="translate(40 30) rotate(-16)">
          <path d="M4 46C8 18 34-2 70 4c12 2 22 12 26 24-12-6-22-2-26 18z" fill="#E50920"/>
          <rect x="-2" y="40" width="80" height="18" rx="9" fill="#fff"/>
          <circle cx="97" cy="30" r="10" fill="#fff"/>
        </g>
        <g class="float-b">
          <rect x="406" y="262" width="46" height="38" rx="5" fill="#2BB673"/><rect x="402" y="254" width="54" height="12" rx="4" fill="#24A062"/>
          <rect x="424" y="254" width="10" height="46" fill="#E50920"/>
          <path d="M429 254c-8-14-22-10-18-2 3 5 12 3 18 2zm0 0c8-14 22-10 18-2-3 5-12 3-18 2z" fill="#E50920"/>
        </g>
      </g>
    </svg>`;
  }
  document.querySelectorAll("[data-laptop]").forEach((el) => { el.innerHTML = laptopSVG(el.dataset.laptop); });
  window.YorkLaptop = laptopSVG;

  /* ---------- Christmas theme ----------
     Turns on by itself from 1 December to 6 January (SITE.christmas "auto").
     Set SITE.christmas to true (always on) or false (always off).
     Preview any time by adding ?xmas=on (or ?xmas=off) to a page address.
     Adds: snow, coloured lights under the header, a Santa hat on the logo,
     Santa hats and presents on the drawings, and a greeting strip. */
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
    const seasonYear = today.getMonth() === 0 ? today.getFullYear() - 1 : today.getFullYear();
    const XMAS_KEY = "york-xmas-note-" + seasonYear;
    let closed = false;
    try { closed = localStorage.getItem(XMAS_KEY) === "closed"; } catch (e) { /* private mode */ }
    const main = document.querySelector("main");
    if (!closed && main && document.body.dataset.page !== "offline") {
      const note = document.createElement("div");
      note.className = "xmas-note";
      note.setAttribute("role", "note");
      note.innerHTML = `
        <div class="wrap">
          <svg class="xmas-tree" viewBox="0 0 40 48" aria-hidden="true"><path d="M20 2l9 12h-4l9 12h-5l10 13H1l10-13H6l9-12h-4z" fill="#2BB673"/><rect x="16" y="39" width="8" height="8" rx="1" fill="#8D5A3B"/><circle cx="20" cy="3" r="3" fill="#FFC845"/><circle cx="14" cy="22" r="2" fill="#E50920"/><circle cx="25" cy="30" r="2" fill="#FFC845"/><circle cx="17" cy="34" r="2" fill="#3D8BFF"/></svg>
          <p><strong>Merry Christmas from YORK ENGLISH!</strong> <span>New online classes start in the first week of January 2027.</span> <a href="announcements.html#january-2027">See key dates</a></p>
          <button type="button" class="xmas-close" aria-label="Close the Christmas message">&times;</button>
        </div>`;
      note.querySelector(".xmas-close").addEventListener("click", () => {
        try { localStorage.setItem(XMAS_KEY, "closed"); } catch (e) { /* private mode */ }
        note.remove();
      });
      main.prepend(note);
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
  ["js/faq-helper.js?v=20261208-3", "js/search.js?v=20261208-3"].forEach((src) => {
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
      <p id="consent-text">We'd like to use Google Analytics cookies to understand how visitors use our website, so we can improve it. We don't use advertising cookies. <a href="privacy.html">Read our privacy policy</a>.</p>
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
