/* =========================================================
   YORK ENGLISH — Instructor profile card
   Draws one instructor profile (the .tp card on instructors.html)
   from a profile saved in the Teacher portal. Used by:
     js/instructors.js  (the public instructors page)
     js/teachers.js     (the live preview in "My website profile")
   ========================================================= */
(function () {
  "use strict";

  /* Courses a teacher can tick under "Courses I teach".
     Keep in step with COURSES in js/programmes.js (same id and name). */
  const COURSES = [
    { id: "grammar-vocabulary-mastery", name: "Grammar & Vocabulary Mastery" },
    { id: "elementary-english", name: "Elementary English" },
    { id: "pre-intermediate-english", name: "Pre-Intermediate English" },
    { id: "intermediate-english", name: "Intermediate English" },
    { id: "speak-with-confidence", name: "Speak with Confidence" },
    { id: "speak-with-ease", name: "Speak with Ease" },
    { id: "idiomatic-language", name: "Idiomatic Language" },
    { id: "business-english-finance", name: "Business English for Finance" },
  ];
  const COLOURS = [
    { v: "#E50920", label: "York red" },
    { v: "#12B5A6", label: "Teal" },
    { v: "#2F6FEB", label: "Blue" },
    { v: "#7B5CFF", label: "Purple" },
    { v: "#FF6B5A", label: "Coral" },
    { v: "#0FA394", label: "Green" },
  ];
  const FLAGS = { mm: { src: "assets/img/flag-mm.svg", alt: "Myanmar flag" } };

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const colourOf = (c) => (/^#[0-9A-Fa-f]{6}$/.test(c || "") ? c : "#E50920");
  const paragraphs = (text) => String(text || "").split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);
  const longDate = (iso) => {
    const d = iso ? new Date(iso) : new Date();
    return { iso: d.toISOString().slice(0, 10), text: d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) };
  };
  const PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  /* p: a profile row. photoUrl: full address of the photo, or "". */
  function render(p, photoUrl) {
    const name = String(p.display_name || "").trim() || "Your name";
    const flag = FLAGS[p.flag];
    const stats = (p.stats || []).filter((s) => s && (s.label || s.value));
    const quals = (p.qualifications || []).filter((q) => q && q.title);
    const courses = (p.courses || []).map((id) => COURSES.find((c) => c.id === id)).filter(Boolean);
    const about = paragraphs(p.about);
    const date = longDate(p.updated_at);
    const avatar = photoUrl
      ? `<img class="tp-av tp-av--photo" src="${esc(photoUrl)}" alt="Photo of ${esc(name)}" width="132" height="132" loading="lazy" decoding="async">`
      : `<span class="tp-av" aria-hidden="true">${esc(name.charAt(0).toUpperCase())}</span>`;
    return `
      <article class="tp" id="${esc(p.slug || "")}" style="--tp:${colourOf(p.colour)}" data-portal-profile>
        <aside class="tp-side">
          ${avatar}
          <h3>${esc(name)}${flag ? ` <img class="flag" src="${flag.src}" alt="${flag.alt}" width="30" height="20">` : ""}</h3>
          ${p.role ? `<p class="tp-role">${esc(p.role)}</p>` : ""}
          ${p.location ? `<p class="tp-loc">${PIN}${esc(p.location)}</p>` : ""}
          ${stats.length ? `<dl class="tp-stats">${stats.map((s) => `<div><dt>${esc(s.label)}</dt><dd>${esc(s.value)}</dd></div>`).join("")}</dl>` : ""}
        </aside>
        <div class="tp-main">
          ${about.length ? `<h4>About</h4>${about.map((t) => `<p>${esc(t)}</p>`).join("")}` : ""}
          ${quals.length ? `<h4>Qualifications</h4>
          <ol class="tp-timeline">${quals.map((q) => `
            <li><b>${esc(q.title)}</b>${q.place ? `<span>${esc(q.place)}</span>` : ""}
              ${q.badge || q.date ? `<div class="tp-tags">${q.badge ? `<span class="tp-tag tp-tag--gpa">${esc(q.badge)}</span>` : ""}${q.date ? `<span class="tp-tag tp-tag--date">${esc(q.date)}</span>` : ""}</div>` : ""}</li>`).join("")}
          </ol>` : ""}
          ${courses.length ? `<h4>Teaches</h4>
          <div class="tp-courses">${courses.map((c) => `<a href="programmes.html#${c.id}">${esc(c.name)}</a>`).join("")}</div>` : ""}
          <div class="tp-foot">
            <a class="btn" href="contact.html?programme=General%20question#enquire">Ask about a class ${ARROW}</a>
            <p>Profile last updated: <time datetime="${date.iso}">${date.text}</time></p>
          </div>
        </div>
      </article>`;
  }

  /* Read the profile cards already written into instructors.html, so a teacher
     can start from theirs instead of typing it all again. */
  async function fromWebsite() {
    const r = await fetch("instructors.html", { cache: "no-cache" });
    if (!r.ok) return [];
    const doc = new DOMParser().parseFromString(await r.text(), "text/html");
    const text = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
    return [...doc.querySelectorAll("article.tp[id]")].filter((a) => !a.hasAttribute("data-portal-profile")).map((a) => {
      const h3 = a.querySelector(".tp-side h3");
      const colour = (a.getAttribute("style") || "").match(/--tp:\s*(#[0-9A-Fa-f]{6})/);
      return {
        slug: a.id,
        display_name: text(h3),
        flag: h3 && h3.querySelector('img.flag[src*="flag-mm"]') ? "mm" : "",
        role: text(a.querySelector(".tp-role")),
        location: text(a.querySelector(".tp-loc")),
        colour: colour ? colour[1].toUpperCase() : "#E50920",
        stats: [...a.querySelectorAll(".tp-stats > div")].map((d) => ({ label: text(d.querySelector("dt")), value: text(d.querySelector("dd")) })),
        about: [...a.querySelectorAll(".tp-main > p")].map(text).join("\n\n"),
        qualifications: [...a.querySelectorAll(".tp-timeline > li")].map((li) => {
          const tags = [...li.querySelectorAll(".tp-tag")];
          const date = tags.find((t) => t.classList.contains("tp-tag--date"));
          const badge = tags.find((t) => t !== date);
          return { title: text(li.querySelector("b")), place: text(li.querySelector(":scope > span")), badge: text(badge), date: text(date) };
        }),
        courses: [...a.querySelectorAll(".tp-courses a")].map((l) => (l.getAttribute("href") || "").split("#")[1]).filter((id) => COURSES.some((c) => c.id === id)),
      };
    });
  }

  window.YORK_INSTRUCTOR_CARD = { render, fromWebsite, COURSES, COLOURS, FLAGS };
})();
