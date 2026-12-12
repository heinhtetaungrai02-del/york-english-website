/* Page script for announcements.html (moved out of the page so the security policy can block inline scripts). */
/* Switch the registration label and button on 16 December 2026. */
(function () {
  if (new Date() < new Date(2026, 11, 16)) return;
  const s = document.querySelector("[data-reg-status]");
  if (s) { s.textContent = "Registration now open"; s.classList.add("is-open"); }
  const b = document.querySelector("[data-reg-btn]");
  if (b) b.textContent = "Register now";
})();
