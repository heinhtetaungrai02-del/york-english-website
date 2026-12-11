/* =========================================================
   YORK ENGLISH — York Whiteboard (whiteboard.html)

   A simple class whiteboard: pen, highlighter, eraser, line,
   rectangle, circle and text; seven colours and three sizes;
   undo / redo, plain / lined / grid background, save as a PNG
   picture and full screen. Works with a mouse, a finger or a pen.

   Nothing is sent anywhere: the board is kept only in this browser
   (localStorage "york-whiteboard") so a reload keeps the drawing.

   Three stacked canvases: background (lines/grid), ink (finished
   marks) and live (the mark being drawn now). Every mark is kept as
   data in `items`, so undo/redo just redraws the ink canvas.
   ========================================================= */
(function () {
  "use strict";
  const root = document.querySelector("[data-whiteboard]");
  if (!root) return;

  const KEY = "york-whiteboard";
  const board = root.querySelector(".wb-board");
  const bgC = root.querySelector("[data-bg]"), inkC = root.querySelector("[data-ink]"), liveC = root.querySelector("[data-live]");
  const bg = bgC.getContext("2d"), ink = inkC.getContext("2d"), live = liveC.getContext("2d");
  const hint = root.querySelector("[data-hint]");

  const SIZES = {
    pen: [3, 6, 12], hl: [14, 24, 38], eraser: [16, 34, 64],
    line: [3, 6, 12], rect: [3, 6, 12], ellipse: [3, 6, 12], text: [22, 34, 54],
  };
  const BGS = ["plain", "lines", "grid"];
  const BG_LABEL = { plain: "plain", lines: "lines", grid: "grid" };

  const state = { tool: "pen", colour: "#1B1F2A", size: 1, bg: "plain" };
  let items = [], undone = [], cur = null, W = 0, H = 0, dpr = 1, textBox = null;

  /* ---------- saving in this browser ---------- */
  let saveT = 0;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify({ v: 1, state, items })); }
      catch (e) { /* storage full or private mode: the board still works */ }
    }, 300);
  }
  (function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "null");
      if (d && Array.isArray(d.items)) {
        items = d.items;
        if (d.state) Object.assign(state, d.state);
      }
    } catch (e) { /* ignore a broken save */ }
    if (!SIZES[state.tool]) state.tool = "pen";
    if (!BGS.includes(state.bg)) state.bg = "plain";
  })();

  /* ---------- sizing (sharp on high-density screens) ---------- */
  function fit() {
    const r = board.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    [bgC, inkC, liveC].forEach((c) => { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); c.style.width = W + "px"; c.style.height = H + "px"; });
    [bg, ink, live].forEach((x) => x.setTransform(dpr, 0, 0, dpr, 0, 0));
    drawBg(); redraw();
  }

  function drawBg() {
    bg.fillStyle = "#fff"; bg.fillRect(0, 0, W, H);
    bg.lineWidth = 1;
    if (state.bg === "lines") {
      bg.strokeStyle = "#D6E2F5";
      for (let y = 64; y < H; y += 40) { bg.beginPath(); bg.moveTo(0, y + .5); bg.lineTo(W, y + .5); bg.stroke(); }
      bg.strokeStyle = "#FFB3BB";
      bg.beginPath(); bg.moveTo(72.5, 0); bg.lineTo(72.5, H); bg.stroke();
    } else if (state.bg === "grid") {
      bg.strokeStyle = "#E3E9F1";
      for (let x = 32; x < W; x += 32) { bg.beginPath(); bg.moveTo(x + .5, 0); bg.lineTo(x + .5, H); bg.stroke(); }
      for (let y = 32; y < H; y += 32) { bg.beginPath(); bg.moveTo(0, y + .5); bg.lineTo(W, y + .5); bg.stroke(); }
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
    if (it.t === "clear") { ctx.clearRect(0, 0, W, H); }
    else if (it.t === "pen") strokePath(ctx, it.p);
    else if (it.t === "hl") { ctx.globalAlpha = .35; ctx.lineCap = "butt"; strokePath(ctx, it.p); }
    else if (it.t === "eraser") { ctx.globalCompositeOperation = "destination-out"; ctx.strokeStyle = "#000"; strokePath(ctx, it.p); }
    else if (it.t === "line") { ctx.beginPath(); ctx.moveTo(it.p[0], it.p[1]); ctx.lineTo(it.p[2], it.p[3]); ctx.stroke(); }
    else if (it.t === "rect") {
      const x = Math.min(it.p[0], it.p[2]), y = Math.min(it.p[1], it.p[3]);
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, Math.abs(it.p[2] - it.p[0]), Math.abs(it.p[3] - it.p[1]), 6) : ctx.rect(x, y, Math.abs(it.p[2] - it.p[0]), Math.abs(it.p[3] - it.p[1]));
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
    ink.clearRect(0, 0, W, H);
    items.forEach((it) => drawItem(ink, it));
    live.clearRect(0, 0, W, H);
    showHint();
  }
  const showHint = () => { if (hint) hint.hidden = items.some((i) => i.t !== "clear") && items[items.length - 1].t !== "clear"; };

  function commit(it) {
    items.push(it); undone = [];
    drawItem(ink, it);
    live.clearRect(0, 0, W, H);
    showHint(); syncButtons(); save();
  }

  /* ---------- pointer input ---------- */
  const at = (e) => { const r = liveC.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * 10) / 10, Math.round((e.clientY - r.top) * 10) / 10]; };
  const width = () => SIZES[state.tool][state.size];

  liveC.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (textBox) { finishText(); return; }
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
        if (Math.abs(x - cur.p[n - 2]) + Math.abs(y - cur.p[n - 1]) < 1) return;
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
    if ((it.t === "line" || it.t === "rect" || it.t === "ellipse") && Math.abs(it.p[2] - it.p[0]) + Math.abs(it.p[3] - it.p[1]) < 3) { live.clearRect(0, 0, W, H); return; }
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
    live.clearRect(0, 0, W, H);
    if (!cur) return;
    if (cur.t === "eraser") {
      const n = cur.p.length;
      if (n === 2) eraseSegment(cur.p[0], cur.p[1], cur.p[0] + .01, cur.p[1]);
      live.save(); live.strokeStyle = "#8A94A6"; live.lineWidth = 1.5; live.setLineDash([4, 4]);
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
    textBox.setAttribute("aria-label", "Type on the board. Press Enter to finish, Shift+Enter for a new line.");
    Object.assign(textBox.style, { left: x + "px", top: y + "px", fontSize: size + "px", color: state.colour });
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
    if (s) commit({ t: "text", c: t.dataset.c, w: Number(t.dataset.size), p: [Number(t.dataset.x) + 2, Number(t.dataset.y) + 3], s: s.slice(0, 2000) });
  }

  /* ---------- toolbar ---------- */
  const $$ = (s) => Array.from(root.querySelectorAll(s));
  function syncButtons() {
    $$("[data-tool]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tool === state.tool)));
    $$("[data-colour]").forEach((b) => { b.style.setProperty("--sw", b.dataset.colour); b.setAttribute("aria-pressed", String(b.dataset.colour === state.colour)); });
    $$("[data-size]").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.size) === state.size)));
    const u = root.querySelector('[data-act="undo"]'), r = root.querySelector('[data-act="redo"]');
    if (u) u.disabled = !items.length; if (r) r.disabled = !undone.length;
    const b = root.querySelector('[data-act="bg"]');
    if (b) b.setAttribute("aria-label", `Background: ${BG_LABEL[state.bg]}`);
    root.dataset.tool = state.tool;
    liveC.style.setProperty("--wb-colour", state.colour);
  }
  const setTool = (t) => { if (textBox) finishText(); state.tool = t; syncButtons(); save(); };

  $$("[data-tool]").forEach((b) => b.addEventListener("click", () => setTool(b.dataset.tool)));
  $$("[data-colour]").forEach((b) => b.addEventListener("click", () => {
    state.colour = b.dataset.colour;
    if (state.tool === "eraser") state.tool = "pen";
    syncButtons(); save();
  }));
  $$("[data-size]").forEach((b) => b.addEventListener("click", () => { state.size = Number(b.dataset.size); syncButtons(); save(); }));

  function undo() { if (!items.length) return; undone.push(items.pop()); redraw(); syncButtons(); save(); }
  function redoIt() { if (!undone.length) return; items.push(undone.pop()); redraw(); syncButtons(); save(); }

  const actions = {
    undo, redo: redoIt,
    bg() { state.bg = BGS[(BGS.indexOf(state.bg) + 1) % BGS.length]; drawBg(); syncButtons(); save(); },
    clear() {
      if (!items.length || items[items.length - 1].t === "clear") return;
      if (!confirm("Clear the whole board? You can undo this.")) return;
      commit({ t: "clear" }); redraw();
    },
    save() {
      const out = document.createElement("canvas");
      out.width = bgC.width; out.height = bgC.height;
      const o = out.getContext("2d");
      o.drawImage(bgC, 0, 0); o.drawImage(inkC, 0, 0);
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
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === "z") { e.preventDefault(); return e.shiftKey ? redoIt() : undo(); }
    if ((e.ctrlKey || e.metaKey) && k === "y") { e.preventDefault(); return redoIt(); }
    if (!e.ctrlKey && !e.metaKey && !e.altKey && KEYS[k]) setTool(KEYS[k]);
  });

  if (window.ResizeObserver) new ResizeObserver(fit).observe(board); else window.addEventListener("resize", fit);
  syncButtons();
  fit();
})();
