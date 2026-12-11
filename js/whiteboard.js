/* =========================================================
   YORK ENGLISH — York Whiteboard (whiteboard.html)

   A simple class whiteboard: pen, highlighter, eraser, line,
   rectangle, circle and text; seven colours and three sizes;
   undo / redo, plain / lined / grid paper, save as a PNG picture
   and full screen. Works with a mouse, a finger or a pen.

   Two ways to use it:
   - My own board: kept only in this browser (localStorage
     "york-whiteboard"); nothing is sent anywhere.
   - Draw together: a teacher starts a shared board in the teacher
     portal (js/whiteboard-host.js) and gets a 6-digit code. Students
     press "Draw together" and type the code (or open
     whiteboard?code=123456). Every finished mark is sent to the
     database (supabase/whiteboard.sql) and everyone's screen asks for
     new marks about once a second. The teacher can lock the board
     (view only), clear it for everyone and end it.
     A shared board is a fixed 1600 × 900 area scaled to fit each
     screen, so a phone and the class screen show the same picture.

   Three stacked canvases: background (paper), ink (finished marks)
   and live (the mark being drawn now). Every mark is kept as data,
   so undo/redo just redraws the ink canvas.
   ========================================================= */
(function () {
  "use strict";
  const root = document.querySelector("[data-whiteboard]");
  if (!root) return;

  const KEY = "york-whiteboard", ROOMS = "york-wb-rooms";
  const SITE = window.YORK_SITE || {};
  const pick = (c) => (c && c.url && c.key ? c : null);
  const CFG = pick(SITE.teacherPortal);
  const VW = 1600, VH = 900;                    // shared board size (virtual units)

  const board = root.querySelector(".wb-board");
  const bgC = root.querySelector("[data-bg]"), inkC = root.querySelector("[data-ink]"), liveC = root.querySelector("[data-live]");
  const bg = bgC.getContext("2d"), ink = inkC.getContext("2d"), live = liveC.getContext("2d");
  const hint = root.querySelector("[data-hint]");
  const pill = root.querySelector("[data-room]"), panel = root.querySelector("[data-panel]"), noteEl = root.querySelector("[data-note]");
  const fmtPin = (p) => `${p.slice(0, 3)} ${p.slice(3)}`;
  const HINT_SOLO = "Draw with your mouse, finger or pen. Your board is kept in this browser.";
  const HINT_ROOM = "This board is shared. Everyone with the code sees what you draw.";

  const SIZES = {
    pen: [3, 6, 12], hl: [14, 24, 38], eraser: [16, 34, 64],
    line: [3, 6, 12], rect: [3, 6, 12], ellipse: [3, 6, 12], text: [22, 34, 54],
  };
  const BGS = ["plain", "lines", "grid"];

  const state = { tool: "pen", colour: "#1B1F2A", size: 1, bg: "plain" };
  let solo = [], items = [], undone = [], cur = null, W = 0, H = 0, dpr = 1, textBox = null;
  let k = 1, ox = 0, oy = 0;                    // board → screen: x * k + ox
  let room = null;                              // the shared board, when joined

  /* ---------- saving in this browser ---------- */
  let saveT = 0;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify({ v: 1, state, items: solo })); }
      catch (e) { /* storage full or private mode: the board still works */ }
    }, 300);
  }
  (function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "null");
      if (d && Array.isArray(d.items)) solo = d.items;
      if (d && d.state) Object.assign(state, d.state);
    } catch (e) { /* ignore a broken save */ }
    if (!SIZES[state.tool]) state.tool = "pen";
    if (!BGS.includes(state.bg)) state.bg = "plain";
    if (![0, 1, 2].includes(state.size)) state.size = 1;
    items = solo;
  })();
  const rooms = () => { try { return JSON.parse(localStorage.getItem(ROOMS) || "{}") || {}; } catch (e) { return {}; } };
  function keepRoom(pin, v) {
    const all = rooms();
    Object.keys(all).forEach((p) => { if (!all[p] || Date.now() - (all[p].at || 0) > 864e5) delete all[p]; });
    if (v) all[pin] = v; else delete all[pin];
    try { localStorage.setItem(ROOMS, JSON.stringify(all)); } catch (e) { /* private mode */ }
  }

  /* ---------- sizing (sharp on high-density screens) ---------- */
  const setT = (ctx) => ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * ox, dpr * oy);
  function wipe(ctx) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); }
  function fit() {
    const r = board.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    if (room) { k = Math.min(W / VW, H / VH); ox = (W - VW * k) / 2; oy = (H - VH * k) / 2; }
    else { k = 1; ox = 0; oy = 0; }
    [bgC, inkC, liveC].forEach((c) => { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); c.style.width = W + "px"; c.style.height = H + "px"; });
    [ink, live].forEach((x) => { setT(x); if (room) { x.beginPath(); x.rect(0, 0, VW, VH); x.clip(); } });
    drawBg(); redraw();
  }

  function drawBg() {
    bg.setTransform(dpr, 0, 0, dpr, 0, 0);
    bg.fillStyle = room ? "#C9D3E3" : "#fff"; bg.fillRect(0, 0, W, H);
    setT(bg);
    const bw = room ? VW : W, bh = room ? VH : H;
    bg.fillStyle = "#fff"; bg.fillRect(0, 0, bw, bh);
    bg.lineWidth = 1 / k;
    const hline = (y) => { bg.beginPath(); bg.moveTo(0, y); bg.lineTo(bw, y); bg.stroke(); };
    const vline = (x) => { bg.beginPath(); bg.moveTo(x, 0); bg.lineTo(x, bh); bg.stroke(); };
    if (state.bg === "lines") {
      bg.strokeStyle = "#D6E2F5"; for (let y = 64; y < bh; y += 40) hline(y + .5);
      bg.strokeStyle = "#FFB3BB"; vline(72.5);
    } else if (state.bg === "grid") {
      bg.strokeStyle = "#E3E9F1";
      for (let x = 32; x < bw; x += 32) vline(x + .5);
      for (let y = 32; y < bh; y += 32) hline(y + .5);
    }
  }

  /* ---------- drawing one mark ---------- */
  function strokePath(ctx, p) {
    ctx.beginPath();
    if (p.length <= 2) { ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + .01, p[1]); return ctx.stroke(); }
    ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length - 2; i += 2) {
      const mx = (p[i] + p[i + 2]) / 2, my = (p[i + 1] + p[i + 3]) / 2;
      ctx.quadraticCurveTo(p[i], p[i + 1], mx, my);
    }
    ctx.lineTo(p[p.length - 2], p[p.length - 1]);
    ctx.stroke();
  }

  function drawItem(ctx, it) {
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = ctx.fillStyle = it.c || "#1B1F2A";
    ctx.lineWidth = it.w;
    if (it.t === "clear") { ctx.clearRect(-5000, -5000, 20000, 20000); }
    else if (it.t === "pen") strokePath(ctx, it.p);
    else if (it.t === "hl") { ctx.globalAlpha = .35; ctx.lineCap = "butt"; strokePath(ctx, it.p); }
    else if (it.t === "eraser") { ctx.globalCompositeOperation = "destination-out"; ctx.strokeStyle = "#000"; strokePath(ctx, it.p); }
    else if (it.t === "line") { ctx.beginPath(); ctx.moveTo(it.p[0], it.p[1]); ctx.lineTo(it.p[2], it.p[3]); ctx.stroke(); }
    else if (it.t === "rect") {
      const x = Math.min(it.p[0], it.p[2]), y = Math.min(it.p[1], it.p[3]), w = Math.abs(it.p[2] - it.p[0]), h = Math.abs(it.p[3] - it.p[1]);
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, 6); else ctx.rect(x, y, w, h);
      ctx.stroke();
    } else if (it.t === "ellipse") {
      const cx = (it.p[0] + it.p[2]) / 2, cy = (it.p[1] + it.p[3]) / 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, Math.abs(it.p[2] - it.p[0]) / 2 || .5, Math.abs(it.p[3] - it.p[1]) / 2 || .5, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (it.t === "text") {
      ctx.font = `700 ${it.w}px Inter, Montserrat, system-ui, sans-serif`;
      ctx.textBaseline = "top";
      String(it.s).split("\n").forEach((line, i) => ctx.fillText(line, it.p[0], it.p[1] + i * it.w * 1.25));
    }
    ctx.restore();
  }

  function redraw() {
    wipe(ink);
    items.forEach((it) => drawItem(ink, it));
    wipe(live);
    if (cur) paintLive();
    showHint();
  }
  function showHint() {
    if (!hint) return;
    hint.textContent = !room ? HINT_SOLO : room.status !== "live" ? "This board has ended." : canDraw() ? HINT_ROOM : "The teacher has locked the board. You can watch.";
    const last = items[items.length - 1];
    hint.hidden = !!last && last.t !== "clear";
  }

  function commit(it) {
    if (room) return send(it, true);
    solo.push(it); undone = [];
    drawItem(ink, it);
    wipe(live);
    showHint(); syncButtons(); save();
  }

  /* ---------- pointer input ---------- */
  const at = (e) => {
    const r = liveC.getBoundingClientRect();
    return [Math.round((e.clientX - r.left - ox) / k * 10) / 10, Math.round((e.clientY - r.top - oy) / k * 10) / 10];
  };
  const width = () => SIZES[state.tool][state.size];
  const canDraw = () => !room || (room.status === "live" && (room.host || !room.locked));

  liveC.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (textBox) { finishText(); return; }
    closePanel();
    if (!canDraw()) { note(room.status === "live" ? "The teacher has locked the board. You can watch." : "This board has ended."); return; }
    const [x, y] = at(e);
    if (state.tool === "text") { e.preventDefault(); return startText(x, y); }
    try { liveC.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    cur = { t: state.tool, c: state.colour, w: width(), p: [x, y], id: e.pointerId };
    if (cur.t === "line" || cur.t === "rect" || cur.t === "ellipse") cur.p.push(x, y);
    paintLive();
    e.preventDefault();
  });

  liveC.addEventListener("pointermove", (e) => {
    if (!cur || e.pointerId !== cur.id) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    if (cur.t === "pen" || cur.t === "hl" || cur.t === "eraser") {
      (evs.length ? evs : [e]).forEach((ev) => {
        const [x, y] = at(ev), n = cur.p.length;
        if (Math.abs(x - cur.p[n - 2]) + Math.abs(y - cur.p[n - 1]) < 1 / k) return;
        if (n >= 7900) return;                  // one mark can't be endless
        if (cur.t === "eraser") eraseSegment(cur.p[n - 2], cur.p[n - 1], x, y);
        cur.p.push(x, y);
      });
    } else {
      const [x, y] = at(e);
      cur.p[2] = x; cur.p[3] = y;
      if (e.shiftKey && cur.t !== "line") { const d = Math.max(Math.abs(x - cur.p[0]), Math.abs(y - cur.p[1])); cur.p[2] = cur.p[0] + Math.sign(x - cur.p[0]) * d; cur.p[3] = cur.p[1] + Math.sign(y - cur.p[1]) * d; }
    }
    paintLive();
  });

  function end(e) {
    if (!cur || e.pointerId !== cur.id) return;
    const it = cur; cur = null; delete it.id;
    if ((it.t === "line" || it.t === "rect" || it.t === "ellipse") && Math.abs(it.p[2] - it.p[0]) + Math.abs(it.p[3] - it.p[1]) < 3) {
      wipe(live); if (room && room.dirty) roomRedraw(); return;
    }
    commit(it);
  }
  liveC.addEventListener("pointerup", end);
  liveC.addEventListener("pointercancel", end);

  /* The eraser works straight on the ink canvas while dragging. */
  function eraseSegment(x1, y1, x2, y2) {
    ink.save(); ink.globalCompositeOperation = "destination-out"; ink.lineCap = "round"; ink.lineWidth = cur.w;
    ink.beginPath(); ink.moveTo(x1, y1); ink.lineTo(x2, y2); ink.stroke(); ink.restore();
  }

  function paintLive() {
    wipe(live);
    if (!cur) return;
    if (cur.t === "eraser") {
      const n = cur.p.length;
      if (n === 2) eraseSegment(cur.p[0], cur.p[1], cur.p[0] + .01, cur.p[1]);
      live.save(); live.strokeStyle = "#8A94A6"; live.lineWidth = 1.5 / k; live.setLineDash([4 / k, 4 / k]);
      live.beginPath(); live.arc(cur.p[n - 2], cur.p[n - 1], cur.w / 2, 0, Math.PI * 2); live.stroke(); live.restore();
      return;
    }
    drawItem(live, cur);
  }

  /* ---------- text ---------- */
  function startText(x, y) {
    const size = width();
    textBox = document.createElement("textarea");
    textBox.className = "wb-text";
    textBox.rows = 1;
    textBox.maxLength = 500;
    textBox.setAttribute("aria-label", "Type on the board. Press Enter to finish, Shift+Enter for a new line.");
    Object.assign(textBox.style, { left: (ox + x * k) + "px", top: (oy + y * k) + "px", fontSize: (size * k) + "px", color: state.colour });
    textBox.dataset.x = x; textBox.dataset.y = y; textBox.dataset.size = size; textBox.dataset.c = state.colour;
    board.appendChild(textBox);
    const grow = () => { textBox.style.height = "auto"; textBox.style.height = textBox.scrollHeight + "px"; textBox.style.width = "auto"; textBox.style.width = Math.max(120, textBox.scrollWidth + 8) + "px"; };
    textBox.addEventListener("input", grow);
    textBox.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); finishText(); }
      else if (e.key === "Escape") { e.preventDefault(); textBox.value = ""; finishText(); }
    });
    textBox.addEventListener("blur", () => setTimeout(finishText, 0));
    grow();
    setTimeout(() => textBox && textBox.focus(), 0);
  }
  function finishText() {
    if (!textBox) return;
    const t = textBox; textBox = null;
    const s = t.value.replace(/\s+$/, "");
    t.remove();
    if (s) commit({ t: "text", c: t.dataset.c, w: Number(t.dataset.size), p: [Number(t.dataset.x) + 2 / k, Number(t.dataset.y) + 3 / k], s: s.slice(0, 500) });
  }

  /* =========================================================
     Draw together (shared board)
     ========================================================= */
  async function rpc(name, args) {
    if (!CFG) throw new Error("Shared boards aren't set up yet.");
    let r;
    try {
      r = await fetch(`${CFG.url.replace(/\/$/, "")}/rest/v1/rpc/${name}`, {
        method: "POST",
        headers: { apikey: CFG.key, "Content-Type": "application/json" },
        body: JSON.stringify(args || {}),
      });
    } catch (e) { const err = new Error("No connection. Check your internet."); err.offline = true; throw err; }
    const d = await r.json().catch(() => null);
    if (!r.ok) {
      const msg = (d && (d.message || d.hint)) || "";
      if (/wb_|schema cache|does not exist|PGRST20/i.test(msg)) throw new Error("Shared boards need a one-time database update. Please ask the school admin.");
      throw new Error(msg || "Something went wrong. Please try again.");
    }
    return d;
  }

  const deadSet = () => new Set(room.srv.filter((x) => x.i.t === "del").map((x) => x.i.ref));
  function roomItems() {
    const dead = deadSet();
    return room.srv.filter((x) => x.i.t !== "del" && !dead.has(x.id)).map((x) => x.i).concat(room.pending.map((p) => p.i));
  }
  function roomRedraw() {
    if (!room) return;
    if (cur) { room.dirty = true; return; }      // wait until the mark being drawn is finished
    room.dirty = false;
    items = roomItems();
    redraw(); syncButtons();
  }
  function addSrv(list) {
    list.forEach((x) => {
      if (room.ids.has(x.id)) return;
      room.ids.add(x.id);
      const last = room.srv[room.srv.length - 1];
      room.srv.push(x);
      if (last && last.id > x.id) room.srv.sort((a, b) => a.id - b.id);
    });
  }

  async function send(it, fresh) {
    const r0 = room, p = { i: it };
    if (fresh) r0.redo = [];
    r0.pending.push(p); r0.active = Date.now();
    roomRedraw();
    try {
      const r = await rpc("wb_add", { p_token: r0.token, p_item: it });
      if (room === r0) addSrv([{ id: r.id, i: it, m: true }]);
    } catch (e) {
      if (room === r0) { note(e.message); if (/locked|ended/i.test(e.message)) poll(); }
    } finally {
      r0.pending = r0.pending.filter((x) => x !== p);
      roomRedraw();
    }
  }
  function myMarks() {
    const dead = deadSet();
    return room.srv.filter((x) => x.m && x.i.t !== "del" && !dead.has(x.id));
  }
  function roomUndo() {
    const last = myMarks().pop();
    if (!last || !canDraw()) return;
    room.redo.push(last.i);
    send({ t: "del", ref: last.id }, false);
  }
  function roomRedo() {
    const it = room.redo.pop();
    if (it && canDraw()) send(it, false);
  }

  async function poll() {
    if (!room || room.busy) return;
    const r0 = room;
    clearTimeout(r0.t);
    r0.busy = true;
    try {
      let more = true, got = false;
      while (more && room === r0) {
        const s = await rpc("wb_state", { p_token: r0.token, p_after: r0.last });
        if (room !== r0) return;
        const changed = r0.locked !== s.locked || r0.status !== s.status || r0.people !== s.people || r0.host !== s.host;
        Object.assign(r0, { status: s.status, locked: s.locked, people: s.people, host: s.host });
        if (changed) { renderRoom(); syncButtons(); showHint(); }
        if (s.items.length) { addSrv(s.items); r0.last = s.items[s.items.length - 1].id; got = true; }
        more = s.more;
      }
      if (got) { r0.active = Date.now(); roomRedraw(); }
      r0.fails = 0;
    } catch (e) {
      if (room !== r0) return;
      if (/not found/i.test(e.message)) { r0.busy = false; return leave("This board has ended."); }
      r0.fails = (r0.fails || 0) + 1;
      if (r0.fails === 3) note(e.message);
    } finally { r0.busy = false; }
    if (room !== r0 || r0.status !== "live") return;
    const quick = Date.now() - r0.active < 15000;
    r0.t = setTimeout(poll, document.hidden ? 5000 : r0.fails ? 4000 : quick ? 700 : 1500);
  }
  document.addEventListener("visibilitychange", () => { if (room && !document.hidden) poll(); });

  async function enter(pinIn) {
    const pin = String(pinIn || "").replace(/\D/g, "");
    if (pin.length !== 6) throw new Error("The code has 6 numbers.");
    const saved = rooms()[pin];
    let token = null, host = false;
    if (saved && saved.token) {
      try {
        const s = await rpc("wb_state", { p_token: saved.token, p_after: 1e15 });
        if (s.status === "live" || s.host) { token = saved.token; host = s.host; }
      } catch (e) { if (e.offline) throw e; }
    }
    if (!token) { const j = await rpc("wb_join", { p_pin: pin }); token = j.token; }
    keepRoom(pin, { token, host, at: Date.now() });
    if (textBox) finishText();
    if (room) clearTimeout(room.t);
    cur = null; undone = []; items = [];
    room = { pin, token, host, status: "live", locked: false, people: 1, last: 0, srv: [], ids: new Set(), pending: [], redo: [], active: Date.now() };
    root.classList.add("is-shared");
    try { history.replaceState(null, "", `${location.pathname}?code=${pin}`); } catch (e) { /* file:// */ }
    fit(); renderRoom(); syncButtons();
    await poll();
    return room;
  }

  function leave(msg) {
    if (room) clearTimeout(room.t);
    if (textBox) { textBox.value = ""; finishText(); }
    room = null; cur = null; undone = [];
    root.classList.remove("is-shared");
    try { history.replaceState(null, "", location.pathname); } catch (e) { /* file:// */ }
    items = solo;
    fit(); renderRoom(); syncButtons();
    if (!panel.hidden) renderPanel();
    if (msg) note(msg);
  }

  /* ---------- status pill, note and the "Draw together" panel ---------- */
  function renderRoom() {
    root.classList.toggle("is-host", !!(room && room.host));
    if (!room) { pill.hidden = true; return; }
    pill.hidden = false;
    const people = `${room.people} ${room.people === 1 ? "person" : "people"}`;
    const tag = room.status !== "live" ? '<em class="wb-tag wb-tag--end">Ended</em>' : room.locked ? '<em class="wb-tag">View only</em>' : "";
    pill.innerHTML = `<span class="wb-room__k">Code</span> <strong class="wb-room__code">${fmtPin(room.pin)}</strong> <span class="wb-room__n">· ${people}</span> ${tag}`;
    pill.setAttribute("aria-label", `Shared board, code ${room.pin}, ${people}${room.locked ? ", view only" : ""}. Open the board settings.`);
    if (!panel.hidden) renderPanel();
  }

  let noteT = 0;
  function note(msg) {
    noteEl.textContent = msg; noteEl.hidden = false;
    clearTimeout(noteT); noteT = setTimeout(() => { noteEl.hidden = true; }, 3800);
  }

  /* ---------- teachers: start a board right here ----------
     Uses the teacher portal's sign-in in this browser (localStorage
     "york-tch-session" and the device key "york-tch-device"). If the
     sign-in is missing or about to run out, the portal signs in or
     refreshes it and sends the teacher back to whiteboard?start=1. */
  const SIGN_IN = "teachers?go=whiteboard";
  function teacherSession() {
    try { const s = JSON.parse(localStorage.getItem("york-tch-session") || "null"); return s && s.access_token && s.user && s.user.id ? s : null; }
    catch (e) { return null; }
  }
  async function startBoard(cameBack) {
    const s = teacherSession();
    const fresh = s && Number(s.expires_at) - 60 > Date.now() / 1000;
    if (!fresh) {
      if (!cameBack) { location.href = SIGN_IN; return null; }
      throw new Error("Please sign in to the Teacher portal again, then come back.");
    }
    let dev = "";
    try { dev = (JSON.parse(localStorage.getItem("york-tch-device") || "{}") || {})[s.user.id] || ""; } catch (e) { /* none */ }
    const headers = { apikey: CFG.key, Authorization: `Bearer ${s.access_token}`, "Content-Type": "application/json" };
    if (dev) headers["x-york-device"] = dev;
    let r;
    try { r = await fetch(`${CFG.url.replace(/\/$/, "")}/rest/v1/rpc/wb_host_create`, { method: "POST", headers, body: "{}" }); }
    catch (e) { throw new Error("No connection. Check your internet."); }
    const d = await r.json().catch(() => null);
    if (!r.ok) {
      const msg = (d && (d.message || d.hint)) || "";
      if ((r.status === 401 || /sign in again|JWT/i.test(msg)) && !cameBack) { location.href = SIGN_IN; return null; }
      if (/wb_|schema cache|does not exist|PGRST20/i.test(msg)) throw new Error("Shared boards need a one-time database update. Please ask the school admin.");
      throw new Error(msg || "Couldn't start a board. Please try again.");
    }
    keepRoom(d.pin, { token: d.token, host: true, at: Date.now() });
    await enter(d.pin);
    openPanel();
    return d.pin;
  }

  /* The board's own link: opening it joins straight away. */
  const linkFor = (pin) => `${location.origin}${location.pathname}?code=${pin}`;
  const linkBox = (pin) => `
        <div class="wb-link">
          <input type="text" readonly value="${linkFor(pin)}" aria-label="Link to this board" data-p-link>
          <button type="button" class="btn" data-p="copy">Copy link</button>
        </div>
        ${navigator.share ? '<button type="button" class="wb-btn-sm wb-link__share" data-p="sharelink">Share the link…</button>' : ""}`;
  async function copyLink() {
    const input = panel.querySelector("[data-p-link]");
    if (!input) return;
    let ok = false;
    try { await navigator.clipboard.writeText(input.value); ok = true; }
    catch (e) {
      input.focus(); input.select();
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    }
    note(ok ? "Link copied. Paste it in your class chat." : "Select the link and copy it.");
    const b = panel.querySelector('[data-p="copy"]');
    if (ok && b) { b.textContent = "Copied ✓"; setTimeout(() => { if (b.isConnected) b.textContent = "Copy link"; }, 2000); }
  }

  function renderPanel() {
    const close = '<button type="button" class="wb-panel__x" data-p="close" aria-label="Close">×</button>';
    const ppl = room ? `${room.people} ${room.people === 1 ? "person" : "people"}` : "";
    if (!room) {
      panel.innerHTML = `${close}
        <h2 id="wb-panel-title">Draw together</h2>
        <p>Type the code from your teacher to join the class board.</p>
        <form class="wb-join" data-p-join novalidate>
          <label for="wb-code">Board code</label>
          <div><input id="wb-code" name="code" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="123 456" required>
          <button class="btn" type="submit">Join</button></div>
          <p class="wb-err" data-p-err role="alert"></p>
        </form>
        <div class="wb-teach">
          ${teacherSession() ? `<button type="button" class="btn btn--navy" data-p="start">Start a shared board</button>
          <p class="wb-small">You're signed in as a teacher. You'll get a code and a link to send your class.</p>`
          : `<p class="wb-small"><strong>Teacher?</strong> <a href="teachers?go=whiteboard">Sign in to start a shared board</a>. You'll come straight back here.</p>`}
          <p class="wb-err" data-p-terr role="alert"></p>
        </div>
        <p class="wb-small">Your own board stays saved here.</p>`;
    } else if (room.host) {
      panel.innerHTML = `${close}
        <h2 id="wb-panel-title">Your shared board</h2>
        <p class="wb-bigcode">${fmtPin(room.pin)}</p>
        <p>Send students this link. It opens the board straight away. Or they open <strong>yorkedu.study/whiteboard</strong>, press <strong>Draw together</strong> and type the code. ${ppl} here now.</p>
        ${room.status === "live" ? linkBox(room.pin) : ""}
        ${room.status === "live" ? `
        <div class="wb-panel__btns">
          <button type="button" class="btn${room.locked ? "" : " btn--navy"}" data-p="${room.locked ? "unlock" : "lock"}">${room.locked ? "Let students draw" : "Lock: view only"}</button>
          <button type="button" class="wb-btn-sm" data-p="clearall">Clear for everyone</button>
        </div>
        <p class="wb-small">${room.locked ? "Students can watch but not draw." : "Everyone with the code can draw."} To remove a student's mark, use the eraser or clear the board.</p>
        <div class="wb-panel__btns">
          <button type="button" class="wb-btn-sm wb-btn-sm--red" data-p="end">End the board</button>
          <button type="button" class="wb-btn-sm" data-p="leave">Back to my own board</button>
        </div>` : `<p>This board has ended. You can still save it as a picture.</p>
        <div class="wb-panel__btns"><button type="button" class="wb-btn-sm" data-p="leave">Back to my own board</button></div>`}`;
    } else {
      panel.innerHTML = `${close}
        <h2 id="wb-panel-title">Shared board</h2>
        <p>Code <strong>${fmtPin(room.pin)}</strong> · ${ppl} here</p>
        ${room.status === "live" && !room.locked ? `<p class="wb-small">Invite a classmate with this link:</p>${linkBox(room.pin)}` : ""}
        <p>${room.status !== "live" ? "This board has ended. You can still save it as a picture." : room.locked ? "The teacher has locked the board. You can watch." : "Everyone with the code can draw. Undo removes your own marks."}</p>
        <div class="wb-panel__btns"><button type="button" class="wb-btn-sm" data-p="leave">Back to my own board</button></div>`;
    }
  }
  function openPanel() {
    renderPanel(); panel.hidden = false;
    const f = panel.querySelector("#wb-code") || panel.querySelector("button:not(.wb-panel__x)") || panel.querySelector("button");
    if (f) f.focus();
  }
  function closePanel() { if (!panel.hidden) panel.hidden = true; }

  panel.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, err = panel.querySelector("[data-p-err]"), btn = f.querySelector("button");
    err.textContent = ""; btn.disabled = true;
    try { await enter(f.code.value); closePanel(); note("You joined the shared board."); }
    catch (ex) { err.textContent = ex.message; }
    finally { btn.disabled = false; }
  });
  panel.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-p]");
    if (!b) return;
    const a = b.dataset.p;
    if (a === "close") return closePanel();
    if (a === "copy") return copyLink();
    if (a === "start") {
      const terr = panel.querySelector("[data-p-terr]");
      b.disabled = true; b.textContent = "Starting…";
      try { await startBoard(false); }
      catch (ex) { if (terr) terr.textContent = ex.message; b.disabled = false; b.textContent = "Start a shared board"; }
      return;
    }
    if (a === "sharelink") { try { await navigator.share({ title: "York Whiteboard", text: `Join our class board. Code ${fmtPin(room.pin)}`, url: linkFor(room.pin) }); } catch (ex) { /* closed */ } return; }
    if (a === "leave") { closePanel(); return leave(); }
    if (a === "clearall") { closePanel(); return actions.clear(); }
    if (!room || !room.host) return;
    if (a === "end" && !confirm("End the shared board for everyone? Students can still save a picture of it.")) return;
    b.disabled = true;
    try { await rpc("wb_host_set", { p_token: room.token, p_action: a }); await poll(); renderRoom(); syncButtons(); }
    catch (ex) { note(ex.message); }
    finally { b.disabled = false; }
  });
  pill.addEventListener("click", openPanel);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) { closePanel(); root.querySelector('[data-act="share"]').focus(); } });

  /* ---------- toolbar ---------- */
  const $$ = (s) => Array.from(root.querySelectorAll(s));
  function syncButtons() {
    $$("[data-tool]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tool === state.tool)));
    $$("[data-colour]").forEach((b) => { b.style.setProperty("--sw", b.dataset.colour); b.setAttribute("aria-pressed", String(b.dataset.colour === state.colour)); });
    $$("[data-size]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.size) === state.size)));
    const btn = (a) => root.querySelector(`[data-act="${a}"]`);
    btn("undo").disabled = room ? !canDraw() || !myMarks().length : !solo.length;
    btn("redo").disabled = room ? !canDraw() || !room.redo.length : !undone.length;
    btn("clear").disabled = room ? !(room.host && room.status === "live") : false;
    btn("clear").title = room && !room.host ? "Only the teacher can clear a shared board" : "Clear the board";
    btn("share").setAttribute("aria-pressed", String(!!room));
    btn("bg").setAttribute("aria-label", `Paper: ${state.bg}`);
    root.dataset.tool = state.tool;
    root.classList.toggle("is-locked", !!(room && !canDraw()));
  }
  const setTool = (t) => { if (textBox) finishText(); state.tool = t; syncButtons(); save(); };

  $$("[data-tool]").forEach((b) => b.addEventListener("click", () => setTool(b.dataset.tool)));
  $$("[data-colour]").forEach((b) => b.addEventListener("click", () => {
    state.colour = b.dataset.colour;
    if (state.tool === "eraser") state.tool = "pen";
    syncButtons(); save();
  }));
  $$("[data-size]").forEach((b) => b.addEventListener("click", () => { state.size = Number(b.dataset.size); syncButtons(); save(); }));

  function undo() {
    if (room) return roomUndo();
    if (!solo.length) return;
    undone.push(solo.pop()); redraw(); syncButtons(); save();
  }
  function redoIt() {
    if (room) return roomRedo();
    if (!undone.length) return;
    solo.push(undone.pop()); redraw(); syncButtons(); save();
  }

  const actions = {
    undo, redo: redoIt,
    share() { if (panel.hidden) openPanel(); else closePanel(); },
    bg() { state.bg = BGS[(BGS.indexOf(state.bg) + 1) % BGS.length]; drawBg(); syncButtons(); save(); },
    clear() {
      if (room) {
        if (!room.host || room.status !== "live") return note("Only the teacher can clear a shared board.");
        if (!confirm("Clear the board for everyone? You can undo this.")) return;
        return send({ t: "clear" }, true);
      }
      if (!solo.length || solo[solo.length - 1].t === "clear") return;
      if (!confirm("Clear the whole board? You can undo this.")) return;
      commit({ t: "clear" }); redraw();
    },
    save() {
      // Only the board itself (not the grey margin around a shared board).
      const sx = Math.round(ox * dpr), sy = Math.round(oy * dpr);
      const sw = Math.round((room ? VW * k : W) * dpr), sh = Math.round((room ? VH * k : H) * dpr);
      const out = document.createElement("canvas");
      out.width = sw; out.height = sh;
      const o = out.getContext("2d");
      o.drawImage(bgC, sx, sy, sw, sh, 0, 0, sw, sh); o.drawImage(inkC, sx, sy, sw, sh, 0, 0, sw, sh);
      out.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `york-whiteboard-${new Date().toISOString().slice(0, 10)}.png`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }, "image/png");
    },
    full() {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
    },
  };
  $$("[data-act]").forEach((b) => b.addEventListener("click", () => actions[b.dataset.act]()));
  document.addEventListener("fullscreenchange", () => root.classList.toggle("is-full", document.fullscreenElement === root));

  /* Keyboard: Ctrl/Cmd+Z undo, Ctrl/Cmd+Y or Shift+Z redo, letters pick a tool. */
  const KEYS = { p: "pen", h: "hl", e: "eraser", l: "line", r: "rect", o: "ellipse", t: "text" };
  document.addEventListener("keydown", (e) => {
    if (textBox || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || "")) return;
    const key = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && key === "z") { e.preventDefault(); return e.shiftKey ? redoIt() : undo(); }
    if ((e.ctrlKey || e.metaKey) && key === "y") { e.preventDefault(); return redoIt(); }
    if (!e.ctrlKey && !e.metaKey && !e.altKey && KEYS[key]) setTool(KEYS[key]);
  });

  if (window.ResizeObserver) new ResizeObserver(fit).observe(board); else window.addEventListener("resize", fit);
  syncButtons();
  fit();

  /* Opened with ?code=123456 (a board's link), or ?start=1 (a teacher
     coming back from signing in: start a board straight away). */
  const qs = new URLSearchParams(location.search);
  const code = qs.get("code");
  if (qs.get("start") === "1") {
    try { history.replaceState(null, "", location.pathname); } catch (e) { /* file:// */ }
    if (!teacherSession()) openPanel();
    else startBoard(true).catch((e) => { openPanel(); const t = panel.querySelector("[data-p-terr]"); if (t) t.textContent = e.message; });
  } else if (code) enter(code).catch((e) => {
    leave(); openPanel();
    const err = panel.querySelector("[data-p-err]"), i = panel.querySelector("input");
    if (err) err.textContent = e.message;
    if (i) i.value = code;
  });
})();
