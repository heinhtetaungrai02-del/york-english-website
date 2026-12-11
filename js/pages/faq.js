/* Page script for faq.html (moved out of the page so the security policy can block inline scripts). */
(function () {
  const items = Array.from(document.querySelectorAll(".faq .acc-item"));
  const groups = Array.from(document.querySelectorAll(".faq-group"));
  const empty = document.querySelector(".faq-empty");
  const input = document.getElementById("faq-q");

  /* Search: show only questions that contain every typed word */
  input.addEventListener("input", () => {
    const words = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    items.forEach((it) => {
      const text = it.textContent.toLowerCase();
      it.hidden = !words.every((w) => text.includes(w));
    });
    groups.forEach((g) => { g.hidden = !g.querySelector(".acc-item:not([hidden])"); });
    empty.classList.toggle("is-shown", groups.every((g) => g.hidden));
  });

  /* Structured data so search engines can read the questions and answers */
  const ld = document.createElement("script");
  ld.type = "application/ld+json";
  ld.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.querySelector(".t").textContent.trim(),
      acceptedAnswer: { "@type": "Answer", text: it.querySelector(".inner").textContent.replace(/\s+/g, " ").trim() }
    }))
  });
  document.head.appendChild(ld);
})();
