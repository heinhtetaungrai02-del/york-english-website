/* =========================================================
   YORK ENGLISH — Shared components (header, menu, footer, CTA)
   Edit navigation and contact details here once; every page
   picks them up. Pages mark themselves with <body data-page="...">.
   ========================================================= */
(function () {
  const SITE = {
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
          ${SITE.nav.map((n) => `<a href="${n.href}"${cur(n.id)}>${n.label}</a>`).join("")}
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
            <ul>${SITE.nav.slice(4).map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join("")}</ul>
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
          <span>Education is more than what you know. It is also who you become.</span>
        </div>
      </div>`;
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
})();
