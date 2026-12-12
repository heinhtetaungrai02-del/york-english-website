/* =========================================================
   YORK ENGLISH — York Quiz Live, the live class quiz (teacher portal: host screens)

   Loaded before js/teachers.js, which calls window.YORK_LIVEQUIZ(P)
   and shows the "Live quiz" section returned here:
     - start a game from the ready-made questions (js/quiz.js BANK)
       or from the teacher's own saved quizzes (table quiz_sets);
     - the game screen for the class projector: PIN, players,
       questions with a countdown, answers, leaderboard and podium.
   Students play on yorkedu.study/play (js/play.js).
   Database: supabase/live-quiz.sql. Styles: css/live-quiz.css.
   ========================================================= */
(function () {
  "use strict";

  const LETTERS = ["A", "B", "C", "D"];
  const plain = (s) => String(s == null ? "" : s).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const JOIN_URL = "yorkedu.study/play";

  window.YORK_LIVEQUIZ = function (P) {
    const { S, esc, toast, fail, renderApp } = P;
    const api = () => S.api;
    const X = (S.liveQuiz = S.liveQuiz || { mode: "library", ready: { cats: ["vocab"], count: 10, seconds: 20 } });
    const redraw = () => { const y = window.scrollY; renderApp(); window.scrollTo(0, y); };
    const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + "s"}`;
    const bank = () => window.YORK_BANK || {};
    const notReady = (e) => /quiz_|schema cache|does not exist|PGRST20/i.test(String(e && e.message));
    const NOT_READY = "York Quiz Live needs a one-time database update (supabase/live-quiz.sql). Please ask the school admin.";

    /* ---------- questions ---------- */
    function readyQuestions(cats, count) {
      const B = bank();
      const pool = [];
      cats.forEach((cat) => (B[cat] ? B[cat].items : []).forEach((it) => pool.push(it)));
      return shuffle(pool).slice(0, count).map((it) => {
        const order = shuffle(it.a.map((_, i) => i));
        return { q: plain(it.q), a: order.map((i) => plain(it.a[i])), c: order.indexOf(it.c), x: plain(it.x) };
      });
    }
    const blankQuestion = () => ({ q: "", a: ["", "", "", ""], c: 0 });

    /* ---------- the Live quiz section ---------- */
    const quiz = {
      roles: ["admin", "office", "teacher"],
      async load() {
        X.notReady = false;
        try { X.sets = await api().list("quiz_sets", { eq: { teacher_id: S.api.user.id }, order: "updated_at.desc" }); }
        catch (e) { if (e.auth || !notReady(e)) throw e; X.sets = []; X.notReady = true; }
      },
      render() { return X.mode === "edit" ? editorView() : libraryView(); },
      wire() { if (X.mode === "edit") wireEditor(); else wireLibrary(); },
    };

    function libraryView() {
      const B = bank();
      const cats = Object.keys(B);
      const r = X.ready;
      const opt = (vals, cur, fmt) => vals.map((v) => `<option value="${v}"${v === cur ? " selected" : ""}>${fmt(v)}</option>`).join("");
      return `
        <div class="tch-school lq">
          <header class="tch-prof__head">
            <h2 class="tch-title">York Quiz Live</h2>
            <p>Play a quiz together in class. Show the game on the class screen. Students join on their phones at <strong>${JOIN_URL}</strong> with the game PIN and their name. They don't need an account.</p>
          </header>
          ${X.notReady ? `<p class="lq-warn">${esc(NOT_READY)}</p>` : ""}
          <section class="tch-box">
            <h3 class="tch-h">Ready-made questions</h3>
            <p class="tch-muted">Choose one or more topics. Questions and answers are mixed each time.</p>
            <div class="lq-cats" role="group" aria-label="Topics">
              ${cats.map((c) => `<label class="lq-cat"><input type="checkbox" value="${esc(c)}"${r.cats.includes(c) ? " checked" : ""} data-lq-cat><span>${esc(B[c].label)} <small>${B[c].items.length}</small></span></label>`).join("") || '<p class="tch-muted">The ready-made questions could not be loaded.</p>'}
            </div>
            <div class="lq-opts">
              <label>Questions <select data-lq-count>${opt([5, 10, 15, 20], r.count, (v) => v)}</select></label>
              <label>Time per question <select data-lq-secs>${opt([10, 20, 30], r.seconds, (v) => `${v} seconds`)}</select></label>
            </div>
            <button class="btn" type="button" data-lq-ready${X.notReady || !cats.length ? " disabled" : ""}>Start the game</button>
          </section>
          <section class="tch-box">
            <div class="tch-toolbar">
              <h3 class="tch-h">Your quizzes</h3>
              <div class="tch-toolbar__btns"><button class="tch-btn-sm" type="button" data-lq-new${X.notReady ? " disabled" : ""}>+ New quiz</button></div>
            </div>
            ${(X.sets || []).length ? `<ul class="lq-sets">${X.sets.map((s) => `
              <li>
                <div><strong>${esc(s.title)}</strong><span>${plural((s.questions || []).length, "question")} · ${s.seconds} seconds each</span></div>
                <div class="lq-sets__btns">
                  <button class="btn btn--navy" type="button" data-lq-start="${s.id}"${(s.questions || []).length ? "" : " disabled"}>Start</button>
                  <button class="tch-btn-sm" type="button" data-lq-edit="${s.id}">Edit</button>
                  <button class="tch-btn-sm" type="button" data-lq-del="${s.id}">Delete</button>
                </div>
              </li>`).join("")}</ul>` : `<div class="tch-empty tch-empty--sm"><p>No quizzes yet. Write one to match your lesson: new words, grammar points or a story you read in class.</p></div>`}
          </section>
        </div>`;
    }

    function wireLibrary() {
      const root = P.root;
      const on = (sel, ev, fn) => root.querySelectorAll(sel).forEach((el) => el.addEventListener(ev, (e) => fn(el, e)));
      on("[data-lq-cat]", "change", () => { X.ready.cats = [...root.querySelectorAll("[data-lq-cat]:checked")].map((i) => i.value); });
      on("[data-lq-count]", "change", (el) => { X.ready.count = Number(el.value); });
      on("[data-lq-secs]", "change", (el) => { X.ready.seconds = Number(el.value); });
      on("[data-lq-ready]", "click", (el) => {
        if (!X.ready.cats.length) { toast("Choose at least one topic.", true); return; }
        const qs = readyQuestions(X.ready.cats, X.ready.count);
        const B = bank();
        const title = X.ready.cats.length > 2 ? "Mixed quiz" : X.ready.cats.map((c) => B[c].label).join(" + ");
        startGame(el, title, qs, X.ready.seconds);
      });
      on("[data-lq-new]", "click", () => { X.edit = { title: "", seconds: 20, questions: [blankQuestion()] }; X.mode = "edit"; redraw(); });
      on("[data-lq-edit]", "click", (el) => {
        const s = X.sets.find((x) => String(x.id) === el.dataset.lqEdit);
        if (!s) return;
        X.edit = {
          id: s.id, title: s.title, seconds: s.seconds,
          questions: (s.questions || []).map((q) => ({ q: q.q, a: [0, 1, 2, 3].map((j) => (q.a && q.a[j]) || ""), c: q.c || 0 })),
        };
        if (!X.edit.questions.length) X.edit.questions.push(blankQuestion());
        X.mode = "edit"; redraw();
      });
      on("[data-lq-del]", "click", async (el) => {
        const s = X.sets.find((x) => String(x.id) === el.dataset.lqDel);
        if (!s || !confirm(`Delete the quiz "${s.title}"? This can't be undone.`)) return;
        try { await api().remove("quiz_sets", s.id); X.sets = X.sets.filter((x) => x !== s); toast("Quiz deleted."); redraw(); }
        catch (e) { fail(e); }
      });
      on("[data-lq-start]", "click", (el) => {
        const s = X.sets.find((x) => String(x.id) === el.dataset.lqStart);
        if (s) startGame(el, s.title, s.questions, s.seconds);
      });
    }

    /* ---------- writing a quiz ---------- */
    function editorView() {
      const E = X.edit;
      const secs = [10, 20, 30, 45, 60];
      return `
        <div class="tch-school lq">
          <header class="tch-prof__head">
            <h2 class="tch-title">${E.id ? "Edit quiz" : "New quiz"}</h2>
            <p>Write each question with 2 to 4 answers, and tick the right answer. Keep answers short so they fit on a phone.</p>
          </header>
          <div class="tch-box lq-ed-head">
            <div class="field"><label for="lq-title">Quiz name</label><input id="lq-title" type="text" maxlength="120" value="${esc(E.title)}" placeholder="For example: Unit 3 vocabulary" data-lq-title></div>
            <div class="field"><label for="lq-secs">Time per question</label><select id="lq-secs" data-lq-esecs>${secs.map((v) => `<option value="${v}"${v === E.seconds ? " selected" : ""}>${v} seconds</option>`).join("")}</select></div>
          </div>
          ${E.questions.map((q, i) => `
            <fieldset class="tch-box lq-q" data-i="${i}">
              <legend class="tch-h">Question ${i + 1}</legend>
              <div class="field"><label for="lq-q${i}">Question</label><textarea id="lq-q${i}" rows="2" maxlength="300" data-f="q">${esc(q.q)}</textarea></div>
              <div class="lq-ans" role="radiogroup" aria-label="Answers for question ${i + 1}. Tick the right one.">
                ${[0, 1, 2, 3].map((j) => `
                  <div class="lq-ans__row lq-c${j}">
                    <label class="lq-ans__tick" title="This is the right answer"><input type="radio" name="lq-c${i}" value="${j}"${q.c === j ? " checked" : ""} data-f="c"><b>${LETTERS[j]}</b><span class="sr-only">Right answer</span></label>
                    <label class="sr-only" for="lq-a${i}-${j}">Answer ${LETTERS[j]}</label>
                    <input id="lq-a${i}-${j}" type="text" maxlength="120" value="${esc(q.a[j])}" placeholder="Answer ${LETTERS[j]}${j > 1 ? " (optional)" : ""}" data-f="a" data-j="${j}">
                  </div>`).join("")}
              </div>
              ${E.questions.length > 1 ? `<button class="tch-link" type="button" data-lq-rmq="${i}">Remove question ${i + 1}</button>` : ""}
            </fieldset>`).join("")}
          <div><button class="tch-btn-sm" type="button" data-lq-addq>+ Add a question</button></div>
          <p class="tch-form-status" role="status" aria-live="polite"></p>
          <div class="lq-ed-btns">
            <button class="btn" type="button" data-lq-save>Save quiz</button>
            <button class="tch-btn-sm" type="button" data-lq-cancel>Cancel</button>
          </div>
        </div>`;
    }

    function wireEditor() {
      const root = P.root;
      const E = X.edit;
      const st = root.querySelector(".lq .tch-form-status");
      root.querySelector("[data-lq-title]").addEventListener("input", (e) => { E.title = e.target.value; });
      root.querySelector("[data-lq-esecs]").addEventListener("change", (e) => { E.seconds = Number(e.target.value); });
      root.querySelectorAll(".lq-q").forEach((fs) => {
        const q = E.questions[Number(fs.dataset.i)];
        fs.addEventListener("input", (e) => {
          const t = e.target;
          if (t.dataset.f === "q") q.q = t.value;
          if (t.dataset.f === "a") q.a[Number(t.dataset.j)] = t.value;
        });
        fs.addEventListener("change", (e) => { if (e.target.dataset.f === "c") q.c = Number(e.target.value); });
      });
      root.querySelectorAll("[data-lq-rmq]").forEach((b) => b.addEventListener("click", () => { E.questions.splice(Number(b.dataset.lqRmq), 1); redraw(); }));
      root.querySelector("[data-lq-addq]").addEventListener("click", () => {
        if (E.questions.length >= 100) { toast("A quiz can have up to 100 questions.", true); return; }
        E.questions.push(blankQuestion()); redraw();
        const last = root.querySelector(`#lq-q${E.questions.length - 1}`); if (last) last.focus();
      });
      root.querySelector("[data-lq-cancel]").addEventListener("click", () => { X.mode = "library"; redraw(); });
      root.querySelector("[data-lq-save]").addEventListener("click", async (ev) => {
        const say = (msg) => { st.className = "tch-form-status is-bad"; st.textContent = msg; };
        const title = E.title.trim();
        if (!title) { say("Please give the quiz a name."); root.querySelector("[data-lq-title]").focus(); return; }
        const questions = [];
        for (let i = 0; i < E.questions.length; i++) {
          const q = E.questions[i];
          const keep = [0, 1, 2, 3].filter((j) => q.a[j].trim());
          if (!q.q.trim()) { say(`Question ${i + 1}: please write the question.`); return; }
          if (keep.length < 2) { say(`Question ${i + 1}: please write at least 2 answers.`); return; }
          if (!keep.includes(q.c)) { say(`Question ${i + 1}: please tick the right answer (it must have text).`); return; }
          questions.push({ q: q.q.trim(), a: keep.map((j) => q.a[j].trim()), c: keep.indexOf(q.c) });
        }
        const row = { title: title.slice(0, 120), seconds: E.seconds, questions, updated_at: new Date().toISOString() };
        const btn = ev.currentTarget; btn.disabled = true; st.className = "tch-form-status"; st.textContent = "Saving…";
        try {
          if (E.id) await api().update("quiz_sets", E.id, row);
          else await api().insert("quiz_sets", row);
          X.mode = "library"; await quiz.load(); toast("Quiz saved."); redraw();
        } catch (e) { btn.disabled = false; if (e.auth) { fail(e); return; } say(notReady(e) ? NOT_READY : e.message); }
      });
    }

    /* ---------- the game (full screen, for the class projector) ---------- */
    async function startGame(btn, title, questions, seconds) {
      const qs = (questions || []).filter((q) => q && q.q && Array.isArray(q.a) && q.a.length >= 2);
      if (!qs.length) { toast("This quiz has no questions yet.", true); return; }
      if (btn) btn.disabled = true;
      try {
        const g = await api().rpc("quiz_host_create", { p_title: title, p_questions: qs, p_seconds: seconds });
        Stage(g.id);
      } catch (e) { if (e.auth) { fail(e); return; } toast(notReady(e) ? NOT_READY : e.message, true); }
      finally { if (btn) btn.disabled = false; }
    }

    function Stage(gameId) {
      const el = document.createElement("div");
      el.className = "lq-stage";
      /* Flat colour shapes behind the game. */
      const deco = '<div class="lq-deco" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>';
      el.setAttribute("role", "dialog");
      el.setAttribute("aria-modal", "true");
      el.setAttribute("aria-label", "York Quiz Live game");
      document.body.appendChild(el);
      document.body.classList.add("lq-open");
      let st = null, key = "", pollT = 0, tickT = 0, closed = false, revealedAt = -1, busy = false;

      const left = () => (st && st.left != null ? Math.max(0, st.left - (performance.now() - st.at) / 1000) : 0);
      /* Players' avatars (js/quiz-avatars.js), drawn once per player and size. */
      const avCache = {};
      const av = (p, size) => {
        if (!window.YorkPals) return "";
        const k = `${p.id || p.name}:${size}`;
        return avCache[k] || (avCache[k] = window.YorkPals.draw(p.avatar || {}, { size, label: p.name }));
      };
      const pinText = (p) => `${p.slice(0, 3)} ${p.slice(3)}`;

      async function poll() {
        clearTimeout(pollT);
        if (closed) return;
        try {
          const s = await api().rpc("quiz_host_state", { p_game: gameId });
          s.at = performance.now();
          apply(s);
          el.classList.remove("is-offline");
        } catch (e) {
          if (e.auth) { close(true); fail(e); return; }
          el.classList.add("is-offline");
        }
        if (!closed) pollT = setTimeout(poll, st && st.status === "question" ? 800 : 1500);
      }

      async function step(action) {
        if (busy || !st) return;
        busy = true;
        el.querySelectorAll("[data-next],[data-reveal]").forEach((b) => { b.disabled = true; });
        try { await api().rpc("quiz_host_step", { p_game: gameId, p_action: action, p_from: st.index }); }
        catch (e) { if (e.auth) { close(true); fail(e); return; } toast(e.message, true); }
        busy = false;
        poll();
      }

      function apply(s) {
        st = s;
        const k = `${s.status}:${s.index}`;
        if (k !== key) { key = k; draw(); } else update();
        if (s.status === "question" && revealedAt !== s.index) {
          const everyone = s.players.length > 0 && s.answered >= s.players.length;
          if (everyone || left() <= 0) { revealedAt = s.index; step("reveal"); }
        }
      }

      const top = () => `
        <div class="lq-top">
          <span class="lq-brand"><img src="assets/img/lion-white.svg" alt="" width="28" height="28"> York Quiz Live</span>
          ${st.status === "question" || st.status === "reveal" ? `<span class="lq-progress">Question ${st.index + 1} of ${st.total}</span>` : ""}
          <span class="lq-top__btns">
            ${st.status !== "lobby" && st.status !== "finished" ? `<span class="lq-pin-sm">PIN ${esc(pinText(st.pin))}</span>` : ""}
            <button type="button" class="lq-tbtn" data-fs>Full screen</button>
            <button type="button" class="lq-tbtn" data-close>${st.status === "finished" ? "Close" : "End game"}</button>
          </span>
        </div>
        <p class="lq-offline" role="status">Reconnecting…</p>`;

      const answers = (q, reveal) => `
        <ol class="lq-answers${reveal ? " is-reveal" : ""}">
          ${q.a.map((t, j) => {
            const right = reveal && j === q.c;
            return `<li class="lq-a lq-c${j}${reveal ? (right ? " is-right" : " is-wrong") : ""}">
              <b aria-hidden="true">${LETTERS[j]}</b><span>${esc(t)}</span>
              ${reveal ? `<em><span class="sr-only">${right ? "Right answer. " : ""}Chosen by </span><i data-n="${j}">${(st.counts || [])[j] || 0}</i></em>` : ""}
            </li>`;
          }).join("")}
        </ol>`;

      const board = (n) => `
        <ol class="lq-board">
          ${st.players.slice(0, n).map((p, i) => `<li><span class="lq-rank">${i + 1}</span><span class="lq-av">${av(p, 36)}</span><span class="lq-name">${esc(p.name)}</span><strong>${p.score}</strong></li>`).join("") || "<li class=\"lq-board__empty\">No players</li>"}
        </ol>`;

      function draw() {
        clearInterval(tickT);
        const s = st;
        let body = "";
        if (s.status === "lobby") {
          body = `
            <div class="lq-lobby">
              <p class="lq-join">Join on your phone at <strong>${JOIN_URL}</strong></p>
              <p class="lq-pin-label">Game PIN</p>
              <p class="lq-pin">${esc(pinText(s.pin))}</p>
              <h2 class="lq-title">${esc(s.title)} <small>${plural(s.total, "question")}</small></h2>
              <p class="lq-count" data-count></p>
              <ul class="lq-players" data-players></ul>
              <button class="btn lq-go" type="button" data-next>Start the quiz</button>
            </div>`;
        } else if (s.status === "question") {
          body = `
            <div class="lq-play">
              <div class="lq-qhead">
                <span class="lq-timer" data-timer aria-label="Seconds left">${Math.ceil(left())}</span>
                <h2 class="lq-qtext">${esc(s.question.q)}</h2>
                <span class="lq-answered" data-answered></span>
              </div>
              <div class="lq-bar"><i data-bar></i></div>
              ${answers(s.question, false)}
              <div class="lq-foot"><button class="btn btn--white" type="button" data-reveal>Show the answer now</button></div>
            </div>`;
        } else if (s.status === "reveal") {
          const last = s.index + 1 >= s.total;
          body = `
            <div class="lq-play lq-play--reveal">
              <div class="lq-qhead"><h2 class="lq-qtext">${esc(s.question.q)}</h2></div>
              <div class="lq-reveal">
                <div>
                  ${answers(s.question, true)}
                  ${s.question.x ? `<p class="lq-why"><strong>Why:</strong> ${esc(s.question.x)}</p>` : ""}
                </div>
                <aside class="lq-side"><h3>Top players</h3>${board(5)}</aside>
              </div>
              <div class="lq-foot"><button class="btn" type="button" data-next>${last ? "See the results" : "Next question"}</button></div>
            </div>`;
        } else {
          const p = s.players;
          const step3 = (i, cls) => (p[i] ? `<li class="lq-pod ${cls}"><span class="lq-pod__av">${av(p[i], i === 0 ? 132 : 104)}</span><span class="lq-pod__name">${esc(p[i].name)}</span><span class="lq-pod__score">${p[i].score} points</span><span class="lq-pod__block">${i + 1}</span></li>` : "");
          body = `
            <div class="lq-end">
              <h2 class="lq-title">${esc(s.title)}: results</h2>
              ${p.length ? `<ol class="lq-podium">${step3(1, "is-2")}${step3(0, "is-1")}${step3(2, "is-3")}</ol>` : '<p class="lq-count">Nobody joined this game.</p>'}
              ${p.length > 3 ? `<details class="lq-all"><summary>All players (${p.length})</summary>${board(p.length)}</details>` : ""}
              <div class="lq-foot"><button class="btn btn--white" type="button" data-close>Close</button></div>
            </div>`;
        }
        el.innerHTML = deco + top() + `<div class="lq-main">${body}</div><p class="lq-credit">Developed by York English Team</p>`;
        el.dataset.screen = s.status;
        el.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => close(false)));
        el.querySelector("[data-fs]").addEventListener("click", () => {
          if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
          else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
        });
        const next = el.querySelector("[data-next]"); if (next) next.addEventListener("click", () => step("next"));
        const rev = el.querySelector("[data-reveal]"); if (rev) rev.addEventListener("click", () => { revealedAt = st.index; step("reveal"); });
        const kick = el.querySelector("[data-players]");
        if (kick) kick.addEventListener("click", async (e) => {
          const b = e.target.closest("[data-kick]");
          if (!b || !confirm(`Remove ${b.dataset.name} from the game?`)) return;
          try { await api().rpc("quiz_host_kick", { p_game: gameId, p_player: Number(b.dataset.kick) }); poll(); }
          catch (err) { toast(err.message, true); }
        });
        if (s.status === "question") tickT = setInterval(tick, 200);
        update();
        const focus = el.querySelector("[data-next],[data-reveal]") || el.querySelector("[data-close]");
        if (focus) focus.focus({ preventScroll: true });
      }

      function update() {
        const s = st;
        const count = el.querySelector("[data-count]");
        if (count) count.textContent = s.players.length ? `${plural(s.players.length, "player")} joined` : "Waiting for players…";
        const list = el.querySelector("[data-players]");
        if (list) {
          const ids = s.players.map((p) => p.id).sort((a, b) => a - b).join(",");
          if (list.dataset.ids !== ids) {
            list.dataset.ids = ids;
            const order = s.players.slice().sort((a, b) => a.id - b.id);
            list.innerHTML = order.map((p, i) => `<li style="--i:${i % 8}"><button type="button" data-kick="${p.id}" data-name="${esc(p.name)}" title="Remove ${esc(p.name)}">${av(p, 64)}<span>${esc(p.name)}</span></button></li>`).join("");
          }
          const go = el.querySelector("[data-next]"); if (go && !busy) go.disabled = !s.players.length;
        }
        const ans = el.querySelector("[data-answered]");
        if (ans) ans.textContent = `${s.answered} of ${s.players.length} answered`;
        el.querySelectorAll("[data-n]").forEach((i) => { i.textContent = (s.counts || [])[Number(i.dataset.n)] || 0; });
        tick();
      }

      function tick() {
        if (!st || st.status !== "question") return;
        const l = left();
        const t = el.querySelector("[data-timer]"); if (t) t.textContent = Math.ceil(l);
        const b = el.querySelector("[data-bar]"); if (b) b.style.width = `${(l / st.seconds) * 100}%`;
        if (l <= 0 && revealedAt !== st.index) { revealedAt = st.index; step("reveal"); }
      }

      async function close(silent) {
        if (!silent && st && st.status !== "finished" && !confirm("End the game for everyone?")) return;
        closed = true;
        clearTimeout(pollT); clearInterval(tickT);
        if (!silent && st && st.status !== "finished") await api().rpc("quiz_host_step", { p_game: gameId, p_action: "end" }).catch(() => {});
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        document.removeEventListener("keydown", onKey);
        el.remove();
        document.body.classList.remove("lq-open");
      }

      function onKey(e) { if (e.key === "Escape" && !document.fullscreenElement) close(false); }
      document.addEventListener("keydown", onKey);

      el.innerHTML = '<p class="lq-loading">Starting the game…</p>';
      poll();
    }

    return { views: { quiz } };
  };
})();
