/* =========================================================
   YORK ENGLISH — Check a certificate (verify.html)

   The QR code on a certificate opens verify?c=YEC-000123&k=ABCDE12345
   (js/cert-qr.js). This page asks the database function
   verify_certificate() (supabase/certificate-check.sql), which needs no
   sign-in and answers only when the number and the check code match a
   finished course. It shows only what is printed on the certificate.
   ========================================================= */
(function () {
  "use strict";
  const root = document.getElementById("verify");
  if (!root) return;
  const SITE = window.YORK_SITE || {};
  const pick = (c) => (c && c.url && c.key ? c : null);
  const CFG = pick(SITE.teacherPortal) || pick(SITE.reviewsDb);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDate = (iso) => { const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }); };
  const form = root.querySelector("[data-verify]"), out = root.querySelector("[data-verify-result]");
  const no = form.elements.no, code = form.elements.code;

  // Tidy what people type: "yec 123" → "YEC-000123", "abcde12345" → "ABCDE-12345".
  const tidyNo = (v) => { const d = String(v).replace(/[^0-9]/g, ""); return d ? `YEC-${d.padStart(6, "0")}` : String(v).trim().toUpperCase(); };
  const tidyCode = (v) => { const c = String(v).toUpperCase().replace(/[^0-9A-F]/g, ""); return c.length === 10 ? `${c.slice(0, 5)}-${c.slice(5)}` : String(v).trim().toUpperCase(); };

  function show(html, cls) { out.innerHTML = `<section class="tch-box vfy-result ${cls}">${html}</section>`; out.scrollIntoView({ block: "nearest", behavior: "smooth" }); }

  async function check() {
    no.value = tidyNo(no.value); code.value = tidyCode(code.value);
    if (!/^YEC-\d{6,}$/.test(no.value)) { show("<h2>Please type the certificate number</h2><p>It looks like <strong>YEC-000123</strong>.</p>", "is-warn"); no.focus(); return; }
    if (!/^[0-9A-F]{5}-[0-9A-F]{5}$/.test(code.value)) { show("<h2>Please type the check code</h2><p>It has 10 letters and numbers, like <strong>ABCDE-12345</strong>.</p>", "is-warn"); code.focus(); return; }
    if (!CFG) { show("<h2>The check isn't switched on yet</h2><p>Please email <a href=\"mailto:nest@yorkedu.study\">nest@yorkedu.study</a>.</p>", "is-warn"); return; }
    const btn = form.querySelector("button"); btn.disabled = true;
    out.innerHTML = '<p class="tch-loading">Checking…</p>';
    try {
      let r;
      try {
        r = await fetch(`${CFG.url.replace(/\/$/, "")}/rest/v1/rpc/verify_certificate`, {
          method: "POST", headers: { apikey: CFG.key, "Content-Type": "application/json" },
          body: JSON.stringify({ p_no: no.value, p_code: code.value }),
        });
      } catch (e) { throw new Error("No connection. Check your internet and try again."); }
      const d = await r.json().catch(() => null);
      if (!r.ok || !d) throw new Error("Something went wrong. Please try again.");
      if (d.valid) {
        show(`<p class="vfy-badge"><span aria-hidden="true">✓</span> Real certificate</p>
          <h2>This certificate is real</h2>
          <p>YORK ENGLISH confirms that this person finished the course below.</p>
          <dl class="vfy-list">
            <div><dt>Name</dt><dd>${esc(d.name)}</dd></div>
            <div><dt>Course</dt><dd>${esc(d.course)}</dd></div>
            ${d.level ? `<div><dt>Level reached</dt><dd>${esc(d.level)} (CEFR)</dd></div>` : ""}
            <div><dt>Term</dt><dd>${esc(d.term)}</dd></div>
            ${d.teacher ? `<div><dt>Teacher</dt><dd>${esc(d.teacher)}</dd></div>` : ""}
            <div><dt>Date</dt><dd>${esc(fmtDate(d.date))}</dd></div>
            <div><dt>Certificate number</dt><dd>${esc(d.number)}</dd></div>
          </dl>
          <p class="tch-small">Make sure the name and course match the paper certificate. Questions? Email <a href="mailto:nest@yorkedu.study">nest@yorkedu.study</a>.</p>`, "is-ok");
      } else {
        show(`<p class="vfy-badge"><span aria-hidden="true">✗</span> Not found</p>
          <h2>We couldn't find this certificate</h2>
          <p>Check the number and the check code again; they must both match. If they are right and you still see this, the certificate may not be real. Please email <a href="mailto:nest@yorkedu.study">nest@yorkedu.study</a> and we will check it for you.</p>`, "is-bad");
      }
    } catch (err) {
      show(`<h2>Couldn't check the certificate</h2><p>${esc(err.message)}</p>`, "is-warn");
    } finally { btn.disabled = false; }
  }

  form.addEventListener("submit", (e) => { e.preventDefault(); history.replaceState(null, "", `${location.pathname}?c=${encodeURIComponent(tidyNo(no.value))}&k=${encodeURIComponent(tidyCode(code.value).replace("-", ""))}`); check(); });
  const q = new URLSearchParams(location.search);
  if (q.get("c")) no.value = tidyNo(q.get("c"));
  if (q.get("k")) code.value = tidyCode(q.get("k"));
  if (q.get("c") && q.get("k")) check();
})();
