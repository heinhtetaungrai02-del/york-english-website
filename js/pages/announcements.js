/* Page script for announcements.html (moved out of the page so the security policy can block inline scripts). */
/* Switch the registration label and button on 16 December 2026. */
(function () {
  if (new Date() < new Date(2026, 11, 16)) return;
  const s = document.querySelector("[data-reg-status]");
  if (s) { s.textContent = "Registration now open"; s.classList.add("is-open"); }
  const b = document.querySelector("[data-reg-btn]");
  if (b) b.textContent = "Register now";
})();

/* What's new: show the latest 10 notes; the rest open with "Show older news". */
(function () {
  const list = document.querySelector("ol.updates");
  const more = document.querySelector("[data-updates-more]");
  if (!list || !more) return;
  const items = [...list.children];
  if (items.length <= 10) return;
  const older = items.slice(10);
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target && older.some((li) => li.contains(target))) return;
  older.forEach((li) => { li.hidden = true; });
  more.textContent = `Show older news (${older.length})`;
  more.hidden = false;
  more.addEventListener("click", () => {
    older.forEach((li) => { li.hidden = false; li.classList.add("is-in"); });
    more.parentElement.remove();
    if (older[0]) older[0].querySelector("a, h3")?.focus?.();
  });
})();
