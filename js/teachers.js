/* =========================================================
   YORK ENGLISH — Teacher portal (teachers.html)

   Class rosters, attendance, homework & marks and lesson plans.
   Saved in Supabase (run supabase/teacher-portal.sql once), switched
   on by SITE.teacherPortal in js/components.js. If that is empty the
   portal uses SITE.reviewsDb (the same Supabase project is fine).

   Teachers sign in with the email and password from their invitation.
   "Try the demo" opens the portal with sample classes kept only in
   memory: nothing is saved and a refresh starts it again.
   ========================================================= */
(function () {
  "use strict";
  const root = document.getElementById("tch");
  if (!root) return;

  const SITE = window.YORK_SITE || {};
  const pick = (c) => (c && c.url && c.key ? c : null);
  const CFG = pick(SITE.teacherPortal) || pick(SITE.reviewsDb);

  const CLASS_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2", "Mixed"];
  const STUDENT_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const MARKS = [
    { v: "present", k: "P", label: "Present" },
    { v: "late", k: "L", label: "Late" },
    { v: "absent", k: "A", label: "Absent" },
    { v: "excused", k: "E", label: "Excused" },
  ];
  const TABS = [
    { id: "roster", label: "Roster" },
    { id: "attendance", label: "Attendance" },
    { id: "homework", label: "Homework & marks" },
    { id: "lessons", label: "Lesson plans" },
  ];

  /* ---------- small helpers ---------- */
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } },
  };
  const pad = (n) => String(n).padStart(2, "0");
  const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => isoDay(new Date());
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return isoDay(d); };
  const toDate = (iso) => { const [y, m, d] = String(iso).split("-").map(Number); return new Date(y, m - 1, d); };
  const fmtDate = (iso, long) => iso ? toDate(iso).toLocaleDateString("en-GB", long
    ? { weekday: "short", day: "numeric", month: "short", year: "numeric" }
    : { day: "numeric", month: "short" }) : "";
  const fmtTime = (t) => {
    if (!t) return "";
    const [h, m] = t.split(":").map(Number);
    return `${((h + 11) % 12) + 1}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
  };
  const num = (v) => (v === null || v === undefined || v === "" ? null : Number(v));
  const round = (n) => Math.round(n * 10) / 10;
  const byName = (a, b) => a.full_name.localeCompare(b.full_name);
  const isLink = (s) => /^https?:\/\/\S+$/i.test(String(s).trim());
  const linkify = (text) => esc(text).replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`);

  class AuthError extends Error { constructor(msg) { super(msg || "Please sign in again."); this.auth = true; } }

  /* =========================================================
     Data: Supabase (real) or in-memory sample data (demo).
     Both offer the same calls: list, insert, update, remove, upsert.
     ========================================================= */
  function querystring(q) {
    const p = ["select=*"];
    Object.entries(q.eq || {}).forEach(([k, v]) => p.push(`${k}=eq.${encodeURIComponent(v)}`));
    Object.entries(q.in || {}).forEach(([k, v]) => p.push(`${k}=in.(${v.map(encodeURIComponent).join(",")})`));
    Object.entries(q.gte || {}).forEach(([k, v]) => p.push(`${k}=gte.${encodeURIComponent(v)}`));
    Object.entries(q.lte || {}).forEach(([k, v]) => p.push(`${k}=lte.${encodeURIComponent(v)}`));
    if (q.order) p.push(`order=${q.order}`);
    if (q.limit) p.push(`limit=${Number(q.limit)}`);
    return p.join("&");
  }

  function supabaseApi(cfg) {
    const base = cfg.url.replace(/\/$/, "");
    const KEY = "york-tch-session";
    let session = store.get(KEY, null);
    let refreshing = null;
    const keep = (s) => { session = s; if (s) store.set(KEY, s); else store.del(KEY); };
    const fromAuth = (d) => ({
      access_token: d.access_token,
      refresh_token: d.refresh_token,
      expires_at: Number(d.expires_at) || Math.floor(Date.now() / 1000) + (Number(d.expires_in) || 3600),
      user: d.user || (session && session.user) || null,
    });

    async function auth(path, body, method, token) {
      const headers = { apikey: cfg.key, "Content-Type": "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;
      let r;
      try {
        r = await fetch(`${base}/auth/v1/${path}`, { method: method || "POST", headers, body: body ? JSON.stringify(body) : undefined });
      } catch (e) { throw new Error("No connection. Check your internet and try again."); }
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error_description || d.msg || d.message || "Something went wrong. Please try again.");
      return d;
    }
    async function token() {
      if (!session) throw new AuthError();
      if (session.expires_at - 60 < Date.now() / 1000) {
        refreshing = refreshing || auth("token?grant_type=refresh_token", { refresh_token: session.refresh_token })
          .then((d) => keep(fromAuth(d)))
          .finally(() => { refreshing = null; });
        try { await refreshing; } catch (e) { keep(null); throw new AuthError("Your session has ended. Please sign in again."); }
      }
      return session.access_token;
    }
    async function rest(path, opts) {
      const o = opts || {};
      const t = await token();
      const headers = { apikey: cfg.key, Authorization: `Bearer ${t}`, "Content-Type": "application/json" };
      if (o.prefer) headers.Prefer = o.prefer;
      let r;
      try {
        r = await fetch(`${base}/rest/v1/${path}`, { method: o.method || "GET", headers, body: o.body ? JSON.stringify(o.body) : undefined });
      } catch (e) { throw new Error("No connection. Check your internet and try again."); }
      if (r.status === 401) { keep(null); throw new AuthError("Your session has ended. Please sign in again."); }
      if (r.status === 204) return null;
      const d = await r.json().catch(() => null);
      if (!r.ok) {
        if (d && d.code === "23503" && /payments/.test(`${d.message} ${d.details}`)) {
          throw new Error("Fee payments are recorded for this student (or a student in this class), so it can't be deleted. Mark the student as left, or archive the class, instead.");
        }
        throw new Error((d && (d.message || d.hint)) || "Couldn't save. Please try again.");
      }
      return d;
    }

    return {
      demo: false,
      get user() { return session && session.user; },
      signedIn: () => !!session,
      async signIn(email, password) {
        keep(fromAuth(await auth("token?grant_type=password", { email, password })));
      },
      async signOut() {
        const t = session && session.access_token;
        keep(null);
        if (t) await auth("logout", null, "POST", t).catch(() => {});
      },
      async sendReset(email) {
        const back = location.origin + location.pathname;
        await auth(`recover?redirect_to=${encodeURIComponent(back)}`, { email });
      },
      async setPassword(password) { await auth("user", { password }, "PUT", await token()); },
      /* Invitation and password-reset emails come back with the sign-in in the address (#access_token=…). */
      async fromLink() {
        const h = new URLSearchParams(location.hash.replace(/^#/, ""));
        if (!h.has("access_token") && !h.has("error_description")) return null;
        history.replaceState(null, "", location.pathname + location.search);
        if (h.get("error_description")) throw new Error(h.get("error_description").replace(/\+/g, " "));
        keep(fromAuth({ access_token: h.get("access_token"), refresh_token: h.get("refresh_token"), expires_in: h.get("expires_in"), expires_at: h.get("expires_at") }));
        const user = await auth("user", null, "GET", session.access_token);
        keep(Object.assign({}, session, { user }));
        return h.get("type");
      },
      async teacher() {
        const rows = await rest(`teachers?select=*&id=eq.${session.user.id}`);
        return rows && rows[0];
      },
      list(table, q) {
        const qq = q || {};
        if (Object.values(qq.in || {}).some((v) => !v.length)) return Promise.resolve([]);
        return rest(`${table}?${querystring(qq)}`);
      },
      insert: (table, row) => rest(table, { method: "POST", body: row, prefer: "return=representation" }).then((r) => r[0]),
      insertMany: (table, rows) => (rows.length ? rest(table, { method: "POST", body: rows, prefer: "return=representation" }) : Promise.resolve([])),
      rpc: (name, args) => rest(`rpc/${name}`, { method: "POST", body: args || {} }),
      update: (table, id, patch) => rest(`${table}?id=eq.${id}`, { method: "PATCH", body: patch, prefer: "return=representation" }).then((r) => r[0]),
      remove: (table, id) => rest(`${table}?id=eq.${id}`, { method: "DELETE" }),
      upsert: (table, rows, onConflict) => rest(`${table}?on_conflict=${onConflict}`, { method: "POST", body: rows, prefer: "resolution=merge-duplicates,return=representation" }),
      saveName: (name) => rest(`teachers?id=eq.${session.user.id}`, { method: "PATCH", body: { full_name: name }, prefer: "return=representation" }).then((r) => r[0]),

      /* ---------- my profile on the website ---------- */
      myProfile: () => rest(`instructor_profiles?select=*&teacher_id=eq.${session.user.id}`).then((r) => (r && r[0]) || null),
      saveProfile: (row) => rest("instructor_profiles?on_conflict=teacher_id", {
        method: "POST", body: [Object.assign({}, row, { teacher_id: session.user.id })], prefer: "resolution=merge-duplicates,return=representation",
      }).then((r) => r[0]),
      photoUrl: (path) => (path ? `${base}/storage/v1/object/public/instructor-photos/${path.split("/").map(encodeURIComponent).join("/")}` : ""),
      async uploadPhoto(blob) {
        const path = `${session.user.id}/photo-${Date.now()}.jpg`;
        const t = await token();
        let r;
        try {
          r = await fetch(`${base}/storage/v1/object/instructor-photos/${path}`, {
            method: "POST", headers: { apikey: cfg.key, Authorization: `Bearer ${t}`, "Content-Type": "image/jpeg", "x-upsert": "true" }, body: blob,
          });
        } catch (e) { throw new Error("No connection. Check your internet and try again."); }
        if (r.status === 401) { keep(null); throw new AuthError("Your session has ended. Please sign in again."); }
        if (!r.ok) { const d = await r.json().catch(() => ({})); throw new Error(d.message || d.error || "Couldn't upload the photo. Please try again."); }
        return path;
      },
      async removePhoto(path) {
        if (!path) return;
        const t = await token();
        await fetch(`${base}/storage/v1/object/instructor-photos/${path}`, { method: "DELETE", headers: { apikey: cfg.key, Authorization: `Bearer ${t}` } }).catch(() => {});
      },
    };
  }

  function demoApi() {
    let nextId = 100;
    const D = { classes: [], students: [], lessons: [], attendance: [], homework: [], marks: [], class_fees: [], student_fees: [], payments: [],
      teachers: [], school_students: [], reports: [], announcements: [], audit_log: [] };
    const add = (t, row) => { const r = Object.assign({ id: nextId++ }, row); D[t].push(r); return r; };

    const c1 = add("classes", { teacher_id: "demo", name: "B1 Evening Conversation", level: "B1", schedule: "Mon & Wed, 7:00–8:30 PM (Myanmar time)", room: "", notes: "Focus on speaking confidence and everyday topics.", archived: false });
    const c2 = add("classes", { teacher_id: "demo-2", name: "IELTS Preparation", level: "B2", schedule: "Tue & Thu, 6:30–8:00 PM (Myanmar time)", room: "", notes: "Target band 6.5. Writing Task 2 every week.", archived: false });
    const names1 = [["Aye Chan Mon", "B1"], ["Htet Myat Aung", "B1"], ["Khin Thiri Zaw", "A2"], ["Min Khant Kyaw", "B1"], ["Phyo Thandar Win", "B2"], ["Zin Mar Oo", "B1"]];
    const names2 = [["Ei Shwe Sin", "B2"], ["Kaung Htet Naing", "B2"], ["May Thu Kyaw", "C1"], ["Nay Lin Htun", "B1"], ["Su Myat Noe", "B2"]];
    const s1 = names1.map(([n, l]) => add("students", { class_id: c1.id, full_name: n, level: l, email: "", phone: "", notes: "", active: true }));
    const s2 = names2.map(([n, l]) => add("students", { class_id: c2.id, full_name: n, level: l, email: "", phone: "", notes: "", active: true }));

    const lessonsFor = (cls, list) => list.map(([off, time, topic, obj, plan, status]) =>
      add("lessons", { class_id: cls.id, lesson_date: addDays(off), start_time: time, duration_min: 90, topic, objectives: obj, plan, materials: "", status }));
    const l1 = lessonsFor(c1, [
      [-14, "19:00:00", "Talking about your weekend", "Use past simple to describe events; ask follow-up questions.", "10 min warm-up: photo chat\n20 min: past simple review\n30 min: pair interviews\n15 min: share and feedback", "taught"],
      [-7, "19:00:00", "Food and ordering at a restaurant", "Polite requests (Could I…? I'd like…); food vocabulary.", "Warm-up: favourite dish\nRole play: waiter and customer\nVocabulary game", "taught"],
      [-2, "19:00:00", "Giving opinions", "Agree and disagree politely.", "Opinion line game\nDebate in small groups: online vs classroom learning", "taught"],
      [0, "19:00:00", "Travel plans", "Future forms: going to / will / present continuous.", "Warm-up: dream trip\nGrammar: three futures\nPlan a 3-day trip in pairs", "planned"],
      [5, "19:00:00", "Phrasal verbs for daily life", "10 everyday phrasal verbs (get up, look after…).", "Video: phrasal verbs lesson\nMatching game\nStory chain", "planned"],
    ]);
    const l2 = lessonsFor(c2, [
      [-6, "18:30:00", "Writing Task 2: opinion essays", "Plan an opinion essay in 5 minutes.", "Model essay analysis\nPlanning practice\nWrite one body paragraph", "taught"],
      [-1, "18:30:00", "Speaking Part 2: cue cards", "Speak for 2 minutes with notes.", "Note-taking method\nTimed practice in pairs", "taught"],
      [4, "18:30:00", "Reading: True / False / Not Given", "Tell 'False' from 'Not Given'.", "Strategy lesson\nTimed passage", "planned"],
    ]);
    const pattern = ["present", "present", "late", "present", "absent", "present", "excused"];
    [[l1, s1], [l2, s2]].forEach(([ls, ss]) => ls.filter((l) => l.status === "taught").forEach((l, i) =>
      ss.forEach((s, j) => D.attendance.push({ lesson_id: l.id, student_id: s.id, status: pattern[(i * 3 + j) % pattern.length], note: "" }))));

    const h1 = add("homework", { class_id: c1.id, title: "Write about your last holiday (120 words)", details: "Use at least 5 past simple verbs.", due_date: addDays(-5), max_score: 20 });
    add("homework", { class_id: c1.id, title: "Learn 10 phrasal verbs", details: "From the word trainer, topic: phrasal verbs.", due_date: addDays(6), max_score: 10 });
    const h3 = add("homework", { class_id: c2.id, title: "Task 2 essay: Should university be free?", details: "250+ words, 40 minutes.", due_date: addDays(-2), max_score: 9 });
    [14, 17, 12, null, 19, 15].forEach((sc, j) => D.marks.push({ homework_id: h1.id, student_id: s1[j].id, score: sc, submitted: sc !== null, comment: sc >= 17 ? "Great detail!" : "" }));
    [6.5, 6, 7.5, null, 6.5].forEach((sc, j) => D.marks.push({ homework_id: h3.id, student_id: s2[j].id, score: sc, submitted: sc !== null, comment: "" }));

    D.class_fees.push({ class_id: c1.id, fee_mmk: 150000 }, { class_id: c2.id, fee_mmk: 250000 });
    D.student_fees.push({ student_id: s1[2].id, discount_mmk: 30000, note: "Sibling discount" });
    const payDefaults = () => ({ reference: "", note: "", void: false, void_reason: "", recorded_by: "demo", created_at: new Date().toISOString() });
    const pay = (st, amount, off, method, reference) => add("payments", Object.assign(payDefaults(), { student_id: st.id, amount_mmk: amount, paid_on: addDays(off), method, reference: reference || "" }));
    pay(s2[0], 250000, -150, "bank", "CB-77120"); pay(s2[1], 125000, -120, "kbzpay", "0101 2384 5521");
    pay(s2[2], 250000, -95, "wavepay", "WP-559201"); pay(s2[1], 125000, -62, "kbzpay", "0101 2391 0067");
    pay(s1[0], 150000, -40, "cash"); pay(s1[1], 75000, -33, "kbzpay", "0101 2402 7719"); pay(s1[2], 120000, -28, "wavepay", "WP-601877");
    pay(s2[3], 100000, -12, "ayapay", "AYA-88213"); pay(s1[1], 75000, -6, "kbzpay", "0101 2410 3345"); pay(s1[5], 150000, -2, "cash");
    const wrong = pay(s1[3], 50000, -9, "cash"); Object.assign(wrong, { void: true, void_reason: "Recorded twice by mistake" }); pay(s1[3], 50000, -9, "cash");

    const match = (r, q) => Object.entries(q.eq || {}).every(([k, v]) => String(r[k]) === String(v))
      && Object.entries(q.in || {}).every(([k, v]) => v.map(String).includes(String(r[k])));
    const sorter = (order) => (a, b) => {
      for (const part of order.split(",")) {
        const [f, dir] = part.split(".");
        const x = a[f] == null ? "" : a[f], y = b[f] == null ? "" : b[f];
        if (x < y) return dir === "desc" ? 1 : -1;
        if (x > y) return dir === "desc" ? -1 : 1;
      }
      return 0;
    };
    const copy = (x) => JSON.parse(JSON.stringify(x));
    const wait = (v) => new Promise((res) => setTimeout(() => res(copy(v)), 120));
    const teacherRow = { id: "demo", full_name: "Demo Teacher", is_admin: true, is_office: false };
    D.teachers.push(teacherRow,
      { id: "demo-2", full_name: "Sample Teacher Two", is_admin: false, is_office: false },
      { id: "demo-3", full_name: "Sample Office", is_admin: false, is_office: true });
    if (EXT.seed) EXT.seed({ D, add, addDays, c1, c2, s1, s2, l1, l2 });
    nextId = Math.max(nextId, 1000);

    /* The demo copies the database rules, so switching "View as" shows what each role can see. */
    const role = () => (teacherRow.is_admin ? "admin" : teacherRow.is_office ? "office" : "teacher");
    const staff = () => role() !== "teacher";
    const STAFF_ONLY = ["school_students", "class_fees", "student_fees", "payments"];
    const myClass = (id) => staff() || (D.classes.find((c) => c.id === id) || {}).teacher_id === "demo";
    const studentClass = (id) => (D.students.find((s) => s.id === id) || {}).class_id;
    const visible = (table, r) => {
      if (STAFF_ONLY.includes(table)) return staff();
      if (table === "audit_log") return role() === "admin";
      if (table === "teachers") return staff() || r.id === "demo";
      if (table === "classes") return staff() || r.teacher_id === "demo";
      if (["students", "lessons", "homework"].includes(table)) return myClass(r.class_id);
      if (table === "attendance" || table === "marks" || table === "reports") return myClass(studentClass(r.student_id));
      if (table === "announcements") return r.audience !== "class" || myClass(r.class_id);
      return true;
    };
    const AUDITED = ["teachers", "classes", "students", "school_students", "reports", "announcements", "class_fees", "student_fees", "payments"];
    const audit = (table, action, row, before) => {
      if (!AUDITED.includes(table)) return;
      let changes = row;
      if (action === "update") {
        changes = {};
        Object.keys(row).forEach((k) => { if (k !== "updated_at" && JSON.stringify(row[k]) !== JSON.stringify(before[k])) changes[k] = [before[k], row[k]]; });
        if (!Object.keys(changes).length) return;
      }
      D.audit_log.unshift({ id: nextId++, at: new Date().toISOString(), actor: "demo", table_name: table,
        row_id: String(row.id != null ? row.id : row.class_id != null ? row.class_id : row.student_id != null ? row.student_id : ""), action, changes: copy(changes) });
    };

    return {
      demo: true,
      user: { email: "Demo teacher" },
      signedIn: () => true,
      signOut: async () => {},
      teacher: () => wait(teacherRow),
      setRole(r) { teacherRow.is_admin = r === "admin"; teacherRow.is_office = r === "office"; },
      rpc(name, args) {
        if (name === "set_staff_role") {
          if (role() !== "admin") return Promise.reject(new Error("Only school admins can change staff roles."));
          if (args.p_teacher === "demo" && args.p_role !== "admin") return Promise.reject(new Error("You can't remove your own admin role. Ask another admin to do it."));
          const t = D.teachers.find((x) => x.id === args.p_teacher);
          const before = copy(t);
          Object.assign(t, { is_admin: args.p_role === "admin", is_office: args.p_role === "office" });
          audit("teachers", "update", t, before);
          return wait(null);
        }
        return Promise.reject(new Error("Not available in the demo."));
      },
      saveName: (name) => { teacherRow.full_name = name; return wait(teacherRow); },
      setPassword: async () => { throw new Error("Passwords can't be changed in the demo."); },
      myProfile: () => wait(D.profile || null),
      saveProfile: (row) => { D.profile = Object.assign({}, D.profile, row, { updated_at: new Date().toISOString() }); return wait(D.profile); },
      photoUrl: (path) => path,
      uploadPhoto: (blob) => new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(blob); }),
      removePhoto: async () => {},
      list(table, q) {
        const qq = q || {};
        let rows = D[table].filter((r) => visible(table, r) && match(r, qq)
          && Object.entries(qq.gte || {}).every(([k, v]) => String(r[k]) >= String(v))
          && Object.entries(qq.lte || {}).every(([k, v]) => String(r[k]) <= String(v)));
        if (qq.order) rows = rows.slice().sort(sorter(qq.order));
        if (qq.limit) rows = rows.slice(0, qq.limit);
        return wait(rows);
      },
      insert(table, row) {
        const defaults = table === "classes" ? { teacher_id: "demo" } : table === "payments" ? payDefaults()
          : table === "school_students" ? { email: "", phone: "", is_minor: false, guardian_name: "", guardian_phone: "", status: "enquiry", source: "", interest: "", level: null, next_step: "", next_step_on: null, notes: "", portal_access: false, user_id: null, created_at: new Date().toISOString() }
          : table === "reports" ? { written_by: "demo", completed: false, published: false, comment: "" }
          : table === "announcements" ? { created_by: "demo", pinned: false, body: "", class_id: null, created_at: new Date().toISOString() }
          : table === "lessons" ? { duration_min: 90 }
          : table === "students" ? { active: true, email: "", phone: "", notes: "", level: null, school_student_id: null, created_at: new Date().toISOString() } : {};
        if (STAFF_ONLY.includes(table) && !staff()) return Promise.reject(new Error("Only school staff can do this."));
        const r = add(table, Object.assign(defaults, row, { updated_at: new Date().toISOString() }));
        audit(table, "insert", r);
        return wait(r);
      },
      insertMany(table, rows) { return Promise.all(rows.map((row) => this.insert(table, row))); },
      update(table, id, patch) {
        const r = D[table].find((x) => x.id === id);
        const before = copy(r);
        Object.assign(r, patch, { updated_at: new Date().toISOString() });
        audit(table, "update", r, before);
        return wait(r);
      },
      remove(table, id) {
        const kill = (t, f) => { D[t] = D[t].filter((x) => !f(x)); };
        const gone = D[table].find((x) => x.id === id);
        if (gone) audit(table, "delete", gone);
        kill(table, (x) => x.id === id);
        if (table === "classes") {
          const st = D.students.filter((s) => s.class_id === id).map((s) => s.id);
          ["students", "lessons", "homework", "announcements"].forEach((t) => kill(t, (x) => x.class_id === id));
          kill("attendance", (a) => st.includes(a.student_id));
          kill("marks", (m) => st.includes(m.student_id));
        }
        if (table === "students") { kill("attendance", (a) => a.student_id === id); kill("marks", (m) => m.student_id === id); kill("reports", (m) => m.student_id === id); }
        if (table === "school_students") D.students.forEach((x) => { if (x.school_student_id === id) x.school_student_id = null; });
        if (table === "lessons") kill("attendance", (a) => a.lesson_id === id);
        if (table === "homework") kill("marks", (m) => m.homework_id === id);
        return wait(null);
      },
      upsert(table, rows, onConflict) {
        const keys = onConflict.split(",");
        rows.forEach((row) => {
          const found = D[table].find((x) => keys.every((k) => String(x[k]) === String(row[k])));
          if (found) { const before = copy(found); Object.assign(found, row); audit(table, "update", found, before); }
          else { const r = Object.assign({}, row); D[table].push(r); audit(table, "insert", r); }
        });
        return wait(rows);
      },
    };
  }

  /* =========================================================
     State
     ========================================================= */
  const S = {
    api: null,
    teacher: null,
    classes: [],
    classId: null,
    tab: ["roster", "attendance", "homework", "lessons"].includes(store.get("york-tch-tab", "")) ? store.get("york-tch-tab", "") : "roster",
    showArchived: false,
    students: [], lessons: [], attendance: [], homework: [], marks: [],
    lessonId: null,
    homeworkId: null,
    lessonFilter: "upcoming",
    view: "classes",
    profile: null,
    fees: null,
  };
  const cls = () => S.classes.find((c) => c.id === S.classId);
  const roleOf = (t) => (t && t.is_admin ? "admin" : t && t.is_office ? "office" : "teacher");
  const myRole = () => roleOf(S.teacher);
  const isStaff = () => myRole() !== "teacher";
  const ROLE_NAMES = { admin: "School admin", office: "Office staff", teacher: "Teacher" };
  const activeStudents = () => S.students.filter((s) => s.active).sort(byName);

  /* ---------- status line ---------- */
  let toastTimer;
  function toast(msg, bad) {
    let t = document.getElementById("tch-toast");
    if (!t) {
      t = document.createElement("p");
      t.id = "tch-toast"; t.className = "tch-toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.toggle("is-bad", !!bad);
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-on"), bad ? 5000 : 2200);
  }
  function fail(err) {
    if (err && err.auth) { showSignIn(err.message); return; }
    toast((err && err.message) || "Something went wrong.", true);
  }

  /* =========================================================
     Screens: not set up, sign in, set password
     ========================================================= */
  const lion = '<img class="tch-auth__lion" src="assets/img/lion-red.svg" alt="" aria-hidden="true">';
  const demoBtn = '<button class="tch-link" type="button" data-demo>See the portal with sample classes (demo)</button>';

  function showNotSetUp() {
    root.innerHTML = `
      <div class="tch-auth">
        ${lion}
        <h2>Teacher portal</h2>
        <p>The teacher portal is being set up. York English teachers will receive an email invitation to sign in when it's ready.</p>
        <p class="tch-muted">Want a look first? The demo uses made-up classes and saves nothing.</p>
        <button class="btn btn--navy" type="button" data-demo>Try the demo</button>
      </div>`;
    root.querySelector("[data-demo]").addEventListener("click", startDemo);
  }

  function showSignIn(message, mode) {
    const reset = mode === "reset";
    root.innerHTML = `
      <div class="tch-auth">
        ${lion}
        <h2>${reset ? "Reset your password" : "Teacher sign in"}</h2>
        <p class="tch-muted">${reset ? "Enter your email and we'll send you a link to choose a new password." : "For York English teachers. Use the email your invitation was sent to."}</p>
        <form class="tch-form" novalidate>
          <div class="field">
            <label for="tch-email">Email</label>
            <input id="tch-email" name="email" type="email" autocomplete="username" required>
          </div>
          ${reset ? "" : `
          <div class="field">
            <label for="tch-pass">Password</label>
            <input id="tch-pass" name="password" type="password" autocomplete="current-password" required>
          </div>`}
          <p class="tch-form-status${message ? " is-bad" : ""}" role="status" aria-live="polite">${esc(message || "")}</p>
          <button class="btn" type="submit">${reset ? "Send reset link" : "Sign in"}</button>
        </form>
        <div class="tch-auth__links">
          <button class="tch-link" type="button" data-mode>${reset ? "Back to sign in" : "Forgot your password?"}</button>
          ${demoBtn}
        </div>
        <p class="tch-small">No account yet? Teacher accounts are made by York English. Ask the school office for an invitation.</p>
      </div>`;
    const f = root.querySelector("form"), st = f.querySelector(".tch-form-status"), btn = f.querySelector("button[type=submit]");
    root.querySelector("[data-mode]").addEventListener("click", () => showSignIn("", reset ? "" : "reset"));
    root.querySelector("[data-demo]").addEventListener("click", startDemo);
    f.email.focus();
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = f.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { st.textContent = "Please enter your email address."; st.className = "tch-form-status is-bad"; f.email.focus(); return; }
      if (!reset && !f.password.value) { st.textContent = "Please enter your password."; st.className = "tch-form-status is-bad"; f.password.focus(); return; }
      btn.disabled = true; st.className = "tch-form-status"; st.textContent = reset ? "Sending…" : "Signing in…";
      try {
        if (reset) {
          await S.api.sendReset(email);
          st.className = "tch-form-status is-ok";
          st.textContent = "If that email has a teacher account, a reset link is on its way. Check your inbox (and spam).";
        } else {
          await S.api.signIn(email, f.password.value);
          await enter();
          return;
        }
      } catch (err) {
        st.className = "tch-form-status is-bad";
        st.textContent = /invalid/i.test(err.message) ? "That email and password don't match. Please try again." : err.message;
      }
      btn.disabled = false;
    });
  }

  function showSetPassword(kind) {
    root.innerHTML = `
      <div class="tch-auth">
        ${lion}
        <h2>${kind === "invite" ? "Welcome to York English" : "Choose a new password"}</h2>
        <p class="tch-muted">${kind === "invite" ? "Choose a password for your teacher account. You'll use it with your email to sign in." : "Choose a new password for your teacher account."}</p>
        <form class="tch-form" novalidate>
          <input type="email" name="username" autocomplete="username" value="${esc((S.api.user && S.api.user.email) || "")}" hidden>
          <div class="field">
            <label for="tch-new">New password (at least 8 characters)</label>
            <input id="tch-new" name="pw" type="password" autocomplete="new-password" minlength="8" required>
          </div>
          <div class="field">
            <label for="tch-new2">Type it again</label>
            <input id="tch-new2" name="pw2" type="password" autocomplete="new-password" minlength="8" required>
          </div>
          <p class="tch-form-status" role="status" aria-live="polite"></p>
          <button class="btn" type="submit">Save password</button>
        </form>
      </div>`;
    const f = root.querySelector("form"), st = f.querySelector(".tch-form-status");
    f.pw.focus();
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (f.pw.value.length < 8) { st.className = "tch-form-status is-bad"; st.textContent = "Please use at least 8 characters."; return; }
      if (f.pw.value !== f.pw2.value) { st.className = "tch-form-status is-bad"; st.textContent = "The two passwords don't match."; return; }
      st.className = "tch-form-status"; st.textContent = "Saving…";
      try { await S.api.setPassword(f.pw.value); toast("Password saved."); await enter(); }
      catch (err) { if (err.auth) return showSignIn(err.message); st.className = "tch-form-status is-bad"; st.textContent = err.message; }
    });
  }

  function startDemo() {
    S.api = demoApi();
    enter();
  }

  /* =========================================================
     Signed in
     ========================================================= */
  async function enter() {
    root.innerHTML = '<p class="tch-loading">Loading your classes…</p>';
    try {
      S.teacher = await S.api.teacher();
      if (!S.teacher) {
        if (!S.api.demo) {
          const me = await S.api.rpc("student_portal").catch(() => null);
          if (me) { location.replace("student"); return; }
        }
        root.innerHTML = `
          <div class="tch-auth">${lion}<h2>Not a teacher account</h2>
          <p>You're signed in, but this account isn't set up as a York English teacher. Please ask the school office to invite you.</p>
          <button class="btn btn--navy" type="button" data-out>Sign out</button></div>`;
        root.querySelector("[data-out]").addEventListener("click", signOut);
        return;
      }
      await loadClasses();
      if (isStaff() && EXT.views.dashboard) await openView("dashboard");
      else renderApp();
    } catch (err) { fail(err); if (!err.auth) root.innerHTML = `<p class="tch-loading">Couldn't load the portal. <button class="tch-link" type="button" onclick="location.reload()">Try again</button></p>`; }
  }

  async function signOut() {
    const wasDemo = S.api.demo;
    await S.api.signOut();
    S.classes = []; S.classId = null;
    if (wasDemo && CFG) { S.api = supabaseApi(CFG); showSignIn(""); }
    else if (wasDemo) showNotSetUp();
    else { showSignIn(""); toast("You're signed out."); }
  }

  async function loadClasses() {
    S.classes = await S.api.list("classes", { order: "name.asc" });
    const saved = store.get("york-tch-class", null);
    const visible = S.classes.filter((c) => !c.archived);
    if (!S.classes.some((c) => c.id === S.classId)) {
      S.classId = (S.classes.find((c) => c.id === saved && !c.archived) || visible[0] || {}).id || null;
    }
    if (S.classId) await loadClass();
  }

  async function loadClass() {
    const id = S.classId;
    const [students, lessons, homework] = await Promise.all([
      S.api.list("students", { eq: { class_id: id }, order: "full_name.asc" }),
      S.api.list("lessons", { eq: { class_id: id }, order: "lesson_date.asc,start_time.asc" }),
      S.api.list("homework", { eq: { class_id: id }, order: "due_date.desc,id.desc" }),
    ]);
    const [attendance, marks] = await Promise.all([
      S.api.list("attendance", { in: { lesson_id: lessons.map((l) => l.id) } }),
      S.api.list("marks", { in: { homework_id: homework.map((h) => h.id) } }),
    ]);
    if (id !== S.classId) return;
    Object.assign(S, { students, lessons, homework, attendance, marks });
    if (!lessons.some((l) => l.id === S.lessonId)) S.lessonId = defaultLesson();
    if (!homework.some((h) => h.id === S.homeworkId)) S.homeworkId = (homework[0] || {}).id || null;
  }

  /* The lesson to take attendance for: today's, else the latest past one, else the next one. */
  function defaultLesson() {
    const t = today(), ls = S.lessons.filter((l) => l.status !== "cancelled");
    const todays = ls.find((l) => l.lesson_date === t);
    const past = ls.filter((l) => l.lesson_date < t);
    return (todays || past[past.length - 1] || ls[0] || {}).id || null;
  }

  /* ---------- per-student numbers ---------- */
  function attendanceRate(studentId) {
    const rows = S.attendance.filter((a) => a.student_id === studentId && a.status !== "excused");
    if (!rows.length) return null;
    return Math.round((rows.filter((a) => a.status !== "absent").length / rows.length) * 100);
  }
  function homeworkAverage(studentId) {
    const hw = Object.fromEntries(S.homework.map((h) => [h.id, h]));
    const rows = S.marks.filter((m) => m.student_id === studentId && num(m.score) !== null && hw[m.homework_id]);
    if (!rows.length) return null;
    return Math.round(rows.reduce((sum, m) => sum + num(m.score) / num(hw[m.homework_id].max_score), 0) / rows.length * 100);
  }
  const pct = (v) => (v === null ? '<span class="tch-muted">–</span>' : `<span class="tch-pct ${v >= 80 ? "is-good" : v >= 60 ? "is-ok" : "is-low"}">${v}%</span>`);

  /* =========================================================
     Layout
     ========================================================= */
  function renderApp() {
    const name = S.teacher.full_name || (S.api.user && S.api.user.email) || "Teacher";
    const list = S.classes.filter((c) => S.showArchived || !c.archived || c.id === S.classId);
    const hasArchived = S.classes.some((c) => c.archived);
    root.innerHTML = `
      ${S.api.demo ? '<p class="tch-demo-note"><strong>Demo:</strong> sample classes only. Nothing you change is saved, and refreshing the page starts again.</p>' : ""}
      <div class="tch-bar">
        <p>Signed in as <strong>${esc(name)}</strong> <span class="tch-chip${isStaff() ? " tch-chip--navy" : ""}">${ROLE_NAMES[myRole()]}</span></p>
        <div class="tch-bar__actions">
          ${S.api.demo ? `<label class="tch-demo-role">View as <select data-demo-role>${["admin", "office", "teacher"].map((r) => `<option value="${r}"${myRole() === r ? " selected" : ""}>${ROLE_NAMES[r]}</option>`).join("")}</select></label>` : ""}
          <button class="tch-btn-sm" type="button" data-account>Account</button>
          <button class="tch-btn-sm" type="button" data-signout>${S.api.demo ? "Leave demo" : "Sign out"}</button>
        </div>
      </div>
      <nav class="tch-nav" aria-label="Portal sections">
        ${navItems().map((n) => `<button type="button" data-view="${n.id}"${S.view === n.id ? ' class="is-on" aria-current="page"' : ""}>${esc(n.label)}</button>`).join("")}
      </nav>
      ${S.view === "profile" ? profileView() : S.view === "fees" ? feesView() : EXT.views[S.view] ? `<div class="tch-xview">${EXT.views[S.view].render()}</div>` : `<div class="tch-layout">
        <aside class="tch-side" aria-label="Your classes">
          <h2 class="tch-h">Classes</h2>
          <ul class="tch-classes">
            ${list.map((c) => {
              const n = c.id === S.classId ? activeStudents().length : null;
              return `<li><button type="button" data-class="${c.id}"${c.id === S.classId ? ' aria-current="true"' : ""}>
                <span class="tch-classes__name">${esc(c.name)}</span>
                <span class="tch-classes__meta">${esc([c.level, c.archived ? "Archived" : "", n !== null ? `${n} student${n === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · "))}</span>
              </button></li>`;
            }).join("")}
          </ul>
          <button class="btn btn--navy tch-new" type="button" data-new-class>+ New class</button>
          ${hasArchived ? `<label class="tch-check"><input type="checkbox" data-archived${S.showArchived ? " checked" : ""}> Show archived classes</label>` : ""}
        </aside>
        <section class="tch-main" aria-live="polite">${S.classId ? classView() : emptyView()}</section>
      </div>`}`;
    wireApp();
    if (S.view === "profile") wireProfile();
    if (S.view === "fees") wireFees();
    if (EXT.views[S.view] && EXT.views[S.view].wire) EXT.views[S.view].wire();
  }

  /* The menu: each person sees only the sections their role may use. */
  function navItems() {
    const r = myRole();
    const x = (id, label) => (EXT.views[id] && EXT.views[id].roles.includes(r) ? [{ id, label }] : []);
    return [
      ...x("dashboard", "Dashboard"),
      { id: "classes", label: r === "teacher" ? "My classes" : "Classes" },
      ...x("timetable", "Timetable"),
      ...x("students", "Students"),
      ...x("admissions", "Admissions"),
      ...(r !== "teacher" ? [{ id: "fees", label: "Fees" }] : []),
      ...x("reports", "Reports"),
      ...x("announcements", "Announcements"),
      ...x("staff", "Staff"),
      ...x("log", "Change log"),
      { id: "profile", label: "My website profile" },
    ];
  }

  async function openView(id) {
    if (S.view === "profile" && S.dirty && !confirm("Leave without saving your profile changes?")) return;
    S.dirty = false;
    if (id === "profile") return openProfile();
    if (id === "fees") return openFees();
    const v = EXT.views[id];
    if (id === "classes" || !v) { S.view = "classes"; renderApp(); scrollToPortal(); return; }
    S.view = id;
    root.innerHTML = '<p class="tch-loading">Loading…</p>';
    try { if (v.load) await v.load(); }
    catch (err) { S.view = "classes"; renderApp(); fail(err); return; }
    renderApp(); scrollToPortal();
  }
  function scrollToPortal() {
    const y = root.getBoundingClientRect().top + window.scrollY - 100;
    if (window.scrollY > y) window.scrollTo(0, y);
  }

  function emptyView() {
    return `
      <div class="tch-empty">
        <h2 class="tch-title">Create your first class</h2>
        <p>Add a class, then its students. After that you can plan lessons, take attendance and record homework marks.</p>
        <button class="btn" type="button" data-new-class>+ New class</button>
      </div>`;
  }

  function classView() {
    const c = cls(), n = activeStudents().length;
    const teacherNote = isStaff() && c.teacher_id && c.teacher_id !== S.teacher.id ? '<span class="tch-chip">Another teacher\'s class</span>' : "";
    return `
      <header class="tch-class-head">
        <div>
          <h2 class="tch-title">${esc(c.name)}</h2>
          <p class="tch-class-meta">
            ${c.level ? `<span class="tch-chip tch-chip--red">${esc(c.level)}</span>` : ""}
            ${c.archived ? '<span class="tch-chip">Archived</span>' : ""}${teacherNote}
            ${c.schedule ? `<span>${esc(c.schedule)}</span>` : ""}
            <span>${n} student${n === 1 ? "" : "s"}</span>
            ${c.room ? (isLink(c.room) ? `<a href="${esc(c.room.trim())}" target="_blank" rel="noopener noreferrer">Class link</a>` : `<span>${esc(c.room)}</span>`) : ""}
          </p>
          ${c.notes ? `<p class="tch-class-notes">${esc(c.notes)}</p>` : ""}
        </div>
        <button class="tch-btn-sm" type="button" data-edit-class>Edit class</button>
      </header>
      <div class="tch-tabs" role="tablist" aria-label="Class tools">
        ${TABS.map((t) => `<button type="button" role="tab" id="tch-tab-${t.id}" aria-controls="tch-panel" aria-selected="${t.id === S.tab}" tabindex="${t.id === S.tab ? 0 : -1}" data-tab="${t.id}">${t.label}</button>`).join("")}
      </div>
      <div class="tch-panel" id="tch-panel" role="tabpanel" aria-labelledby="tch-tab-${S.tab}">${panel()}</div>`;
  }

  function panel() {
    if (S.tab === "attendance") return attendanceView();
    if (S.tab === "homework") return homeworkView();
    if (S.tab === "lessons") return lessonsView();
    return rosterView();
  }

  /* ---------- Roster ---------- */
  function rosterView() {
    const active = activeStudents(), left = S.students.filter((s) => !s.active).sort(byName);
    const row = (s) => `
      <tr${s.active ? "" : ' class="is-left"'}>
        <th scope="row">${esc(s.full_name)}${s.active ? "" : ' <span class="tch-chip">Left</span>'}${s.notes ? `<small>${esc(s.notes)}</small>` : ""}</th>
        <td>${s.level ? `<span class="tch-chip">${esc(s.level)}</span>` : '<span class="tch-muted">–</span>'}</td>
        <td class="tch-contact">${s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ""}${s.phone ? `<span>${esc(s.phone)}</span>` : ""}${!s.email && !s.phone ? '<span class="tch-muted">–</span>' : ""}</td>
        <td>${pct(attendanceRate(s.id))}</td>
        <td>${pct(homeworkAverage(s.id))}</td>
        <td class="tch-actions"><button class="tch-btn-sm" type="button" data-edit-student="${s.id}">Edit<span class="sr-only"> ${esc(s.full_name)}</span></button></td>
      </tr>`;
    return `
      <div class="tch-toolbar">
        <p>${active.length} student${active.length === 1 ? "" : "s"} in this class${left.length ? ` · ${left.length} left` : ""}</p>
        <button class="btn" type="button" data-new-student>+ Add student</button>
      </div>
      ${S.students.length ? `
      <div class="tch-table-wrap">
        <table class="tch-table">
          <thead><tr><th scope="col">Student</th><th scope="col">Level</th><th scope="col">Contact</th><th scope="col">Attendance</th><th scope="col">Homework</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead>
          <tbody>${active.map(row).join("")}${left.map(row).join("")}</tbody>
        </table>
      </div>
      <p class="tch-small">Attendance counts present and late (excused lessons are left out). Homework is the average score across marked homework.</p>` : `
      <div class="tch-empty tch-empty--sm"><p>No students yet. Add the students in this class to start taking attendance and recording marks.</p></div>`}`;
  }

  /* ---------- Attendance ---------- */
  function attendanceView() {
    const students = activeStudents();
    const lessons = S.lessons.filter((l) => l.status !== "cancelled");
    if (!students.length) return '<div class="tch-empty tch-empty--sm"><p>Add students in the <strong>Roster</strong> tab first.</p></div>';
    if (!lessons.length) return `<div class="tch-empty tch-empty--sm"><p>Attendance is taken for a lesson. Add a lesson first.</p><button class="btn" type="button" data-new-lesson>+ Add lesson</button></div>`;
    const lesson = lessons.find((l) => l.id === S.lessonId) || lessons[lessons.length - 1];
    S.lessonId = lesson.id;
    const rec = Object.fromEntries(S.attendance.filter((a) => a.lesson_id === lesson.id).map((a) => [a.student_id, a]));
    const count = (v) => students.filter((s) => rec[s.id] && rec[s.id].status === v).length;
    const unmarked = students.filter((s) => !rec[s.id]).length;
    return `
      <div class="tch-toolbar">
        <div class="field tch-inline-field">
          <label for="tch-lesson-pick">Lesson</label>
          <select id="tch-lesson-pick" data-lesson-pick>
            ${lessons.slice().reverse().map((l) => `<option value="${l.id}"${l.id === lesson.id ? " selected" : ""}>${esc(fmtDate(l.lesson_date, true))}${l.lesson_date === today() ? " (today)" : ""} · ${esc(l.topic)}</option>`).join("")}
          </select>
        </div>
        <div class="tch-toolbar__btns">
          <button class="tch-btn-sm" type="button" data-new-lesson>+ Add lesson</button>
          <button class="btn" type="button" data-all-present>Mark all present</button>
        </div>
      </div>
      <p class="tch-summary">
        <span class="tch-dot is-present"></span>Present ${count("present")}
        <span class="tch-dot is-late"></span>Late ${count("late")}
        <span class="tch-dot is-absent"></span>Absent ${count("absent")}
        <span class="tch-dot is-excused"></span>Excused ${count("excused")}
        ${unmarked ? `<span class="tch-muted">· Not marked ${unmarked}</span>` : ""}
      </p>
      <ul class="tch-register">
        ${students.map((s) => {
          const r = rec[s.id] || {};
          return `<li>
            <span class="tch-register__name">${esc(s.full_name)}</span>
            <span class="tch-seg" role="group" aria-label="Attendance for ${esc(s.full_name)}">
              ${MARKS.map((m) => `<button type="button" class="is-${m.v}" data-mark="${m.v}" data-student="${s.id}" aria-pressed="${r.status === m.v}" title="${m.label}"><span aria-hidden="true">${m.k}</span><span class="sr-only">${m.label}</span></button>`).join("")}
            </span>
            <label class="sr-only" for="tch-note-${s.id}">Note for ${esc(s.full_name)}</label>
            <input class="tch-note" id="tch-note-${s.id}" data-note="${s.id}" maxlength="200" placeholder="Note (optional)" value="${esc(r.note || "")}"${r.status ? "" : " disabled"}>
          </li>`;
        }).join("")}
      </ul>
      <p class="tch-small">P = present, L = late, A = absent, E = excused. Each click is saved straight away.</p>
      ${registerTable(students, lessons)}`;
  }

  function registerTable(students, lessons) {
    const recent = lessons.filter((l) => l.lesson_date <= today()).slice(-8);
    if (!recent.length) return "";
    const at = {};
    S.attendance.forEach((a) => { at[`${a.lesson_id}:${a.student_id}`] = a.status; });
    const letter = (v) => (MARKS.find((m) => m.v === v) || {}).k || "";
    return `
      <h3 class="tch-h tch-h--gap">Register: last ${recent.length} lesson${recent.length === 1 ? "" : "s"}</h3>
      <div class="tch-table-wrap">
        <table class="tch-table tch-table--register">
          <thead><tr><th scope="col">Student</th>${recent.map((l) => `<th scope="col" title="${esc(l.topic)}">${esc(fmtDate(l.lesson_date))}</th>`).join("")}<th scope="col">Rate</th></tr></thead>
          <tbody>${students.map((s) => `<tr><th scope="row">${esc(s.full_name)}</th>${recent.map((l) => {
            const v = at[`${l.id}:${s.id}`];
            return `<td>${v ? `<span class="tch-cell is-${v}" title="${esc((MARKS.find((m) => m.v === v) || {}).label)}">${letter(v)}</span>` : '<span class="tch-muted">·</span>'}</td>`;
          }).join("")}<td>${pct(attendanceRate(s.id))}</td></tr>`).join("")}</tbody>
        </table>
      </div>`;
  }

  /* ---------- Homework & marks ---------- */
  function homeworkView() {
    const students = activeStudents();
    const hw = S.homework.find((h) => h.id === S.homeworkId);
    const stats = (h) => {
      const ms = S.marks.filter((m) => m.homework_id === h.id && num(m.score) !== null);
      const avg = ms.length ? round(ms.reduce((a, m) => a + num(m.score), 0) / ms.length) : null;
      return { marked: ms.length, avg };
    };
    const t = today();
    return `
      <div class="tch-toolbar">
        <p>${S.homework.length} homework task${S.homework.length === 1 ? "" : "s"}</p>
        <button class="btn" type="button" data-new-homework>+ Set homework</button>
      </div>
      ${S.homework.length ? `
      <ul class="tch-hw-list">
        ${S.homework.map((h) => {
          const st = stats(h);
          const due = h.due_date ? `Due ${fmtDate(h.due_date, true)}` : "No due date";
          const late = h.due_date && h.due_date < t;
          return `<li><button type="button" data-hw="${h.id}"${h.id === S.homeworkId ? ' aria-current="true"' : ""}>
            <span class="tch-hw-list__title">${esc(h.title)}</span>
            <span class="tch-hw-list__meta"><span${late ? ' class="tch-past"' : ""}>${esc(due)}</span> · ${st.marked}/${students.length} marked${st.avg !== null ? ` · avg ${st.avg}/${num(h.max_score)}` : ""}</span>
          </button></li>`;
        }).join("")}
      </ul>
      ${hw ? markSheet(hw, students) : ""}` : `
      <div class="tch-empty tch-empty--sm"><p>No homework yet. Set a task, then record each student's score and a short comment.</p></div>`}`;
  }

  function markSheet(hw, students) {
    const rec = Object.fromEntries(S.marks.filter((m) => m.homework_id === hw.id).map((m) => [m.student_id, m]));
    const max = num(hw.max_score);
    return `
      <form class="tch-marks" data-marks="${hw.id}" novalidate>
        <div class="tch-marks__head">
          <div>
            <h3 class="tch-h">${esc(hw.title)}</h3>
            <p class="tch-muted">${hw.due_date ? `Due ${esc(fmtDate(hw.due_date, true))} · ` : ""}Out of ${max}</p>
            ${hw.details ? `<p class="tch-pre">${linkify(hw.details)}</p>` : ""}
          </div>
          <button class="tch-btn-sm" type="button" data-edit-homework="${hw.id}">Edit homework</button>
        </div>
        ${students.length ? `
        <div class="tch-table-wrap">
          <table class="tch-table tch-table--marks">
            <thead><tr><th scope="col">Student</th><th scope="col">Handed in</th><th scope="col">Score / ${max}</th><th scope="col">Comment</th></tr></thead>
            <tbody>${students.map((s) => {
              const m = rec[s.id] || {};
              return `<tr data-row="${s.id}">
                <th scope="row">${esc(s.full_name)}</th>
                <td><input type="checkbox" name="sub-${s.id}" aria-label="${esc(s.full_name)} handed in"${m.submitted ? " checked" : ""}></td>
                <td><input class="tch-score" type="number" name="score-${s.id}" min="0" max="${max}" step="0.5" inputmode="decimal" aria-label="Score for ${esc(s.full_name)}" value="${num(m.score) === null ? "" : num(m.score)}"></td>
                <td><input class="tch-comment" name="com-${s.id}" maxlength="500" aria-label="Comment for ${esc(s.full_name)}" placeholder="Comment" value="${esc(m.comment || "")}"></td>
              </tr>`;
            }).join("")}</tbody>
          </table>
        </div>
        <div class="tch-marks__foot">
          <p class="tch-form-status" role="status" aria-live="polite"></p>
          <button class="btn" type="submit">Save marks</button>
        </div>` : '<p class="tch-muted">Add students in the Roster tab to record marks.</p>'}
      </form>`;
  }

  /* ---------- Lesson plans ---------- */
  function lessonsView() {
    const t = today();
    const f = S.lessonFilter;
    let ls = S.lessons.slice();
    if (f === "upcoming") ls = ls.filter((l) => l.lesson_date >= t);
    if (f === "past") ls = ls.filter((l) => l.lesson_date < t).reverse();
    const filters = [["upcoming", "Upcoming"], ["past", "Past"], ["all", "All"]];
    const statusChip = { planned: '<span class="tch-chip">Planned</span>', taught: '<span class="tch-chip tch-chip--green">Taught</span>', cancelled: '<span class="tch-chip tch-chip--red">Cancelled</span>' };
    return `
      <div class="tch-toolbar">
        <div class="tch-filter" role="group" aria-label="Show lessons">
          ${filters.map(([v, l]) => `<button type="button" data-lfilter="${v}" aria-pressed="${f === v}">${l}</button>`).join("")}
        </div>
        <button class="btn" type="button" data-new-lesson>+ Add lesson</button>
      </div>
      ${ls.length ? `<ol class="tch-lessons">${ls.map((l) => `
        <li class="tch-lesson${l.lesson_date === t ? " is-today" : ""}${l.status === "cancelled" ? " is-cancelled" : ""}">
          <div class="tch-lesson__date">
            <strong>${esc(toDate(l.lesson_date).toLocaleDateString("en-GB", { day: "numeric" }))}</strong>
            <span>${esc(toDate(l.lesson_date).toLocaleDateString("en-GB", { month: "short" }))}</span>
            <small>${esc(toDate(l.lesson_date).toLocaleDateString("en-GB", { weekday: "short" }))}</small>
          </div>
          <div class="tch-lesson__body">
            <p class="tch-lesson__meta">${l.lesson_date === t ? '<span class="tch-chip tch-chip--red">Today</span>' : ""}${statusChip[l.status] || ""}${l.start_time ? `<span>${esc(fmtTime(l.start_time))}</span>` : ""}</p>
            <h3>${esc(l.topic)}</h3>
            ${l.objectives ? `<p><strong>Objectives:</strong> ${esc(l.objectives)}</p>` : ""}
            ${l.plan ? `<details><summary>Lesson plan</summary><p class="tch-pre">${linkify(l.plan)}</p></details>` : ""}
            ${l.materials ? `<p class="tch-pre"><strong>Materials:</strong> ${linkify(l.materials)}</p>` : ""}
            <div class="tch-lesson__actions">
              <button class="tch-btn-sm" type="button" data-edit-lesson="${l.id}">Edit<span class="sr-only"> ${esc(l.topic)}</span></button>
              ${l.status !== "cancelled" ? `<button class="tch-btn-sm" type="button" data-take="${l.id}">Take attendance</button>` : ""}
            </div>
          </div>
        </li>`).join("")}</ol>` : `
      <div class="tch-empty tch-empty--sm"><p>${f === "upcoming" ? "No upcoming lessons. Plan the next one." : f === "past" ? "No past lessons yet." : "No lessons yet. Add your first lesson plan."}</p></div>`}`;
  }

  /* =========================================================
     Events
     ========================================================= */
  function wireApp() {
    const on = (sel, fn) => root.querySelectorAll(sel).forEach((el) => el.addEventListener("click", (e) => fn(el, e)));
    on("[data-signout]", signOut);
    on("[data-account]", accountForm);
    on("[data-view]", (el) => openView(el.dataset.view));
    const demoRole = root.querySelector("[data-demo-role]");
    if (demoRole) demoRole.addEventListener("change", async () => {
      S.api.setRole(demoRole.value);
      S.teacher = await S.api.teacher();
      S.classId = null;
      await loadClasses();
      await openView(isStaff() ? "dashboard" : "classes");
      toast(`Now viewing as: ${ROLE_NAMES[myRole()]}`);
    });
    on("[data-back-classes]", () => {
      if (S.dirty && !confirm("Leave without saving your profile changes?")) return;
      S.view = "classes"; S.dirty = false; renderApp(); window.scrollTo(0, root.getBoundingClientRect().top + window.scrollY - 100); });
    on("[data-new-class]", () => classForm());
    on("[data-edit-class]", () => classForm(cls()));
    on("[data-class]", async (el) => {
      S.classId = Number(el.dataset.class); store.set("york-tch-class", S.classId);
      S.lessonId = null; S.homeworkId = null;
      await reload();
      const t = root.querySelector(".tch-title"); if (t && window.innerWidth < 900) t.scrollIntoView({ block: "start" });
    });
    const arch = root.querySelector("[data-archived]");
    if (arch) arch.addEventListener("change", () => { S.showArchived = arch.checked; renderApp(); });

    const tabs = [...root.querySelectorAll("[data-tab]")];
    tabs.forEach((el, i) => {
      el.addEventListener("click", () => setTab(el.dataset.tab));
      el.addEventListener("keydown", (e) => {
        if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
        e.preventDefault();
        const j = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        setTab(tabs[j].dataset.tab, true);
      });
    });

    on("[data-new-student]", () => studentForm());
    on("[data-edit-student]", (el) => studentForm(S.students.find((s) => s.id === Number(el.dataset.editStudent))));
    on("[data-new-lesson]", () => lessonForm());
    on("[data-edit-lesson]", (el) => lessonForm(S.lessons.find((l) => l.id === Number(el.dataset.editLesson))));
    on("[data-take]", (el) => { S.lessonId = Number(el.dataset.take); setTab("attendance"); });
    on("[data-lfilter]", (el) => { S.lessonFilter = el.dataset.lfilter; refreshPanel(); });
    on("[data-new-homework]", () => homeworkForm());
    on("[data-edit-homework]", (el) => homeworkForm(S.homework.find((h) => h.id === Number(el.dataset.editHomework))));
    on("[data-hw]", (el) => { S.homeworkId = Number(el.dataset.hw); refreshPanel(); });

    const pickLesson = root.querySelector("[data-lesson-pick]");
    if (pickLesson) pickLesson.addEventListener("change", () => { S.lessonId = Number(pickLesson.value); refreshPanel(); root.querySelector("[data-lesson-pick]").focus(); });
    on("[data-mark]", (el) => mark(Number(el.dataset.student), el.dataset.mark));
    on("[data-all-present]", markAllPresent);
    root.querySelectorAll("[data-note]").forEach((el) => el.addEventListener("change", () => saveNote(Number(el.dataset.note), el.value.trim())));

    const sheet = root.querySelector("[data-marks]");
    if (sheet) {
      sheet.addEventListener("input", (e) => {
        if (e.target.classList.contains("tch-score") && e.target.value !== "") {
          const box = sheet.querySelector(`[name="sub-${e.target.closest("tr").dataset.row}"]`);
          if (box) box.checked = true;
        }
      });
      sheet.addEventListener("submit", (e) => { e.preventDefault(); saveMarks(sheet); });
    }
  }

  function setTab(id, focus) {
    S.tab = id; store.set("york-tch-tab", id);
    refreshPanel();
    if (focus) { const t = root.querySelector(`[data-tab="${id}"]`); if (t) t.focus(); }
  }

  function refreshPanel() {
    const p = root.querySelector("#tch-panel");
    if (!p) return renderApp();
    const y = window.scrollY;
    renderApp();
    window.scrollTo(0, y);
  }

  async function reload() {
    try { await loadClass(); } catch (err) { fail(err); }
    renderApp();
  }

  /* ---------- attendance ---------- */
  async function mark(studentId, status) {
    const lessonId = (S.lessons.find((l) => l.id === S.lessonId) || {}).id;
    if (!lessonId) return;
    const old = S.attendance.find((a) => a.lesson_id === lessonId && a.student_id === studentId);
    const row = { lesson_id: lessonId, student_id: studentId, status, note: old ? old.note : "" };
    putAttendance(row);
    refreshPanel();
    const btn = root.querySelector(`[data-student="${studentId}"][data-mark="${status}"]`); if (btn) btn.focus();
    try { await S.api.upsert("attendance", [row], "lesson_id,student_id"); toast("Saved"); }
    catch (err) { if (old) putAttendance(old); else S.attendance = S.attendance.filter((a) => a !== row && !(a.lesson_id === lessonId && a.student_id === studentId)); refreshPanel(); fail(err); }
  }
  function putAttendance(row) {
    const i = S.attendance.findIndex((a) => a.lesson_id === row.lesson_id && a.student_id === row.student_id);
    if (i >= 0) S.attendance[i] = row; else S.attendance.push(row);
  }
  async function markAllPresent() {
    const lessonId = S.lessonId;
    const rows = activeStudents()
      .filter((s) => !S.attendance.some((a) => a.lesson_id === lessonId && a.student_id === s.id))
      .map((s) => ({ lesson_id: lessonId, student_id: s.id, status: "present", note: "" }));
    if (!rows.length) { toast("Everyone already has a mark for this lesson."); return; }
    rows.forEach(putAttendance);
    refreshPanel();
    try { await S.api.upsert("attendance", rows, "lesson_id,student_id"); toast(`Marked ${rows.length} present`); }
    catch (err) { S.attendance = S.attendance.filter((a) => !rows.includes(a)); refreshPanel(); fail(err); }
  }
  async function saveNote(studentId, note) {
    const a = S.attendance.find((x) => x.lesson_id === S.lessonId && x.student_id === studentId);
    if (!a) return;
    const row = Object.assign({}, a, { note });
    try { await S.api.upsert("attendance", [row], "lesson_id,student_id"); putAttendance(row); toast("Note saved"); }
    catch (err) { fail(err); }
  }

  /* ---------- marks ---------- */
  async function saveMarks(form) {
    const hwId = Number(form.dataset.marks);
    const hw = S.homework.find((h) => h.id === hwId);
    const max = num(hw.max_score);
    const st = form.querySelector(".tch-form-status");
    const rows = [];
    let bad = null;
    activeStudents().forEach((s) => {
      const scoreIn = form.elements[`score-${s.id}`];
      const raw = scoreIn.value.trim();
      const score = raw === "" ? null : Number(raw);
      scoreIn.removeAttribute("aria-invalid");
      if (score !== null && (isNaN(score) || score < 0 || score > max)) { bad = bad || scoreIn; scoreIn.setAttribute("aria-invalid", "true"); }
      const submitted = form.elements[`sub-${s.id}`].checked;
      const comment = form.elements[`com-${s.id}`].value.trim();
      const old = S.marks.find((m) => m.homework_id === hwId && m.student_id === s.id);
      const changed = old ? (num(old.score) !== score || !!old.submitted !== submitted || (old.comment || "") !== comment) : (score !== null || submitted || comment);
      if (changed) rows.push({ homework_id: hwId, student_id: s.id, score, submitted, comment });
    });
    if (bad) { st.className = "tch-form-status is-bad"; st.textContent = `Scores must be between 0 and ${max}.`; bad.focus(); return; }
    if (!rows.length) { st.className = "tch-form-status"; st.textContent = "No changes to save."; return; }
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; st.className = "tch-form-status"; st.textContent = "Saving…";
    try {
      await S.api.upsert("marks", rows, "homework_id,student_id");
      rows.forEach((r) => {
        const i = S.marks.findIndex((m) => m.homework_id === r.homework_id && m.student_id === r.student_id);
        if (i >= 0) S.marks[i] = r; else S.marks.push(r);
      });
      refreshPanel();
      toast(`Saved ${rows.length} mark${rows.length === 1 ? "" : "s"}`);
    } catch (err) { btn.disabled = false; st.className = "tch-form-status is-bad"; st.textContent = err.message; if (err.auth) fail(err); }
  }

  /* =========================================================
     Forms (one dialog for adding and editing everything)
     ========================================================= */
  let dialog;
  function openForm(o) {
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "tch-dialog";
      dialog.setAttribute("aria-labelledby", "tch-dialog-title");
      document.body.appendChild(dialog);
      dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    }
    const v = o.values || {};
    const field = (f) => {
      const id = `tch-f-${f.name}`;
      const val = v[f.name] == null ? (f.value == null ? "" : f.value) : v[f.name];
      const req = f.required ? ' <span class="req" aria-hidden="true">*</span>' : "";
      if (f.type === "check") return `<label class="tch-check tch-check--field"><input type="checkbox" name="${f.name}"${val ? " checked" : ""}> ${esc(f.label)}</label>`;
      let input;
      if (f.type === "select") input = `<select id="${id}" name="${f.name}">${f.options.map(([ov, ol]) => `<option value="${esc(ov)}"${String(val) === String(ov) ? " selected" : ""}>${esc(ol)}</option>`).join("")}</select>`;
      else if (f.type === "textarea") input = `<textarea id="${id}" name="${f.name}" rows="${f.rows || 3}" maxlength="${f.max || 2000}"${f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : ""}>${esc(val)}</textarea>`;
      else input = `<input id="${id}" name="${f.name}" type="${f.type || "text"}"${f.max ? ` maxlength="${f.max}"` : ""}${f.min != null ? ` min="${f.min}"` : ""}${f.step ? ` step="${f.step}"` : ""}${f.auto ? ` autocomplete="${f.auto}"` : ' autocomplete="off"'}${f.placeholder ? ` placeholder="${esc(f.placeholder)}"` : ""}${f.required ? " required" : ""} value="${esc(val)}">`;
      return `<div class="field${f.half ? " tch-half" : ""}"><label for="${id}">${esc(f.label)}${req}</label>${input}${f.hint ? `<small class="tch-hint">${esc(f.hint)}</small>` : ""}</div>`;
    };
    dialog.innerHTML = `
      <form method="dialog" class="tch-dialog__form" novalidate>
        <div class="tch-dialog__head">
          <h2 id="tch-dialog-title">${esc(o.title)}</h2>
          <button class="tch-x" type="button" data-close aria-label="Close">×</button>
        </div>
        <div class="tch-dialog__body">${o.fields.map(field).join("")}</div>
        <p class="tch-form-status" role="status" aria-live="polite"></p>
        <div class="tch-dialog__foot">
          ${o.onDelete ? `<button class="tch-btn-sm tch-btn-danger" type="button" data-delete>${esc(o.deleteLabel || "Delete")}</button>` : "<span></span>"}
          <div class="tch-dialog__btns">
            <button class="btn btn--ghost" type="button" data-close>Cancel</button>
            <button class="btn" type="submit">${esc(o.submit || "Save")}</button>
          </div>
        </div>
      </form>`;
    const form = dialog.querySelector("form"), st = form.querySelector(".tch-form-status");
    dialog.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => dialog.close()));
    const say = (msg) => { st.className = "tch-form-status is-bad"; st.textContent = msg; };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = {};
      for (const f of o.fields) {
        const el = form.elements[f.name];
        data[f.name] = f.type === "check" ? el.checked : el.value.trim();
        if (f.required && !data[f.name]) { say(`Please fill in “${f.label}”.`); el.focus(); return; }
      }
      const btns = form.querySelectorAll("button"); btns.forEach((b) => { b.disabled = true; });
      st.className = "tch-form-status"; st.textContent = "Saving…";
      try { await o.onSubmit(data); dialog.close(); }
      catch (err) { if (err.auth) { dialog.close(); fail(err); return; } say(err.message); }
      btns.forEach((b) => { b.disabled = false; });
    });
    if (o.onDelete) dialog.querySelector("[data-delete]").addEventListener("click", async () => {
      if (!confirm(o.confirmDelete)) return;
      try { await o.onDelete(); dialog.close(); } catch (err) { if (err.auth) { dialog.close(); fail(err); return; } say(err.message); }
    });
    if (dialog.showModal) dialog.showModal(); else dialog.setAttribute("open", "");
    const first = form.querySelector("input:not([type=checkbox]), select, textarea");
    if (first) first.focus();
  }

  const levelOptions = (list, blank) => [["", blank]].concat(list.map((l) => [l, l]));

  function classForm(c) {
    openForm({
      title: c ? "Edit class" : "New class",
      submit: c ? "Save class" : "Create class",
      values: c,
      fields: [
        { name: "name", label: "Class name", required: true, max: 80, placeholder: "e.g. B1 Evening Conversation" },
        { name: "level", label: "Level", type: "select", options: levelOptions(CLASS_LEVELS, "Not set"), half: true },
        { name: "schedule", label: "Timetable", max: 120, placeholder: "e.g. Mon & Wed, 7:00–8:30 PM", half: true },
        { name: "room", label: "Class link or room", max: 300, placeholder: "e.g. your Zoom or Google Meet link", hint: "Only you see this in the portal." },
        { name: "notes", label: "Notes", type: "textarea", max: 2000, rows: 3 },
        ...(c ? [{ name: "archived", label: "Archived (class has finished; hidden from the list)", type: "check" }] : []),
      ],
      onSubmit: async (d) => {
        const row = { name: d.name, level: d.level || null, schedule: d.schedule, room: d.room, notes: d.notes };
        if (c) {
          row.archived = d.archived;
          const saved = await S.api.update("classes", c.id, row);
          Object.assign(c, saved);
          toast("Class saved");
        } else {
          const saved = await S.api.insert("classes", row);
          S.classes.push(saved); S.classes.sort((a, b) => a.name.localeCompare(b.name));
          S.classId = saved.id; store.set("york-tch-class", saved.id);
          S.tab = "roster";
          await loadClass();
          toast("Class created. Now add its students.");
        }
        renderApp();
      },
      onDelete: c ? async () => {
        await S.api.remove("classes", c.id);
        S.classes = S.classes.filter((x) => x.id !== c.id);
        S.classId = (S.classes.find((x) => !x.archived) || {}).id || null;
        if (S.classId) await loadClass();
        renderApp(); toast("Class deleted");
      } : null,
      deleteLabel: "Delete class",
      confirmDelete: c ? `Delete “${c.name}” and ALL its students, attendance, homework, marks and lesson plans? This can't be undone.\n\nTip: if the class has just finished, tick “Archived” instead to keep its records.` : "",
    });
  }

  function studentForm(s) {
    openForm({
      title: s ? "Edit student" : "Add student",
      submit: s ? "Save student" : "Add student",
      values: s,
      fields: [
        { name: "full_name", label: "Full name", required: true, max: 80 },
        { name: "level", label: "Level", type: "select", options: levelOptions(STUDENT_LEVELS, "Not set"), half: true, value: (cls() || {}).level && STUDENT_LEVELS.includes(cls().level) ? cls().level : "" },
        { name: "phone", label: "Phone", type: "tel", max: 40, half: true, auto: "off" },
        { name: "email", label: "Email", type: "email", max: 120 },
        { name: "notes", label: "Notes", type: "textarea", max: 1000, rows: 2, placeholder: "e.g. goals, needs, parent contact" },
        ...(s ? [{ name: "active", label: "Still in this class", type: "check" }] : []),
      ],
      onSubmit: async (d) => {
        if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) throw new Error("Please check the email address.");
        const row = { full_name: d.full_name, level: d.level || null, email: d.email, phone: d.phone, notes: d.notes };
        if (s) {
          row.active = d.active;
          Object.assign(s, await S.api.update("students", s.id, row));
          toast("Student saved");
        } else {
          row.class_id = S.classId;
          S.students.push(await S.api.insert("students", row));
          toast(`${d.full_name} added`);
        }
        renderApp();
      },
      onDelete: s ? async () => {
        await S.api.remove("students", s.id);
        S.students = S.students.filter((x) => x.id !== s.id);
        S.attendance = S.attendance.filter((a) => a.student_id !== s.id);
        S.marks = S.marks.filter((m) => m.student_id !== s.id);
        renderApp(); toast("Student removed");
      } : null,
      deleteLabel: "Delete student",
      confirmDelete: s ? `Delete ${s.full_name} and their attendance and marks? This can't be undone.\n\nTip: if they've left the class, untick “Still in this class” instead to keep their records.` : "",
    });
  }

  function lessonForm(l) {
    openForm({
      title: l ? "Edit lesson" : "Add lesson",
      submit: l ? "Save lesson" : "Add lesson",
      values: l ? Object.assign({}, l, { start_time: (l.start_time || "").slice(0, 5) }) : null,
      fields: [
        { name: "lesson_date", label: "Date", type: "date", required: true, half: true, value: today() },
        { name: "start_time", label: "Start time", type: "time", half: true },
        { name: "duration_min", label: "Length (minutes)", type: "number", min: 15, step: 5, half: true, value: 90 },
        { name: "topic", label: "Topic", required: true, max: 120, placeholder: "e.g. Travel plans", half: true },
        { name: "objectives", label: "Objectives", type: "textarea", max: 2000, rows: 2, placeholder: "By the end of the lesson, students can…" },
        { name: "plan", label: "Lesson plan", type: "textarea", max: 5000, rows: 6, placeholder: "Warm-up, main activities and timing, wrap-up…" },
        { name: "materials", label: "Materials and links", type: "textarea", max: 1000, rows: 2, placeholder: "Slides, videos, worksheets (paste links)" },
        { name: "status", label: "Status", type: "select", options: [["planned", "Planned"], ["taught", "Taught"], ["cancelled", "Cancelled"]], value: "planned" },
      ],
      onSubmit: async (d) => {
        const minutes = Number(d.duration_min) || 90;
        if (minutes < 15 || minutes > 300) throw new Error("Please give a lesson length between 15 and 300 minutes.");
        const row = { lesson_date: d.lesson_date, start_time: d.start_time || null, duration_min: minutes, topic: d.topic, objectives: d.objectives, plan: d.plan, materials: d.materials, status: d.status };
        if (l) { Object.assign(l, await S.api.update("lessons", l.id, row)); toast("Lesson saved"); }
        else {
          row.class_id = S.classId;
          const saved = await S.api.insert("lessons", row);
          S.lessons.push(saved);
          if (S.tab === "attendance") S.lessonId = saved.id;
          toast("Lesson added");
        }
        S.lessons.sort((a, b) => (a.lesson_date + (a.start_time || "")).localeCompare(b.lesson_date + (b.start_time || "")));
        if (!S.lessonId) S.lessonId = defaultLesson();
        renderApp();
      },
      onDelete: l ? async () => {
        await S.api.remove("lessons", l.id);
        S.lessons = S.lessons.filter((x) => x.id !== l.id);
        S.attendance = S.attendance.filter((a) => a.lesson_id !== l.id);
        if (S.lessonId === l.id) S.lessonId = defaultLesson();
        renderApp(); toast("Lesson deleted");
      } : null,
      deleteLabel: "Delete lesson",
      confirmDelete: l ? `Delete the lesson “${l.topic}” and its attendance? This can't be undone.` : "",
    });
  }

  function homeworkForm(h) {
    openForm({
      title: h ? "Edit homework" : "Set homework",
      submit: h ? "Save homework" : "Set homework",
      values: h ? Object.assign({}, h, { max_score: num(h.max_score) }) : null,
      fields: [
        { name: "title", label: "Title", required: true, max: 120, placeholder: "e.g. Write about your last holiday (120 words)" },
        { name: "details", label: "Instructions", type: "textarea", max: 3000, rows: 4 },
        { name: "due_date", label: "Due date", type: "date", half: true, value: addDays(7) },
        { name: "max_score", label: "Marked out of", type: "number", min: 1, step: "0.5", required: true, half: true, value: 100 },
      ],
      onSubmit: async (d) => {
        const max = Number(d.max_score);
        if (!(max > 0) || max > 9999) throw new Error("“Marked out of” must be a number above 0.");
        const row = { title: d.title, details: d.details, due_date: d.due_date || null, max_score: max };
        if (h) { Object.assign(h, await S.api.update("homework", h.id, row)); toast("Homework saved"); }
        else {
          row.class_id = S.classId;
          const saved = await S.api.insert("homework", row);
          S.homework.unshift(saved); S.homeworkId = saved.id;
          toast("Homework set. Record marks below when it's handed in.");
        }
        renderApp();
      },
      onDelete: h ? async () => {
        await S.api.remove("homework", h.id);
        S.homework = S.homework.filter((x) => x.id !== h.id);
        S.marks = S.marks.filter((m) => m.homework_id !== h.id);
        S.homeworkId = (S.homework[0] || {}).id || null;
        renderApp(); toast("Homework deleted");
      } : null,
      deleteLabel: "Delete homework",
      confirmDelete: h ? `Delete “${h.title}” and all its marks? This can't be undone.` : "",
    });
  }

  /* =========================================================
     My website profile (the teacher's card on instructors.html)
     ========================================================= */
  const CARD = window.YORK_INSTRUCTOR_CARD;
  const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  const slugify = (s) => String(s || "").normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40).replace(/-+$/, "");
  const copyOf = (x) => JSON.parse(JSON.stringify(x));
  const blankProfile = () => ({
    slug: "", display_name: S.teacher.full_name || "", role: "", location: "", flag: "", colour: "#E50920", photo_path: "",
    about: "", stats: [], qualifications: [], courses: [], published: false,
  });

  async function openProfile() {
    if (!CARD) { toast("The profile editor didn't load. Please refresh the page.", true); return; }
    S.view = "profile";
    root.innerHTML = '<p class="tch-loading">Loading your profile…</p>';
    try {
      S.profile = await S.api.myProfile();
      S.webCards = S.profile ? [] : await CARD.fromWebsite().catch(() => []);
    } catch (err) { S.view = "classes"; renderApp(); fail(err); return; }
    S.draft = S.profile ? copyOf(S.profile) : blankProfile();
    S.dirty = false;
    renderApp();
    window.scrollTo(0, root.getBoundingClientRect().top + window.scrollY - 100);
  }

  let qualN = 0;
  function qualRow(q) {
    const v = q || {}, n = ++qualN;
    return `
      <div class="tch-qual" data-qual>
        <div class="field"><label for="tch-q${n}-t">Qualification<span class="req" aria-hidden="true"> *</span></label><input id="tch-q${n}-t" name="q-title" maxlength="120" value="${esc(v.title)}" placeholder="e.g. Master of Arts (MA) in English" autocomplete="off"></div>
        <div class="field"><label for="tch-q${n}-p">University or organisation</label><input id="tch-q${n}-p" name="q-place" maxlength="120" value="${esc(v.place)}" placeholder="e.g. University of Yangon, Myanmar" autocomplete="off"></div>
        <div class="field tch-half"><label for="tch-q${n}-b">Highlight (dark tag)</label><input id="tch-q${n}-b" name="q-badge" maxlength="40" value="${esc(v.badge)}" placeholder="e.g. GPA 3.8 / 4.0" autocomplete="off"></div>
        <div class="field tch-half"><label for="tch-q${n}-d">Date (red tag)</label><input id="tch-q${n}-d" name="q-date" maxlength="40" value="${esc(v.date)}" placeholder="e.g. Graduation: 2025" autocomplete="off"></div>
        <button class="tch-btn-sm tch-btn-danger" type="button" data-qual-remove>Remove</button>
      </div>`;
  }

  function profileView() {
    const d = S.draft, p = S.profile;
    const shown = p && p.published;
    const stats = [0, 1].map((i) => d.stats[i] || {});
    const photo = S.api.photoUrl(d.photo_path);
    const linkName = (p && p.slug) || "";
    return `
      <div class="tch-prof">
        <header class="tch-prof__head">
          <button class="tch-link" type="button" data-back-classes>← Back to my classes</button>
          <h2 class="tch-title">My website profile</h2>
          <p>This is your instructor profile on the <a href="instructors" target="_blank" rel="noopener">Our instructors</a> page, like your own profile page. Fill it in, look at the preview, then save.</p>
          <p class="tch-class-meta">
            ${!p ? '<span class="tch-chip">Not saved yet</span>' : shown ? '<span class="tch-chip tch-chip--green">On the website</span>' : '<span class="tch-chip">Hidden from the website</span>'}
            ${shown ? `<a href="instructors#${esc(linkName)}" target="_blank" rel="noopener">See it on the website ↗</a>` : ""}
            ${p && p.updated_at ? `<span>Last saved ${esc(fmtDate(p.updated_at.slice(0, 10), true))}</span>` : ""}
          </p>
        </header>

        ${!p && S.webCards && S.webCards.length ? `
        <div class="tch-box tch-prof__start">
          <h3 class="tch-h">Already on the website?</h3>
          <p>If one of these profiles is yours, start from it instead of typing everything again.</p>
          <div class="tch-prof__start-row">
            <label class="sr-only" for="tch-start">Profile on the website</label>
            <select id="tch-start" data-start-pick>${S.webCards.map((c, i) => `<option value="${i}">${esc(c.display_name)}${c.role ? ` (${esc(c.role)})` : ""}</option>`).join("")}</select>
            <button class="btn btn--navy" type="button" data-start-use>Use this profile</button>
          </div>
        </div>` : ""}

        <form class="tch-prof__form" data-profile-form novalidate>
          <fieldset class="tch-box">
            <legend class="tch-h">Photo</legend>
            <div class="tch-photo">
              <div class="tch-photo__img" style="--tp:${esc(d.colour)}" data-photo-show>${photo ? `<img src="${esc(photo)}" alt="Your photo">` : `<span>${esc((d.display_name || "?").charAt(0).toUpperCase())}</span>`}</div>
              <div class="tch-photo__btns">
                <label class="btn btn--navy tch-file">${photo ? "Change photo" : "Upload a photo"}<input type="file" accept="image/jpeg,image/png,image/webp,image/*" data-photo></label>
                ${photo ? '<button class="tch-btn-sm" type="button" data-photo-remove>Remove photo</button>' : ""}
                <small class="tch-hint">A clear, friendly photo of your face works best. We cut it to a square and make it smaller.</small>
              </div>
            </div>
          </fieldset>

          <fieldset class="tch-box">
            <legend class="tch-h">About you</legend>
            <div class="tch-grid">
              <div class="field tch-half"><label for="tch-p-name">Name shown on the website<span class="req" aria-hidden="true"> *</span></label><input id="tch-p-name" name="display_name" maxlength="60" required value="${esc(d.display_name)}" autocomplete="name"></div>
              <div class="field tch-half"><label for="tch-p-role">Job title</label><input id="tch-p-role" name="role" maxlength="80" value="${esc(d.role)}" placeholder="e.g. English Language Instructor" autocomplete="off"></div>
              <div class="field tch-half"><label for="tch-p-loc">City and country</label><input id="tch-p-loc" name="location" maxlength="80" value="${esc(d.location)}" placeholder="e.g. Yangon, Myanmar" autocomplete="off"></div>
              <div class="field tch-half"><label for="tch-p-flag">Flag next to your name</label><select id="tch-p-flag" name="flag"><option value="">No flag</option><option value="mm"${d.flag === "mm" ? " selected" : ""}>Myanmar</option></select></div>
            </div>
            <div class="field">
              <span class="tch-label" id="tch-p-colour">Your colour</span>
              <div class="tch-swatches" role="radiogroup" aria-labelledby="tch-p-colour">
                ${CARD.COLOURS.map((c) => `<label class="tch-swatch" style="--sw:${c.v}" title="${esc(c.label)}"><input type="radio" name="colour" value="${c.v}"${d.colour.toUpperCase() === c.v ? " checked" : ""}><span class="sr-only">${esc(c.label)}</span></label>`).join("")}
              </div>
            </div>
            <div class="field"><label for="tch-p-about">About me</label><textarea id="tch-p-about" name="about" rows="7" maxlength="3000" placeholder="Who you are, what you studied, how you teach and what learners can expect in your classes.">${esc(d.about)}</textarea><small class="tch-hint">Leave an empty line between paragraphs.</small></div>
          </fieldset>

          <fieldset class="tch-box">
            <legend class="tch-h">Two numbers about you</legend>
            <p class="tch-hint">Shown in big boxes under your name. Leave empty if you don't want them.</p>
            ${stats.map((st, i) => `
            <div class="tch-grid">
              <div class="field tch-half"><label for="tch-p-sv${i}">Number</label><input id="tch-p-sv${i}" name="stat-value-${i}" maxlength="8" value="${esc(st.value)}" placeholder="${i ? "e.g. 3.8" : "e.g. 5"}" autocomplete="off"></div>
              <div class="field tch-half"><label for="tch-p-sl${i}">What it means</label><input id="tch-p-sl${i}" name="stat-label-${i}" maxlength="40" value="${esc(st.label)}" placeholder="${i ? "e.g. GPA (out of 4.0)" : "e.g. Years teaching English"}" autocomplete="off"></div>
            </div>`).join("")}
          </fieldset>

          <fieldset class="tch-box">
            <legend class="tch-h">Qualifications</legend>
            <p class="tch-hint">Degrees, certificates and English level. Newest first.</p>
            <div class="tch-quals" data-quals>${d.qualifications.map(qualRow).join("")}</div>
            <button class="tch-btn-sm" type="button" data-qual-add>+ Add a qualification</button>
          </fieldset>

          <fieldset class="tch-box">
            <legend class="tch-h">Courses I teach</legend>
            <div class="tch-courses">
              ${CARD.COURSES.map((c) => `<label class="tch-check"><input type="checkbox" name="courses" value="${c.id}"${d.courses.includes(c.id) ? " checked" : ""}> ${esc(c.name)}</label>`).join("")}
            </div>
          </fieldset>

          <fieldset class="tch-box">
            <legend class="tch-h">On the website</legend>
            <div class="field">
              <label for="tch-p-slug">Link name<span class="req" aria-hidden="true"> *</span></label>
              <div class="tch-prefix"><span>yorkedu.study/instructors#</span><input id="tch-p-slug" name="slug" maxlength="40" value="${esc(d.slug)}" placeholder="your-name" autocomplete="off" spellcheck="false"></div>
              <small class="tch-hint">Small letters, numbers and dashes only, for example “aye-chan”. It's the link to your profile.</small>
            </div>
            <label class="tch-check tch-check--field tch-publish"><input type="checkbox" name="published"${d.published ? " checked" : ""}> <span><strong>Show my profile on the website</strong><br><small>Untick to hide it. You can change this any time.</small></span></label>
          </fieldset>

          <div class="tch-prof__save">
            <p class="tch-form-status" role="status" aria-live="polite" data-profile-status></p>
            <button class="btn" type="submit">Save profile</button>
          </div>
        </form>

        <section class="tch-prof__preview" aria-labelledby="tch-prev-h">
          <h3 class="tch-h" id="tch-prev-h">Preview: how visitors will see it</h3>
          <div data-preview></div>
        </section>
      </div>`;
  }

  function readProfile(form) {
    const el = form.elements;
    const val = (n) => (el[n] ? el[n].value.trim() : "");
    const colour = form.querySelector('input[name="colour"]:checked');
    return Object.assign({}, S.draft, {
      display_name: val("display_name"),
      role: val("role"),
      location: val("location"),
      flag: val("flag"),
      colour: colour ? colour.value : S.draft.colour,
      about: el.about.value.replace(/\r/g, "").trim(),
      stats: [0, 1].map((i) => ({ value: val(`stat-value-${i}`), label: val(`stat-label-${i}`) })).filter((s) => s.value || s.label),
      qualifications: [...form.querySelectorAll("[data-qual]")].map((r) => ({
        title: r.querySelector('[name="q-title"]').value.trim(),
        place: r.querySelector('[name="q-place"]').value.trim(),
        badge: r.querySelector('[name="q-badge"]').value.trim(),
        date: r.querySelector('[name="q-date"]').value.trim(),
      })).filter((q) => q.title || q.place || q.badge || q.date),
      courses: [...form.querySelectorAll('input[name="courses"]:checked')].map((c) => c.value),
      slug: val("slug").toLowerCase(),
      published: el.published.checked,
    });
  }

  function drawPreview() {
    const box = root.querySelector("[data-preview]");
    if (!box) return;
    box.innerHTML = CARD.render(S.draft, S.api.photoUrl(S.draft.photo_path));
    const card = box.querySelector("article");
    if (card) card.removeAttribute("id");
    box.querySelectorAll("a").forEach((a) => { a.target = "_blank"; a.rel = "noopener"; });
  }

  /* Cut the photo to a square, at most 600 × 600, as a JPEG. */
  function squarePhoto(file) {
    return new Promise((res, rej) => {
      if (!/^image\//.test(file.type)) { rej(new Error("Please choose a photo (JPG or PNG).")); return; }
      if (file.size > 15e6) { rej(new Error("That photo is too big. Please choose one under 15 MB.")); return; }
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const side = Math.min(img.naturalWidth, img.naturalHeight), out = Math.min(600, side);
        const c = document.createElement("canvas"); c.width = c.height = out;
        const x = c.getContext("2d");
        x.fillStyle = "#fff"; x.fillRect(0, 0, out, out);
        x.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, out, out);
        URL.revokeObjectURL(url);
        c.toBlob((b) => (b ? res(b) : rej(new Error("Couldn't read that photo."))), "image/jpeg", 0.86);
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("Couldn't read that photo. Please try a JPG or PNG.")); };
      img.src = url;
    });
  }

  function wireProfile() {
    const form = root.querySelector("[data-profile-form]");
    if (!form) return;
    const status = form.querySelector("[data-profile-status]");
    const say = (msg, bad) => { status.className = `tch-form-status${bad ? " is-bad" : ""}`; status.textContent = msg; };
    const slugBox = form.elements.slug;
    const autoSlug = !S.profile && !S.draft.slug;
    const update = () => {
      if (autoSlug && !slugBox.dataset.touched) slugBox.value = slugify(form.elements.display_name.value);
      S.draft = readProfile(form);
      S.dirty = true;
      drawPreview();
    };
    if (autoSlug) slugBox.value = slugify(S.draft.display_name);
    S.draft = readProfile(form);
    drawPreview();

    slugBox.addEventListener("input", () => { slugBox.dataset.touched = "1"; });
    form.addEventListener("input", update);
    form.addEventListener("change", update);

    const quals = form.querySelector("[data-quals]");
    form.querySelector("[data-qual-add]").addEventListener("click", () => {
      if (quals.children.length >= 10) { say("You can add up to 10 qualifications.", true); return; }
      quals.insertAdjacentHTML("beforeend", qualRow());
      quals.lastElementChild.querySelector("input").focus();
      update();
    });
    quals.addEventListener("click", (e) => {
      const b = e.target.closest("[data-qual-remove]");
      if (!b) return;
      b.closest("[data-qual]").remove();
      update();
    });

    const usePick = root.querySelector("[data-start-use]");
    if (usePick) usePick.addEventListener("click", () => {
      const card = S.webCards[Number(root.querySelector("[data-start-pick]").value)];
      if (!card) return;
      S.draft = Object.assign(blankProfile(), copyOf(card), { published: true });
      S.webCards = [];
      S.dirty = true;
      renderApp();
      toast(`Copied “${card.display_name}”. Check it, add a photo, then save.`);
    });

    const pickPhoto = form.querySelector("[data-photo]");
    pickPhoto.addEventListener("change", async () => {
      const file = pickPhoto.files && pickPhoto.files[0];
      if (!file) return;
      say("Uploading your photo…");
      try {
        const path = await S.api.uploadPhoto(await squarePhoto(file));
        S.draft = Object.assign(readProfile(form), { photo_path: path });
        S.dirty = true;
        const y = window.scrollY; renderApp(); window.scrollTo(0, y);
        toast("Photo added. Press “Save profile” to keep it.");
      } catch (err) { if (err.auth) { fail(err); return; } say(err.message, true); }
      pickPhoto.value = "";
    });
    const removePhoto = form.querySelector("[data-photo-remove]");
    if (removePhoto) removePhoto.addEventListener("click", () => {
      S.draft = Object.assign(readProfile(form), { photo_path: "" });
      S.dirty = true;
      const y = window.scrollY; renderApp(); window.scrollTo(0, y);
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const d = readProfile(form);
      if (!d.display_name) { say("Please fill in your name.", true); form.elements.display_name.focus(); return; }
      if (!SLUG_RE.test(d.slug) || d.slug.length < 2) { say("Please write a link name with small letters, numbers and dashes, for example “aye-chan”.", true); slugBox.focus(); return; }
      if (d.qualifications.some((q) => !q.title)) { say("Each qualification needs a name. Fill it in or remove the row.", true); return; }
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true; say("Saving…");
      const oldPhoto = S.profile && S.profile.photo_path;
      const row = {
        slug: d.slug, display_name: d.display_name, role: d.role, location: d.location, flag: d.flag, colour: d.colour,
        photo_path: d.photo_path || "", about: d.about, stats: d.stats, qualifications: d.qualifications, courses: d.courses, published: d.published,
      };
      try {
        S.profile = await S.api.saveProfile(row);
        if (oldPhoto && oldPhoto !== S.profile.photo_path) S.api.removePhoto(oldPhoto);
        S.draft = copyOf(S.profile);
        S.dirty = false;
        const y = window.scrollY; renderApp(); window.scrollTo(0, y);
        toast(S.profile.published ? "Saved. Your profile is on the website now." : "Saved. Your profile is hidden from the website.");
      } catch (err) {
        btn.disabled = false;
        if (err.auth) { fail(err); return; }
        const m = String(err.message || "");
        if (/slug/.test(m) && /duplicate|unique/i.test(m)) say("Another teacher already uses that link name. Please choose a different one.", true);
        else if (/check constraint/i.test(m)) say("Something in the profile is too long or not allowed. Please shorten it and try again.", true);
        else say(m || "Couldn't save. Please try again.", true);
      }
    });
  }

  /* =========================================================
     Fees (school admins only): course fees, payments, receipts
     ========================================================= */
  const METHODS = [["cash", "Cash"], ["kbzpay", "KBZPay"], ["wavepay", "WavePay"], ["ayapay", "AYA Pay"], ["cbpay", "CB Pay"], ["bank", "Bank transfer"], ["other", "Other"]];
  const methodName = (m) => (METHODS.find(([v]) => v === m) || [m, m])[1];
  const kyat = (n) => Math.round(Number(n) || 0);
  const money = (n) => `${kyat(n).toLocaleString("en-US")} MMK`;
  const receiptNo = (id) => `YE-${String(id).padStart(6, "0")}`;
  const FEE_STATUS = { paid: ["Paid", "is-paid"], part: ["Part paid", "is-part"], unpaid: ["Unpaid", "is-unpaid"], nofee: ["No fee set", ""], left: ["Left", ""] };

  async function openFees() {
    if (S.view === "profile" && S.dirty && !confirm("Leave without saving your profile changes?")) return;
    S.view = "fees"; S.dirty = false;
    root.innerHTML = '<p class="tch-loading">Loading fees…</p>';
    try { await loadFees(); } catch (err) {
      S.view = "classes"; renderApp();
      if (!err.auth && /payments|class_fees|student_fees/.test(String(err.message))) {
        toast("The fee tables aren't in the database yet. Run the “Fees and payments” part of supabase/teacher-portal.sql first.", true);
      } else fail(err);
      return;
    }
    renderApp();
    window.scrollTo(0, root.getBoundingClientRect().top + window.scrollY - 100);
  }

  async function loadFees() {
    const ids = S.classes.map((c) => c.id);
    const [students, classFees, studentFees, payments] = await Promise.all([
      S.api.list("students", { in: { class_id: ids }, order: "full_name.asc" }),
      S.api.list("class_fees", {}),
      S.api.list("student_fees", {}),
      S.api.list("payments", { order: "paid_on.desc,id.desc" }),
    ]);
    const keep = S.fees || {};
    S.fees = { classId: keep.classId || "all", status: keep.status || "all", showAll: false, students, classFees, studentFees, payments };
    if (S.fees.classId !== "all" && !S.classes.some((c) => c.id === S.fees.classId)) S.fees.classId = "all";
  }

  /* Every number on the Fees screen comes from here. */
  function feeNumbers() {
    const F = S.fees;
    const byClass = Object.fromEntries(S.classes.map((c) => [c.id, c]));
    const inFilter = (s) => byClass[s.class_id] && (F.classId === "all" ? !byClass[s.class_id].archived : s.class_id === F.classId);
    const students = F.students.filter(inFilter);
    const ids = new Set(students.map((s) => s.id));
    const payments = F.payments.filter((p) => ids.has(p.student_id));
    const live = payments.filter((p) => !p.void);
    const feeOf = (classId) => kyat((F.classFees.find((f) => f.class_id === classId) || {}).fee_mmk);

    const rows = students
      .filter((s) => s.active || live.some((p) => p.student_id === s.id))
      .map((s) => {
        const d = F.studentFees.find((f) => f.student_id === s.id) || null;
        const fee = feeOf(s.class_id), discount = d ? kyat(d.discount_mmk) : 0;
        const due = Math.max(0, fee - discount);
        const paid = live.filter((p) => p.student_id === s.id).reduce((sum, p) => sum + kyat(p.amount_mmk), 0);
        const status = !s.active ? "left" : due === 0 && paid === 0 ? "nofee" : paid >= due ? "paid" : paid > 0 ? "part" : "unpaid";
        return { s, cls: byClass[s.class_id], fee, discount, discountNote: d ? d.note : "", due, paid, balance: due - paid, status };
      })
      .sort((a, b) => a.cls.name.localeCompare(b.cls.name) || byName(a.s, b.s));

    const month = today().slice(0, 7);
    const active = rows.filter((r) => r.s.active);
    const totals = {
      expected: active.reduce((n, r) => n + r.due, 0),
      collected: live.reduce((n, p) => n + kyat(p.amount_mmk), 0),
      outstanding: active.reduce((n, r) => n + Math.max(0, r.balance), 0),
      thisMonth: live.filter((p) => String(p.paid_on).startsWith(month)).reduce((n, p) => n + kyat(p.amount_mmk), 0),
    };

    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
      months.push({ key, label: d.toLocaleDateString("en-GB", { month: "short" }), total: live.filter((p) => String(p.paid_on).startsWith(key)).reduce((n, p) => n + kyat(p.amount_mmk), 0) });
    }
    return { rows, payments, totals, months, feeOf };
  }

  function feesView() {
    const F = S.fees;
    const { rows, payments, totals, months, feeOf } = feeNumbers();
    const one = F.classId === "all" ? null : S.classes.find((c) => c.id === F.classId);
    const shownRows = F.status === "all" ? rows : rows.filter((r) => r.status === F.status);
    const top = Math.max(1, ...months.map((m) => m.total));
    const list = F.showAll ? payments : payments.slice(0, 15);
    const studentName = (id) => (F.students.find((s) => s.id === id) || {}).full_name || "Unknown student";
    const pill = (st) => `<span class="tch-pill ${FEE_STATUS[st][1]}">${FEE_STATUS[st][0]}</span>`;
    const count = (st) => rows.filter((r) => r.status === st).length;
    const noFee = S.classes.filter((c) => !c.archived && !feeOf(c.id));
    const percent = totals.expected ? Math.min(100, Math.round(totals.collected / totals.expected * 100)) : 0;

    return `
      <div class="tch-fees">
        <header class="tch-prof__head">
          <button class="tch-link" type="button" data-back-classes>← Back to my classes</button>
          <h2 class="tch-title">Fees and payments</h2>
          <p>Set each class's course fee, record payments, and see who still needs to pay. Every payment gets a receipt number. Only school staff (admin and office) can see this page.</p>
        </header>

        <div class="tch-toolbar">
          <div class="field tch-fee-pick">
            <label for="tch-fee-class">Class</label>
            <select id="tch-fee-class" data-fee-class>
              <option value="all"${F.classId === "all" ? " selected" : ""}>All current classes</option>
              ${S.classes.filter((c) => !c.archived || c.id === F.classId).map((c) => `<option value="${c.id}"${c.id === F.classId ? " selected" : ""}>${esc(c.name)}${c.archived ? " (archived)" : ""}</option>`).join("")}
            </select>
          </div>
          <div class="tch-toolbar__btns">
            <button class="btn btn--ghost" type="button" data-fee-csv${payments.length ? "" : " disabled"}>Download payments (CSV)</button>
            <button class="btn" type="button" data-pay>+ Record payment</button>
          </div>
        </div>

        <div class="tch-kpis">
          <div class="tch-kpi"><span>Expected</span><strong>${money(totals.expected)}</strong><small>Course fees, after discounts</small></div>
          <div class="tch-kpi tch-kpi--green"><span>Collected</span><strong>${money(totals.collected)}</strong><small>${totals.expected ? `${percent}% of expected` : "All payments so far"}</small></div>
          <div class="tch-kpi tch-kpi--red"><span>Still to pay</span><strong>${money(totals.outstanding)}</strong><small>${count("unpaid") + count("part")} student${count("unpaid") + count("part") === 1 ? "" : "s"}</small></div>
          <div class="tch-kpi"><span>This month</span><strong>${money(totals.thisMonth)}</strong><small>${esc(new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" }))}</small></div>
        </div>

        <div class="tch-fee-grid">
          <section class="tch-box">
            <h3 class="tch-h">Money in, last 6 months</h3>
            <div class="tch-chart" role="img" aria-label="Payments by month: ${months.map((m) => `${m.label} ${money(m.total)}`).join(", ")}">
              ${months.map((m) => `
                <div class="tch-chart__col">
                  <span class="tch-chart__val">${m.total ? `${Math.round(m.total / 1000).toLocaleString("en-US")}k` : "–"}</span>
                  <span class="tch-chart__bar" style="height:${Math.round(m.total / top * 100)}%"></span>
                  <span class="tch-chart__label">${esc(m.label)}</span>
                </div>`).join("")}
            </div>
            <p class="tch-small">In thousands of kyat (k). Voided payments are left out.</p>
          </section>

          <section class="tch-box">
            <h3 class="tch-h">Course fee</h3>
            ${one ? `
              <form class="tch-fee-set" data-class-fee>
                <label for="tch-fee-amount">Fee for <strong>${esc(one.name)}</strong> (MMK)</label>
                <div class="tch-fee-set__row">
                  <input id="tch-fee-amount" name="fee" type="number" min="0" step="1000" inputmode="numeric" value="${feeOf(one.id) || ""}" placeholder="e.g. 150000">
                  <button class="btn btn--navy" type="submit">Save fee</button>
                </div>
                <small class="tch-hint">The full fee for one student. Give a student a discount from their row below.</small>
              </form>` : `
              <ul class="tch-fee-list">
                ${S.classes.filter((c) => !c.archived).map((c) => `<li><button class="tch-link" type="button" data-fee-go="${c.id}">${esc(c.name)}</button><span>${feeOf(c.id) ? money(feeOf(c.id)) : '<span class="tch-pill is-unpaid">Not set</span>'}</span></li>`).join("") || '<li class="tch-muted">No classes yet.</li>'}
              </ul>
              ${noFee.length ? `<p class="tch-small">Pick a class to set its fee. ${noFee.length} class${noFee.length === 1 ? " has" : "es have"} no fee yet.</p>` : ""}`}
          </section>
        </div>

        <section>
          <div class="tch-toolbar">
            <h3 class="tch-h">Students</h3>
            <div class="tch-filter" role="group" aria-label="Show students">
              ${[["all", "All"], ["unpaid", "Unpaid"], ["part", "Part paid"], ["paid", "Paid"]].map(([v, l]) => `<button type="button" data-fee-status="${v}" aria-pressed="${F.status === v}">${l}${v === "all" ? "" : ` (${count(v)})`}</button>`).join("")}
            </div>
          </div>
          ${shownRows.length ? `
          <div class="tch-table-wrap">
            <table class="tch-table tch-table--fees">
              <thead><tr><th scope="col">Student</th><th scope="col">Fee</th><th scope="col">Paid</th><th scope="col">Still to pay</th><th scope="col">Status</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead>
              <tbody>${shownRows.map((r) => `
                <tr${r.s.active ? "" : ' class="is-left"'}>
                  <th scope="row">${esc(r.s.full_name)}<small>${esc(r.cls.name)}${r.discount ? ` · ${money(r.discount)} off${r.discountNote ? ` (${esc(r.discountNote)})` : ""}` : ""}</small></th>
                  <td class="tch-num">${r.due ? money(r.due) : '<span class="tch-muted">–</span>'}</td>
                  <td class="tch-num">${r.paid ? money(r.paid) : '<span class="tch-muted">–</span>'}</td>
                  <td class="tch-num">${r.balance > 0 ? `<strong>${money(r.balance)}</strong>` : r.balance < 0 ? `<span class="tch-muted">${money(-r.balance)} extra</span>` : '<span class="tch-muted">–</span>'}</td>
                  <td>${pill(r.status)}</td>
                  <td class="tch-actions">
                    ${r.s.active ? `<button class="tch-btn-sm" type="button" data-pay="${r.s.id}">Payment<span class="sr-only"> from ${esc(r.s.full_name)}</span></button>` : ""}
                    <button class="tch-btn-sm" type="button" data-discount="${r.s.id}">Discount<span class="sr-only"> for ${esc(r.s.full_name)}</span></button>
                  </td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>` : `<div class="tch-empty tch-empty--sm"><p>${rows.length ? "No students with this status." : "No students here yet. Add students to a class first."}</p></div>`}
        </section>

        <section>
          <div class="tch-toolbar"><h3 class="tch-h">Payments</h3><p>${payments.length} payment${payments.length === 1 ? "" : "s"}</p></div>
          ${payments.length ? `
          <div class="tch-table-wrap">
            <table class="tch-table tch-table--fees">
              <thead><tr><th scope="col">Receipt</th><th scope="col">Date</th><th scope="col">Student</th><th scope="col">Amount</th><th scope="col">Paid by</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead>
              <tbody>${list.map((p) => `
                <tr${p.void ? ' class="is-void"' : ""}>
                  <th scope="row">${receiptNo(p.id)}${p.void ? ` <span class="tch-pill is-unpaid">Void</span><small>${esc(p.void_reason)}</small>` : p.note ? `<small>${esc(p.note)}</small>` : ""}</th>
                  <td>${esc(fmtDate(p.paid_on))}</td>
                  <td>${esc(studentName(p.student_id))}</td>
                  <td class="tch-num tch-amount">${money(p.amount_mmk)}</td>
                  <td>${esc(methodName(p.method))}${p.reference ? `<small class="tch-ref">${esc(p.reference)}</small>` : ""}</td>
                  <td class="tch-actions">
                    <button class="tch-btn-sm" type="button" data-receipt="${p.id}">Receipt<span class="sr-only"> ${receiptNo(p.id)}</span></button>
                    ${p.void ? "" : `<button class="tch-btn-sm tch-btn-danger" type="button" data-void="${p.id}">Void<span class="sr-only"> ${receiptNo(p.id)}</span></button>`}
                  </td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>
          ${payments.length > list.length ? `<p><button class="tch-link" type="button" data-fee-all>Show all ${payments.length} payments</button></p>` : ""}
          <p class="tch-small">Payments are never deleted. If one is wrong, press “Void” and write why; it stays in the list, crossed out, and stops counting.</p>` : `
          <div class="tch-empty tch-empty--sm"><p>No payments yet. Press “+ Record payment” when a student pays.</p></div>`}
        </section>
      </div>`;
  }

  function wireFees() {
    const F = S.fees;
    const on = (sel, fn) => root.querySelectorAll(sel).forEach((el) => el.addEventListener("click", () => fn(el)));
    const redraw = () => { const y = window.scrollY; renderApp(); window.scrollTo(0, y); };
    const pick = root.querySelector("[data-fee-class]");
    pick.addEventListener("change", () => { F.classId = pick.value === "all" ? "all" : Number(pick.value); F.showAll = false; redraw(); root.querySelector("[data-fee-class]").focus(); });
    on("[data-fee-go]", (el) => { F.classId = Number(el.dataset.feeGo); redraw(); const i = root.querySelector("#tch-fee-amount"); if (i) i.focus(); });
    on("[data-fee-status]", (el) => { F.status = el.dataset.feeStatus; redraw(); });
    on("[data-fee-all]", () => { F.showAll = true; redraw(); });
    on("[data-pay]", (el) => paymentForm(el.dataset.pay ? Number(el.dataset.pay) : null));
    on("[data-discount]", (el) => discountForm(Number(el.dataset.discount)));
    on("[data-receipt]", (el) => printReceipt(F.payments.find((p) => p.id === Number(el.dataset.receipt))));
    on("[data-void]", (el) => voidPayment(F.payments.find((p) => p.id === Number(el.dataset.void))));
    on("[data-fee-csv]", exportPayments);

    const feeForm = root.querySelector("[data-class-fee]");
    if (feeForm) feeForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const raw = feeForm.elements.fee.value.trim();
      const fee = raw === "" ? 0 : Number(raw);
      if (!Number.isInteger(fee) || fee < 0 || fee > 100000000) { toast("Please write the fee as a whole number of kyat, for example 150000.", true); return; }
      const btn = feeForm.querySelector("button"); btn.disabled = true;
      try {
        const saved = await S.api.upsert("class_fees", [{ class_id: F.classId, fee_mmk: fee }], "class_id");
        F.classFees = F.classFees.filter((f) => f.class_id !== F.classId).concat(saved && saved[0] ? saved[0] : { class_id: F.classId, fee_mmk: fee });
        redraw(); toast(`Course fee saved: ${money(fee)}`);
      } catch (err) { btn.disabled = false; fail(err); }
    });
  }

  function paymentForm(studentId) {
    const F = S.fees;
    const { rows } = feeNumbers();
    const open = rows.filter((r) => r.s.active);
    if (!open.length) { toast("There are no students here yet. Add students to a class first.", true); return; }
    const chosen = open.find((r) => r.s.id === studentId);
    openForm({
      title: chosen ? `Payment from ${chosen.s.full_name}` : "Record a payment",
      submit: "Save payment",
      values: { student_id: chosen ? chosen.s.id : "", amount_mmk: chosen && chosen.balance > 0 ? chosen.balance : "", paid_on: today(), method: "cash" },
      fields: [
        { name: "student_id", label: "Student", type: "select", required: true, options: [["", "Choose a student…"]].concat(open.map((r) => [r.s.id, `${r.s.full_name} (${r.cls.name})${r.balance > 0 ? ` – owes ${money(r.balance)}` : ""}`])) },
        { name: "amount_mmk", label: "Amount (MMK)", type: "number", min: 1, step: 1, required: true, half: true, hint: chosen && chosen.balance > 0 ? "Filled in with what they still owe. Change it for a part payment." : "" },
        { name: "paid_on", label: "Date paid", type: "date", required: true, half: true },
        { name: "method", label: "Paid by", type: "select", options: METHODS, half: true },
        { name: "reference", label: "Transaction number (optional)", max: 60, half: true, placeholder: "e.g. from the KBZPay screenshot" },
        { name: "note", label: "Note (optional)", max: 200, placeholder: "e.g. First half of the course fee" },
      ],
      onSubmit: async (d) => {
        const amount = Number(d.amount_mmk);
        if (!Number.isInteger(amount) || amount < 1 || amount > 100000000) throw new Error("Please write the amount as a whole number of kyat, for example 75000.");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d.paid_on)) throw new Error("Please choose the date it was paid.");
        if (d.paid_on > today()) throw new Error("The date paid can't be in the future.");
        const saved = await S.api.insert("payments", { student_id: Number(d.student_id), amount_mmk: amount, paid_on: d.paid_on, method: d.method, reference: d.reference, note: d.note });
        F.payments = [saved].concat(F.payments).sort((a, b) => (a.paid_on < b.paid_on ? 1 : a.paid_on > b.paid_on ? -1 : b.id - a.id));
        const y = window.scrollY; renderApp(); window.scrollTo(0, y);
        toast(`Payment saved. Receipt ${receiptNo(saved.id)}`);
      },
    });
  }

  function discountForm(studentId) {
    const F = S.fees;
    const s = F.students.find((x) => x.id === studentId);
    const d = F.studentFees.find((x) => x.student_id === studentId) || {};
    openForm({
      title: `Discount for ${s.full_name}`,
      submit: "Save discount",
      values: { discount_mmk: d.discount_mmk ? kyat(d.discount_mmk) : "", note: d.note || "" },
      fields: [
        { name: "discount_mmk", label: "Discount (MMK)", type: "number", min: 0, step: 1000, hint: "Taken off the course fee. Leave empty for no discount." },
        { name: "note", label: "Reason (optional)", max: 200, placeholder: "e.g. Sibling discount" },
      ],
      onSubmit: async (v) => {
        const amount = v.discount_mmk === "" ? 0 : Number(v.discount_mmk);
        if (!Number.isInteger(amount) || amount < 0 || amount > 100000000) throw new Error("Please write the discount as a whole number of kyat.");
        const saved = await S.api.upsert("student_fees", [{ student_id: studentId, discount_mmk: amount, note: v.note }], "student_id");
        F.studentFees = F.studentFees.filter((x) => x.student_id !== studentId).concat(saved && saved[0] ? saved[0] : { student_id: studentId, discount_mmk: amount, note: v.note });
        const y = window.scrollY; renderApp(); window.scrollTo(0, y);
        toast(amount ? `Discount saved: ${money(amount)} off` : "Discount removed");
      },
    });
  }

  async function voidPayment(p) {
    if (!p) return;
    const reason = prompt(`Void receipt ${receiptNo(p.id)} (${money(p.amount_mmk)})?\n\nIt stays in the list, crossed out, and stops counting. This can't be undone.\n\nWhy is it wrong? (for example "Recorded twice")`);
    if (reason === null) return;
    if (!reason.trim()) { toast("Please write why the payment is wrong. Nothing was changed.", true); return; }
    try {
      const saved = await S.api.update("payments", p.id, { void: true, void_reason: reason.trim().slice(0, 200) });
      Object.assign(p, saved);
      const y = window.scrollY; renderApp(); window.scrollTo(0, y);
      toast(`Receipt ${receiptNo(p.id)} is void`);
    } catch (err) { fail(err); }
  }

  function printDoc(title, body, css) {
    const w = window.open("", "_blank");
    if (!w) { toast("Your browser blocked the new window. Please allow pop-ups for this site.", true); return; }
    w.document.write(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title>
      <style>body{font-family:Arial,Helvetica,sans-serif;color:#0B1F3A;margin:2rem auto;padding:0 1rem}
      .print{font:inherit;padding:.6rem 1.2rem;border:0;border-radius:8px;background:#0B1F3A;color:#fff;cursor:pointer;margin-top:1rem}
      @media print{.print{display:none}}${css || ""}</style></head><body>${body}
      <button class="print" type="button" onclick="window.print()">Print or save as PDF</button></body></html>`);
    w.document.close();
  }

  function printReceipt(p) {
    if (!p) return;
    const s = S.fees.students.find((x) => x.id === p.student_id) || {};
    const c = S.classes.find((x) => x.id === s.class_id) || {};
    const w = window.open("", "_blank");
    if (!w) { toast("Your browser blocked the receipt window. Please allow pop-ups for this site.", true); return; }
    const row = (k, v) => (v ? `<tr><th>${k}</th><td>${v}</td></tr>` : "");
    w.document.write(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Receipt ${receiptNo(p.id)}</title>
      <style>
        body{font-family:Arial,Helvetica,sans-serif;color:#0B1F3A;max-width:520px;margin:2rem auto;padding:0 1rem}
        .top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:4px solid #E50920;padding-bottom:.8rem}
        .brand{font-weight:900;font-size:1.6rem;letter-spacing:.06em}.brand span{color:#E50920}
        h1{font-size:1rem;margin:0;text-transform:uppercase;letter-spacing:.1em;color:#5A6780}
        table{width:100%;border-collapse:collapse;margin:1.2rem 0}th,td{text-align:left;padding:.55rem 0;border-bottom:1px solid #E3E7EE;vertical-align:top}
        th{width:40%;color:#5A6780;font-weight:600}.amount td{font-size:1.4rem;font-weight:800}
        .void{color:#E50920;font-weight:900;font-size:2rem;border:4px solid #E50920;display:inline-block;padding:.2rem 1rem;transform:rotate(-6deg);margin:.5rem 0}
        p{font-size:.85rem;color:#5A6780}button{font:inherit;padding:.6rem 1.2rem;border:0;border-radius:8px;background:#0B1F3A;color:#fff;cursor:pointer}
        @media print{button{display:none}}
      </style></head><body>
      <div class="top"><div class="brand">YORK <span>ENGLISH</span></div><h1>Payment receipt</h1></div>
      ${p.void ? `<div class="void">VOID</div><p>Reason: ${esc(p.void_reason)}</p>` : ""}
      <table>
        ${row("Receipt number", `<strong>${receiptNo(p.id)}</strong>`)}
        ${row("Date paid", esc(fmtDate(p.paid_on, true)))}
        ${row("Student", esc(s.full_name || ""))}
        ${row("Class", esc(c.name || ""))}
        <tr class="amount"><th>Amount</th><td>${money(p.amount_mmk)}</td></tr>
        ${row("Paid by", esc(methodName(p.method)))}
        ${row("Transaction number", esc(p.reference))}
        ${row("Note", esc(p.note))}
      </table>
      <p>Thank you for your payment. York English · yorkedu.study · nest@yorkedu.study</p>
      <button type="button" onclick="window.print()">Print or save as PDF</button>
      </body></html>`);
    w.document.close();
  }

  function exportPayments() {
    const F = S.fees;
    const { payments } = feeNumbers();
    const cell = (v) => {
      let t = String(v == null ? "" : v);
      if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`;
      return `"${t.replace(/"/g, '""')}"`;
    };
    const head = ["Receipt", "Date paid", "Student", "Class", "Amount (MMK)", "Paid by", "Transaction number", "Note", "Void", "Void reason"];
    const lines = payments.map((p) => {
      const s = F.students.find((x) => x.id === p.student_id) || {};
      const c = S.classes.find((x) => x.id === s.class_id) || {};
      return [receiptNo(p.id), p.paid_on, s.full_name, c.name, kyat(p.amount_mmk), methodName(p.method), p.reference, p.note, p.void ? "Yes" : "No", p.void_reason];
    });
    const csv = "﻿" + [head].concat(lines).map((r) => r.map(cell).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `york-english-payments-${today()}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function accountForm() {
    openForm({
      title: "Your account",
      submit: "Save",
      values: { full_name: S.teacher.full_name },
      fields: [
        { name: "full_name", label: "Your name", max: 80, required: true, auto: "name" },
        { name: "password", label: "New password (leave empty to keep your current one)", type: "password", auto: "new-password", hint: S.api.demo ? "Not available in the demo." : "At least 8 characters." },
      ],
      onSubmit: async (d) => {
        if (d.password && d.password.length < 8) throw new Error("Please use at least 8 characters for the password.");
        if (d.full_name !== S.teacher.full_name) S.teacher = Object.assign({}, S.teacher, await S.api.saveName(d.full_name));
        if (d.password) await S.api.setPassword(d.password);
        renderApp(); toast("Account saved");
      },
    });
  }

  /* =========================================================
     Whole-school screens (js/school.js, loaded before this file)
     ========================================================= */
  const EXT = (window.YORK_SCHOOL && window.YORK_SCHOOL({
    root, S, esc, fmtDate, fmtTime, today, addDays, toDate, isoDay, pad, num, byName, round,
    toast, fail, openForm, renderApp, openView, loadClasses, loadFees, feeNumbers, printDoc, printReceipt,
    money, kyat, receiptNo, methodName, levelOptions, myRole, isStaff, roleOf, ROLE_NAMES, STUDENT_LEVELS, CLASS_LEVELS, MARKS,
  })) || { views: {} };

  /* =========================================================
     Start
     ========================================================= */
  (async function start() {
    if (new URLSearchParams(location.search).get("demo") === "1") return startDemo();
    if (!CFG) return showNotSetUp();
    S.api = supabaseApi(CFG);
    try {
      const kind = await S.api.fromLink();
      if (kind === "invite" || kind === "recovery") return showSetPassword(kind);
    } catch (err) { return showSignIn(err.message); }
    if (S.api.signedIn()) return enter();
    showSignIn("");
  })();
})();
