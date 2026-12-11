/* =========================================================
   YORK ENGLISH — York Quiz Live (the live class quiz): the students' page (play.html)

   Students type the game PIN from the teacher's screen, their name,
   and pick an avatar (js/quiz-avatars.js: real animals, a colour and
   an extra). Then they answer
   each question on their phone. No account is needed: joining gives
   a secret player token (kept in this browser, so a reload keeps the
   player in the game). Every call goes to the quiz_join / quiz_play_*
   functions in supabase/live-quiz.sql.
   The teacher's side is js/live-quiz.js. Styles: css/live-quiz.css.
   ========================================================= */
(function () {
  "use strict";
  const root = document.getElementById("play");
  if (!root) return;

  const SITE = window.YORK_SITE || {};
  const pick = (c) => (c && c.url && c.key ? c : null);
  const CFG = pick(SITE.teacherPortal) || pick(SITE.reviewsDb);
  const AV = window.YorkPals;
  const LETTERS = ["A", "B", "C", "D"];
  const KEY = "york-play", AV_KEY = "york-play-pal";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const load = (k) => { try { return JSON.parse(localStorage.getItem(k)) || null; } catch (e) { return null; } };
  const keep = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
  const ordinal = (n) => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  const rand = (list) => list[Math.floor(Math.random() * list.length)];
  const avatar = (a, size, label) => (AV ? AV.draw(a || {}, { size, label: label || "Avatar" }) : "");

  /* Confetti pieces (CSS animation) for right answers and the end. */
  const confetti = (n) => `<div class="play-confetti" aria-hidden="true">${Array.from({ length: n }, (_, i) =>
    `<i style="--x:${Math.round(Math.random() * 100)}%;--d:${(Math.random() * 0.6).toFixed(2)}s;--r:${Math.round(Math.random() * 360)}deg;--c:${["#FF4D5E", "#3A86FF", "#06D6A0", "#FFC233", "#9B5DE5", "#F15BB5"][i % 6]}"></i>`).join("")}</div>`;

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

  let me = load(KEY);         // { token, name, title, avatar }
  let st = null, key = "", pollT = 0, tickT = 0, sending = false;

  /* ---------- avatar choice ---------- */
  const firstAvatar = () => { const a = load(AV_KEY); return a && a.animal ? a : AV ? AV.random() : {}; };

  /* ---------- join ---------- */
  function showJoin(message) {
    clearTimeout(pollT); clearInterval(tickT);
    root.className = "play-card";
    const pin = (new URLSearchParams(location.search).get("pin") || "").replace(/\D/g, "").slice(0, 6);
    let av = firstAvatar();
    const lastName = (load(AV_KEY + "-name") || "").slice(0, 20);
    root.innerHTML = `
      <h1>Join York Quiz Live</h1>
      <p>Type the game PIN from the class screen, your name, and pick your avatar.</p>
      <form novalidate>
        <div class="field">
          <label for="play-pin">Game PIN</label>
          <input class="play-pin" id="play-pin" name="pin" type="text" inputmode="numeric" autocomplete="off" maxlength="7" value="${esc(pin)}" required>
        </div>
        <div class="field">
          <label for="play-name">Your name</label>
          <input id="play-name" name="name" type="text" autocomplete="given-name" maxlength="20" value="${esc(lastName)}" required>
        </div>
        ${AV ? `
        <fieldset class="play-av">
          <legend>Your avatar</legend>
          <div class="play-av__top">
            <div class="play-av__preview" data-av-preview></div>
            <button type="button" class="play-chip" data-av-mix>Mix it up</button>
          </div>
          <p class="play-av__label">Animal</p>
          <div class="play-av__grid" role="group" aria-label="Animal">
            ${AV.ANIMALS.map((c) => `<button type="button" data-av-animal="${c.id}" aria-label="${esc(c.label)}" title="${esc(c.label)}">${avatar({ animal: c.id, bg: "sky" }, 52, c.label)}</button>`).join("")}
          </div>
          <p class="play-av__label">Colour</p>
          <div class="play-av__colours" role="group" aria-label="Colour">
            ${AV.COLOURS.map((c) => `<button type="button" data-av-bg="${c.id}" aria-label="${esc(c.label)}" title="${esc(c.label)}" style="--sw:${c.c}"></button>`).join("")}
          </div>
          <p class="play-av__label">Extra</p>
          <div class="play-av__extras" role="group" aria-label="Extra">
            ${AV.EXTRAS.map((c) => `<button type="button" data-av-extra="${c.id}">${esc(c.label)}</button>`).join("")}
          </div>
        </fieldset>` : ""}
        <p class="play-status${message ? " is-bad" : ""}" role="status">${esc(message || "")}</p>
        <button class="btn" type="submit">Join the game</button>
      </form>
      <p class="play-note">Use your real first name so your teacher knows who you are.</p>`;
    const f = root.querySelector("form"), out = f.querySelector(".play-status"), btn = f.querySelector("button[type=submit]");
    const say = (msg, bad) => { out.className = "play-status" + (bad ? " is-bad" : ""); out.textContent = msg; };
    const showAv = () => {
      const p = root.querySelector("[data-av-preview]");
      if (p) p.innerHTML = avatar(av, 96, "Your avatar");
      [["animal", "avAnimal"], ["bg", "avBg"], ["extra", "avExtra"]].forEach(([k, d]) =>
        root.querySelectorAll(`[data-av-${k}]`).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset[d] === (av[k] || "none")))));
    };
    showAv();
    [["animal", "avAnimal"], ["bg", "avBg"], ["extra", "avExtra"]].forEach(([k, d]) =>
      root.querySelectorAll(`[data-av-${k}]`).forEach((b) => b.addEventListener("click", () => { av = Object.assign({}, av, { [k]: b.dataset[d] }); showAv(); })));
    const mix = root.querySelector("[data-av-mix]"); if (mix) mix.addEventListener("click", () => { av = AV.random(); showAv(); });
    (pin.length === 6 ? f.name : f.pin).focus();
    if (!CFG) { say("York Quiz Live isn't set up yet.", true); btn.disabled = true; return; }
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const p = f.pin.value.replace(/\D/g, ""), n = f.name.value.trim();
      if (p.length !== 6) { say("Please type the 6-digit game PIN.", true); f.pin.focus(); return; }
      if (!n) { say("Please type your name.", true); f.name.focus(); return; }
      btn.disabled = true; say("Joining…");
      try {
        me = await rpc("quiz_join", { p_pin: p, p_name: n, p_avatar: av });
        if (!me.avatar) me.avatar = av;
        keep(KEY, me); keep(AV_KEY, av); keep(AV_KEY + "-name", n);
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
      if (/not found/i.test(err.message)) { keep(KEY, null); me = null; return showJoin("That game has ended. Join a new one with its PIN."); }
      const out = root.querySelector(".play-status"); if (out) { out.className = "play-status is-bad"; out.textContent = "Reconnecting…"; }
    }
    if (st && (st.status === "finished" || st.status === "removed")) return;
    pollT = setTimeout(poll, st && st.status === "question" ? 800 : 1500);
  }

  const myAv = () => (st && st.avatar && Object.keys(st.avatar).length ? st.avatar : me && me.avatar);
  const head = () => `
    <div class="play-head">
      <span class="play-head__av">${avatar(myAv(), 44, me.name)}</span>
      <span class="play-head__name">${esc(me.name)}</span>
      <span class="play-head__score"><b data-score>${st.score}</b> pts</span>
    </div>
    ${st.index >= 0 && st.status !== "finished" ? `<p class="play-qnum">Question ${st.index + 1} of ${st.total}</p>` : ""}`;
  const score = () => `<div class="play-score"><div><strong>${st.score}</strong><span>Points</span></div><div><strong>${ordinal(st.rank)}</strong><span>Place</span></div></div>`;

  function draw() {
    clearInterval(tickT);
    const s = st;
    root.className = "play-card";
    if (s.status === "removed") {
      keep(KEY, null); me = null;
      root.innerHTML = `<h2>You left the game</h2><p>Your teacher removed you from this game. Ask your teacher if this was a mistake.</p><button class="btn" type="button" data-again>Join again</button>`;
    } else if (s.status === "lobby") {
      root.classList.add("is-lobby");
      root.innerHTML = `${head()}
        <div class="play-big">
          <div class="play-big__av play-bounce">${avatar(myAv(), 120, me.name)}</div>
          <h2>You're in, ${esc(me.name)}!</h2>
          <p>Look at the class screen. Can you see your avatar? The quiz starts soon.</p>
          <p class="play-dots" aria-hidden="true"><i></i><i></i><i></i></p>
          <p class="play-note" data-players></p>
        </div>
        <p class="play-status" role="status"></p>`;
    } else if (s.status === "question" && !s.answered) {
      root.classList.add("is-question");
      root.innerHTML = `${head()}
        <div class="play-timer"><i data-bar></i><span data-secs></span></div>
        <p class="play-q">${esc(s.question.q)}</p>
        <ul class="play-answers">${s.question.a.map((t, j) => `<li class="lq-c${j}"><button type="button" data-pick="${j}"><b aria-hidden="true">${LETTERS[j]}</b><span>${esc(t)}</span></button></li>`).join("")}</ul>
        <p class="play-status" role="status"></p>`;
      root.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => answer(Number(b.dataset.pick), b)));
      tickT = setInterval(tick, 200);
    } else if (s.status === "question") {
      root.innerHTML = `${head()}
        <div class="play-big">
          <div class="play-big__badge lq-c${s.choice}">${LETTERS[s.choice] || "?"}</div>
          <h2>Answer locked in!</h2>
          <p>Waiting for the others…</p>
          <p class="play-dots" aria-hidden="true"><i></i><i></i><i></i></p>
        </div>
        <p class="play-status" role="status"></p>`;
    } else if (s.status === "reveal") {
      const right = s.answered && s.right;
      const correct = s.question && s.question.a[s.correct];
      root.classList.add(right ? "is-right" : "is-wrong");
      root.innerHTML = `${right ? confetti(26) : ""}${head()}
        <div class="play-big">
          <div class="play-big__av ${right ? "play-bounce" : "play-shake"}">${avatar(myAv(), 110, me.name)}</div>
          <h2>${right ? "Correct!" : s.answered ? "Not this time" : "Time's up!"}</h2>
          ${right ? `<p class="play-points">+${s.points}</p>` : `<p>The answer was <strong>${esc(LETTERS[s.correct])}: ${esc(correct)}</strong></p>`}
          ${score()}
        </div>
        <p class="play-status" role="status"></p>`;
    } else if (s.status === "finished") {
      keep(KEY, null);
      const top = s.top || [];
      const pod = (i, cls) => (top[i] ? `<li class="play-pod ${cls}">${avatar(top[i].avatar, 64, top[i].name)}<span>${esc(top[i].name)}</span><b>${i + 1}</b></li>` : "");
      root.classList.add("is-end");
      root.innerHTML = `${s.rank <= 3 ? confetti(36) : ""}
        <h2>Quiz finished!</h2>
        <p>${esc(s.title)}. Well done, ${esc(me.name)}!</p>
        ${top.length ? `<ol class="play-podium">${pod(1, "is-2")}${pod(0, "is-1")}${pod(2, "is-3")}</ol>` : ""}
        <div class="play-big">${score()}</div>
        <button class="btn" type="button" data-again>Join another game</button>`;
      me = null;
    }
    const again = root.querySelector("[data-again]");
    if (again) again.addEventListener("click", () => { key = ""; showJoin(""); });
    update();
    // each new screen starts at the top of the card (the join form is long)
    if (root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: "start" });
  }

  function update() {
    const p = root.querySelector("[data-players]");
    if (p && st) p.textContent = `${st.players} ${st.players === 1 ? "player" : "players"} in the game`;
    const sc = root.querySelector("[data-score]"); if (sc && st) sc.textContent = st.score;
    tick();
  }

  function tick() {
    if (!st || st.status !== "question") return;
    const l = left();
    const b = root.querySelector("[data-bar]");
    if (b) { b.style.width = `${(l / st.seconds) * 100}%`; b.parentElement.classList.toggle("is-low", l <= 5); }
    const n = root.querySelector("[data-secs]"); if (n) n.textContent = Math.ceil(l);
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
