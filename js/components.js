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
    email: "nest@yorkedu.study",
    phones: [
      { label: "Myanmar", display: "+959 2020104", tel: "+9592020104" },
      { label: "Singapore", display: "+65 85793797", tel: "+6585793797" }
    ],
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

  /* News pop-up (slides in at the bottom-left). Edit NEWS to change it; it stops showing after `until`. */
  const NEWS = {
    id: "jan-2027-intake",
    registrationOpens: new Date(2026, 11, 16), // 16 December 2026
    until: new Date(2027, 0, 11),              // stop showing from 11 January 2027
  };
  let newsClosed = false;
  try { newsClosed = sessionStorage.getItem("york-news-closed") === NEWS.id; } catch (e) {}
  const now = new Date();
  if (header && !newsClosed && now < NEWS.until && page !== "404" && page !== "announcements") {
    const open = now >= NEWS.registrationOpens;
    const pop = document.createElement("aside");
    pop.className = "news-pop";
    pop.setAttribute("aria-label", "News");
    pop.innerHTML = `
      <span class="news-avatar" aria-hidden="true"><img src="assets/img/lion-navy.svg" alt=""><span class="news-heart"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.2 0 3.6 1.2 5.2 3 1.6-1.8 3-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg></span><span class="news-float"><i style="--i:0"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.2 0 3.6 1.2 5.2 3 1.6-1.8 3-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg></i><i style="--i:1"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.2 0 3.6 1.2 5.2 3 1.6-1.8 3-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg></i><i style="--i:2"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.2 0 3.6 1.2 5.2 3 1.6-1.8 3-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg></i><i style="--i:3"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.2 0 3.6 1.2 5.2 3 1.6-1.8 3-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg></i><i style="--i:4"><svg viewBox="0 0 24 24"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.8 4.5c2.2 0 3.6 1.2 5.2 3 1.6-1.8 3-3 5.2-3 3.8 0 5.9 3.9 4.4 7.3C19.5 16.4 12 21 12 21z"/></svg></i></span></span>
      <div class="news-body">
        <p class="news-from">YORK ENGLISH</p>
        <p>All our classes start in the <strong>first week of January 2027</strong>.
          ${open ? "Registration is <strong>now open</strong>." : "Registration opens on <strong>16 December 2026</strong>."}</p>
        <span class="news-links"><a class="news-link" href="announcements.html#january-2027">Read more ${arrow}</a><a class="news-link" href="contact.html#enquire">${open ? "Register now" : "Enquire"} ${arrow}</a></span>
      </div>
      <button class="news-close" type="button" aria-label="Close news">×</button>`;
    document.body.appendChild(pop);
    setTimeout(() => pop.classList.add("is-in"), 1200);
    pop.querySelector(".news-close").addEventListener("click", () => {
      pop.classList.remove("is-in");
      setTimeout(() => pop.remove(), 400);
      try { sessionStorage.setItem("york-news-closed", NEWS.id); } catch (e) {}
    });
  }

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
        <a class="btn header-cta" href="contact.html#enquire">Enquire ${arrow}</a>
        <button class="menu-btn" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu"><span></span></button>
      </div>`;

    const mm = document.createElement("div");
    mm.className = "mobile-menu";
    mm.id = "mobile-menu";
    mm.setAttribute("aria-label", "Mobile navigation");
    mm.innerHTML = `
      <img class="mm-lion" src="assets/img/lion-white.svg" alt="">
      ${SITE.nav.map((n, i) => `<a class="mm-link" href="${n.href}"${cur(n.id)} style="transition-delay:${0.05 + i * 0.04}s"><small>0${i + 1}</small>${n.label}</a>`).join("")}
      <div class="mm-foot">
        <a href="mailto:${SITE.email}">${SITE.email}</a>
        ${SITE.phones.map((p) => `<a href="tel:${p.tel}">${p.label}: ${p.display}</a>`).join("")}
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
          ${SITE.phones.map((p) => `<a href="tel:${p.tel}"><small>${p.label}</small>${p.display}</a>`).join("")}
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
            <ul>${SITE.nav.slice(4).map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join("")}<li><a href="instructors.html">Our instructors</a></li><li><a href="level-test.html">Free level test</a></li><li><a href="faq.html">FAQ</a></li><li><a href="safety.html">Student safety</a></li></ul>
          </div>
          <div>
            <h3>Contact</h3>
            <ul>
              <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
              ${SITE.phones.map((p) => `<li><a href="tel:${p.tel}">${p.label}: ${p.display}</a></li>`).join("")}
            </ul>
          </div>
        </div>
        <div class="foot-bottom">
          <span>© ${year} YORK ENGLISH. All rights reserved.</span>
          <span class="foot-legal"><a href="privacy.html">Privacy</a>${SITE.analyticsId ? '<button type="button" data-cookie-settings>Cookie settings</button>' : ""}</span>
        </div>
      </div>`;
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

  /* FAQ helper chat bubble (js/faq-helper.js), on every page */
  const helper = document.createElement("script");
  helper.src = "js/faq-helper.js";
  helper.defer = true;
  document.body.appendChild(helper);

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
