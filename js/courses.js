/* =========================================================
   YORK ENGLISH — Online courses, teacher portal section

   Loaded before js/teachers.js, which calls window.YORK_COURSES(P) and
   shows the "Online courses" section returned here.

   A course is a list of lessons in order. Each lesson can have a video
   (one of the school's videos, or a link such as YouTube), reading text
   and a short quiz. Teachers choose which classes see a course and then
   publish it. Students open it in the student portal: each lesson opens
   when the one before is finished, and a quiz must be passed (70% by
   default) to finish a lesson. The "Progress" table shows how far each
   student has got. Tables and rules: supabase/courses.sql.
   ========================================================= */
(function () {
  "use strict";

  // Videos on this website (the same list as resources.html).
  const SITE_VIDEOS = [
    ["a-day-in-yangon", "A day in Yangon"], ["a-day-in-tokyo", "A day in Tokyo"], ["a-day-in-new-york", "A day in New York"],
    ["a-day-in-paris", "A day in Paris"], ["a-day-in-bangkok", "A day in Bangkok"], ["a-day-in-london", "A day in London"],
    ["a-day-in-sydney", "A day in Sydney"], ["a-day-in-central-library", "A day in Central Library"],
    ["a-laptop-by-marina-bay", "How it feels: a laptop by Marina Bay"], ["a-day-in-oslo", "A day in Oslo"],
    ["blooms-taxonomy", "Bloom's taxonomy"], ["phrasal-verbs", "Phrasal verbs"],
  ];
  const LEVELS = ["", "A1", "A2", "B1", "B2", "C1", "C2", "A1–A2", "A2–B1", "B1–B2", "All levels"];

  /* Quizzes are typed as plain text, one question per block:
       Where is the Eiffel Tower?
       - London
       * Paris            <- a star marks the right answer
     Blank lines separate the questions. */
  const QUIZ_HELP = "One question per block, with a blank line between questions. Write the question, then each answer on its own line starting with “-”. Put “*” instead of “-” before the right answer. 2 to 6 answers per question.";
  const QUIZ_EXAMPLE = "Where is the Eiffel Tower?\n- London\n* Paris\n- Rome\n\nWhat do you say to order a coffee?\n* Could I have a coffee, please?\n- Give coffee.";
  function parseQuiz(text) {
    const blocks = String(text || "").replace(/\r/g, "").split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
    if (blocks.length > 30) throw new Error("A lesson can have up to 30 questions.");
    return blocks.map((b, n) => {
      const lines = b.split("\n").map((l) => l.trim()).filter(Boolean);
      const q = lines.filter((l) => !/^[-*•]/.test(l)).join(" ");
      const opts = lines.filter((l) => /^[-*•]/.test(l));
      const where = `Question ${n + 1}`;
      if (!q) throw new Error(`${where}: write the question first, then the answers.`);
      if (q.length > 300) throw new Error(`${where} is too long (300 characters at most).`);
      if (opts.length < 2 || opts.length > 6) throw new Error(`${where}: give 2 to 6 answers, each on a line starting with “-” or “*”.`);
      const right = opts.map((o, i) => (o[0] === "*" ? i : -1)).filter((i) => i >= 0);
      if (right.length !== 1) throw new Error(`${where}: mark exactly one right answer with “*”.`);
      const options = opts.map((o) => o.replace(/^[-*•]\s*/, "").slice(0, 200));
      if (options.some((o) => !o)) throw new Error(`${where}: one of the answers is empty.`);
      return { q, options, answer: right[0] };
    });
  }
  const quizText = (quiz) => (quiz || []).map((x) => [x.q, ...x.options.map((o, i) => `${i === x.answer ? "*" : "-"} ${o}`)].join("\n")).join("\n\n");

  window.YORK_COURSES = function (P) {
    const { S, esc, toast, fail, openForm, renderApp, fmtDate, isStaff } = P;
    const NOT_READY = "Online courses need a one-time database update (supabase/courses.sql). Please ask the school admin.";
    const notReady = (e) => /lms_|schema cache|does not exist|PGRST20/i.test(String(e && e.message));
    const api = () => S.api;

    const C = { courses: [], links: [], lessons: [], open: null, tab: "lessons", classId: null, students: [], progress: [] };
    const course = () => C.courses.find((c) => c.id === C.open);
    const lessonsOf = (id) => C.lessons.filter((l) => l.course_id === id).sort((a, b) => a.position - b.position || a.id - b.id);
    const classesOf = (id) => C.links.filter((k) => k.course_id === id).map((k) => S.classes.find((c) => c.id === k.class_id)).filter(Boolean);
    const canEdit = (c) => c && (c.created_by === S.teacher.id || isStaff());

    async function loadAll() {
      try {
        [C.courses, C.links, C.lessons] = await Promise.all([
          api().list("lms_courses", { order: "title.asc" }),
          api().list("lms_course_classes", {}),
          api().list("lms_lessons", { order: "position.asc,id.asc" }),
        ]);
      } catch (e) { throw notReady(e) ? new Error(NOT_READY) : e; }
      if (!S.classes.length) S.classes = await api().list("classes", { order: "name.asc" });
      if (C.open && !course()) C.open = null;
    }

    async function loadProgress() {
      const mine = classesOf(C.open).filter((c) => !c.archived);
      if (!mine.some((c) => c.id === C.classId)) C.classId = (mine[0] || {}).id || null;
      const ids = lessonsOf(C.open).map((l) => l.id);
      C.students = C.classId ? await api().list("students", { eq: { class_id: C.classId, active: true }, order: "full_name.asc" }) : [];
      const who = C.students.map((s) => s.school_student_id).filter(Boolean);
      C.progress = who.length && ids.length ? await api().list("lms_progress", { in: { lesson_id: ids, school_student_id: who } }) : [];
    }

    async function refresh() {
      try { await loadAll(); if (C.open && C.tab === "progress") await loadProgress(); renderApp(); }
      catch (e) { fail(e); }
    }

    /* ---------- forms ---------- */
    function courseForm(c) {
      openForm({
        title: c ? "Edit course" : "New online course",
        submit: c ? "Save course" : "Create course",
        values: c,
        fields: [
          { name: "title", label: "Course name", required: true, max: 120, placeholder: "e.g. Travel English: five cities" },
          { name: "level", label: "Level", type: "select", options: LEVELS.map((l) => [l, l || "Not set"]), half: true },
          { name: "summary", label: "What students will learn", type: "textarea", max: 600, rows: 3, placeholder: "One or two sentences. Students see this on the course card." },
          ...(c ? [{ name: "published", label: "Published (students in the chosen classes can see it)", type: "check" }] : []),
        ],
        onSubmit: async (d) => {
          const row = { title: d.title, level: d.level, summary: d.summary };
          if (c) { row.published = d.published; Object.assign(c, await api().update("lms_courses", c.id, row)); toast("Course saved"); }
          else {
            const saved = await api().insert("lms_courses", Object.assign(row, { created_by: S.teacher.id }));
            C.courses.push(saved); C.open = saved.id; C.tab = "lessons"; toast("Course created. Now add its lessons.");
          }
          renderApp();
        },
        onDelete: c ? async () => {
          await api().remove("lms_courses", c.id);
          C.courses = C.courses.filter((x) => x.id !== c.id); C.open = null; renderApp(); toast("Course deleted");
        } : null,
        deleteLabel: "Delete course",
        confirmDelete: "Delete this course, all its lessons and every student's progress in it? This can't be undone.",
      });
    }

    function lessonForm(l) {
      const c = course();
      const site = l && /^assets\/video\//.test(l.video) ? l.video.replace(/^assets\/video\/|\.mp4$/g, "") : "";
      openForm({
        title: l ? "Edit lesson" : "New lesson",
        submit: l ? "Save lesson" : "Add lesson",
        values: l ? { title: l.title, site, link: site ? "" : l.video, body: l.body, quiz: quizText(l.quiz), pass_pct: String(l.pass_pct) } : { pass_pct: "70" },
        fields: [
          { name: "title", label: "Lesson title", required: true, max: 120, placeholder: "e.g. Ordering food in Tokyo" },
          { name: "site", label: "Video from our website", type: "select", options: [["", "No video, or a link below"]].concat(SITE_VIDEOS), half: true },
          { name: "link", label: "Or a video link", max: 400, placeholder: "https://www.youtube.com/watch?v=…", half: true, hint: "Opens in a new tab." },
          { name: "body", label: "Reading and notes", type: "textarea", max: 8000, rows: 7, placeholder: "Explain the lesson, list new words, give examples…", hint: "Plain text. A blank line starts a new paragraph." },
          { name: "quiz", label: "Quiz (optional)", type: "textarea", max: 12000, rows: 8, placeholder: QUIZ_EXAMPLE, hint: QUIZ_HELP },
          { name: "pass_pct", label: "Pass mark for the quiz", type: "select", options: [["0", "Any score (just try it)"], ["50", "50%"], ["60", "60%"], ["70", "70%"], ["80", "80%"], ["100", "100%"]], half: true },
        ],
        onSubmit: async (d) => {
          let video = "";
          if (d.site) video = `assets/video/${d.site}.mp4`;
          else if (d.link) {
            if (!/^https:\/\/[^\s<>"]{4,400}$/.test(d.link)) throw new Error("The video link must start with https:// (copy it from the address bar).");
            video = d.link;
          }
          if (!video && !d.body && !d.quiz) throw new Error("Add a video, some reading or a quiz.");
          const row = { title: d.title, video, body: d.body, quiz: parseQuiz(d.quiz), pass_pct: Number(d.pass_pct) || 0 };
          if (l) { Object.assign(l, await api().update("lms_lessons", l.id, row)); toast("Lesson saved"); }
          else {
            const all = lessonsOf(c.id);
            row.course_id = c.id; row.position = all.length ? all[all.length - 1].position + 1 : 1;
            C.lessons.push(await api().insert("lms_lessons", row)); toast("Lesson added");
          }
          renderApp();
        },
        onDelete: l ? async () => {
          await api().remove("lms_lessons", l.id);
          C.lessons = C.lessons.filter((x) => x.id !== l.id); renderApp(); toast("Lesson deleted");
        } : null,
        deleteLabel: "Delete lesson",
        confirmDelete: "Delete this lesson and students' results for it?",
      });
    }

    function classesForm(c) {
      const linked = new Set(C.links.filter((k) => k.course_id === c.id).map((k) => k.class_id));
      const list = S.classes.filter((x) => !x.archived || linked.has(x.id));
      if (!list.length) { toast("You have no classes yet. Create a class first.", true); return; }
      openForm({
        title: "Classes that see this course",
        submit: "Save",
        values: Object.fromEntries(list.map((x) => [`c${x.id}`, linked.has(x.id)])),
        fields: list.map((x) => ({ name: `c${x.id}`, label: `${x.name}${x.level ? ` (${x.level})` : ""}`, type: "check" })),
        onSubmit: async (d) => {
          const add = list.filter((x) => d[`c${x.id}`] && !linked.has(x.id));
          const drop = list.filter((x) => !d[`c${x.id}`] && linked.has(x.id));
          for (const x of drop) await api().removeWhere("lms_course_classes", { course_id: c.id, class_id: x.id });
          if (add.length) await api().insertMany("lms_course_classes", add.map((x) => ({ course_id: c.id, class_id: x.id })));
          C.links = await api().list("lms_course_classes", {});
          renderApp(); toast(c.published ? "Classes saved" : "Classes saved. Publish the course when it's ready.");
        },
      });
    }

    async function move(l, dir) {
      const all = lessonsOf(l.course_id), i = all.indexOf(l), j = i + dir;
      if (j < 0 || j >= all.length) return;
      // Number them 1, 2, 3… in the new order, then save the ones that changed.
      [all[i], all[j]] = [all[j], all[i]];
      const changed = all.map((x, n) => ({ x, n: n + 1 })).filter(({ x, n }) => x.position !== n);
      try {
        for (const { x, n } of changed) { await api().update("lms_lessons", x.id, { position: n }); x.position = n; }
        renderApp();
      } catch (e) { fail(e); refresh(); }
    }

    async function publish(c, on) {
      if (on && !lessonsOf(c.id).length) { toast("Add at least one lesson first.", true); return; }
      if (on && !classesOf(c.id).length) { toast("Choose the classes that see this course first.", true); return; }
      try { Object.assign(c, await api().update("lms_courses", c.id, { published: on })); renderApp(); toast(on ? "Published. Students can see it now." : "Hidden from students"); }
      catch (e) { fail(e); }
    }

    /* ---------- screens ---------- */
    const pill = (t, c) => `<span class="tch-pill ${c || ""}">${esc(t)}</span>`;
    const parts = (l) => [l.video ? "Video" : "", l.body ? "Reading" : "", l.quiz && l.quiz.length ? `Quiz · ${l.quiz.length} question${l.quiz.length === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ");

    function listView() {
      const mine = C.courses;
      return `
        <header class="tch-prof__head">
          <h2 class="tch-title">Online courses</h2>
          <p>Build a course from short lessons: a video, some reading and a quiz. Choose the classes that see it, then publish. Students open it in their <strong>student portal</strong>. Each lesson opens when the one before is finished, and you can follow everyone's progress here.</p>
        </header>
        <div class="tch-toolbar"><h3 class="tch-h">${mine.length ? `${mine.length} course${mine.length === 1 ? "" : "s"}` : "No courses yet"}</h3>
          <div class="tch-toolbar__btns"><button class="btn" type="button" data-lms-new>+ New course</button></div></div>
        ${mine.length ? `<ul class="lms-cards">${mine.map((c) => { const ls = lessonsOf(c.id), cl = classesOf(c.id); return `
          <li><button type="button" data-lms-open="${c.id}">
            <span class="lms-cards__top">${c.published ? pill("Published", "is-paid") : pill("Draft", "is-part")}${c.level ? pill(c.level) : ""}</span>
            <strong>${esc(c.title)}</strong>
            <small>${ls.length} lesson${ls.length === 1 ? "" : "s"} · ${cl.length ? esc(cl.map((x) => x.name).join(", ")) : "No classes yet"}</small>
          </button></li>`; }).join("")}</ul>`
          : `<div class="tch-empty"><p>Start with a short course: three to six lessons on one topic, for example “Travel English: five cities” using the school's city videos.</p></div>`}`;
    }

    function lessonsPanel(c, ls, edit) {
      if (!ls.length) return `<div class="tch-empty"><p>No lessons yet.${edit ? " Add the first one: a video, some reading, a quiz, or all three." : ""}</p>${edit ? '<button class="btn" type="button" data-lms-add>+ Add lesson</button>' : ""}</div>`;
      return `<ol class="lms-lessons">${ls.map((l, i) => `
        <li>
          <span class="lms-lessons__no">${i + 1}</span>
          <div><strong>${esc(l.title)}</strong><small>${esc(parts(l)) || "Empty"}${l.quiz && l.quiz.length ? ` · pass mark ${l.pass_pct}%` : ""}</small></div>
          ${edit ? `<div class="lq-sets__btns">
            <button class="tch-btn-sm" type="button" data-lms-up="${l.id}" aria-label="Move up"${i ? "" : " disabled"}>↑</button>
            <button class="tch-btn-sm" type="button" data-lms-down="${l.id}" aria-label="Move down"${i < ls.length - 1 ? "" : " disabled"}>↓</button>
            <button class="tch-btn-sm" type="button" data-lms-edit="${l.id}">Edit</button></div>` : ""}
        </li>`).join("")}</ol>
        ${edit ? '<p><button class="btn btn--navy" type="button" data-lms-add>+ Add lesson</button></p>' : ""}`;
    }

    function progressPanel(c, ls) {
      const cl = classesOf(c.id).filter((x) => !x.archived);
      if (!cl.length) return '<p class="tch-muted">Choose the classes that see this course to follow their progress.</p>';
      const pick = cl.length > 1 ? `<label class="lms-pick">Class <select data-lms-class>${cl.map((x) => `<option value="${x.id}"${x.id === C.classId ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>` : `<p class="tch-muted">Class: <strong>${esc(cl[0].name)}</strong></p>`;
      if (!ls.length) return `${pick}<p class="tch-muted">Add lessons first.</p>`;
      const prog = {}; C.progress.forEach((p) => { prog[`${p.school_student_id}:${p.lesson_id}`] = p; });
      const rows = C.students.map((s) => {
        if (!s.school_student_id) return `<tr><th scope="row">${esc(s.full_name)}</th><td colspan="${ls.length + 1}" class="tch-muted">No student portal account yet</td></tr>`;
        const cells = ls.map((l) => {
          const p = prog[`${s.school_student_id}:${l.id}`];
          if (p && p.done_at) return `<td><span class="lms-cell is-done" title="Finished ${esc(fmtDate(p.done_at.slice(0, 10), true))}">✓${p.score_pct != null ? ` ${p.score_pct}%` : ""}</span></td>`;
          if (p) return `<td><span class="lms-cell is-try" title="${p.attempts} tr${p.attempts === 1 ? "y" : "ies"}">${p.score_pct != null ? `${p.score_pct}%` : "…"}</span></td>`;
          return '<td><span class="lms-cell">–</span></td>';
        }).join("");
        const done = ls.filter((l) => (prog[`${s.school_student_id}:${l.id}`] || {}).done_at).length;
        const pct = Math.round(done / ls.length * 100);
        return `<tr><th scope="row">${esc(s.full_name)}</th>${cells}<td><span class="lms-bar" style="--p:${pct}%"><span></span></span> ${pct}%</td></tr>`;
      }).join("");
      return `${pick}
        ${C.students.length ? `<div class="tch-table-wrap"><table class="tch-table lms-table">
          <thead><tr><th scope="col">Student</th>${ls.map((l, i) => `<th scope="col" title="${esc(l.title)}">${i + 1}</th>`).join("")}<th scope="col">Done</th></tr></thead>
          <tbody>${rows}</tbody></table></div>
          <p class="tch-small">✓ finished (best quiz score) · a % alone: tried the quiz but not passed yet · – not started. Numbers are the lessons in order. Students need a student portal account to take courses.</p>`
          : '<p class="tch-muted">No students in this class yet.</p>'}`;
    }

    function courseView(c) {
      const ls = lessonsOf(c.id), cl = classesOf(c.id), edit = canEdit(c);
      return `
        <p><button class="tch-link" type="button" data-lms-back>← All courses</button></p>
        <header class="tch-prof__head">
          <p class="tch-class-meta">${c.published ? pill("Published", "is-paid") : pill("Draft · students can't see it", "is-part")}${c.level ? pill(c.level) : ""}</p>
          <h2 class="tch-title">${esc(c.title)}</h2>
          ${c.summary ? `<p>${esc(c.summary)}</p>` : ""}
          <p class="tch-muted">Classes: ${cl.length ? esc(cl.map((x) => x.name).join(", ")) : "none yet"}</p>
          ${edit ? `<div class="tch-toolbar__btns">
            <button class="tch-btn-sm" type="button" data-lms-edit-course>Edit course</button>
            <button class="tch-btn-sm" type="button" data-lms-classes>Choose classes</button>
            ${c.published ? '<button class="tch-btn-sm" type="button" data-lms-pub="0">Hide from students</button>' : '<button class="btn" type="button" data-lms-pub="1">Publish</button>'}
          </div>` : '<p class="tch-muted">Another teacher made this course. You can see it, but only they or the office can change it.</p>'}
        </header>
        <div class="tch-tabs" role="tablist">
          <button type="button" role="tab" data-lms-tab="lessons" aria-selected="${C.tab === "lessons"}">Lessons (${ls.length})</button>
          <button type="button" role="tab" data-lms-tab="progress" aria-selected="${C.tab === "progress"}">Progress</button>
        </div>
        <section class="tch-box">${C.tab === "progress" ? progressPanel(c, ls) : lessonsPanel(c, ls, edit)}</section>`;
    }

    const view = {
      roles: ["admin", "office", "teacher"],
      async load() { await loadAll(); if (C.open && C.tab === "progress") await loadProgress(); },
      render() { const c = course(); return `<div class="tch-school lms">${c ? courseView(c) : listView()}</div>`; },
      wire() {
        const root = P.root, on = (sel, fn) => root.querySelectorAll(sel).forEach((b) => b.addEventListener(b.tagName === "SELECT" ? "change" : "click", () => fn(b)));
        const lesson = (id) => C.lessons.find((l) => l.id === Number(id));
        on("[data-lms-new]", () => courseForm(null));
        on("[data-lms-open]", (b) => { C.open = Number(b.dataset.lmsOpen); C.tab = "lessons"; renderApp(); });
        on("[data-lms-back]", () => { C.open = null; renderApp(); });
        on("[data-lms-edit-course]", () => courseForm(course()));
        on("[data-lms-classes]", () => classesForm(course()));
        on("[data-lms-pub]", (b) => publish(course(), b.dataset.lmsPub === "1"));
        on("[data-lms-add]", () => lessonForm(null));
        on("[data-lms-edit]", (b) => lessonForm(lesson(b.dataset.lmsEdit)));
        on("[data-lms-up]", (b) => move(lesson(b.dataset.lmsUp), -1));
        on("[data-lms-down]", (b) => move(lesson(b.dataset.lmsDown), 1));
        on("[data-lms-tab]", async (b) => {
          C.tab = b.dataset.lmsTab;
          if (C.tab === "progress") { try { await loadProgress(); } catch (e) { fail(e); } }
          renderApp();
        });
        on("[data-lms-class]", async (b) => { C.classId = Number(b.value); try { await loadProgress(); } catch (e) { fail(e); } renderApp(); });
      },
    };
    view.refresh = refresh;
    return { views: { courses: view } };
  };

  // For the tests and the student portal's quiz check.
  window.YORK_COURSES.parseQuiz = parseQuiz;
})();
