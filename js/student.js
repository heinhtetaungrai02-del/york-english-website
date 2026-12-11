/* =========================================================
   YORK ENGLISH — Student portal (student.html)

   A student whose school record has "portal access" signs in with the
   email and password from their invitation and sees only their own:
   classes, upcoming lessons, attendance, homework marks and comments,
   shared reports and certificates, announcements and receipts.

   Everything comes from one database function, student_portal(), which
   returns only these fields: never teacher notes, office notes,
   attendance notes, staff messages or other students.
   student.html?demo=1 shows a made-up student.
   ========================================================= */
(function () {
  "use strict";
  const root = document.getElementById("stu");
  if (!root) return;

  const SITE = window.YORK_SITE || {};
  const pick = (c) => (c && c.url && c.key ? c : null);
  const CFG = pick(SITE.teacherPortal) || pick(SITE.reviewsDb);
  const KEY = "york-tch-session";   // shared with the teacher portal, so one sign-in works for both pages

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => isoDay(new Date());
  const toDate = (iso) => { const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number); return new Date(y, m - 1, d); };
  const fmtDate = (iso, long) => (iso ? toDate(iso).toLocaleDateString("en-GB", long ? { weekday: "short", day: "numeric", month: "short", year: "numeric" } : { day: "numeric", month: "short" }) : "");
  const fmtTime = (t) => { if (!t) return ""; const [h, m] = String(t).split(":").map(Number); return `${((h + 11) % 12) + 1}:${pad(m)} ${h < 12 ? "AM" : "PM"}`; };
  const money = (n) => `${Math.round(Number(n) || 0).toLocaleString("en-US")} MMK`;
  const METHODS = { cash: "Cash", kbzpay: "KBZPay", wavepay: "WavePay", ayapay: "AYA Pay", cbpay: "CB Pay", bank: "Bank transfer", other: "Other" };
  const ATT = { present: ["Present", "is-paid"], late: ["Late", "is-part"], absent: ["Absent", "is-unpaid"], excused: ["Excused", ""] };
  const pill = (t, c) => `<span class="tch-pill ${c || ""}">${esc(t)}</span>`;
  const store = {
    get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    del: (k) => { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } },
  };

  /* ---------- sign-in (Supabase Auth) ---------- */
  const base = CFG ? CFG.url.replace(/\/$/, "") : "";
  let session = store.get(KEY);
  const keep = (s) => { session = s; if (s) store.set(KEY, s); else store.del(KEY); };
  const fromAuth = (d) => ({ access_token: d.access_token, refresh_token: d.refresh_token,
    expires_at: Number(d.expires_at) || Math.floor(Date.now() / 1000) + (Number(d.expires_in) || 3600), user: d.user || (session && session.user) || null });
  async function auth(path, body, method, token) {
    const headers = { apikey: CFG.key, "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    let r;
    try { r = await fetch(`${base}/auth/v1/${path}`, { method: method || "POST", headers, body: body ? JSON.stringify(body) : undefined }); }
    catch (e) { throw new Error("No connection. Check your internet and try again."); }
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error_description || d.msg || d.message || "Something went wrong. Please try again.");
    return d;
  }
  async function token() {
    if (!session) throw Object.assign(new Error("Please sign in."), { auth: true });
    if (session.expires_at - 60 < Date.now() / 1000) {
      try { keep(fromAuth(await auth("token?grant_type=refresh_token", { refresh_token: session.refresh_token }))); }
      catch (e) { keep(null); throw Object.assign(new Error("Your session has ended. Please sign in again."), { auth: true }); }
    }
    return session.access_token;
  }
  async function portalData() {
    const t = await token();
    let r;
    try { r = await fetch(`${base}/rest/v1/rpc/student_portal`, { method: "POST", headers: { apikey: CFG.key, Authorization: `Bearer ${t}`, "Content-Type": "application/json" }, body: "{}" }); }
    catch (e) { throw new Error("No connection. Check your internet and try again."); }
    if (r.status === 401) { keep(null); throw Object.assign(new Error("Your session has ended. Please sign in again."), { auth: true }); }
    const d = await r.json().catch(() => null);
    if (!r.ok) throw new Error((d && d.message) || "Couldn't load your page. Please try again.");
    return d;
  }

  /* ---------- screens ---------- */
  const lion = '<img class="tch-auth__lion" src="assets/img/lion-red.svg" alt="" aria-hidden="true">';
  const demoBtn = '<button class="tch-link" type="button" data-demo>See the student portal with a sample student (demo)</button>';

  function showSignIn(message, mode) {
    const reset = mode === "reset";
    root.innerHTML = `
      <form class="tch-auth" novalidate>
        ${lion}
        <h2>${reset ? "Reset your password" : "Student sign-in"}</h2>
        <p>${reset ? "Write your email and we'll send you a link to choose a new password." : "Sign in with the email and password from your invitation."}</p>
        <div class="field"><label for="stu-email">Email</label><input id="stu-email" name="email" type="email" autocomplete="email" required></div>
        ${reset ? "" : '<div class="field"><label for="stu-pass">Password</label><input id="stu-pass" name="password" type="password" autocomplete="current-password" required></div>'}
        <p class="tch-form-status${message ? " is-bad" : ""}" role="status" aria-live="polite">${esc(message || "")}</p>
        <button class="btn" type="submit">${reset ? "Send reset link" : "Sign in"}</button>
        <p class="tch-auth__links">
          <button class="tch-link" type="button" data-switch>${reset ? "Back to sign-in" : "Forgot your password?"}</button>
          ${demoBtn}
        </p>
        <p class="tch-small">No account yet? Ask the York English office to give you student portal access.</p>
      </form>`;
    const form = root.querySelector("form"), st = form.querySelector(".tch-form-status");
    form.querySelector("[data-switch]").addEventListener("click", () => showSignIn("", reset ? "" : "reset"));
    form.querySelector("[data-demo]").addEventListener("click", () => { location.search = "?demo=1"; });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = form.elements.email.value.trim();
      if (!email) { st.className = "tch-form-status is-bad"; st.textContent = "Please write your email."; return; }
      st.className = "tch-form-status"; st.textContent = reset ? "Sending…" : "Signing in…";
      try {
        if (reset) {
          await auth(`recover?redirect_to=${encodeURIComponent(location.origin + location.pathname)}`, { email });
          st.textContent = "If that email has an account, a reset link is on its way. Check your inbox.";
        } else {
          keep(fromAuth(await auth("token?grant_type=password", { email, password: form.elements.password.value })));
          load();
        }
      } catch (err) { st.className = "tch-form-status is-bad"; st.textContent = err.message; }
    });
  }

  function showSetPassword() {
    root.innerHTML = `
      <form class="tch-auth" novalidate>
        ${lion}<h2>Choose your password</h2>
        <p>Use at least 8 characters. You'll use it with your email to sign in.</p>
        <div class="field"><label for="stu-new">New password</label><input id="stu-new" name="password" type="password" autocomplete="new-password" required></div>
        <p class="tch-form-status" role="status" aria-live="polite"></p>
        <button class="btn" type="submit">Save password</button>
      </form>`;
    const form = root.querySelector("form"), st = form.querySelector(".tch-form-status");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const pw = form.elements.password.value;
      if (pw.length < 8) { st.className = "tch-form-status is-bad"; st.textContent = "Please use at least 8 characters."; return; }
      try { await auth("user", { password: pw }, "PUT", await token()); load(); }
      catch (err) { st.className = "tch-form-status is-bad"; st.textContent = err.message; }
    });
  }

  async function signOut() {
    const t = session && session.access_token;
    keep(null);
    if (t) await auth("logout", null, "POST", t).catch(() => {});
    showSignIn("");
  }

  async function load(demo) {
    root.innerHTML = '<p class="tch-loading">Loading your page…</p>';
    try {
      const d = demo || await portalData();
      if (!d) {
        root.innerHTML = `<div class="tch-auth">${lion}<h2>No student portal yet</h2>
          <p>You're signed in, but this account doesn't have student portal access. Teachers use the <a href="teachers">teacher portal</a>. Students: please ask the York English office.</p>
          <button class="btn btn--navy" type="button" data-out>Sign out</button></div>`;
        root.querySelector("[data-out]").addEventListener("click", signOut);
        return;
      }
      render(d, !!demo);
    } catch (err) {
      if (err.auth) showSignIn(err.message);
      else root.innerHTML = `<p class="tch-loading">${esc(err.message)} <button class="tch-link" type="button" onclick="location.reload()">Try again</button></p>`;
    }
  }

  function render(d, demo) {
    const cls = Object.fromEntries(d.classes.map((c) => [c.id, c]));
    const cname = (id) => (cls[id] || {}).name || "";
    const upcoming = d.lessons.filter((l) => l.date >= today() && l.status !== "cancelled").slice(0, 8);
    const end = (l) => { if (!l.start) return ""; const [h, m] = l.start.split(":").map(Number); const t = h * 60 + m + (Number(l.minutes) || 90); return `${fmtTime(l.start)}–${fmtTime(`${pad(Math.floor(t / 60) % 24)}:${pad(t % 60)}`)}`; };
    const attRate = (id) => { const rows = d.attendance.filter((a) => a.class_id === id && a.status !== "excused"); return rows.length ? Math.round(rows.filter((a) => a.status !== "absent").length / rows.length * 100) : null; };
    const hwState = (h) => (h.score !== null && h.score !== undefined ? pill(`${Number(h.score)} / ${Number(h.max)}`, "is-paid") : h.submitted ? pill("Handed in", "is-part") : h.due && h.due < today() ? pill("Not handed in", "is-unpaid") : pill(h.due ? `Due ${fmtDate(h.due)}` : "To do", ""));
    root.innerHTML = `
      ${demo ? '<p class="tch-demo-note"><strong>Demo:</strong> a made-up student. <a href="student">Leave the demo</a>.</p>' : ""}
      <div class="tch-bar">
        <p>Hello, <strong>${esc(d.student.full_name)}</strong>${d.student.level ? ` <span class="tch-chip tch-chip--navy">Level ${esc(d.student.level)}</span>` : ""}</p>
        <div class="tch-bar__actions">${demo ? "" : '<button class="tch-btn-sm" type="button" data-out>Sign out</button>'}</div>
      </div>
      <div class="tch-school">
        ${d.announcements.length ? `<section><h2 class="tch-h">News from school</h2><ul class="tch-news">${d.announcements.slice(0, 5).map((a) => `
          <li class="tch-box${a.pinned ? " is-pinned" : ""}"><p class="tch-class-meta">${pill(a.class || "Whole school", "is-paid")}<span>${esc(fmtDate(a.date, true))}</span></p><h3>${esc(a.title)}</h3>${a.body ? `<p>${esc(a.body).replace(/\n/g, "<br>")}</p>` : ""}</li>`).join("")}</ul></section>` : ""}

        <section>
          <h2 class="tch-h">My classes</h2>
          ${d.classes.length ? `<div class="tch-kpis">${d.classes.map((c) => { const r = attRate(c.id); return `
            <div class="tch-kpi"><span>${esc(c.level ? `Level ${c.level}` : "Class")}</span><strong>${esc(c.name)}</strong>
            <small>${esc(c.schedule || "")}${c.teacher ? `<br>Teacher: ${esc(c.teacher)}` : ""}<br>Attendance: ${r === null ? "–" : `${r}%`}</small></div>`; }).join("")}</div>` : '<p class="tch-muted">You are not in a class right now.</p>'}
        </section>

        <div class="tch-fee-grid">
          <section class="tch-box">
            <h2 class="tch-h">Next lessons</h2>
            ${upcoming.length ? `<ul class="tch-todo">${upcoming.map((l) => `<li><strong>${esc(l.date === today() ? "Today" : fmtDate(l.date, true))}${l.start ? ` · ${esc(end(l))}` : ""}</strong><span>${esc(cname(l.class_id))} · ${esc(l.topic)}</span></li>`).join("")}</ul>` : '<p class="tch-muted">No lessons planned yet.</p>'}
          </section>
          <section class="tch-box">
            <h2 class="tch-h">My attendance</h2>
            ${d.attendance.length ? `<ul class="tch-todo">${d.attendance.slice(0, 8).map((a) => `<li><strong>${esc(fmtDate(a.date, true))} ${pill(ATT[a.status][0], ATT[a.status][1])}</strong><span>${esc(cname(a.class_id))} · ${esc(a.topic)}</span></li>`).join("")}</ul>` : '<p class="tch-muted">No attendance yet.</p>'}
          </section>
        </div>

        <section>
          <h2 class="tch-h">Homework</h2>
          ${d.homework.length ? `<div class="tch-table-wrap"><table class="tch-table tch-table--fees">
            <thead><tr><th scope="col">Homework</th><th scope="col">Due</th><th scope="col">Result</th><th scope="col">Teacher's comment</th></tr></thead>
            <tbody>${d.homework.map((h) => `<tr><th scope="row">${esc(h.title)}<small>${esc(cname(h.class_id))}${h.details ? ` · ${esc(h.details)}` : ""}</small></th>
              <td class="tch-num">${esc(h.due ? fmtDate(h.due) : "–")}</td><td>${hwState(h)}</td><td>${esc(h.comment) || '<span class="tch-muted">–</span>'}</td></tr>`).join("")}</tbody>
          </table></div>` : '<p class="tch-muted">No homework yet.</p>'}
        </section>

        <section>
          <h2 class="tch-h">Reports and certificates</h2>
          ${d.reports.length ? `<ul class="tch-news">${d.reports.map((r, i) => `
            <li class="tch-box"><p class="tch-class-meta">${pill(r.term, "is-paid")}${r.completed ? ` ${pill("Course completed", "is-paid")}` : ""}<span>${esc(r.class)}${r.teacher ? ` · ${esc(r.teacher)}` : ""}</span></p>
              <p>Attendance <strong>${r.attendance_pct === null ? "–" : `${r.attendance_pct}%`}</strong> · Homework <strong>${r.homework_pct === null ? "–" : `${r.homework_pct}%`}</strong>${r.level ? ` · Level reached <strong>${esc(r.level)}</strong>` : ""}</p>
              ${r.comment ? `<p>${esc(r.comment).replace(/\n/g, "<br>")}</p>` : ""}
              <p><button class="tch-btn-sm" type="button" data-report="${i}">Print report</button> ${r.completed ? `<button class="tch-btn-sm" type="button" data-cert="${i}">My certificate</button>` : ""}</p>
            </li>`).join("")}</ul>` : '<p class="tch-muted">Your teacher hasn\'t shared a report yet.</p>'}
        </section>

        <section>
          <h2 class="tch-h">My payments</h2>
          ${d.payments.length ? `<div class="tch-table-wrap"><table class="tch-table tch-table--fees">
            <thead><tr><th scope="col">Receipt</th><th scope="col">Date</th><th scope="col">Class</th><th scope="col">Amount</th><th scope="col">Paid by</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead>
            <tbody>${d.payments.map((p, i) => `<tr${p.void ? ' class="is-void"' : ""}><th scope="row">YE-${String(p.id).padStart(6, "0")}${p.void ? ` ${pill("Cancelled", "is-unpaid")}` : ""}</th>
              <td>${esc(fmtDate(p.date))}</td><td>${esc(p.class)}</td><td class="tch-num tch-amount">${money(p.amount)}</td><td>${esc(METHODS[p.method] || p.method)}</td>
              <td class="tch-actions">${p.void ? "" : `<button class="tch-btn-sm" type="button" data-receipt="${i}">Receipt</button>`}</td></tr>`).join("")}</tbody>
          </table></div>` : '<p class="tch-muted">No payments recorded.</p>'}
        </section>

        <p class="tch-small">Only you can see this page. It shows your own classes, marks, reports and payments. Something wrong? Email <a href="mailto:nest@yorkedu.study">nest@yorkedu.study</a>. See our <a href="privacy#class-records">privacy policy</a>.</p>
      </div>`;
    const out = root.querySelector("[data-out]");
    if (out) out.addEventListener("click", signOut);
    root.querySelectorAll("[data-receipt]").forEach((b) => b.addEventListener("click", () => printReceipt(d, d.payments[Number(b.dataset.receipt)])));
    root.querySelectorAll("[data-report]").forEach((b) => b.addEventListener("click", () => printReport(d, d.reports[Number(b.dataset.report)])));
    root.querySelectorAll("[data-cert]").forEach((b) => b.addEventListener("click", () => printCertificate(d, d.reports[Number(b.dataset.cert)])));
  }

  /* ---------- printable pages ---------- */
  const CSS = `body{font-family:Arial,Helvetica,sans-serif;color:#0B1F3A;margin:2rem auto;padding:0 1rem}
    .wrap{max-width:560px;margin:auto}.top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:4px solid #E50920;padding-bottom:.8rem}
    .brand{font-weight:900;font-size:1.6rem;letter-spacing:.06em}.brand span{color:#E50920}h1{font-size:1rem;margin:0;text-transform:uppercase;letter-spacing:.1em;color:#5A6780}
    table{width:100%;border-collapse:collapse;margin:1.2rem 0}th,td{text-align:left;padding:.55rem 0;border-bottom:1px solid #E3E7EE;vertical-align:top}th{width:40%;color:#5A6780;font-weight:600}
    p{font-size:.85rem;color:#5A6780}.print{font:inherit;padding:.6rem 1.2rem;border:0;border-radius:8px;background:#0B1F3A;color:#fff;cursor:pointer;margin-top:1rem}@media print{.print{display:none}}`;
  function printDoc(title, body, css) {
    const w = window.open("", "_blank");
    if (!w) { alert("Your browser blocked the new window. Please allow pop-ups for this site."); return; }
    w.document.write(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${CSS}${css || ""}</style></head><body>${body}<button class="print" type="button" onclick="window.print()">Print or save as PDF</button></body></html>`);
    w.document.close();
  }
  const row = (k, v) => (v ? `<tr><th>${k}</th><td>${v}</td></tr>` : "");
  function printReceipt(d, p) {
    const no = `YE-${String(p.id).padStart(6, "0")}`;
    printDoc(`Receipt ${no}`, `<div class="wrap"><div class="top"><div class="brand">YORK <span>ENGLISH</span></div><h1>Payment receipt</h1></div><table>
      ${row("Receipt number", `<strong>${no}</strong>`)}${row("Date paid", esc(fmtDate(p.date, true)))}${row("Student", esc(d.student.full_name))}${row("Class", esc(p.class))}
      <tr><th>Amount</th><td style="font-size:1.4rem;font-weight:800">${money(p.amount)}</td></tr>${row("Paid by", esc(METHODS[p.method] || p.method))}</table>
      <p>Thank you for your payment. York English · yorkedu.study · nest@yorkedu.study</p></div>`);
  }
  function printReport(d, r) {
    printDoc(`Report ${r.term}`, `<div class="wrap"><div class="top"><div class="brand">YORK <span>ENGLISH</span></div><h1>Student report · ${esc(r.term)}</h1></div><table>
      ${row("Student", `<strong>${esc(d.student.full_name)}</strong>`)}${row("Class", esc(r.class))}${row("Teacher", esc(r.teacher))}
      ${row("Attendance", r.attendance_pct === null ? "–" : `${r.attendance_pct}%`)}${row("Homework average", r.homework_pct === null ? "–" : `${r.homework_pct}%`)}
      ${row("Level reached", esc(r.level || ""))}${row("Course", r.completed ? "Completed" : "")}</table>
      <h2 style="font-size:1rem">Teacher's comment</h2><p style="font-size:1rem;color:#0B1F3A;white-space:pre-wrap">${esc(r.comment)}</p>
      <p>York English · yorkedu.study · ${esc(fmtDate(r.date, true))}</p></div>`);
  }
  function printCertificate(d, r) {
    const no = `YEC-${String(r.id).padStart(6, "0")}`;
    printDoc(`Certificate ${no}`, `<div class="cert"><div class="brand">YORK <span>ENGLISH</span></div><p class="kicker">Certificate of completion</p>
      <p>This is to certify that</p><p class="name">${esc(d.student.full_name)}</p><p>has completed the course</p>
      <p class="course">${esc(r.class)}${r.level ? ` · level ${esc(r.level)}` : ""}</p><p>${esc(r.term)}</p>
      <div class="sign"><div><span></span>${esc(r.teacher || "Teacher")}<br><small>Teacher</small></div><div><span></span>York English<br><small>${esc(fmtDate(r.date, true))}</small></div></div>
      <p class="no">Certificate number ${no} · yorkedu.study</p></div>`, `
      @page{size:A4 landscape;margin:12mm}.cert{max-width:900px;margin:auto;text-align:center;border:10px solid #0B1F3A;outline:4px solid #E50920;outline-offset:-22px;padding:3.5rem 3rem}
      .cert .brand{font-size:2rem}.kicker{text-transform:uppercase;letter-spacing:.2em;font-weight:700;color:#E50920!important;margin:1rem 0 1.6rem}
      .cert p{font-size:1rem;color:#0B1F3A}.name{font-size:2.4rem!important;font-weight:800;margin:.4rem 0;border-bottom:2px solid #E3E7EE;display:inline-block;padding:0 1.5rem .3rem}
      .course{font-size:1.3rem!important;font-weight:700}.sign{display:flex;justify-content:space-around;margin-top:2.5rem}.sign div{min-width:220px}
      .sign span{display:block;border-top:2px solid #0B1F3A;margin-bottom:.4rem}.no{font-size:.8rem!important;color:#5A6780!important;margin-top:2rem}`);
  }

  /* ---------- a made-up student for the demo ---------- */
  function demoData() {
    const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return isoDay(d); };
    return {
      student: { full_name: "Aye Chan Mon", level: "B1", status: "active" },
      classes: [{ id: 1, name: "B1 Evening Conversation", level: "B1", schedule: "Mon & Wed, 7:00–8:30 PM (Myanmar time)", teacher: "Demo Teacher" }],
      lessons: [[-2, "Giving opinions", "taught"], [0, "Travel plans", "planned"], [5, "Phrasal verbs for daily life", "planned"], [7, "Review and speaking test", "planned"]]
        .map(([n, topic, status]) => ({ class_id: 1, date: day(n), start: "19:00:00", minutes: 90, topic, status })),
      attendance: [[-2, "Giving opinions", "present"], [-7, "Food and ordering at a restaurant", "late"], [-14, "Talking about your weekend", "present"]]
        .map(([n, topic, status]) => ({ class_id: 1, date: day(n), topic, status })),
      homework: [
        { class_id: 1, title: "Learn 10 phrasal verbs", details: "From the word trainer.", due: day(6), max: 10, score: null, submitted: false, comment: "" },
        { class_id: 1, title: "Write about your last holiday (120 words)", details: "Use at least 5 past simple verbs.", due: day(-5), max: 20, score: 14, submitted: true, comment: "" },
      ],
      reports: [{ id: 1012, class: "B1 Evening Conversation", term: "2026 Term 3", attendance_pct: 86, homework_pct: 70, level: "B1", completed: true, teacher: "Demo Teacher", date: day(-2),
        comment: "Speaks with more confidence every week and asks great follow-up questions. Next: practise past tenses in longer stories." }],
      announcements: [
        { title: "New term timetable is ready", body: "Check your classes for next term here. Classes start in January.", pinned: true, date: day(-5), class: "" },
        { title: "Bring a travel photo on Wednesday", body: "We'll describe our favourite trips. Any photo from your phone is fine.", pinned: false, date: day(-1), class: "B1 Evening Conversation" },
      ],
      payments: [{ id: 128, date: day(-40), amount: 150000, method: "cash", class: "B1 Evening Conversation", void: false }],
    };
  }

  /* ---------- start ---------- */
  (async function start() {
    if (new URLSearchParams(location.search).get("demo") === "1") return load(demoData());
    if (!CFG) { root.innerHTML = `<div class="tch-auth">${lion}<h2>Not set up yet</h2><p>The student portal isn't switched on yet.</p>${demoBtn}</div>`; root.querySelector("[data-demo]").addEventListener("click", () => { location.search = "?demo=1"; }); return; }
    const h = new URLSearchParams(location.hash.replace(/^#/, ""));
    if (h.has("access_token") || h.has("error_description")) {
      history.replaceState(null, "", location.pathname + location.search);
      if (h.get("error_description")) return showSignIn(h.get("error_description").replace(/\+/g, " "));
      keep(fromAuth({ access_token: h.get("access_token"), refresh_token: h.get("refresh_token"), expires_in: h.get("expires_in"), expires_at: h.get("expires_at") }));
      if (h.get("type") === "invite" || h.get("type") === "recovery") return showSetPassword();
    }
    if (session) return load();
    showSignIn("");
  })();
})();
