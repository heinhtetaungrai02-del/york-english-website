/* =========================================================
   YORK ENGLISH — Student portal (student.html)

   A student whose school record has "portal access" signs in with the
   email and password from their invitation and sees only their own:
   classes, upcoming lessons, attendance, homework marks and comments,
   shared reports and certificates, announcements and receipts.

   Join class: when a class has a Zoom (or Meet) link, its lessons get a
   "Join class" button from 15 minutes before the start until the end.
   The link itself comes from join_lesson() only at that time, and the
   same call marks the student present (or late, after 10 minutes).

   Everything comes from one database function, student_portal(), which
   returns only these fields: never teacher notes, office notes,
   attendance notes, staff messages or other students.

   Online courses (the Courses tab): lms_my_courses(), lms_lesson() and
   lms_submit() in supabase/courses.sql. A lesson opens when the one before
   it is finished; quizzes are marked on the server, which never sends the
   right answers before the student has passed.

   Homework upload (Homework tab): a photo, a file or a voice recording goes
   to the private storage bucket "homework-files" (folder: my school student
   id / homework id), then hw_submit() records it and ticks "Handed in".
   hw_remove() takes a file back before the teacher marks it. See
   supabase/homework-upload.sql.
   ========================================================= */
(function () {
  "use strict";
  const root = document.getElementById("stu");
  if (!root) return;

  const SITE = window.YORK_SITE || {};
  const pick = (c) => (c && c.url && c.key ? c : null);
  const CFG = pick(SITE.teacherPortal) || pick(SITE.reviewsDb);
  const KEY = "york-tch-session";   // shared with the teacher portal, so one sign-in works for both pages
  const EMAIL_KEY = "york-stu-email";   // the last email that signed in here (on this device only)

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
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
  async function rpc(name, body, failMsg) {
    const t = await token();
    let r;
    try { r = await fetch(`${base}/rest/v1/rpc/${name}`, { method: "POST", headers: { apikey: CFG.key, Authorization: `Bearer ${t}`, "Content-Type": "application/json" }, body: JSON.stringify(body || {}) }); }
    catch (e) { throw new Error("No connection. Check your internet and try again."); }
    if (r.status === 401) { keep(null); throw Object.assign(new Error("Your session has ended. Please sign in again."), { auth: true }); }
    const d = await r.json().catch(() => null);
    if (!r.ok) throw new Error((d && d.message) || failMsg);
    return d;
  }
  const portalData = () => rpc("student_portal", {}, "Couldn't load your page. Please try again.");
  // Online courses: null when the courses database isn't set up yet (the tab is then hidden).
  // Handed-in homework files: null when homework upload isn't set up yet (the buttons are then hidden).
  const fileData = () => rpc("hw_my_files", {}, "Couldn't load your files.").catch((e) => { if (e.auth) throw e; return null; });
  const courseData = () => rpc("lms_my_courses", {}, "Couldn't load your courses.").catch((e) => { if (e.auth) throw e; return null; });

  /* ---------- join class ---------- */
  // Lesson dates and times are Myanmar time (UTC+6:30, no daylight saving).
  const MM_OFFSET = 390;
  const OPEN_EARLY = 15 * 60000;
  const lessonStart = (l) => { const [y, m, d] = l.date.split("-").map(Number); const [h, mi] = l.start.split(":").map(Number); return Date.UTC(y, m - 1, d, h, mi) - MM_OFFSET * 60000; };
  const lessonEnd = (l) => lessonStart(l) + (Number(l.minutes) || 90) * 60000;
  let joinTimer = null;
  // Every 15 seconds: the Next class countdown, and Join buttons open or closed.
  function tick() {
    const now = Date.now();
    const card = root.querySelector("[data-next]");
    if (card) {
      const start = Number(card.dataset.start), end = Number(card.dataset.end), live = now >= start && now <= end;
      card.classList.toggle("is-live", live);
      const label = card.querySelector("[data-next-label]"), count = card.querySelector("[data-countdown]");
      if (label) label.textContent = live ? "On now" : "Next class";
      if (count) count.textContent = live ? `Live · ${until(end - now)} left` : now < start ? `Starts in ${until(start - now)}` : "Finished";
    }
    root.querySelectorAll("[data-join]").forEach((b) => {
      if (b.dataset.busy) return;
      const open = now >= Number(b.dataset.opens) && now <= Number(b.dataset.ends);
      b.disabled = !open;
      const li = b.closest("li"); if (li) li.classList.toggle("is-live", open);
      const msg = b.parentElement.querySelector(".stu-join__msg");
      if (msg && !msg.dataset.done) msg.textContent = open ? "Your class is open now." : now > Number(b.dataset.ends) ? "This lesson has finished." : "Opens 15 minutes before the start.";
    });
  }
  async function join(b, lessonId) {
    const msg = b.parentElement.querySelector(".stu-join__msg");
    // Open the new tab now, while the tap still counts, so pop-up blockers allow it.
    const w = window.open("", "_blank");
    b.dataset.busy = "1"; b.disabled = true; msg.className = "stu-join__msg"; msg.dataset.done = "1"; msg.textContent = "Joining…";
    try {
      const d = await rpc("join_lesson", { p_lesson: lessonId }, "Couldn't join the class. Please try again.");
      const url = String((d && d.url) || "");
      if (!/^https?:\/\/\S+$/i.test(url)) throw new Error("Your teacher hasn't added a class link yet.");
      const said = { present: "✅ You're marked present.", late: "🕐 You're marked late." }[d.status] || "";
      msg.innerHTML = `${esc(said)} The class is opening… <a href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open it again</a>`;
      if (w) { w.opener = null; w.location.href = url; } else location.href = url;
    } catch (err) {
      if (w) w.close();
      msg.className = "stu-join__msg is-bad"; msg.textContent = err.message;
      if (err.auth) setTimeout(() => showSignIn(err.message), 1500);
    } finally {
      delete b.dataset.busy; tick();
    }
  }


  /* ---------- screens ---------- */
  const lion = '<img class="tch-auth__lion" src="assets/img/lion-red.svg" alt="" aria-hidden="true">';

  function showSignIn(message, mode) {
    const reset = mode === "reset";
    hideTabBar(); clearInterval(joinTimer);
    root.innerHTML = `
      <form class="tch-auth" novalidate>
        ${lion}
        <h2>${reset ? "Reset your password" : "Student sign-in"}</h2>
        <p>${reset ? "Write your email and we'll send you a link to choose a new password." : "Sign in with the email and password from your invitation."}</p>
        <div class="field"><label for="stu-email">Email</label><input id="stu-email" name="email" type="email" autocomplete="email" inputmode="email" value="${esc(store.get(EMAIL_KEY) || "")}" required></div>
        ${reset ? "" : `<div class="field"><div class="stu-label-row"><label for="stu-pass">Password</label><button class="tch-link" type="button" data-show aria-controls="stu-pass" aria-pressed="false">Show</button></div><input id="stu-pass" name="password" type="password" autocomplete="current-password" required></div>`}
        <p class="tch-form-status${message ? " is-bad" : ""}" role="status" aria-live="polite">${esc(message || "")}</p>
        <button class="btn" type="submit">${reset ? "Send reset link" : "Sign in"}</button>
        <p class="tch-auth__links">
          <button class="tch-link" type="button" data-switch>${reset ? "Back to sign-in" : "Forgot your password?"}</button>
        </p>
        <p class="tch-small">No account yet? Ask the York English office to give you student portal access.</p>
      </form>`;
    const form = root.querySelector("form"), st = form.querySelector(".tch-form-status");
    form.querySelector("[data-switch]").addEventListener("click", () => showSignIn("", reset ? "" : "reset"));
    const show = form.querySelector("[data-show]");
    if (show) show.addEventListener("click", () => {
      const inp = form.elements.password, on = inp.type === "password";
      inp.type = on ? "text" : "password"; show.textContent = on ? "Hide" : "Show"; show.setAttribute("aria-pressed", String(on));
    });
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
          store.set(EMAIL_KEY, email);   // so next time only the password is needed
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

  function hideTabBar() {
    document.body.classList.remove("stu-has-tabs", "stu-in");
    const bar = document.getElementById("stu-tabbar"); if (bar) bar.remove();
  }

  async function load() {
    hideTabBar();
    root.innerHTML = '<p class="tch-loading">Loading your page…</p>';
    try {
      const [d, cs, fs] = await Promise.all([portalData(), courseData(), fileData()]);
      courses = cs; hwFiles = fs;
      if (!d) {
        root.innerHTML = `<div class="tch-auth">${lion}<h2>No student portal yet</h2>
          <p>You're signed in, but this account doesn't have student portal access. Teachers use the <a href="teachers">teacher portal</a>. Students: please ask the York English office.</p>
          <button class="btn btn--navy" type="button" data-out>Sign out</button></div>`;
        root.querySelector("[data-out]").addEventListener("click", signOut);
        return;
      }
      render(d);
    } catch (err) {
      if (err.auth) showSignIn(err.message);
      else root.innerHTML = `<p class="tch-loading">${esc(err.message)} <button class="tch-link" type="button" data-reload>Try again</button></p>`;
    }
  }

  /* ---------- app-style layout ----------
     A "Next class" card with a countdown and the Join button, and four tabs
     (Home, Homework, Reports, Payments): along the top on computers, as a bar
     at the bottom of the screen on phones. The tab is kept in the address
     (#homework …) so the Back button and links work. */
  const TABS = [
    { id: "home", label: "Home", icon: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>' },
    { id: "homework", label: "Homework", icon: '<path d="M6 3h12v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 8h6M8 12h6"/>' },
    { id: "courses", label: "Courses", icon: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M10 8.5v5l4-2.5z"/><path d="M8 21h8"/>' },
    { id: "reports", label: "Reports", icon: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14 7 22l5-3 5 3-1.5-8"/>' },
    { id: "payments", label: "Payments", icon: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6"/>' },
  ];
  const icon = (p) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const tabFromHash = () => (TABS.find((t) => location.hash === `#${t.id}`) || TABS[0]).id;
  let tab = tabFromHash();
  let data = null;
  let courses = null;     // from lms_my_courses()
  let hwFiles = null;     // from hw_my_files()
  let lessonOpen = null;  // the lesson being studied: { lesson, course, index, result, answers }
  window.addEventListener("hashchange", () => { const t = tabFromHash(); if (data && t !== tab) { tab = t; render(data); } });

  // Today in Myanmar, where lesson dates are set.
  const mmDay = (plusDays) => { const d = new Date(Date.now() + MM_OFFSET * 60000 + (plusDays || 0) * 86400000); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; };
  const dayName = (iso) => (iso === mmDay() ? "Today" : iso === mmDay(1) ? "Tomorrow" : fmtDate(iso, true));
  const span = (l) => { if (!l.start) return ""; const [h, m] = l.start.split(":").map(Number); const t = h * 60 + m + (Number(l.minutes) || 90); return `${fmtTime(l.start)}–${fmtTime(`${pad(Math.floor(t / 60) % 24)}:${pad(t % 60)}`)}`; };
  const until = (ms) => {
    const m = Math.max(1, Math.round(ms / 60000));
    if (m < 60) return `${m} min`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h} h${m % 60 ? ` ${m % 60} min` : ""}`;
    const d = Math.floor(h / 24);
    return `${d} day${d === 1 ? "" : "s"}${h % 24 ? ` ${h % 24} h` : ""}`;
  };
  // Lessons still to come (or on now), soonest first.
  const comingLessons = (d) => {
    const now = Date.now(), t = mmDay();
    return d.lessons.filter((l) => l.status !== "cancelled" && (l.start ? lessonEnd(l) > now : l.date >= t))
      .sort((a, b) => (a.date + (a.start || "99")).localeCompare(b.date + (b.start || "99")));
  };
  const greet = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; };
  const isTodo = (h) => (h.score === null || h.score === undefined) && !h.submitted;

  // A "Join class" button. In the list: only for lessons in the next day; on the Next class card: always.
  function joinBox(d, l, always) {
    const c = d.classes.find((x) => x.id === l.class_id) || {};
    if (!l.id || !l.start || !c.has_link) return "";
    const start = lessonStart(l), ends = lessonEnd(l);
    if (ends < Date.now() || (!always && start - Date.now() > 24 * 3600000)) return "";
    return `<span class="stu-join"><button class="btn" type="button" data-join="${l.id}" data-opens="${start - OPEN_EARLY}" data-ends="${ends}" disabled><span aria-hidden="true">🎥</span> Join class</button><span class="stu-join__msg" role="status" aria-live="polite"></span></span>`;
  }

  function nextCard(d, l, cname) {
    if (!l) return `<section class="stu-next is-empty" aria-label="Next class"><p class="stu-next__kicker">Next class</p>
      <h2 class="stu-next__title">Nothing planned yet</h2><p class="stu-next__topic">Your teacher hasn't planned your next lesson. Check back soon.</p></section>`;
    const timed = !!l.start;
    return `<section class="stu-next" aria-label="Next class"${timed ? ` data-next data-start="${lessonStart(l)}" data-end="${lessonEnd(l)}"` : ""}>
      <p class="stu-next__kicker"><span data-next-label>Next class</span>${timed ? '<span class="stu-next__count" data-countdown></span>' : ""}</p>
      <h2 class="stu-next__title">${esc(cname(l.class_id))}</h2>
      <p class="stu-next__topic">${esc(l.topic)}</p>
      <p class="stu-next__when">${esc(dayName(l.date))}${timed ? ` · ${esc(span(l))} <small>Myanmar time</small>` : ""}</p>
      ${joinBox(d, l, true)}
    </section>`;
  }

  // "Due tomorrow", "Due Fri, 18 Dec 2026", or "Late: was due …".
  const dueText = (h) => (!h.due ? "" : isTodo(h) && h.due < mmDay() ? `Late: was due ${fmtDate(h.due, true)}` : `Due ${dayName(h.due).replace(/^(Today|Tomorrow)$/, (w) => w.toLowerCase())}`);
  const todoList = (d) => d.homework.filter(isTodo).sort((a, b) => String(a.due || "9999").localeCompare(String(b.due || "9999")));

  // Home: the homework still to hand in, soonest first, with one button to the Homework tab.
  function homeworkBox(d, cname) {
    if (!d.homework.length) return "";
    const todo = todoList(d);
    if (!todo.length) return '<section class="tch-box stu-home-hw"><h2 class="tch-h">Homework</h2><p class="tch-muted">All done. Well done!</p></section>';
    return `<section class="tch-box stu-home-hw"><h2 class="tch-h">Homework to do (${todo.length})</h2>
      <ul class="tch-todo">${todo.slice(0, 3).map((h) => `<li${h.due && h.due < mmDay() ? ' class="is-warn"' : ""}><strong>${esc(h.title)}</strong><span>${esc(cname(h.class_id))}${h.due ? ` · ${esc(dueText(h))}` : ""}</span></li>`).join("")}</ul>
      <button class="btn btn--navy" type="button" data-go="homework">${todo.length > 3 ? `See all ${todo.length} and hand in` : "Hand in homework"}</button></section>`;
  }

  function homePanel(d, cname, coming, attRate) {
    const rest = coming.slice(1, 6);
    return `
      ${nextCard(d, coming[0], cname)}
      ${homeworkBox(d, cname)}
      ${continueBox()}
      ${rest.length ? `<section class="tch-box"><h2 class="tch-h">Coming up</h2>
        <ul class="tch-todo">${rest.map((l) => `<li><strong>${esc(dayName(l.date))}${l.start ? ` · ${esc(span(l))}` : ""}</strong><span>${esc(cname(l.class_id))} · ${esc(l.topic)}</span>${joinBox(d, l)}</li>`).join("")}</ul>
        ${rest.some((l) => l.start) ? '<p class="tch-small">Times are Myanmar time.</p>' : ""}</section>` : ""}

      ${d.announcements.length ? `<section><h2 class="tch-h">News</h2><ul class="tch-news">${d.announcements.slice(0, 3).map((a) => `
        <li class="tch-box${a.pinned ? " is-pinned" : ""}"><p class="tch-class-meta">${pill(a.class || "Everyone", "is-paid")}<span>${esc(fmtDate(a.date, true))}</span></p><h3>${esc(a.title)}</h3>${a.body ? `<p>${esc(a.body).replace(/\n/g, "<br>")}</p>` : ""}</li>`).join("")}</ul></section>` : ""}

      <section>
        <h2 class="tch-h">My classes</h2>
        ${d.classes.length ? `<div class="tch-kpis">${d.classes.map((c) => { const r = attRate(c.id); return `
          <div class="tch-kpi"><span>${esc(c.level ? `Level ${c.level}` : "Class")}${c.has_link ? " · Online" : ""}</span><strong>${esc(c.name)}</strong>
          <small>${esc(c.schedule || "")}${c.teacher ? `<br>Teacher: ${esc(c.teacher)}` : ""}<br>Attendance: ${r === null ? "–" : `${r}%`}</small></div>`; }).join("")}</div>` : '<p class="tch-muted">You are not in a class right now.</p>'}
        ${d.attendance.length ? `<details class="stu-more"><summary>My last ${Math.min(6, d.attendance.length)} lessons</summary>
          <ul class="tch-todo">${d.attendance.slice(0, 6).map((a) => `<li><strong>${esc(fmtDate(a.date, true))} ${pill(ATT[a.status][0], ATT[a.status][1])}</strong><span>${esc(cname(a.class_id))} · ${esc(a.topic)}</span></li>`).join("")}</ul></details>` : ""}
      </section>`;
  }

  /* ---------- homework upload ---------- */
  const STORE = "homework-files";
  const MAX_BYTES = 15 * 1024 * 1024;
  const MAX_REC = 180;   // seconds of voice
  const kb = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
  const fileIcon = (m) => (/^image\//.test(m) ? "🖼️" : /^audio\//.test(m) ? "🎙️" : "📄");
  const encPath = (p) => p.split("/").map(encodeURIComponent).join("/");
  let myFolder = null, recorder = null;

  function handIn(h) {
    if (!hwFiles || !h.id) return "";
    const mine = hwFiles.filter((f) => f.homework_id === h.id);
    const open = h.score === null || h.score === undefined;
    if (!open && !mine.length) return "";
    return `<div class="stu-hand" data-hand="${h.id}">
      ${mine.length ? `<ul class="stu-files">${mine.map((f) => `<li>
        <button class="stu-file" type="button" data-open-file="${f.id}"><span aria-hidden="true">${fileIcon(f.mime)}</span> ${esc(f.name)}</button>
        <small>${kb(f.size)} · ${esc(fmtDate(String(f.at).slice(0, 10)))}</small>
        ${open ? `<button class="tch-link" type="button" data-del-file="${f.id}">Remove</button>` : ""}</li>`).join("")}</ul>` : ""}
      ${open ? `<div class="stu-hand__btns">
        <label class="tch-btn-sm stu-up"><input type="file" accept="image/*" data-up hidden><span aria-hidden="true">📷</span> Photo</label>
        <label class="tch-btn-sm stu-up"><input type="file" accept=".pdf,.doc,.docx,.txt,application/pdf,image/*" data-up hidden><span aria-hidden="true">📄</span> File</label>
        ${window.MediaRecorder && navigator.mediaDevices ? '<button class="tch-btn-sm" type="button" data-rec><span aria-hidden="true">🎙️</span> Record voice</button>' : ""}
      </div>
      <p class="stu-join__msg" data-hand-msg role="status" aria-live="polite">${mine.length ? "Handed in. You can add or remove files until your teacher marks it." : "Hand in a photo of your work, a file, or a voice recording."}</p>` : ""}
    </div>`;
  }

  async function storageFetch(method, path, body, type) {
    const t = await token();
    const headers = { apikey: CFG.key, Authorization: `Bearer ${t}` };
    if (type) headers["Content-Type"] = type;
    let r;
    try { r = await fetch(`${base}/storage/v1/object/${method === "GET" ? "authenticated/" : ""}${STORE}/${encPath(path)}`, { method, headers, body }); }
    catch (e) { throw new Error("No connection. Check your internet and try again."); }
    if (r.status === 401) { keep(null); throw Object.assign(new Error("Your session has ended. Please sign in again."), { auth: true }); }
    if (!r.ok) { const d = await r.json().catch(() => ({})); throw new Error(/size|large/i.test(d.message || d.error || "") ? "This file is too big (15 MB at most)." : (d.message || d.error || "Couldn't send the file. Please try again.")); }
    return r;
  }

  // Phone photos are big: make them a JPEG of at most 1600 px (usually 200–500 KB).
  async function shrinkPhoto(file) {
    try {
      const bmp = await createImageBitmap(file);
      const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.82));
      return blob && blob.size < file.size ? { blob, type: "image/jpeg", name: file.name.replace(/\.[^.]+$/, "") + ".jpg" } : null;
    } catch (e) { return null; }
  }

  const TYPES = { pdf: "application/pdf", txt: "text/plain", doc: "application/msword", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
  async function upload(hwId, blob, type, name, msg) {
    type = String(type || "").split(";")[0].trim().toLowerCase();
    if (blob.size > MAX_BYTES) throw new Error("This file is too big (15 MB at most).");
    if (!Object.values(TYPES).includes(type) && !/^audio\//.test(type)) throw new Error("Please send a photo, a PDF, a Word file or a voice recording.");
    msg.className = "stu-join__msg"; msg.textContent = `Sending ${name}…`;
    if (!myFolder) myFolder = await rpc("hw_my_folder", {}, "Couldn't send the file.");
    const safe = String(name).toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(-60) || "file";
    const path = `${myFolder}/${hwId}/${Date.now()}-${safe}`;
    await storageFetch("POST", path, blob, type);
    try { await rpc("hw_submit", { p_homework: hwId, p_path: path, p_name: name, p_mime: type, p_size: blob.size, p_note: "" }, "Couldn't hand in the file."); }
    catch (e) { storageFetch("DELETE", path).catch(() => {}); throw e; }
    await refreshData("Handed in ✓");
  }

  async function refreshData(said) {
    const [d, fs] = await Promise.all([portalData(), fileData()]);
    hwFiles = fs; render(d);
    if (said) toastMsg(said);
  }
  function toastMsg(t) {
    let el = document.getElementById("stu-toast");
    if (!el) { el = document.createElement("div"); el.id = "stu-toast"; el.className = "tch-toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = t; el.classList.add("is-on"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("is-on"), 2400);
  }

  async function openFile(f) {
    const w = window.open("", "_blank");
    try {
      const blob = await (await storageFetch("GET", f.path)).blob();
      const url = URL.createObjectURL(new Blob([blob], { type: f.mime }));
      if (w) w.location.href = url; else location.href = url;
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (err) { if (w) w.close(); if (err.auth) return showSignIn(err.message); alert(err.message); }
  }

  async function removeFile(f, msg) {
    if (!confirm(`Remove “${f.name}”?`)) return;
    try {
      const path = await rpc("hw_remove", { p_file: f.id }, "Couldn't remove the file.");
      await storageFetch("DELETE", path).catch(() => {});
      await refreshData("File removed");
    } catch (err) { if (err.auth) return showSignIn(err.message); msg.className = "stu-join__msg is-bad"; msg.textContent = err.message; }
  }

  async function record(btn, hwId, msg) {
    if (recorder) { recorder.stop(); return; }   // second press: stop and send
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch (e) { msg.className = "stu-join__msg is-bad"; msg.textContent = "Please allow the microphone for this website, then try again."; return; }
    const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg;codecs=opus"].find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || "";
    const rec = recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const parts = [], started = Date.now();
    rec.ondataavailable = (e) => { if (e.data && e.data.size) parts.push(e.data); };
    const timer = setInterval(() => {
      const s = Math.round((Date.now() - started) / 1000);
      btn.innerHTML = `<span aria-hidden="true">⏹️</span> Stop and send (${Math.floor(s / 60)}:${pad(s % 60)})`;
      if (s >= MAX_REC) rec.stop();
    }, 500);
    rec.onstop = async () => {
      clearInterval(timer); stream.getTracks().forEach((t) => t.stop()); recorder = null;
      const mime = (rec.mimeType || type || "audio/webm").split(";")[0];
      const blob = new Blob(parts, { type: mime });
      if (blob.size < 1000) { msg.className = "stu-join__msg is-bad"; msg.textContent = "The recording is empty. Please try again."; btn.innerHTML = '<span aria-hidden="true">🎙️</span> Record voice'; return; }
      btn.disabled = true;
      const when = new Date();
      try { await upload(hwId, blob, mime, `voice-${when.getFullYear()}${pad(when.getMonth() + 1)}${pad(when.getDate())}-${pad(when.getHours())}${pad(when.getMinutes())}.${/mp4/.test(mime) ? "m4a" : /ogg/.test(mime) ? "ogg" : "webm"}`, msg); }
      catch (err) { if (err.auth) return showSignIn(err.message); msg.className = "stu-join__msg is-bad"; msg.textContent = err.message; btn.disabled = false; btn.innerHTML = '<span aria-hidden="true">🎙️</span> Record voice'; }
    };
    rec.start(1000);
    btn.classList.add("is-rec");
    msg.className = "stu-join__msg"; msg.textContent = `Recording… speak now. Press the button again to stop and send (${MAX_REC / 60} minutes at most).`;
  }

  function wireHomework() {
    root.querySelectorAll("[data-hand]").forEach((box) => {
      const hwId = Number(box.dataset.hand), msg = box.querySelector("[data-hand-msg]");
      const file = (id) => (hwFiles || []).find((f) => f.id === Number(id));
      box.querySelectorAll("[data-open-file]").forEach((b) => b.addEventListener("click", () => openFile(file(b.dataset.openFile))));
      box.querySelectorAll("[data-del-file]").forEach((b) => b.addEventListener("click", () => removeFile(file(b.dataset.delFile), msg)));
      box.querySelectorAll("[data-up]").forEach((inp) => inp.addEventListener("change", async () => {
        const f = inp.files && inp.files[0]; inp.value = "";
        if (!f) return;
        box.querySelectorAll("button, input").forEach((x) => { x.disabled = true; });
        try {
          let blob = f, type = f.type || TYPES[(f.name.split(".").pop() || "").toLowerCase()] || "", name = f.name;
          if (/^image\//.test(type)) { const small = await shrinkPhoto(f); if (small) ({ blob, type, name } = small); }
          await upload(hwId, blob, type, name, msg);
        } catch (err) {
          if (err.auth) return showSignIn(err.message);
          msg.className = "stu-join__msg is-bad"; msg.textContent = err.message;
          box.querySelectorAll("button, input").forEach((x) => { x.disabled = false; });
        }
      }));
      const rec = box.querySelector("[data-rec]");
      if (rec) rec.addEventListener("click", () => record(rec, hwId, msg));
    });
  }

  function homeworkPanel(d, cname) {
    const state = (h) => (h.score !== null && h.score !== undefined ? pill(`${Number(h.score)} / ${Number(h.max)}`, "is-paid") : h.submitted ? pill("Handed in", "is-part") : h.due && h.due < mmDay() ? pill("Not handed in", "is-unpaid") : pill("To do", ""));
    const item = (h) => `<li>
      <div class="stu-list__top"><h3>${esc(h.title)}</h3>${state(h)}</div>
      <small>${esc(cname(h.class_id))}${h.due ? ` · ${esc(dueText(h))}` : ""}</small>
      ${h.details ? `<p>${esc(h.details).replace(/\n/g, "<br>")}</p>` : ""}
      ${h.comment ? `<p class="stu-comment"><strong>Teacher:</strong> ${esc(h.comment)}</p>` : ""}
      ${handIn(h)}
    </li>`;
    const todo = todoList(d);
    const done = d.homework.filter((h) => !isTodo(h));
    if (!d.homework.length) return '<section><h2 class="tch-h">Homework</h2><p class="tch-muted">No homework yet.</p></section>';
    return `
      <section><h2 class="tch-h">To do${todo.length ? ` (${todo.length})` : ""}</h2>
        ${todo.length ? `<ul class="stu-list">${todo.map(item).join("")}</ul>` : '<p class="tch-muted">All done. Well done!</p>'}</section>
      ${done.length ? `<section><h2 class="tch-h">Handed in and marked</h2><ul class="stu-list">${done.map(item).join("")}</ul></section>` : ""}`;
  }

  function reportsPanel(d) {
    return `<section>
      <h2 class="tch-h">Reports and certificates</h2>
      ${d.reports.length ? `<ul class="tch-news">${d.reports.map((r, i) => `
        <li class="tch-box"><p class="tch-class-meta">${pill(r.term, "is-paid")}${r.completed ? ` ${pill("Course completed", "is-paid")}` : ""}<span>${esc(r.class)}${r.teacher ? ` · ${esc(r.teacher)}` : ""}</span></p>
          <p>Attendance <strong>${r.attendance_pct === null ? "–" : `${r.attendance_pct}%`}</strong> · Homework <strong>${r.homework_pct === null ? "–" : `${r.homework_pct}%`}</strong>${r.level ? ` · Level reached <strong>${esc(r.level)}</strong>` : ""}</p>
          ${r.comment ? `<p>${esc(r.comment).replace(/\n/g, "<br>")}</p>` : ""}
          <p><button class="tch-btn-sm" type="button" data-report="${i}">Print report</button> ${r.completed ? `<button class="tch-btn-sm" type="button" data-cert="${i}">My certificate</button>` : ""}</p>
        </li>`).join("")}</ul>` : '<p class="tch-muted">Your teacher hasn\'t shared a report yet. Reports come at the end of each term.</p>'}
    </section>`;
  }

  function paymentsPanel(d) {
    const paid = d.payments.filter((p) => !p.void).reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    return `<section>
      <h2 class="tch-h">My payments</h2>
      ${d.payments.length ? `<p class="tch-small">Total paid: <strong>${money(paid)}</strong></p><ul class="stu-list">${d.payments.map((p, i) => `<li${p.void ? ' class="is-void"' : ""}>
        <div class="stu-list__top"><h3>YE-${String(p.id).padStart(6, "0")}</h3><strong class="stu-amount">${money(p.amount)}</strong></div>
        <small>${esc(fmtDate(p.date, true))} · ${esc(p.class)} · ${esc(METHODS[p.method] || p.method)}</small>
        <p>${p.void ? pill("Cancelled", "is-unpaid") : `<button class="tch-btn-sm" type="button" data-receipt="${i}">Receipt</button>`}</p>
      </li>`).join("")}</ul>` : '<p class="tch-muted">No payments recorded.</p>'}
    </section>`;
  }

  /* ---------- online courses ---------- */
  const doneCount = (c) => c.lessons.filter((l) => l.done).length;
  const progressBar = (n, of) => { const p = of ? Math.round(n / of * 100) : 0; return `<span class="lms-bar" role="img" aria-label="${p}% done" style="--p:${p}%"><span></span></span>`; };
  const nextLesson = (c) => c.lessons.find((l) => !l.done);
  const paras = (t) => String(t || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
  const VIDEO_RE = /^assets\/video\/[a-z0-9-]+\.mp4$/;

  function continueBox() {
    const c = (courses || []).find((x) => x.lessons.length && nextLesson(x));
    if (!c) return "";
    const n = doneCount(c);
    return `<section class="tch-box lms-continue"><h2 class="tch-h">Online course</h2>
      <p><strong>${esc(c.title)}</strong> · ${n} of ${c.lessons.length} lessons done</p>${progressBar(n, c.lessons.length)}
      <p><button class="btn" type="button" data-lesson="${nextLesson(c).id}">${n ? "Continue" : "Start"}: ${esc(nextLesson(c).title)}</button></p></section>`;
  }

  function coursesPanel() {
    if (lessonOpen) return lessonPanel();
    if (!courses || !courses.length) return '<section><h2 class="tch-h">Online courses</h2><p class="tch-muted">No online courses for your classes yet.</p></section>';
    return `<section><h2 class="tch-h">Online courses</h2>
      <p class="tch-muted">Study at your own pace. Each lesson opens when you finish the one before. Pass the quiz at the end of a lesson to finish it.</p>
      <ul class="lms-courses">${courses.map((c) => {
        const n = doneCount(c), next = nextLesson(c);
        return `<li class="tch-box">
          <p class="tch-class-meta">${c.level ? pill(c.level, "is-paid") : ""}${n === c.lessons.length && n ? pill("Finished", "is-paid") : ""}<span>${n} of ${c.lessons.length} lessons done</span></p>
          <h3>${esc(c.title)}</h3>${c.summary ? `<p>${esc(c.summary)}</p>` : ""}
          ${progressBar(n, c.lessons.length)}
          <ol class="lms-steps">${c.lessons.map((l) => {
            const open = l.done || (next && l.id === next.id);
            const what = [l.video ? "Video" : "", l.reading ? "Reading" : "", l.questions ? `Quiz` : ""].filter(Boolean).join(" · ");
            return `<li class="${l.done ? "is-done" : open ? "is-next" : "is-locked"}">
              ${open ? `<button type="button" data-lesson="${l.id}">` : "<div>"}
                <span class="lms-steps__mark" aria-hidden="true">${l.done ? "✓" : open ? "▶" : "🔒"}</span>
                <span><strong>${esc(l.title)}</strong><small>${esc(what)}${l.done && l.score != null ? ` · best score ${l.score}%` : ""}${open || l.done ? "" : " · finish the lesson before"}</small></span>
              ${open ? "</button>" : "</div>"}</li>`;
          }).join("")}</ol>
        </li>`;
      }).join("")}</ul></section>`;
  }

  function lessonPanel() {
    const { lesson: l, course: c, index, result } = lessonOpen;
    const video = l.video ? (VIDEO_RE.test(l.video)
      ? `<video class="lms-video" controls preload="metadata" playsinline poster="${esc(l.video.replace(/\.mp4$/, "-poster.jpg"))}" src="${esc(l.video)}"></video>`
      : `<p><a class="btn btn--navy" href="${esc(l.video)}" target="_blank" rel="noopener noreferrer">▶ Watch the video</a> <small class="tch-muted">Opens in a new tab. Come back here for the quiz.</small></p>`) : "";
    const marks = result && result.marks, right = result && result.answers;
    const quiz = l.quiz.length ? `<form class="lms-quiz" data-quiz novalidate>
        <h3 class="tch-h">Quiz · pass mark ${l.pass_pct}%</h3>
        ${l.quiz.map((q, i) => `<fieldset class="lms-q${marks ? (marks[i] ? " is-right" : " is-wrong") : ""}">
          <legend><span>${i + 1}.</span> ${esc(q.q)}${marks ? `<b>${marks[i] ? "✓ Right" : "✗ Not right"}</b>` : ""}</legend>
          ${q.options.map((o, j) => `<label class="${right && right[i] === j ? "is-answer" : ""}"><input type="radio" name="q${i}" value="${j}"${lessonOpen.answers[i] === j ? " checked" : ""}${result ? " disabled" : ""}> ${esc(o)}</label>`).join("")}
        </fieldset>`).join("")}
        ${result ? "" : '<p class="stu-join__msg" data-quiz-msg role="status"></p><button class="btn" type="submit">Check my answers</button>'}
      </form>` : "";
    let after = "";
    if (result) {
      const next = result.next && c.lessons.find((x) => x.id === result.next);
      after = `<section class="lms-result ${result.passed ? "is-pass" : "is-fail"}" role="status">
        <h3>${result.total ? `You scored ${result.score}% (${result.right} of ${result.total})` : "Lesson finished"}</h3>
        <p>${result.passed ? (next ? "Well done! The next lesson is open." : "Well done! You've finished every lesson in this course. 🎉") : `You need ${result.pass_pct}% to finish this lesson. Look at the ones marked ✗, read the lesson again and try once more.`}</p>
        <p>${result.passed ? (next ? `<button class="btn" type="button" data-lesson="${next.id}">Next lesson: ${esc(next.title)} →</button>` : "") : '<button class="btn" type="button" data-retry>Try again</button>'}
        <button class="tch-btn-sm" type="button" data-courses>Back to my courses</button></p></section>`;
    } else if (!l.quiz.length) {
      after = `<p><button class="btn" type="button" data-finish>${l.done ? "Done ✓ · go on" : "I've finished this lesson"}</button> <span class="stu-join__msg" data-quiz-msg role="status"></span></p>`;
    }
    return `<section class="lms-lesson">
      <p><button class="tch-link" type="button" data-courses>← ${esc(c.title)}</button></p>
      <p class="tch-class-meta"><span>Lesson ${index + 1} of ${c.lessons.length}</span>${l.done ? pill("Finished", "is-paid") : ""}${l.done && l.score != null ? `<span>Best score ${l.score}%</span>` : ""}</p>
      <h2 class="tch-title">${esc(l.title)}</h2>
      ${video}
      ${l.body ? `<div class="lms-reading">${paras(l.body)}</div>` : ""}
      ${quiz}${after}
    </section>`;
  }

  async function openLesson(id) {
    const c = (courses || []).find((x) => x.lessons.some((l) => l.id === id));
    if (!c) return;
    const prev = root.querySelector(`[data-lesson="${id}"]`); if (prev) prev.disabled = true;
    try {
      const l = await rpc("lms_lesson", { p_lesson: id }, "Couldn't open the lesson. Please try again.");
      lessonOpen = { lesson: l, course: c, index: c.lessons.findIndex((x) => x.id === id), result: null, answers: [] };
      if (tab !== "courses") { tab = "courses"; history.replaceState(null, "", `${location.pathname}${location.search}#courses`); }
      render(data);
      const top = root.getBoundingClientRect().top;
      if (top < 0) window.scrollTo({ top: window.scrollY + top - 90, behavior: "auto" });
    } catch (err) {
      if (err.auth) return showSignIn(err.message);
      alert(err.message); if (prev) prev.disabled = false;
    }
  }

  async function submitLesson(answers, msg) {
    const o = lessonOpen;
    try {
      o.result = await rpc("lms_submit", { p_lesson: o.lesson.id, p_answers: answers }, "Couldn't save your answers. Please try again.");
      o.answers = answers;
      courses = (await courseData()) || courses;
      o.course = courses.find((x) => x.id === o.course.id) || o.course;
      if (!o.lesson.quiz.length && o.result.passed) {   // a lesson without a quiz: straight on
        const next = o.result.next;
        lessonOpen = null;
        if (next) return openLesson(next);
      }
      render(data);
    } catch (err) {
      if (err.auth) return showSignIn(err.message);
      if (msg) { msg.className = "stu-join__msg is-bad"; msg.textContent = err.message; }
    }
  }

  function wireCourses() {
    root.querySelectorAll("[data-lesson]").forEach((b) => b.addEventListener("click", () => openLesson(Number(b.dataset.lesson))));
    root.querySelectorAll("[data-courses]").forEach((b) => b.addEventListener("click", () => { lessonOpen = null; render(data); }));
    const retry = root.querySelector("[data-retry]");
    if (retry) retry.addEventListener("click", () => { lessonOpen.result = null; lessonOpen.answers = []; render(data); });
    const fin = root.querySelector("[data-finish]");
    if (fin) fin.addEventListener("click", () => { fin.disabled = true; submitLesson([], root.querySelector("[data-quiz-msg]")); });
    const form = root.querySelector("[data-quiz]");
    if (form) form.addEventListener("submit", (e) => {
      e.preventDefault();
      const msg = form.querySelector("[data-quiz-msg]"), n = lessonOpen.lesson.quiz.length;
      const answers = [...Array(n)].map((_, i) => { const r = form.querySelector(`input[name="q${i}"]:checked`); return r ? Number(r.value) : null; });
      const missing = answers.indexOf(null);
      if (missing >= 0) { msg.className = "stu-join__msg is-bad"; msg.textContent = `Please answer question ${missing + 1}.`; form.querySelector(`input[name="q${missing}"]`).focus(); return; }
      msg.className = "stu-join__msg"; msg.textContent = "Checking…";
      form.querySelector("button[type=submit]").disabled = true;
      submitLesson(answers, msg);
    });
  }

  function render(d) {
    data = d;
    const cls = Object.fromEntries(d.classes.map((c) => [c.id, c]));
    const cname = (id) => (cls[id] || {}).name || "";
    const attRate = (id) => { const rows = d.attendance.filter((a) => a.class_id === id && a.status !== "excused"); return rows.length ? Math.round(rows.filter((a) => a.status !== "absent").length / rows.length * 100) : null; };
    const todo = d.homework.filter(isTodo).length;
    const tabs = TABS.filter((t) => t.id !== "courses" || (courses && courses.length));
    if (!tabs.some((t) => t.id === tab)) tab = "home";
    const tabButtons = tabs.map((t) => `<button type="button" data-tab="${t.id}"${t.id === tab ? ' aria-current="page"' : ""}>${icon(t.icon)}<span>${t.label}</span>${t.id === "homework" && todo ? `<b class="stu-badge" aria-label="${todo} to do">${todo}</b>` : ""}</button>`).join("");
    const panel = tab === "homework" ? homeworkPanel(d, cname) : tab === "courses" ? coursesPanel() : tab === "reports" ? reportsPanel(d) : tab === "payments" ? paymentsPanel(d) : homePanel(d, cname, comingLessons(d), attRate);
    root.innerHTML = `
      <div class="tch-bar">
        <p>${greet()}, <strong>${esc(d.student.full_name)}</strong>${d.student.level ? ` <span class="tch-chip tch-chip--navy">Level ${esc(d.student.level)}</span>` : ""}</p>
        <div class="tch-bar__actions"><button class="tch-btn-sm" type="button" data-out>Sign out</button></div>
      </div>
      <nav class="stu-tabs stu-tabs--top" aria-label="Student portal sections">${tabButtons}</nav>
      <div class="tch-school stu-panel" data-panel="${tab}">
        ${panel}
        <p class="tch-small">Only you can see this page. It shows your own classes, marks, reports and payments. Something wrong? Email <a href="mailto:nest@yorkedu.study">nest@yorkedu.study</a>. See our <a href="privacy#class-records">privacy policy</a>.</p>
      </div>`;
    // On phones the tabs sit at the bottom of the screen. That bar lives directly
    // in <body>: inside <main> (which has a page transition) it wouldn't stay put.
    let bar = document.getElementById("stu-tabbar");
    if (!bar) { bar = document.createElement("nav"); bar.id = "stu-tabbar"; bar.className = "stu-tabs stu-tabs--bar"; bar.setAttribute("aria-label", "Student portal sections"); document.body.appendChild(bar); }
    bar.innerHTML = tabButtons;
    document.body.classList.add("stu-has-tabs", "stu-in");   // stu-in: a small page banner, so the portal starts near the top
    const out = root.querySelector("[data-out]");
    if (out) out.addEventListener("click", signOut);
    // A tab button, or a "go to" button inside a panel (like "Hand in homework" on Home).
    const goTab = (to, focusIn) => {
      if (to === tab) return;
      tab = to; lessonOpen = null;
      history.replaceState(null, "", location.pathname + location.search + (tab === "home" ? "" : `#${tab}`));
      render(d);
      const top = root.getBoundingClientRect().top;
      if (top < 0) window.scrollTo({ top: window.scrollY + top - 90, behavior: "auto" });
      const now = (focusIn === bar ? bar : root).querySelector(`[data-tab="${tab}"]`); if (now) now.focus();
    };
    [...root.querySelectorAll("[data-tab]"), ...bar.querySelectorAll("[data-tab]")].forEach((b) => b.addEventListener("click", () => goTab(b.dataset.tab, b.parentElement)));
    root.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => goTab(b.dataset.go, root)));
    root.querySelectorAll("[data-join]").forEach((b) => b.addEventListener("click", () => join(b, Number(b.dataset.join))));
    root.querySelectorAll("[data-receipt]").forEach((b) => b.addEventListener("click", () => printReceipt(d, d.payments[Number(b.dataset.receipt)])));
    root.querySelectorAll("[data-report]").forEach((b) => b.addEventListener("click", () => printReport(d, d.reports[Number(b.dataset.report)])));
    root.querySelectorAll("[data-cert]").forEach((b) => b.addEventListener("click", () => printCertificate(d, d.reports[Number(b.dataset.cert)])));
    wireCourses();
    wireHomework();
    clearInterval(joinTimer);
    tick();
    if (root.querySelector("[data-join], [data-next]")) joinTimer = setInterval(tick, 15000);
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
    w.document.write(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${CSS}${css || ""}</style></head><body>${body}<button class="print" type="button" data-print>Print or save as PDF</button></body></html>`);
    w.document.close();
    w.document.querySelectorAll("[data-print]").forEach((b) => b.addEventListener("click", () => w.print()));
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
      ${window.YorkCert && r.code ? window.YorkCert.block(r.id, r.code) : `<p class="no">Certificate number ${no} · yorkedu.study</p>`}</div>`, `
      @page{size:A4 landscape;margin:12mm}.cert{max-width:900px;margin:auto;text-align:center;border:10px solid #0B1F3A;outline:4px solid #E50920;outline-offset:-22px;padding:3.5rem 3rem}
      .cert .brand{font-size:2rem}.kicker{text-transform:uppercase;letter-spacing:.2em;font-weight:700;color:#E50920!important;margin:1rem 0 1.6rem}
      .cert p{font-size:1rem;color:#0B1F3A}.name{font-size:2.4rem!important;font-weight:800;margin:.4rem 0;border-bottom:2px solid #E3E7EE;display:inline-block;padding:0 1.5rem .3rem}
      .course{font-size:1.3rem!important;font-weight:700}.sign{display:flex;justify-content:space-around;margin-top:2.5rem}.sign div{min-width:220px}
      .sign span{display:block;border-top:2px solid #0B1F3A;margin-bottom:.4rem}.no{font-size:.8rem!important;color:#5A6780!important;margin-top:2rem}${window.YorkCert ? window.YorkCert.CSS : ""}`);
  }

  /* ---------- start ---------- */
  (async function start() {
    if (!CFG) { root.innerHTML = `<div class="tch-auth">${lion}<h2>Not set up yet</h2><p>The student portal isn't switched on yet.</p></div>`; return; }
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
