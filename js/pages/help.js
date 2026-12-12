/* Page script for help.html (moved out of the page so the security policy can block inline scripts). */
/* Filter: show only topics that contain every typed word */
(function () {
  const items = Array.from(document.querySelectorAll(".faq .acc-item"));
  const groups = Array.from(document.querySelectorAll(".faq-group"));
  const empty = document.querySelector(".faq-empty");
  const input = document.getElementById("help-q");
  const filter = () => {
    const words = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    items.forEach((it) => { it.hidden = !words.every((w) => it.textContent.toLowerCase().includes(w)); });
    groups.forEach((g) => { g.hidden = !g.querySelector(".acc-item:not([hidden])"); });
    empty.classList.toggle("is-shown", groups.every((g) => g.hidden));
  };
  input.addEventListener("input", filter);
  /* Arriving from search (help.html#topic): clear the filter so the topic is visible */
  window.addEventListener("hashchange", () => { if (input.value) { input.value = ""; filter(); } });
})();
