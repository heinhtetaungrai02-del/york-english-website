/* =========================================================
   YORK ENGLISH — Instructor profiles written in the Teacher portal
   Loads the profiles teachers have chosen to show on the website
   and puts them on instructors.html. A profile whose link name
   matches a card already on the page (e.g. "stellar") replaces
   that card; any other profile is added after the last card.
   If the database can't be reached, the page keeps its own cards.
   ========================================================= */
(function () {
  "use strict";
  const SITE = window.YORK_SITE || {};
  const CARD = window.YORK_INSTRUCTOR_CARD;
  const pick = (c) => (c && c.url && c.key ? c : null);
  const CFG = pick(SITE.teacherPortal) || pick(SITE.reviewsDb);
  const list = document.querySelector("[data-instructors]");
  if (!CFG || !CARD || !list) return;

  const base = CFG.url.replace(/\/$/, "");
  const COLS = "slug,display_name,role,location,flag,colour,photo_path,about,stats,qualifications,courses,updated_at";
  const photo = (path) => (path ? `${base}/storage/v1/object/public/instructor-photos/${path.split("/").map(encodeURIComponent).join("/")}` : "");

  fetch(`${base}/rest/v1/instructor_profiles?select=${COLS}&published=eq.true&order=sort_order.asc,display_name.asc`, { headers: { apikey: CFG.key } })
    .then((r) => (r.ok ? r.json() : []))
    .then((rows) => {
      (rows || []).forEach((p) => {
        const html = CARD.render(p, photo(p.photo_path));
        const old = document.getElementById(p.slug);
        if (old && old.matches("article.tp")) { old.insertAdjacentHTML("afterend", html); old.remove(); return; }
        const cards = list.querySelectorAll("article.tp");
        if (cards.length) cards[cards.length - 1].insertAdjacentHTML("afterend", html);
        else list.insertAdjacentHTML("afterbegin", html);
      });
      /* Opened with a link to one instructor (#slug) that was only just added: go to it. */
      const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target && target.hasAttribute("data-portal-profile")) target.scrollIntoView();
    })
    .catch(() => {});
})();
