/* =========================================================
   YORK ENGLISH — Whole-school screens for the teacher portal

   Loaded before js/teachers.js, which calls window.YORK_SCHOOL(P)
   with its shared helpers (P) and shows the screens returned here:
     dashboard      school numbers and today's to-do list (admin, office)
     students       one record per student, enrolments, portal access (admin, office)
     admissions     enquiry → applicant → enrolled (admin, office)
     timetable      every lesson by week, clashes, adding a term of lessons (everyone)
     reports        term reports and certificates (everyone, for their classes)
     announcements  to the school, to staff or to one class (everyone)
     staff          roles: admin, office, teacher (admin)
     log            who changed what and when (admin)
   The database rules in supabase/teacher-portal.sql decide what each
   person may read or change; these screens only follow them.
   ========================================================= */
(function () {
  "use strict";

  window.YORK_SCHOOL = function (P) {
    const { S, esc, fmtDate, today, addDays, toDate, isoDay, pad, toast, fail, openForm, renderApp, openView } = P;
    const api = () => S.api;
    const X = (S.school = S.school || {});
    const redraw = () => { const y = window.scrollY; renderApp(); window.scrollTo(0, y); };
    const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`;
    const pill = (text, cls) => `<span class="tch-pill ${cls || ""}">${esc(text)}</span>`;
    const lines = (t) => esc(t).replace(/\n/g, "<br>");
    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const STATUS = {
      enquiry: ["Enquiry", "is-part"], applicant: ["Applicant", "is-part"], active: ["Active", "is-paid"],
      paused: ["Paused", ""], finished: ["Finished", ""], left: ["Left", "is-unpaid"],
    };
    const statusPill = (s) => pill((STATUS[s] || [s])[0], (STATUS[s] || [])[1]);
    const STATUS_OPTIONS = Object.entries(STATUS).map(([v, [l]]) => [v, l]);
    const levelOpts = (blank) => P.levelOptions(P.STUDENT_LEVELS, blank || "Not set");

    const toMin = (t) => { const [h, m] = String(t || "0:0").split(":").map(Number); return h * 60 + (m || 0); };
    const hhmm = (min) => `${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`;
    const timeRange = (l) => (l.start_time ? `${P.fmtTime(l.start_time)}–${P.fmtTime(hhmm(toMin(l.start_time) + (Number(l.duration_min) || 90)))}` : "Time not set");
    const plusDays = (iso, n) => { const d = toDate(iso); d.setDate(d.getDate() + n); return isoDay(d); };
    const monday = (iso) => { const d = toDate(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return isoDay(d); };
    const termNow = () => { const d = new Date(); return `${d.getFullYear()} Term ${Math.floor(d.getMonth() / 4) + 1}`; };
    const when = (ts) => new Date(ts).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

    const className = (id) => (S.classes.find((c) => c.id === id) || {}).name || "Another class";
    const liveClasses = () => S.classes.filter((c) => !c.archived);
    const teacherName = (id) => {
      if (S.teacher && id === S.teacher.id) return S.teacher.full_name || "You";
      const t = (X.teachers || []).find((x) => x.id === id);
      return t ? t.full_name || "(no name yet)" : "School staff";
    };
    const loadTeachers = async () => { X.teachers = await api().list("teachers", { order: "full_name.asc" }); };

    /* Attendance and homework percentages for one class place. */
    function rates(studentId, d) {
      const att = d.attendance.filter((a) => a.student_id === studentId && a.status !== "excused");
      const hw = Object.fromEntries(d.homework.map((h) => [h.id, h]));
      const mk = d.marks.filter((m) => m.student_id === studentId && m.score !== null && m.score !== "" && hw[m.homework_id]);
      return {
        attendance: att.length ? Math.round(att.filter((a) => a.status !== "absent").length / att.length * 100) : null,
        homework: mk.length ? Math.round(mk.reduce((n, m) => n + Number(m.score) / Number(hw[m.homework_id].max_score), 0) / mk.length * 100) : null,
      };
    }
    const pctText = (v) => (v === null || v === undefined ? '<span class="tch-muted">–</span>' : `${v}%`);

    /* =========================================================
       Dashboard (admin, office)
       ========================================================= */
    const dashboard = {
      roles: ["admin", "office"],
      async load() {
        const [people, places, lessons] = await Promise.all([
          api().list("school_students", {}),
          api().list("students", {}),
          api().list("lessons", { gte: { lesson_date: addDays(-30) }, lte: { lesson_date: addDays(7) }, order: "lesson_date.asc,start_time.asc" }),
          loadTeachers(),
          P.loadFees(),
        ]);
        const past = lessons.filter((l) => l.lesson_date <= today() && l.status !== "cancelled");
        const attendance = await api().list("attendance", { in: { lesson_id: past.map((l) => l.id) } });
        X.dash = { people, places, lessons, attendance };
      },
      render() {
        const { people, lessons, attendance } = X.dash;
        const count = (st) => people.filter((p) => p.status === st).length;
        const counted = attendance.filter((a) => a.status !== "excused");
        const attPct = counted.length ? Math.round(counted.filter((a) => a.status !== "absent").length / counted.length * 100) : null;
        const keep = S.fees.classId; S.fees.classId = "all";
        const fees = P.feeNumbers(); S.fees.classId = keep;
        const soon = lessons.filter((l) => l.lesson_date === today() || l.lesson_date === addDays(1));
        const unmarked = lessons.filter((l) => l.lesson_date < today() && l.lesson_date >= addDays(-7) && l.status !== "cancelled" && !attendance.some((a) => a.lesson_id === l.id));
        const follow = people.filter((p) => ["enquiry", "applicant"].includes(p.status) && p.next_step_on && p.next_step_on <= addDays(7))
          .sort((a, b) => a.next_step_on.localeCompare(b.next_step_on));
        const lessonLine = (l) => `<li><strong>${esc(l.lesson_date === today() ? "Today" : l.lesson_date === addDays(1) ? "Tomorrow" : fmtDate(l.lesson_date))} · ${esc(timeRange(l))}</strong><span>${esc(className(l.class_id))} · ${esc(l.topic)}</span></li>`;
        return `
          <div class="tch-school">
            <header class="tch-prof__head">
              <h2 class="tch-title">School dashboard</h2>
              <p>The whole school at a glance: students, classes, attendance, admissions and fees.</p>
            </header>
            <div class="tch-kpis">
              <div class="tch-kpi"><span>Active students</span><strong>${count("active")}</strong><small>${plural(count("paused"), "paused", "paused")} · ${plural(count("finished"), "finished", "finished")}</small></div>
              <div class="tch-kpi"><span>Classes running</span><strong>${liveClasses().length}</strong><small>${plural((X.teachers || []).length, "staff member")}</small></div>
              <div class="tch-kpi tch-kpi--green"><span>Attendance, 30 days</span><strong>${attPct === null ? "–" : `${attPct}%`}</strong><small>Present or late</small></div>
              <div class="tch-kpi"><span>Open enquiries</span><strong>${count("enquiry") + count("applicant")}</strong><small>${plural(count("enquiry"), "enquiry", "enquiries")} · ${plural(count("applicant"), "applicant")}</small></div>
              <div class="tch-kpi tch-kpi--green"><span>Fees this month</span><strong>${P.money(fees.totals.thisMonth)}</strong><small>Collected</small></div>
              <div class="tch-kpi tch-kpi--red"><span>Fees still to pay</span><strong>${P.money(fees.totals.outstanding)}</strong><small>Current classes</small></div>
            </div>
            <div class="tch-fee-grid">
              <section class="tch-box">
                <h3 class="tch-h">Lessons today and tomorrow</h3>
                ${soon.length ? `<ul class="tch-todo">${soon.map(lessonLine).join("")}</ul>` : '<p class="tch-muted">No lessons today or tomorrow.</p>'}
                <button class="tch-link" type="button" data-go="timetable">Open the timetable →</button>
              </section>
              <section class="tch-box">
                <h3 class="tch-h">To do</h3>
                <ul class="tch-todo">
                  ${unmarked.length ? `<li class="is-warn"><strong>${plural(unmarked.length, "lesson")} without attendance</strong><span>${unmarked.slice(0, 3).map((l) => esc(`${className(l.class_id)}, ${fmtDate(l.lesson_date)}`)).join("; ")}${unmarked.length > 3 ? "…" : ""}</span></li>` : ""}
                  ${follow.map((p) => `<li${p.next_step_on < today() ? ' class="is-warn"' : ""}><strong>${esc(p.full_name)} · ${esc(p.next_step_on < today() ? "overdue" : fmtDate(p.next_step_on))}</strong><span>${esc(p.next_step || "Follow up")}</span></li>`).join("")}
                  ${!unmarked.length && !follow.length ? '<li><strong>All done</strong><span>Nothing needs you this week.</span></li>' : ""}
                </ul>
                <button class="tch-link" type="button" data-go="admissions">Open admissions →</button>
              </section>
            </div>
          </div>`;
      },
      wire() { goLinks(); },
    };
    function goLinks() {
      P.root.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => openView(b.dataset.go)));
    }

    /* =========================================================
       Students: one record per student (admin, office)
       ========================================================= */
    async function loadPeople() {
      const [people, places] = await Promise.all([
        api().list("school_students", { order: "full_name.asc" }),
        api().list("students", { order: "full_name.asc" }),
      ]);
      X.people = people; X.places = places;
    }
    const placesOf = (id) => X.places.filter((s) => s.school_student_id === id);
    const FILTERS = { current: ["active", "paused"], admissions: ["enquiry", "applicant"], past: ["finished", "left"], all: Object.keys(STATUS) };

    const students = {
      roles: ["admin", "office"],
      async load() {
        X.st = X.st || { filter: "current", openId: null };
        await loadPeople();
        if (X.st.openId) {
          const ids = placesOf(X.st.openId).map((s) => s.id);
          const [payments, reports] = await Promise.all([
            api().list("payments", { in: { student_id: ids }, order: "paid_on.desc,id.desc" }),
            api().list("reports", { in: { student_id: ids }, order: "updated_at.desc" }),
          ]);
          X.st.payments = payments; X.st.reports = reports;
        }
      },
      render() { return X.st.openId && X.people.some((p) => p.id === X.st.openId) ? personView() : peopleList(); },
      wire() {
        const on = (sel, fn) => P.root.querySelectorAll(sel).forEach((el) => el.addEventListener("click", () => fn(el)));
        on("[data-st-filter]", (el) => { X.st.filter = el.dataset.stFilter; redraw(); });
        on("[data-st-new]", () => personForm(null, "active"));
        on("[data-st-open]", async (el) => { X.st.openId = Number(el.dataset.stOpen); await openView("students"); });
        on("[data-st-back]", async () => { X.st.openId = null; await openView("students"); });
        on("[data-st-edit]", () => personForm(X.people.find((p) => p.id === X.st.openId)));
        on("[data-st-enrol]", () => enrolForm(X.people.find((p) => p.id === X.st.openId)));
        on("[data-st-delete]", deletePerson);
        on("[data-st-leave]", (el) => leaveClass(Number(el.dataset.stLeave)));
        on("[data-st-link]", linkUnlinked);
        goLinks();
        const search = P.root.querySelector("[data-st-search]");
        if (search) search.addEventListener("input", () => {
          const q = search.value.trim().toLowerCase();
          P.root.querySelectorAll("[data-st-row]").forEach((tr) => { tr.hidden = q && !tr.dataset.stRow.includes(q); });
        });
      },
    };

    function peopleList() {
      const f = X.st.filter;
      const shown = X.people.filter((p) => FILTERS[f].includes(p.status));
      const unlinked = X.places.filter((s) => !s.school_student_id && s.active);
      const count = (k) => X.people.filter((p) => FILTERS[k].includes(p.status)).length;
      return `
        <div class="tch-school">
          <header class="tch-prof__head">
            <h2 class="tch-title">Students</h2>
            <p>One record for each student, for the whole school: contact details, level, classes and portal access. Teachers only see the students in their own classes.</p>
          </header>
          ${unlinked.length ? `
          <div class="tch-box tch-prof__start">
            <p><strong>${plural(unlinked.length, "student")} in classes ${unlinked.length === 1 ? "has" : "have"} no school record yet.</strong> Make records for them so they appear here (students with the same name and email share one record).</p>
            <button class="btn btn--navy" type="button" data-st-link>Make school records</button>
          </div>` : ""}
          <div class="tch-toolbar">
            <div class="tch-filter" role="group" aria-label="Show students">
              ${[["current", "Current"], ["admissions", "Admissions"], ["past", "Past"], ["all", "All"]].map(([v, l]) => `<button type="button" data-st-filter="${v}" aria-pressed="${f === v}">${l} (${count(v)})</button>`).join("")}
            </div>
            <div class="tch-toolbar__btns">
              <input class="tch-search" type="search" data-st-search placeholder="Search name, email or phone" aria-label="Search students">
              <button class="btn" type="button" data-st-new>+ Add student</button>
            </div>
          </div>
          ${shown.length ? `
          <div class="tch-table-wrap">
            <table class="tch-table tch-table--fees">
              <thead><tr><th scope="col">Student</th><th scope="col">Status</th><th scope="col">Level</th><th scope="col">Classes</th><th scope="col">Contact</th><th scope="col">Portal</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead>
              <tbody>${shown.map((p) => {
                const cl = placesOf(p.id).filter((s) => s.active).map((s) => className(s.class_id));
                return `<tr data-st-row="${esc(`${p.full_name} ${p.email} ${p.phone}`.toLowerCase())}">
                  <th scope="row">${esc(p.full_name)}${p.is_minor ? `<small>Under 18${p.guardian_name ? ` · guardian: ${esc(p.guardian_name)}` : ""}</small>` : ""}</th>
                  <td>${statusPill(p.status)}</td>
                  <td>${p.level ? `<span class="tch-chip">${esc(p.level)}</span>` : '<span class="tch-muted">–</span>'}</td>
                  <td>${cl.length ? cl.map(esc).join("<br>") : '<span class="tch-muted">–</span>'}</td>
                  <td class="tch-contact">${p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : ""}${p.phone ? `<span>${esc(p.phone)}</span>` : ""}${!p.email && !p.phone ? '<span class="tch-muted">–</span>' : ""}</td>
                  <td>${p.portal_access ? pill(p.user_id ? "Signed up" : "Allowed", "is-paid") : '<span class="tch-muted">No</span>'}</td>
                  <td class="tch-actions"><button class="tch-btn-sm" type="button" data-st-open="${p.id}">Open<span class="sr-only"> ${esc(p.full_name)}</span></button></td>
                </tr>`;
              }).join("")}</tbody>
            </table>
          </div>` : '<div class="tch-empty tch-empty--sm"><p>No students here yet.</p></div>'}
        </div>`;
    }

    function personView() {
      const p = X.people.find((x) => x.id === X.st.openId);
      const places = placesOf(p.id);
      const paid = X.st.payments.filter((x) => !x.void).reduce((n, x) => n + P.kyat(x.amount_mmk), 0);
      const row = (k, v) => (v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : "");
      return `
        <div class="tch-school">
          <header class="tch-prof__head">
            <button class="tch-link" type="button" data-st-back>← All students</button>
            <h2 class="tch-title">${esc(p.full_name)}</h2>
            <p class="tch-class-meta">${statusPill(p.status)} ${p.level ? `<span class="tch-chip">${esc(p.level)}</span>` : ""} ${p.portal_access ? pill(p.user_id ? "Student portal: signed up" : "Student portal: allowed", "is-paid") : ""}</p>
          </header>
          <div class="tch-toolbar__btns">
            <button class="btn" type="button" data-st-enrol>+ Put in a class</button>
            <button class="btn btn--ghost" type="button" data-st-edit>Edit details</button>
          </div>
          <div class="tch-fee-grid">
            <section class="tch-box">
              <h3 class="tch-h">Details</h3>
              <dl class="tch-dl">
                ${row("Email", p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : "")}
                ${row("Phone", esc(p.phone))}
                ${p.is_minor ? row("Parent or guardian", esc([p.guardian_name, p.guardian_phone].filter(Boolean).join(", ") || "Not given yet")) : ""}
                ${row("Wants to study", esc(p.interest))}
                ${row("Found us through", esc(p.source))}
                ${row("Next step", esc([p.next_step, p.next_step_on ? fmtDate(p.next_step_on, true) : ""].filter(Boolean).join(" · ")))}
                ${row("Record made", esc(fmtDate(String(p.created_at || "").slice(0, 10), true)))}
              </dl>
              ${p.notes ? `<h3 class="tch-h tch-h--gap">Office notes</h3><p class="tch-note">${lines(p.notes)}</p><p class="tch-small">Only school staff see office notes; never the student or their teacher.</p>` : ""}
            </section>
            <section class="tch-box">
              <h3 class="tch-h">Fees</h3>
              <p><strong>${P.money(paid)}</strong> paid in ${plural(X.st.payments.filter((x) => !x.void).length, "payment")}.</p>
              ${X.st.payments.length ? `<ul class="tch-todo">${X.st.payments.slice(0, 6).map((x) => `<li><strong>${P.receiptNo(x.id)} · ${P.money(x.amount_mmk)}${x.void ? " (void)" : ""}</strong><span>${esc(fmtDate(x.paid_on))} · ${esc(P.methodName(x.method))} · ${esc(className((X.places.find((s) => s.id === x.student_id) || {}).class_id))}</span></li>`).join("")}</ul>` : ""}
              <button class="tch-link" type="button" data-go="fees">Record a payment in Fees →</button>
            </section>
          </div>
          <section>
            <h3 class="tch-h">Classes</h3>
            ${places.length ? `
            <div class="tch-table-wrap"><table class="tch-table tch-table--fees">
              <thead><tr><th scope="col">Class</th><th scope="col">Level</th><th scope="col">In the class</th><th scope="col">Reports</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead>
              <tbody>${places.map((s) => {
                const rs = X.st.reports.filter((r) => r.student_id === s.id);
                return `<tr${s.active ? "" : ' class="is-left"'}>
                  <th scope="row">${esc(className(s.class_id))}</th>
                  <td>${s.level ? `<span class="tch-chip">${esc(s.level)}</span>` : '<span class="tch-muted">–</span>'}</td>
                  <td>${s.active ? pill("Yes", "is-paid") : pill("Left", "")}</td>
                  <td>${rs.length ? rs.map((r) => esc(`${r.term}${r.completed ? " (completed)" : ""}`)).join("<br>") : '<span class="tch-muted">–</span>'}</td>
                  <td class="tch-actions">${s.active ? `<button class="tch-btn-sm" type="button" data-st-leave="${s.id}">Leave class</button>` : ""}</td>
                </tr>`;
              }).join("")}</tbody>
            </table></div>` : '<div class="tch-empty tch-empty--sm"><p>Not in a class yet. Press “+ Put in a class”.</p></div>'}
          </section>
          <section class="tch-box tch-danger-zone">
            <h3 class="tch-h">Delete this record</h3>
            <p>For a privacy request. This deletes the school record only. Class attendance, marks and payment records stay with each class, without this link.</p>
            <button class="tch-btn-sm tch-btn-danger" type="button" data-st-delete>Delete school record</button>
          </section>
        </div>`;
    }

    function personForm(p, status) {
      openForm({
        title: p ? `Edit ${p.full_name}` : status === "enquiry" ? "New enquiry" : "Add a student",
        submit: p ? "Save" : "Add",
        values: p || { status: status || "active" },
        fields: [
          { name: "full_name", label: "Full name", required: true, max: 80 },
          { name: "email", label: "Email", type: "email", max: 120, half: true },
          { name: "phone", label: "Phone", type: "tel", max: 40, half: true },
          { name: "is_minor", label: "Under 18 (keep a parent or guardian contact)", type: "check" },
          { name: "guardian_name", label: "Parent or guardian name", max: 80, half: true },
          { name: "guardian_phone", label: "Parent or guardian phone", type: "tel", max: 40, half: true },
          { name: "status", label: "Status", type: "select", options: STATUS_OPTIONS, half: true },
          { name: "level", label: "Level (from the level test)", type: "select", options: levelOpts(), half: true },
          { name: "interest", label: "Wants to study", max: 120, half: true, placeholder: "e.g. IELTS Preparation" },
          { name: "source", label: "Found us through", max: 60, half: true, placeholder: "e.g. Facebook, a friend" },
          { name: "next_step", label: "Next step", max: 200, half: true, placeholder: "e.g. Call back on Friday" },
          { name: "next_step_on", label: "Next step date", type: "date", half: true },
          { name: "portal_access", label: "Student portal: let them sign in and see their own classes, marks and receipts", type: "check" },
          { name: "notes", label: "Office notes (never shown to the student or teachers)", type: "textarea", max: 2000, rows: 3 },
        ],
        onSubmit: async (d) => {
          if (d.email && !EMAIL_RE.test(d.email)) throw new Error("Please check the email address.");
          if (d.portal_access && !d.email) throw new Error("The student portal needs an email address to invite them.");
          const row = {
            full_name: d.full_name, email: d.email, phone: d.phone, is_minor: d.is_minor, guardian_name: d.guardian_name,
            guardian_phone: d.guardian_phone, status: d.status, level: d.level || null, interest: d.interest, source: d.source,
            next_step: d.next_step, next_step_on: d.next_step_on || null, portal_access: d.portal_access, notes: d.notes,
          };
          if (p) {
            Object.assign(p, await api().update("school_students", p.id, row));
            toast(d.portal_access && !p.user_id ? "Saved. To give portal access, invite their email in Supabase → Authentication → Users." : "Saved");
          } else {
            const saved = await api().insert("school_students", row);
            X.people.push(saved);
            toast(`${saved.full_name} added`);
          }
          redraw();
        },
      });
    }

    function enrolForm(p) {
      const taken = placesOf(p.id).filter((s) => s.active).map((s) => s.class_id);
      const options = liveClasses().filter((c) => !taken.includes(c.id));
      if (!options.length) { toast("They're already in every current class.", true); return; }
      openForm({
        title: `Put ${p.full_name} in a class`,
        submit: "Put in class",
        values: { level: p.level || "" },
        fields: [
          { name: "class_id", label: "Class", type: "select", required: true, options: [["", "Choose a class…"]].concat(options.map((c) => [c.id, `${c.name}${c.level ? ` (${c.level})` : ""}`])) },
          { name: "level", label: "Level in this class", type: "select", options: levelOpts(), half: true },
        ],
        onSubmit: async (d) => {
          const saved = await api().insert("students", {
            class_id: Number(d.class_id), full_name: p.full_name, level: d.level || null, email: p.email, phone: p.phone,
            notes: "", active: true, school_student_id: p.id,
          });
          X.places.push(saved);
          if (p.status !== "active") Object.assign(p, await api().update("school_students", p.id, { status: "active", next_step: "", next_step_on: null }));
          toast(`${p.full_name} is now in ${className(saved.class_id)}`);
          redraw();
        },
      });
    }

    async function leaveClass(placeId) {
      const s = X.places.find((x) => x.id === placeId);
      if (!confirm(`Mark ${s.full_name} as left ${className(s.class_id)}? Their attendance and marks are kept.`)) return;
      try { Object.assign(s, await api().update("students", s.id, { active: false })); toast("Marked as left"); redraw(); } catch (err) { fail(err); }
    }

    async function deletePerson() {
      const p = X.people.find((x) => x.id === X.st.openId);
      if (!confirm(`Delete the school record of ${p.full_name}? Their contact details, office notes and admissions history are deleted. This can't be undone.`)) return;
      try {
        await api().remove("school_students", p.id);
        X.places.forEach((s) => { if (s.school_student_id === p.id) s.school_student_id = null; });
        X.people = X.people.filter((x) => x.id !== p.id);
        X.st.openId = null; toast("School record deleted"); redraw();
      } catch (err) { fail(err); }
    }

    async function linkUnlinked(btn) {
      const todo = X.places.filter((s) => !s.school_student_id && s.active);
      if (!confirm(`Make school records for ${plural(todo.length, "student")}?`)) return;
      btn.disabled = true;
      try {
        const made = {};
        for (const s of todo) {
          const key = `${s.full_name.trim().toLowerCase()}|${(s.email || "").trim().toLowerCase()}`;
          if (!made[key]) {
            made[key] = await api().insert("school_students", { full_name: s.full_name, email: s.email || "", phone: s.phone || "", level: s.level || null, status: "active" });
            X.people.push(made[key]);
          }
          Object.assign(s, await api().update("students", s.id, { school_student_id: made[key].id }));
        }
        toast(`Made ${plural(Object.keys(made).length, "school record")}`);
        redraw();
      } catch (err) { btn.disabled = false; fail(err); }
    }

    /* =========================================================
       Admissions: enquiry → applicant → in a class (admin, office)
       ========================================================= */
    const admissions = {
      roles: ["admin", "office"],
      async load() { await loadPeople(); },
      render() {
        const col = (st) => X.people.filter((p) => p.status === st)
          .sort((a, b) => String(a.next_step_on || "9999").localeCompare(String(b.next_step_on || "9999")));
        const month = today().slice(0, 7);
        const joined = X.places.filter((s) => s.school_student_id && String(s.created_at || "").startsWith(month)).length;
        const card = (p) => `
          <li class="tch-card${p.next_step_on && p.next_step_on < today() ? " is-late" : ""}">
            <strong>${esc(p.full_name)}</strong>
            <span>${esc([p.interest, p.level ? `level ${p.level}` : "", p.source ? `via ${p.source}` : ""].filter(Boolean).join(" · ") || "No details yet")}</span>
            ${p.next_step || p.next_step_on ? `<span class="tch-card__next">${p.next_step_on ? `<b>${esc(p.next_step_on < today() ? "Overdue" : fmtDate(p.next_step_on))}</b> ` : ""}${esc(p.next_step)}</span>` : ""}
            <span class="tch-card__contact">${esc([p.phone, p.email].filter(Boolean).join(" · "))}</span>
            <span class="tch-card__btns">
              ${p.status === "enquiry" ? `<button class="tch-btn-sm" type="button" data-ad-move="${p.id}">Move to applicant →</button>` : `<button class="tch-btn-sm" type="button" data-ad-enrol="${p.id}">Put in a class</button>`}
              <button class="tch-btn-sm" type="button" data-ad-edit="${p.id}">Edit</button>
              <button class="tch-btn-sm tch-btn-danger" type="button" data-ad-drop="${p.id}">Not joining</button>
            </span>
          </li>`;
        return `
          <div class="tch-school">
            <header class="tch-prof__head">
              <h2 class="tch-title">Admissions</h2>
              <p>Follow each new student from their first message to their first class. An <strong>enquiry</strong> has asked about a course; an <strong>applicant</strong> has done the level test and is ready to join.</p>
            </header>
            <div class="tch-toolbar">
              <p>${plural(col("enquiry").length, "enquiry", "enquiries")} · ${plural(col("applicant").length, "applicant")} · ${plural(joined, "new class place")} this month</p>
              <button class="btn" type="button" data-ad-new>+ New enquiry</button>
            </div>
            <div class="tch-board">
              <section><h3 class="tch-h">Enquiries (${col("enquiry").length})</h3><ul>${col("enquiry").map(card).join("") || '<li class="tch-muted">None right now.</li>'}</ul></section>
              <section><h3 class="tch-h">Applicants (${col("applicant").length})</h3><ul>${col("applicant").map(card).join("") || '<li class="tch-muted">None right now.</li>'}</ul></section>
            </div>
            <p class="tch-small">Website enquiries arrive by email. Add each one here so nobody is forgotten. Red cards have an overdue next step.</p>
          </div>`;
      },
      wire() {
        const on = (sel, fn) => P.root.querySelectorAll(sel).forEach((el) => el.addEventListener("click", () => fn(X.people.find((p) => p.id === Number(el.dataset[Object.keys(el.dataset)[0]])))));
        P.root.querySelector("[data-ad-new]").addEventListener("click", () => personForm(null, "enquiry"));
        on("[data-ad-edit]", (p) => personForm(p));
        on("[data-ad-enrol]", (p) => enrolForm(p));
        on("[data-ad-move]", (p) => openForm({
          title: `${p.full_name}: applicant`,
          submit: "Move to applicant",
          values: { level: p.level || "", next_step: "Choose a class and send the fee details", next_step_on: addDays(2) },
          fields: [
            { name: "level", label: "Level from the level test", type: "select", options: levelOpts(), half: true },
            { name: "next_step_on", label: "Next step date", type: "date", half: true },
            { name: "next_step", label: "Next step", max: 200 },
          ],
          onSubmit: async (d) => {
            Object.assign(p, await api().update("school_students", p.id, { status: "applicant", level: d.level || null, next_step: d.next_step, next_step_on: d.next_step_on || null }));
            toast(`${p.full_name} is now an applicant`); redraw();
          },
        }));
        on("[data-ad-drop]", async (p) => {
          if (!confirm(`Mark ${p.full_name} as not joining? Their record moves to “Past” in Students.`)) return;
          try { Object.assign(p, await api().update("school_students", p.id, { status: "left", next_step: "", next_step_on: null })); toast("Moved to past students"); redraw(); } catch (err) { fail(err); }
        });
      },
    };

    /* =========================================================
       Timetable: every lesson by week (everyone; teachers see their own)
       ========================================================= */
    const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const timetable = {
      roles: ["admin", "office", "teacher"],
      async load() {
        X.tt = X.tt || { week: monday(today()) };
        const [lessons] = await Promise.all([
          api().list("lessons", { gte: { lesson_date: X.tt.week }, lte: { lesson_date: plusDays(X.tt.week, 6) }, order: "lesson_date.asc,start_time.asc" }),
          loadTeachers(),
        ]);
        X.tt.lessons = lessons;
      },
      render() {
        const w = X.tt.week;
        const teacherOf = (l) => (S.classes.find((c) => c.id === l.class_id) || {}).teacher_id;
        const clash = (l) => l.start_time && l.status !== "cancelled" && X.tt.lessons.some((o) => o !== l && o.lesson_date === l.lesson_date && o.start_time && o.status !== "cancelled"
          && teacherOf(o) === teacherOf(l) && toMin(o.start_time) < toMin(l.start_time) + (Number(l.duration_min) || 90) && toMin(l.start_time) < toMin(o.start_time) + (Number(o.duration_min) || 90));
        const clashes = X.tt.lessons.filter(clash).length;
        const label = `${fmtDate(w, false)} – ${fmtDate(plusDays(w, 6), false)} ${toDate(w).getFullYear()}`;
        return `
          <div class="tch-school">
            <header class="tch-prof__head">
              <h2 class="tch-title">Timetable</h2>
              <p>${P.isStaff() ? "Every lesson in the school, by week." : "All your lessons, by week."} Press a lesson to open its class.</p>
            </header>
            <div class="tch-toolbar">
              <div class="tch-filter" role="group" aria-label="Choose a week">
                <button type="button" data-tt-week="-7">← Week before</button>
                <button type="button" data-tt-week="0" aria-pressed="${w === monday(today())}">This week</button>
                <button type="button" data-tt-week="7">Week after →</button>
              </div>
              <button class="btn" type="button" data-tt-term>+ Add a term of lessons</button>
            </div>
            <p class="tch-summary"><strong>${esc(label)}</strong> · ${plural(X.tt.lessons.length, "lesson")}${clashes ? ` · <span class="tch-pill is-unpaid">${plural(clashes, "lesson")} clash with the same teacher</span>` : ""}</p>
            <div class="tch-week">
              ${DAYS.map((d, i) => {
                const day = plusDays(w, i);
                const ls = X.tt.lessons.filter((l) => l.lesson_date === day);
                return `<section class="tch-day${day === today() ? " is-today" : ""}">
                  <h3>${d} <span>${esc(fmtDate(day, false))}</span></h3>
                  ${ls.map((l) => `<button type="button" class="tch-slot${l.status === "cancelled" ? " is-off" : ""}${clash(l) ? " is-clash" : ""}" data-tt-open="${l.class_id}">
                    <b>${esc(timeRange(l))}</b>
                    <span>${esc(className(l.class_id))}</span>
                    ${P.isStaff() ? `<small>${esc(teacherName(teacherOf(l)))}</small>` : ""}
                    <small>${esc(l.topic)}${l.status === "cancelled" ? " (cancelled)" : ""}${clash(l) ? " · clash" : ""}</small>
                  </button>`).join("") || '<p class="tch-muted">–</p>'}
                </section>`;
              }).join("")}
            </div>
          </div>`;
      },
      wire() {
        P.root.querySelectorAll("[data-tt-week]").forEach((b) => b.addEventListener("click", async () => {
          const n = Number(b.dataset.ttWeek);
          X.tt.week = n ? plusDays(X.tt.week, n) : monday(today());
          await openView("timetable");
        }));
        P.root.querySelectorAll("[data-tt-open]").forEach((b) => b.addEventListener("click", async () => {
          S.classId = Number(b.dataset.ttOpen); S.tab = "lessons"; S.lessonId = null; S.homeworkId = null;
          try { await P.loadClasses(); await openView("classes"); } catch (err) { fail(err); }
        }));
        P.root.querySelector("[data-tt-term]").addEventListener("click", termForm);
      },
    };

    function termForm() {
      const options = liveClasses();
      if (!options.length) { toast("Make a class first.", true); return; }
      openForm({
        title: "Add a term of lessons",
        submit: "Add lessons",
        values: { first: today(), last: addDays(83), start_time: "19:00", duration_min: 90, topic: "Lesson" },
        fields: [
          { name: "class_id", label: "Class", type: "select", required: true, options: [["", "Choose a class…"]].concat(options.map((c) => [c.id, c.name])) },
          { name: "first", label: "First day", type: "date", required: true, half: true },
          { name: "last", label: "Last day", type: "date", required: true, half: true },
          ...DAYS.map((d, i) => ({ name: `d${i}`, label: d, type: "check" })),
          { name: "start_time", label: "Start time", type: "time", required: true, half: true },
          { name: "duration_min", label: "Length (minutes)", type: "number", min: 15, step: 5, half: true },
          { name: "topic", label: "Topic for now (change it later in the lesson plan)", max: 120, required: true },
        ],
        onSubmit: async (d) => {
          const days = DAYS.map((_, i) => d[`d${i}`]);
          const minutes = Number(d.duration_min) || 90;
          if (!days.some(Boolean)) throw new Error("Please tick at least one day of the week.");
          if (d.last < d.first) throw new Error("The last day must be after the first day.");
          if (minutes < 15 || minutes > 300) throw new Error("Please give a lesson length between 15 and 300 minutes.");
          const classId = Number(d.class_id);
          const existing = await api().list("lessons", { eq: { class_id: classId }, gte: { lesson_date: d.first }, lte: { lesson_date: d.last } });
          const rows = [];
          for (let day = d.first; day <= d.last; day = plusDays(day, 1)) {
            if (days[(toDate(day).getDay() + 6) % 7] && !existing.some((l) => l.lesson_date === day)) {
              rows.push({ class_id: classId, lesson_date: day, start_time: d.start_time, duration_min: minutes, topic: d.topic, status: "planned" });
            }
          }
          if (!rows.length) throw new Error("Those days already have lessons, so nothing was added.");
          if (rows.length > 120) throw new Error(`That's ${rows.length} lessons. Please add at most 120 at a time.`);
          await api().insertMany("lessons", rows);
          X.tt.week = monday(rows[0].lesson_date);
          await timetable.load(); redraw();
          toast(`Added ${plural(rows.length, "lesson")}. Days that already had a lesson were skipped.`);
        },
      });
    }

    /* =========================================================
       Reports and certificates (everyone, for their classes)
       ========================================================= */
    const reports = {
      roles: ["admin", "office", "teacher"],
      async load() {
        X.rp = X.rp || { term: termNow() };
        const choices = liveClasses();
        if (!choices.some((c) => c.id === X.rp.classId)) X.rp.classId = (choices.find((c) => c.id === S.classId) || choices[0] || {}).id || null;
        if (!X.rp.classId) { X.rp.data = null; return; }
        const id = X.rp.classId;
        const [students, lessons, homework] = await Promise.all([
          api().list("students", { eq: { class_id: id }, order: "full_name.asc" }),
          api().list("lessons", { eq: { class_id: id } }),
          api().list("homework", { eq: { class_id: id } }),
          loadTeachers(),
        ]);
        const ids = students.map((s) => s.id);
        const [attendance, marks, reps] = await Promise.all([
          api().list("attendance", { in: { lesson_id: lessons.map((l) => l.id) } }),
          api().list("marks", { in: { homework_id: homework.map((h) => h.id) } }),
          api().list("reports", { in: { student_id: ids } }),
        ]);
        X.rp.data = { students: students.filter((s) => s.active), attendance, homework, marks, reports: reps };
      },
      render() {
        const d = X.rp.data;
        const c = S.classes.find((x) => x.id === X.rp.classId);
        const head = `
          <header class="tch-prof__head">
            <h2 class="tch-title">Reports and certificates</h2>
            <p>Write a short report for each student every term. Tick “Share with the student” to show it in their student portal. A student who finished the course gets a certificate.</p>
          </header>`;
        if (!d) return `<div class="tch-school">${head}<div class="tch-empty tch-empty--sm"><p>No current classes yet.</p></div></div>`;
        const repOf = (s) => d.reports.find((r) => r.student_id === s.id && r.term === X.rp.term);
        return `
          <div class="tch-school">
            ${head}
            <div class="tch-toolbar">
              <div class="tch-toolbar__btns">
                <div class="field tch-fee-pick"><label for="tch-rp-class">Class</label>
                  <select id="tch-rp-class" data-rp-class>${liveClasses().map((x) => `<option value="${x.id}"${x.id === X.rp.classId ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</select></div>
                <div class="field tch-fee-pick"><label for="tch-rp-term">Term</label>
                  <input id="tch-rp-term" data-rp-term maxlength="40" value="${esc(X.rp.term)}"></div>
              </div>
              <p>${plural(d.reports.filter((r) => r.term === X.rp.term).length, "report")} written for ${esc(X.rp.term)}</p>
            </div>
            ${d.students.length ? `
            <div class="tch-table-wrap">
              <table class="tch-table tch-table--fees">
                <thead><tr><th scope="col">Student</th><th scope="col">Attendance</th><th scope="col">Homework</th><th scope="col">Report</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead>
                <tbody>${d.students.map((s) => {
                  const r = repOf(s), k = rates(s.id, d);
                  return `<tr>
                    <th scope="row">${esc(s.full_name)}${r && r.level_reached ? `<small>Level reached: ${esc(r.level_reached)}</small>` : ""}</th>
                    <td>${pctText(k.attendance)}</td>
                    <td>${pctText(k.homework)}</td>
                    <td>${!r ? '<span class="tch-muted">Not written</span>' : r.published ? pill("Shared with student", "is-paid") : pill("Draft", "is-part")}${r && r.completed ? ` ${pill("Completed", "is-paid")}` : ""}</td>
                    <td class="tch-actions">
                      <button class="tch-btn-sm" type="button" data-rp-write="${s.id}">${r ? "Edit" : "Write"}<span class="sr-only"> report for ${esc(s.full_name)}</span></button>
                      ${r ? `<button class="tch-btn-sm" type="button" data-rp-print="${r.id}">Print</button>` : ""}
                      ${r && r.completed ? `<button class="tch-btn-sm" type="button" data-rp-cert="${r.id}">Certificate</button>` : ""}
                    </td>
                  </tr>`;
                }).join("")}</tbody>
              </table>
            </div>
            <p class="tch-small">Attendance counts present and late (excused lessons are left out). Homework is the average score. Both are saved with the report, as they are on the day you save it.</p>` : `<div class="tch-empty tch-empty--sm"><p>No students in ${esc(c ? c.name : "this class")} yet.</p></div>`}
          </div>`;
      },
      wire() {
        const pick = P.root.querySelector("[data-rp-class]");
        if (pick) pick.addEventListener("change", async () => { X.rp.classId = Number(pick.value); await openView("reports"); });
        const term = P.root.querySelector("[data-rp-term]");
        if (term) term.addEventListener("change", () => { X.rp.term = term.value.trim() || termNow(); redraw(); });
        P.root.querySelectorAll("[data-rp-write]").forEach((b) => b.addEventListener("click", () => reportForm(X.rp.data.students.find((s) => s.id === Number(b.dataset.rpWrite)))));
        P.root.querySelectorAll("[data-rp-print]").forEach((b) => b.addEventListener("click", () => printReport(X.rp.data.reports.find((r) => r.id === Number(b.dataset.rpPrint)))));
        P.root.querySelectorAll("[data-rp-cert]").forEach((b) => b.addEventListener("click", () => printCertificate(X.rp.data.reports.find((r) => r.id === Number(b.dataset.rpCert)))));
      },
    };

    function reportForm(s) {
      const d = X.rp.data;
      const r = d.reports.find((x) => x.student_id === s.id && x.term === X.rp.term);
      const k = rates(s.id, d);
      openForm({
        title: `${X.rp.term} report: ${s.full_name}`,
        submit: "Save report",
        values: r ? { level_reached: r.level_reached || "", comment: r.comment, completed: r.completed, published: r.published } : { level_reached: s.level || "" },
        fields: [
          { name: "level_reached", label: "Level reached", type: "select", options: levelOpts("Not set"), half: true },
          { name: "comment", label: `Teacher's comment (attendance ${k.attendance === null ? "–" : `${k.attendance}%`}, homework ${k.homework === null ? "–" : `${k.homework}%`})`, type: "textarea", max: 2000, rows: 5, placeholder: "What went well, what to practise next" },
          { name: "completed", label: "Finished the course (allows a certificate)", type: "check" },
          { name: "published", label: "Share with the student (shows in their student portal)", type: "check" },
        ],
        onSubmit: async (v) => {
          const row = { level_reached: v.level_reached || null, comment: v.comment, completed: v.completed, published: v.published, attendance_pct: k.attendance, homework_pct: k.homework };
          if (r) Object.assign(r, await api().update("reports", r.id, row));
          else d.reports.push(await api().insert("reports", Object.assign({ student_id: s.id, term: X.rp.term }, row)));
          toast(v.published ? "Report saved and shared with the student" : "Report saved as a draft");
          redraw();
        },
      });
    }

    const PRINT_CSS = `
      .top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:4px solid #E50920;padding-bottom:.8rem}
      .brand{font-weight:900;font-size:1.6rem;letter-spacing:.06em}.brand span{color:#E50920}
      h1{font-size:1rem;margin:0;text-transform:uppercase;letter-spacing:.1em;color:#5A6780}
      table{width:100%;border-collapse:collapse;margin:1.2rem 0}th,td{text-align:left;padding:.55rem 0;border-bottom:1px solid #E3E7EE;vertical-align:top}
      th{width:38%;color:#5A6780;font-weight:600}.comment{white-space:pre-wrap;line-height:1.5}p{font-size:.85rem;color:#5A6780}`;

    function printReport(r) {
      if (!r) return;
      const s = X.rp.data.students.find((x) => x.id === r.student_id) || {};
      const row = (k, v) => (v ? `<tr><th>${k}</th><td>${v}</td></tr>` : "");
      P.printDoc(`Report ${r.term} ${s.full_name}`, `<div style="max-width:620px;margin:auto">
        <div class="top"><div class="brand">YORK <span>ENGLISH</span></div><h1>Student report · ${esc(r.term)}</h1></div>
        <table>
          ${row("Student", `<strong>${esc(s.full_name)}</strong>`)}
          ${row("Class", esc(className(s.class_id)))}
          ${row("Teacher", esc(teacherName(r.written_by)))}
          ${row("Attendance", r.attendance_pct === null || r.attendance_pct === undefined ? "–" : `${r.attendance_pct}%`)}
          ${row("Homework average", r.homework_pct === null || r.homework_pct === undefined ? "–" : `${r.homework_pct}%`)}
          ${row("Level reached", esc(r.level_reached || ""))}
          ${row("Course", r.completed ? "Completed" : "")}
        </table>
        <h2 style="font-size:1rem">Teacher's comment</h2>
        <p class="comment" style="font-size:1rem;color:#0B1F3A">${esc(r.comment || "")}</p>
        <p>York English · yorkedu.study · ${esc(fmtDate(String(r.updated_at || today()).slice(0, 10), true))}</p></div>`, PRINT_CSS);
    }

    function printCertificate(r) {
      if (!r || !r.completed) return;
      const s = X.rp.data.students.find((x) => x.id === r.student_id) || {};
      const c = S.classes.find((x) => x.id === s.class_id) || {};
      const no = `YEC-${String(r.id).padStart(6, "0")}`;
      P.printDoc(`Certificate ${no}`, `
        <div class="cert">
          <div class="brand">YORK <span>ENGLISH</span></div>
          <p class="kicker">Certificate of completion</p>
          <p>This is to certify that</p>
          <p class="name">${esc(s.full_name)}</p>
          <p>has completed the course</p>
          <p class="course">${esc(c.name || "")}${r.level_reached ? ` · level ${esc(r.level_reached)}` : ""}</p>
          <p>${esc(r.term)}</p>
          <div class="sign"><div><span></span>${esc(teacherName(r.written_by))}<br><small>Teacher</small></div><div><span></span>York English<br><small>${esc(fmtDate(String(r.updated_at || today()).slice(0, 10), true))}</small></div></div>
          <p class="no">Certificate number ${no} · yorkedu.study</p>
        </div>`, `
        @page{size:A4 landscape;margin:12mm}
        .cert{max-width:900px;margin:auto;text-align:center;border:10px solid #0B1F3A;outline:4px solid #E50920;outline-offset:-22px;padding:3.5rem 3rem}
        .brand{font-weight:900;font-size:2rem;letter-spacing:.08em}.brand span{color:#E50920}
        .kicker{text-transform:uppercase;letter-spacing:.2em;font-weight:700;color:#E50920;margin:1rem 0 1.6rem}
        .name{font-size:2.4rem;font-weight:800;margin:.4rem 0;border-bottom:2px solid #E3E7EE;display:inline-block;padding:0 1.5rem .3rem}
        .course{font-size:1.3rem;font-weight:700}
        .sign{display:flex;justify-content:space-around;margin-top:2.5rem}.sign div{min-width:220px}.sign span{display:block;border-top:2px solid #0B1F3A;margin-bottom:.4rem}
        .no{font-size:.8rem;color:#5A6780;margin-top:2rem}`);
    }

    /* =========================================================
       Announcements (everyone)
       ========================================================= */
    const AUDIENCE = { school: "Whole school", staff: "Staff only", class: "Class" };
    const announcements = {
      roles: ["admin", "office", "teacher"],
      async load() {
        const [list] = await Promise.all([api().list("announcements", { order: "pinned.desc,created_at.desc", limit: 100 }), loadTeachers()]);
        X.an = list;
      },
      render() {
        const mine = (a) => P.isStaff() || (a.created_by === S.teacher.id && a.audience === "class");
        return `
          <div class="tch-school">
            <header class="tch-prof__head">
              <h2 class="tch-title">Announcements</h2>
              <p>Messages to the whole school, to staff, or to one class. Whole-school and class messages also show in the student portal. Staff-only messages never do.</p>
            </header>
            <div class="tch-toolbar"><p>${plural(X.an.length, "announcement")}</p><button class="btn" type="button" data-an-new>+ New announcement</button></div>
            ${X.an.length ? `<ul class="tch-news">${X.an.map((a) => `
              <li class="tch-box${a.pinned ? " is-pinned" : ""}">
                <p class="tch-class-meta">${pill(a.audience === "class" ? className(a.class_id) : AUDIENCE[a.audience], a.audience === "staff" ? "" : "is-paid")}${a.pinned ? ` ${pill("Pinned", "is-part")}` : ""}<span>${esc(fmtDate(String(a.created_at).slice(0, 10), true))} · ${esc(teacherName(a.created_by))}</span></p>
                <h3>${esc(a.title)}</h3>
                ${a.body ? `<p>${lines(a.body)}</p>` : ""}
                ${mine(a) ? `<p><button class="tch-btn-sm" type="button" data-an-edit="${a.id}">Edit<span class="sr-only"> ${esc(a.title)}</span></button></p>` : ""}
              </li>`).join("")}</ul>` : '<div class="tch-empty tch-empty--sm"><p>No announcements yet.</p></div>'}
          </div>`;
      },
      wire() {
        P.root.querySelector("[data-an-new]").addEventListener("click", () => announcementForm());
        P.root.querySelectorAll("[data-an-edit]").forEach((b) => b.addEventListener("click", () => announcementForm(X.an.find((a) => a.id === Number(b.dataset.anEdit)))));
      },
    };

    function announcementForm(a) {
      const staff = P.isStaff();
      const options = (staff ? [["school", "Whole school (students and staff)"], ["staff", "Staff only"]] : [])
        .concat(liveClasses().map((c) => [`class:${c.id}`, `Class: ${c.name}`]));
      if (!options.length) { toast("Make a class first.", true); return; }
      openForm({
        title: a ? "Edit announcement" : "New announcement",
        submit: a ? "Save" : "Post",
        values: a ? { to: a.audience === "class" ? `class:${a.class_id}` : a.audience, title: a.title, body: a.body, pinned: a.pinned } : { to: options[0][0] },
        fields: [
          { name: "to", label: "Who sees it", type: "select", options },
          { name: "title", label: "Title", required: true, max: 120 },
          { name: "body", label: "Message", type: "textarea", max: 3000, rows: 5 },
          ...(staff ? [{ name: "pinned", label: "Pin to the top", type: "check" }] : []),
        ],
        onSubmit: async (d) => {
          const isClass = d.to.startsWith("class:");
          const row = { audience: isClass ? "class" : d.to, class_id: isClass ? Number(d.to.slice(6)) : null, title: d.title, body: d.body, pinned: !!d.pinned };
          if (a) Object.assign(a, await api().update("announcements", a.id, row));
          else X.an.unshift(await api().insert("announcements", row));
          X.an.sort((x, y) => (y.pinned - x.pinned) || String(y.created_at).localeCompare(String(x.created_at)));
          toast(a ? "Announcement saved" : "Announcement posted"); redraw();
        },
        onDelete: a ? async () => {
          await api().remove("announcements", a.id);
          X.an = X.an.filter((x) => x.id !== a.id); toast("Announcement deleted"); redraw();
        } : null,
        deleteLabel: "Delete",
        confirmDelete: a ? `Delete “${a.title}”?` : "",
      });
    }

    /* =========================================================
       Staff and roles (admin)
       ========================================================= */
    const staff = {
      roles: ["admin"],
      async load() { await loadTeachers(); },
      render() {
        const classesOf = (id) => S.classes.filter((c) => c.teacher_id === id && !c.archived).length;
        return `
          <div class="tch-school">
            <header class="tch-prof__head">
              <h2 class="tch-title">Staff and roles</h2>
              <p><strong>Admin:</strong> everything, plus roles and the change log. <strong>Office:</strong> students, admissions, timetable, fees, reports and announcements for the whole school. <strong>Teacher:</strong> only their own classes.</p>
            </header>
            <div class="tch-table-wrap">
              <table class="tch-table tch-table--fees">
                <thead><tr><th scope="col">Name</th><th scope="col">Current classes</th><th scope="col">Role</th></tr></thead>
                <tbody>${X.teachers.map((t) => `<tr>
                  <th scope="row">${esc(t.full_name || "(no name yet)")}${t.id === S.teacher.id ? " <small>You</small>" : ""}</th>
                  <td>${classesOf(t.id)}</td>
                  <td><select data-role-for="${esc(t.id)}" aria-label="Role for ${esc(t.full_name || "this person")}">${["admin", "office", "teacher"].map((r) => `<option value="${r}"${P.roleOf(t) === r ? " selected" : ""}>${P.ROLE_NAMES[r]}</option>`).join("")}</select></td>
                </tr>`).join("")}</tbody>
              </table>
            </div>
            <div class="tch-box">
              <h3 class="tch-h">Adding or removing staff</h3>
              <ol class="tch-steps">
                <li>Add: Supabase → Authentication → Users → Add user → Send invitation. They start as a teacher; change their role here.</li>
                <li>Remove: give their classes to another teacher first, then delete the user in Supabase. Every role change is kept in the change log.</li>
              </ol>
            </div>
          </div>`;
      },
      wire() {
        P.root.querySelectorAll("[data-role-for]").forEach((sel) => sel.addEventListener("change", async () => {
          const t = X.teachers.find((x) => x.id === sel.dataset.roleFor);
          const before = P.roleOf(t);
          if (!confirm(`Make ${t.full_name || "this person"} ${P.ROLE_NAMES[sel.value].toLowerCase()}?`)) { sel.value = before; return; }
          try {
            await api().rpc("set_staff_role", { p_teacher: t.id, p_role: sel.value });
            Object.assign(t, { is_admin: sel.value === "admin", is_office: sel.value === "office" });
            toast("Role changed");
          } catch (err) { sel.value = before; fail(err); }
        }));
      },
    };

    /* =========================================================
       Change log (admin)
       ========================================================= */
    const AREAS = {
      all: ["All changes", null], students: ["Students", ["school_students", "students"]], classes: ["Classes", ["classes"]],
      fees: ["Fees and payments", ["payments", "class_fees", "student_fees"]], reports: ["Reports", ["reports"]],
      news: ["Announcements", ["announcements"]], staff: ["Staff", ["teachers"]],
    };
    const TABLE_NAMES = { school_students: "student record", students: "class place", classes: "class", payments: "payment", class_fees: "course fee",
      student_fees: "discount", reports: "report", announcements: "announcement", teachers: "staff member" };
    const short = (v) => { const t = v === null || v === undefined || v === "" ? "–" : typeof v === "object" ? JSON.stringify(v) : String(v); return t.length > 40 ? `${t.slice(0, 39)}…` : t; };
    const log = {
      roles: ["admin"],
      async load() {
        X.lg = X.lg || { area: "all" };
        const [rows] = await Promise.all([api().list("audit_log", { order: "at.desc", limit: 300 }), loadTeachers()]);
        X.lg.rows = rows;
      },
      render() {
        const tables = AREAS[X.lg.area][1];
        const rows = X.lg.rows.filter((r) => !tables || tables.includes(r.table_name));
        const what = (r) => {
          const c = r.changes || {};
          const name = c.full_name || c.title || c.name || c.term || (c.amount_mmk ? P.money(c.amount_mmk) : "");
          if (r.action !== "update") return `${r.action === "insert" ? "Added" : "Deleted"} ${TABLE_NAMES[r.table_name] || r.table_name}${name && typeof name === "string" ? `: ${short(name)}` : ""}`;
          const keys = Object.keys(c);
          return `Changed ${TABLE_NAMES[r.table_name] || r.table_name}: ${keys.slice(0, 4).map((k) => `${k.replace(/_/g, " ")} ${short(c[k][0])} → ${short(c[k][1])}`).join("; ")}${keys.length > 4 ? "…" : ""}`;
        };
        return `
          <div class="tch-school">
            <header class="tch-prof__head">
              <h2 class="tch-title">Change log</h2>
              <p>Who added, changed or deleted student records, classes, payments, reports, announcements and staff roles. Entries can't be changed or deleted. Only admins see this page, because it can hold personal details.</p>
            </header>
            <div class="tch-toolbar">
              <div class="field tch-fee-pick"><label for="tch-lg-area">Show</label>
                <select id="tch-lg-area" data-lg-area>${Object.entries(AREAS).map(([k, [l]]) => `<option value="${k}"${k === X.lg.area ? " selected" : ""}>${l}</option>`).join("")}</select></div>
              <p>Latest ${plural(rows.length, "change")}</p>
            </div>
            ${rows.length ? `<div class="tch-table-wrap"><table class="tch-table tch-table--fees">
              <thead><tr><th scope="col">When</th><th scope="col">Who</th><th scope="col">What</th></tr></thead>
              <tbody>${rows.map((r) => `<tr><td class="tch-num">${esc(when(r.at))}</td><td>${esc(r.actor ? teacherName(r.actor) : "System")}</td><td>${esc(what(r))} <small class="tch-ref">#${esc(r.row_id)}</small></td></tr>`).join("")}</tbody>
            </table></div>` : '<div class="tch-empty tch-empty--sm"><p>No changes recorded yet.</p></div>'}
          </div>`;
      },
      wire() {
        const sel = P.root.querySelector("[data-lg-area]");
        sel.addEventListener("change", () => { X.lg.area = sel.value; redraw(); });
      },
    };

    /* =========================================================
       Demo data (teachers.html?demo=1): made-up people only
       ========================================================= */
    function seed({ D, add, addDays, c1, c2, s1, s2 }) {
      const stamp = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString(); };
      const person = (row) => add("school_students", Object.assign({
        email: "", phone: "", is_minor: false, guardian_name: "", guardian_phone: "", status: "active", source: "", interest: "",
        level: null, next_step: "", next_step_on: null, notes: "", portal_access: false, user_id: null, created_at: stamp(-90), updated_at: stamp(-90),
      }, row));
      const sources = ["Facebook", "A friend", "Website", "TikTok"];
      s1.concat(s2).forEach((st, i) => {
        const p = person({ full_name: st.full_name, level: st.level, email: `student${i + 1}@example.com`, phone: `09 000 000 ${String(100 + i)}`,
          source: sources[i % 4], interest: i < s1.length ? c1.name : c2.name, portal_access: i % 3 === 0, user_id: i % 6 === 0 ? `demo-user-${i}` : null });
        st.school_student_id = p.id; st.email = p.email; st.phone = p.phone; st.created_at = stamp(-80);
      });
      D.students.find((x) => x.id === s1[2].id).notes = "Prefers written feedback.";
      person({ full_name: "Hnin Ei Phyu", status: "enquiry", interest: "IELTS Preparation", source: "Facebook", phone: "09 000 000 201", next_step: "Call back about the timetable", next_step_on: addDays(1), created_at: stamp(-3) });
      person({ full_name: "Moe Pwint", status: "enquiry", interest: "Kids' English", source: "A friend", is_minor: true, guardian_name: "U Aung (father)", guardian_phone: "09 000 000 202", next_step: "Send the level test link", next_step_on: addDays(3), created_at: stamp(-1) });
      person({ full_name: "Thura Zaw", status: "applicant", level: "B1", interest: "B1 Evening Conversation", source: "Website", email: "thura@example.com", next_step: "Send the class link and fee details", next_step_on: addDays(-1), created_at: stamp(-9) });
      person({ full_name: "Kyaw Zin Htet", status: "applicant", level: "B2", interest: "IELTS Preparation", source: "TikTok", phone: "09 000 000 204", next_step: "Waiting for the first payment", next_step_on: addDays(5), created_at: stamp(-6) });
      person({ full_name: "Lin Lat", status: "finished", level: "B2", email: "linlat@example.com", source: "A friend", notes: "Finished B1 in 2026. Interested in IELTS later.", created_at: stamp(-300) });

      const term = termNow();
      const r1 = add("reports", { student_id: s1[0].id, term, attendance_pct: 86, homework_pct: 70, level_reached: "B1", comment: "Speaks with more confidence every week and asks great follow-up questions. Next: practise past tenses in longer stories.", completed: true, published: true, written_by: "demo", updated_at: stamp(-2) });
      add("reports", { student_id: s1[1].id, term, attendance_pct: 71, homework_pct: 85, level_reached: "B1", comment: "Strong homework. Try to speak more in pair work.", completed: false, published: false, written_by: "demo", updated_at: stamp(-1) });
      add("reports", { student_id: s2[2].id, term, attendance_pct: 90, homework_pct: 83, level_reached: "C1", comment: "Ready for the IELTS exam: band 7 in mock tests.", completed: true, published: true, written_by: "demo-2", updated_at: stamp(-4) });

      add("announcements", { audience: "school", class_id: null, title: "New term timetable is ready", body: "Check your classes for next term in the student portal. Classes start in January.", pinned: true, created_by: "demo-3", created_at: stamp(-5) });
      add("announcements", { audience: "staff", class_id: null, title: "Staff meeting on Friday", body: "Friday 6 PM online. Please bring one idea to make our lessons more speaking-focused.", pinned: false, created_by: "demo", created_at: stamp(-2) });
      add("announcements", { audience: "class", class_id: c1.id, title: "Bring a travel photo on Wednesday", body: "We'll describe our favourite trips. Any photo from your phone is fine.", pinned: false, created_by: "demo", created_at: stamp(-1) });

      const logRow = (actor, table, row, action, changes, n) => D.audit_log.push({ id: 900 + D.audit_log.length, at: stamp(n), actor, table_name: table, row_id: String(row), action, changes });
      logRow("demo", "reports", r1.id, "update", { published: [false, true] }, -2);
      logRow("demo-3", "school_students", "", "insert", { full_name: "Moe Pwint", status: "enquiry" }, -1);
      logRow("demo-3", "payments", "", "update", { void: [false, true], void_reason: ["", "Recorded twice by mistake"] }, -9);
      logRow("demo", "teachers", "demo-3", "update", { is_office: [false, true] }, -30);
      D.audit_log.sort((a, b) => b.at.localeCompare(a.at));
    }

    return { views: { dashboard, students, admissions, timetable, reports, announcements, staff, log }, seed };
  };
})();
