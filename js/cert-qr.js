/* =========================================================
   YORK ENGLISH — certificate check code and QR code

   Every certificate (YEC- and the report id) has a secret check code
   (reports.cert_code, supabase/certificate-check.sql). The certificate
   shows a QR code for
     https://www.yorkedu.study/verify?c=YEC-000123&k=ABCDE12345
   and the same number and code in words, so an employer or a university
   can scan it, or type them at yorkedu.study/verify, and see that it is
   real. Used by js/school.js (teacher portal) and js/student.js.
   Needs js/qrcode.js (qrcode-generator, MIT) loaded first.
   ========================================================= */
(function () {
  "use strict";
  const SITE = "https://www.yorkedu.study";
  const no = (id) => `YEC-${String(id).padStart(6, "0")}`;
  const fmt = (code) => { const c = String(code || "").toUpperCase(); return c.length === 10 ? `${c.slice(0, 5)}-${c.slice(5)}` : c; };
  const url = (id, code) => `${SITE}/verify?c=${no(id)}&k=${encodeURIComponent(String(code).toUpperCase())}`;

  // The QR code as one SVG path (black squares on white), sized by CSS.
  function qrSvg(text) {
    if (typeof window.qrcode !== "function") return "";
    const q = window.qrcode(0, "M");
    q.addData(text); q.make();
    const n = q.getModuleCount(), m = 2;   // 2 squares of white space around it
    let d = "";
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
    return `<svg class="qr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 2 * m} ${n + 2 * m}" shape-rendering="crispEdges" role="img" aria-label="QR code to check this certificate"><rect width="100%" height="100%" fill="#fff"/><path fill="#0B1F3A" d="${d}"/></svg>`;
  }

  // The "check this certificate" block for the bottom of a printed certificate.
  function block(id, code) {
    if (!code) return "";
    return `<div class="check">${qrSvg(url(id, code))}<p><strong>Check that this certificate is real</strong><br>Scan the QR code, or go to <strong>yorkedu.study/verify</strong><br>Certificate number <strong>${no(id)}</strong> · Check code <strong>${fmt(code)}</strong></p></div>`;
  }
  const CSS = ".check{display:flex;align-items:center;justify-content:center;gap:1rem;margin-top:1.6rem;text-align:left}.check .qr{width:96px;height:96px;flex:none}.check p{font-size:.78rem!important;color:#5A6780!important;margin:0;line-height:1.5}.check strong{color:#0B1F3A}";

  window.YorkCert = { no, fmt, url, qrSvg, block, CSS };
})();
