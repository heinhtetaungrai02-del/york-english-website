/* =========================================================
   YORK ENGLISH — Live quiz: the students' page (play.html)

   Students type the game PIN from the teacher's screen and a name,
   then answer each question on their phone. No account is needed:
   joining gives a secret player token (kept in this browser, so a
   reload keeps the player in the game). Every call goes to the
   quiz_join / quiz_play_* functions in supabase/live-quiz.sql.
   The teacher's side is js/live-quiz.js. Styles: css/live-quiz.css.
   ========================================================= */
(function () {
  "use strict";
  const root = document.getElementById("play");
  if (!root) return;

  const SITE = window.YORK_SITE || {};
  const pick = (c) => (c && c.url && c.key ? c : null);
  const CFG = pick(SITE.teacherPortal) || pick(SITE.reviewsDb);
  const LETTERS = ["A", "B", "C", "D"];
  const KEY = "york-play";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    del() { try { localStorage.removeItem(KEY); } catch (e) { /* private mode */ } },
  };
  const ordinal = (n) => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };

  async function rpc(name, args) {
    let r;
    try {
      r = await fetch(`${CFG.url.replace(/\/$/, "")}/rest/v1/rpc/${name}`, {
        method: "POST",
        headers: { apikey: CFG.key, "Content-Type": "application/json" },
        body: JSON.stringify(args || {}),
      });
    } catch (e) { const err = new Error("No connection. Check your internet."); err.offline = true; throw err; }
    const d = await r.json().catch(() => null);
    if (!r.ok) throw new Error((d && (d.message || d.hint)) || "Something went wrong. Please try again.");
    return d;
  }

  let me = store.get();      // { token, name, title }
  let st = null, key = "", pollT = 0, tickT = 0, sending = false;

  /* ---------- join ---------- */
  function showJoin(message) {
    clearTimeout(pollT); clearInterval(tickT);
    const pin = (new URLSearchParams(location.search).get("pin") || "").replace(/\D/g, "").slice(0, 6);
    root.innerHTML = `
      <h1>Join a live quiz</h1>
      <p>Your teacher shows a game PIN on the class screen. Type it here with your name.</p>
      <form novalidate>
        <div class="field">
          <label for="play-pin">Game PIN</label>
          <input class="play-pin" id="play-pin" name="pin" type="text" inputmode="numeric" autocomplete="off" maxlength="7" value="${esc(pin)}" required>
        </div>
        <div class="field">
          <label for="play-name">Your name</label>
          <input id="play-name" name="name" type="text" autocomplete="given-name" maxlength="20" required>
        </div>
        <p class="play-status${message ? " is-bad" : ""}" role="status">${esc(message || "")}</p>
        <button class="btn" type="submit">Join the game</button>
      </form>
      <p class="play-note">Use your real first name so your teacher knows who you are.</p>`;
    const f = root.querySelector("form"), out = f.querySelector(".play-status"), btn = f.querySelector("button");
    const say = (msg, bad) => { out.className = "play-status" + (bad ? " is-bad" : ""); out.textContent = msg; };
    (pin.length === 6 ? f.name : f.pin).focus();
    if (!CFG) { say("The live quiz isn't set up yet.", true); btn.disabled = true; return; }
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const p = f.pin.value.replace(/\D/g, ""), n = f.name.value.trim();
      if (p.length !== 6) { say("Please type the 6-digit game PIN.", true); f.pin.focus(); return; }
      if (!n) { say("Please type your name.", true); f.name.focus(); return; }
      btn.disabled = true; say("Joining…");
      try {
        me = await rpc("quiz_join", { p_pin: p, p_name: n });
        store.set(me);
        key = "";
        poll();
      } catch (err) { btn.disabled = false; say(err.message, true); }
    });
  }

  /* ---------- the game ---------- */
  const left = () => (st && st.left != null ? Math.max(0, st.left - (performance.now() - st.at) / 1000) : 0);

  async function poll() {
    clearTimeout(pollT);
    if (!me) return showJoin("");
    try {
      const s = await rpc("quiz_play_state", { p_token: me.token });
      s.at = performance.now();
      st = s;
      const k = `${s.status}:${s.index}:${s.answered ? 1 : 0}`;
      if (k !== key) { key = k; draw(); } else update();
    } catch (err) {
      if (/not found/i.test(err.message)) { store.del(); me = null; return showJoin("That game has ended. Join a new one with its PIN."); }
      const out = root.querySelector(".play-status"); if (out) { out.className = "play-status is-bad"; out.textContent = "Reconnecting…"; }
    }
    if (st && (st.status === "finished" || st.status === "removed")) return;
    pollT = setTimeout(poll, st && st.status === "question" ? 800 : 1500);
  }

  const meta = () => `<div class="play-meta"><span>${esc(me.name)}</span><span>${st.index >= 0 ? `Question ${st.index + 1} of ${st.total}` : esc(st.title)}</span></div>`;
  const score = () => `<div class="play-score"><div><strong>${st.score}</strong><span>Points</span></div><div><strong>${ordinal(st.rank)}</strong><span>Place</span></div></div>`;

  function draw() {
    clearInterval(tickT);
    const s = st;
    if (s.status === "removed") {
      store.del(); me = null;
      root.innerHTML = `<h2>You left the game</h2><p>Your teacher removed you from this game. Ask your teacher if this was a mistake.</p><button class="btn" type="button" data-again>Join again</button>`;
    } else if (s.status === "lobby") {
      root.innerHTML = `${meta()}<h2>You're in, ${esc(me.name)}!</h2><p><span class="play-wait" aria-hidden="true"></span>Look at the class screen. The quiz starts soon.</p><p class="play-note" data-players></p><p class="play-status" role="status"></p>`;
    } else if (s.status === "question" && !s.answered) {
      root.innerHTML = `
        ${meta()}
        <div class="play-bar"><i data-bar></i></div>
        <p class="play-q">${esc(s.question.q)}</p>
        <ul class="play-answers">${s.question.a.map((t, j) => `<li class="lq-c${j}"><button type="button" data-pick="${j}"><b aria-hidden="true">${LETTERS[j]}</b><span>${esc(t)}</span></button></li>`).join("")}</ul>
        <p class="play-status" role="status"></p>`;
      root.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => answer(Number(b.dataset.pick), b)));
      tickT = setInterval(tick, 200);
    } else if (s.status === "question") {
      root.innerHTML = `${meta()}<div class="play-big"><div class="play-big__icon" aria-hidden="true">${LETTERS[s.choice] || "?"}</div><h2>Answer sent</h2><p><span class="play-wait" aria-hidden="true"></span>Waiting for the others…</p></div><p class="play-status" role="status"></p>`;
    } else if (s.status === "reveal") {
      const right = s.answered && s.right;
      const correct = s.question && s.question.a[s.correct];
      root.innerHTML = `
        ${meta()}
        <div class="play-big ${right ? "is-right" : "is-wrong"}">
          <div class="play-big__icon" aria-hidden="true">${right ? "✓" : "✕"}</div>
          <h2>${right ? `Correct! +${s.points}` : s.answered ? "Not this time" : "Time's up"}</h2>
          ${right ? "" : `<p>The answer was <strong>${esc(LETTERS[s.correct])}: ${esc(correct)}</strong></p>`}
          ${score()}
        </div>
        <p class="play-status" role="status"></p>`;
    } else if (s.status === "finished") {
      store.del();
      root.innerHTML = `
        <h2>Quiz finished!</h2>
        <p>${esc(s.title)}. Well done, ${esc(me.name)}.</p>
        <div class="play-big">${score()}</div>
        ${(s.top || []).length ? `<h3 class="play-h">Top players</h3><ol class="play-top">${s.top.map((p, i) => `<li><b>${i + 1}</b><span>${esc(p.name)}</span><strong>${p.score}</strong></li>`).join("")}</ol>` : ""}
        <button class="btn" type="button" data-again style="margin-top:1.4rem">Join another game</button>`;
      me = null;
    }
    const again = root.querySelector("[data-again]");
    if (again) again.addEventListener("click", () => { key = ""; showJoin(""); });
    update();
  }

  function update() {
    const p = root.querySelector("[data-players]");
    if (p && st) p.textContent = `${st.players} ${st.players === 1 ? "player" : "players"} in the game`;
    tick();
  }

  function tick() {
    if (!st || st.status !== "question") return;
    const b = root.querySelector("[data-bar]");
    if (b) b.style.width = `${(left() / st.seconds) * 100}%`;
  }

  async function answer(choice, btn) {
    if (sending) return;
    sending = true;
    const list = root.querySelector(".play-answers");
    list.classList.add("is-locked");
    btn.classList.add("is-picked");
    list.querySelectorAll("button").forEach((b) => { b.disabled = true; });
    try {
      await rpc("quiz_play_answer", { p_token: me.token, p_index: st.index, p_choice: choice });
    } catch (err) {
      const out = root.querySelector(".play-status");
      if (out) { out.className = "play-status is-bad"; out.textContent = err.message; }
    }
    sending = false;
    poll();
  }

  if (!CFG) return showJoin("");
  if (me && me.token) poll(); else showJoin("");
})();
