/* Page script for index.html (moved out of the page so the security policy can block inline scripts). */
/* Student review box: sends the review to our inbox (Formspree, subject "Student review").
   Nothing is shown on the site until the team adds approved reviews by hand. */
(function () {
  const f = document.getElementById("review-form");
  if (!f) return;
  const st = document.getElementById("review-status");
  const btn = f.querySelector('button[type="submit"]');
  const say = (cls, msg) => { st.hidden = false; st.className = "form-status " + cls; st.innerHTML = msg; };
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (f.elements._gotcha.value) return;
    const miss = [];
    if (!f.elements.name.value.trim()) miss.push("your first name");
    if (!f.querySelector('input[name="rating"]:checked')) miss.push("a star rating");
    if (f.elements.review.value.trim().length < 10) miss.push("a short review");
    if (!f.elements.consent.checked) miss.push("your permission (the tick box)");
    if (miss.length) { say("bad", "Please add " + miss.join(", ") + "."); return; }
    btn.disabled = true;
    try {
      const r = await fetch(f.dataset.endpoint, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(f) });
      if (!r.ok) throw new Error(r.status);
      f.reset();
      say("ok", "<strong>Thank you!</strong> Your review has been sent. Our team will read it soon.");
      if (window.yorkTrack) window.yorkTrack("review_submit");
    } catch (err) {
      say("bad", 'Sorry, that didn\'t work. Please try again or email <a href="mailto:nest@yorkedu.study">nest@yorkedu.study</a>.');
    } finally { btn.disabled = false; }
  });
})();
