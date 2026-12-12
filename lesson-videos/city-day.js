/* =========================================================
   YORK ENGLISH · "A day in …" city lesson engine
   ---------------------------------------------------------
   Shared scenes for the city travel videos (Yangon, Tokyo, New York,
   Paris, Bangkok): logo intro, title with a skyline, route map, six
   stops (a useful phrase and a useful word at each), recap, a "speak
   like a local" tip and the end card. Built on york-video-kit.js and
   laid out like the London lesson (london.html).

   A city page calls:
     CityDay.make({
       city: "TOKYO", country: "JAPAN", file: "tokyo",
       hello: ["KONNICHIWA!", "Konnichiwa = Hello! (Japanese)"],
       subtitle: "ENGLISH FOR TRAVEL",
       stops: [{ place, short, icon, style?, tag?, color, phrase, word, means }],   // six stops
       tip: { eyebrow, words: [[word, meaning] ×4], q, a },
       skyline: [{ x, f, k, c, a, bob? }],     // f: a name from SKY below
       river: "#5B7FA6" | null, sun: true | false, cloud: "#B9C4D6",
       bpm: 112, music: (sfx, from, to, at) => cues,   // at(name) gives a scene's start time
     });
   Keep each "means" short (about 30 characters) so it fits on one line in
   the 9:16 format; "short" is the label used on the 16:9 route map.
   ========================================================= */
(function () {
  const { h, BRAND } = YorkVideo;
  const { clamp, easeOut, easeInOut, easeBack, prog, roundRect, setFont, spacing, fitSize, riseText, slabText,
          layoutRich, drawRich, shadow, drawLogo, LOGO_RATIO } = h;

  /* ---------- small helpers ---------- */
  function circle(ctx, x, y, rad) { ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); }
  function tri(ctx, x0, y0, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.closePath(); ctx.fill(); }
  function poly(ctx, pts) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); }
  function star(ctx, x, y, r) { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.35 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
  function eyebrow(S, text, x, y, p, align = "center", color = BRAND.red) {
    if (p <= 0) return;
    const { ctx, u } = S;
    ctx.save(); ctx.globalAlpha = clamp(p);
    setFont(ctx, "sub", 26 * u, 800); spacing(ctx, 5 * u);
    const tw = ctx.measureText(text).width, dw = 40 * u, g = 16 * u, total = dw + g + tw;
    const x0 = align === "center" ? x - total / 2 : x, yy = y + (1 - p) * 16 * u;
    h.slab(ctx, x0, yy - 13 * u, dw, 6 * u, color);
    ctx.fillStyle = color; ctx.textAlign = "left"; ctx.fillText(text, x0 + dw + g, yy);
    ctx.restore();
  }
  function fadeOut(S, out) {
    if (out <= 0) return;
    const { ctx, W, H } = S;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = out; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  function pill(S, text, cx, cy, size, p, { bg = "#fff", fg = BRAND.navy, padX = 0.9 } = {}) {
    const { ctx, u } = S;
    ctx.save(); setFont(ctx, "sub", size, 800);
    const tw = ctx.measureText(text).width, pw = tw + size * padX * 2, ph = size * 2;
    if (p > 0) {
      ctx.translate(cx, cy); const s = easeBack(clamp(p)); ctx.scale(s, s);
      shadow(ctx, u, true, 0.12); ctx.fillStyle = bg; roundRect(ctx, -pw / 2, -ph / 2, pw, ph, ph / 2); ctx.fill(); shadow(ctx, u, false);
      ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(text, 0, size * 0.06);
    }
    ctx.restore();
    return pw;
  }
  function cloud(ctx, x, y, s) {
    ctx.beginPath();
    [[-0.42, 0.08, 0.3], [-0.12, -0.12, 0.4], [0.26, -0.02, 0.34], [0.52, 0.12, 0.24]].forEach(([dx, dy, r]) => {
      ctx.moveTo(x + dx * s + r * s, y + dy * s); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    });
    ctx.fill();
    roundRect(ctx, x - 0.66 * s, y + 0.04 * s, 1.42 * s, 0.32 * s, 0.16 * s); ctx.fill();
  }

  /* ---------- icons: white, centred in a coloured circle of radius R ---------- */
  function pen(ctx, R) { ctx.strokeStyle = "#fff"; ctx.fillStyle = "#fff"; ctx.lineWidth = R * 0.075; ctx.lineCap = "round"; ctx.lineJoin = "round"; }
  function waves(ctx, R, t, y0, rows = 2, w = 0.7) {
    ctx.lineWidth = R * 0.05;
    for (let r = 0; r < rows; r++) {
      ctx.beginPath();
      for (let x = -R * w; x <= R * w; x += R * 0.06) { const y = R * (y0 + r * 0.14) + Math.sin(x / (R * 0.12) + t * 3 + r) * R * 0.03; x > -R * w ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    }
  }
  function wheel(ctx, x, y, r, t, color) {
    ctx.fillStyle = "#fff"; circle(ctx, x, y, r); ctx.fill();
    ctx.fillStyle = color; circle(ctx, x, y, r * 0.45); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = r * 0.18;
    for (let i = 0; i < 3; i++) { const a = t * 6 + i * Math.PI / 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); ctx.stroke(); }
    ctx.fillStyle = "#fff";
  }
  const ICONS = {
    plane(ctx, R, t) {                      // a plane landing
      pen(ctx, R);
      const d = easeOut(prog(t, 0.4, 1.2));
      ctx.translate((1 - d) * -R * 0.5, (1 - d) * -R * 0.35); ctx.rotate(-0.35 + d * 0.3);
      const s = R * 0.5;
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.08); ctx.lineTo(s * 0.8, -s * 0.12); ctx.quadraticCurveTo(s * 1.05, 0, s * 0.8, s * 0.12); ctx.lineTo(-s, s * 0.08); ctx.closePath(); ctx.fill();
      poly(ctx, [[-s * 0.05, 0], [-s * 0.45, -s * 0.75], [-s * 0.2, -s * 0.75], [s * 0.3, 0]]);
      poly(ctx, [[-s * 0.05, 0], [-s * 0.45, s * 0.75], [-s * 0.2, s * 0.75], [s * 0.3, 0]]);
      poly(ctx, [[-s * 0.85, 0], [-s * 1.05, -s * 0.35], [-s * 0.9, -s * 0.35], [-s * 0.6, 0]]);
    },
    train(ctx, R, t, color) {               // a train rolling in along the rails
      pen(ctx, R);
      ctx.fillRect(-R, R * 0.36, R * 2, R * 0.05);
      ctx.save(); ctx.globalAlpha = 0.8;
      for (let i = -6; i <= 6; i++) { const x = (i * 0.18 + ((t * 0.4) % 0.18)) * R; ctx.fillRect(x - R * 0.02, R * 0.42, R * 0.04, R * 0.08); }
      ctx.restore();
      const x = (1 - easeOut(prog(t, 0.3, 1.4))) * R * 0.9;
      ctx.save(); ctx.translate(x, 0);
      roundRect(ctx, -R * 0.66, -R * 0.36, R * 1.32, R * 0.6, R * 0.14); ctx.fill();
      ctx.fillStyle = color;
      for (let i = 0; i < 4; i++) { roundRect(ctx, (-0.56 + i * 0.29) * R, -R * 0.26, R * 0.22, R * 0.17, R * 0.04); ctx.fill(); }
      ctx.fillRect(-R * 0.66, R * 0.02, R * 1.32, R * 0.05);
      ctx.restore();
      [-0.42, -0.2, 0.2, 0.42].forEach(dx => wheel(ctx, x + dx * R, R * 0.28, R * 0.075, t, color));
    },
    stupa(ctx, R, t) {                      // a golden stupa: terraces, the bell, rings and a sparkling spire
      pen(ctx, R);
      const up = easeOut(prog(t, 0.2, 1));
      ctx.translate(0, (1 - up) * R * 0.3);
      ctx.fillRect(-R * 0.62, R * 0.4, R * 1.24, R * 0.12); ctx.fillRect(-R * 0.5, R * 0.29, R * 1.0, R * 0.12);
      ctx.beginPath(); ctx.moveTo(-R * 0.4, R * 0.3); ctx.bezierCurveTo(-R * 0.4, 0, -R * 0.2, -R * 0.14, -R * 0.12, -R * 0.2);
      ctx.lineTo(R * 0.12, -R * 0.2); ctx.bezierCurveTo(R * 0.2, -R * 0.14, R * 0.4, 0, R * 0.4, R * 0.3); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 5; i++) { const w = 0.14 - i * 0.022; roundRect(ctx, -w * R, (-0.27 - i * 0.075) * R, w * 2 * R, R * 0.06, R * 0.02); ctx.fill(); }
      tri(ctx, -R * 0.035, -R * 0.58, 0, -R * 0.84, R * 0.035, -R * 0.58);
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4); star(ctx, 0, -R * 0.88, R * 0.08); ctx.globalAlpha = 1;
    },
    temple(ctx, R, t, color, st) {          // a temple gate: "jp" with a big paper lantern, "th" with stacked roofs
      pen(ctx, R);
      if (st && st.style === "th") {
        ctx.fillRect(-R * 0.5, R * 0.05, R * 1.0, R * 0.5);
        ctx.fillStyle = color; roundRect(ctx, -R * 0.12, R * 0.2, R * 0.24, R * 0.35, R * 0.1); ctx.fill(); ctx.fillStyle = "#fff";
        [[0.75, 0.05, 0.2], [0.58, -0.17, 0.2], [0.4, -0.38, 0.2]].forEach(([w, y, hh]) => {
          ctx.fillStyle = "#fff"; poly(ctx, [[-w * R, y * R], [0, (y - hh) * R - w * R * 0.4], [w * R, y * R]]);
          ctx.fillStyle = color; ctx.fillRect(-w * R * 0.8, y * R - R * 0.03, w * R * 1.6, R * 0.025); ctx.fillStyle = "#fff";
          ctx.lineWidth = R * 0.04; ctx.beginPath(); ctx.moveTo(w * R * 0.95, y * R); ctx.quadraticCurveTo(w * R * 1.08, y * R - R * 0.02, w * R * 1.05, y * R - R * 0.12); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-w * R * 0.95, y * R); ctx.quadraticCurveTo(-w * R * 1.08, y * R - R * 0.02, -w * R * 1.05, y * R - R * 0.12); ctx.stroke();
        });
        tri(ctx, -R * 0.05, -R * 0.62, 0, -R * 0.92, R * 0.05, -R * 0.62);
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4); star(ctx, R * 0.42, -R * 0.55, R * 0.07); ctx.globalAlpha = 1;
        return;
      }
      ctx.fillRect(-R * 0.5, -R * 0.3, R * 0.1, R * 0.86); ctx.fillRect(R * 0.4, -R * 0.3, R * 0.1, R * 0.86);
      ctx.beginPath(); ctx.moveTo(-R * 0.78, -R * 0.36); ctx.quadraticCurveTo(-R * 0.5, -R * 0.42, -R * 0.3, -R * 0.62);
      ctx.lineTo(R * 0.3, -R * 0.62); ctx.quadraticCurveTo(R * 0.5, -R * 0.42, R * 0.78, -R * 0.36); ctx.lineTo(R * 0.62, -R * 0.28); ctx.lineTo(-R * 0.62, -R * 0.28); ctx.closePath(); ctx.fill();
      ctx.fillRect(-R * 0.55, -R * 0.26, R * 1.1, R * 0.06);
      ctx.save(); ctx.translate(0, -R * 0.2); ctx.rotate(Math.sin(t * 1.8) * 0.08);
      ctx.fillRect(-R * 0.01, 0, R * 0.02, R * 0.08);
      ctx.beginPath(); ctx.ellipse(0, R * 0.32, R * 0.25, R * 0.26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = color; ctx.fillRect(-R * 0.24, R * 0.12, R * 0.48, R * 0.05); ctx.fillRect(-R * 0.24, R * 0.47, R * 0.48, R * 0.05);
      ctx.fillRect(-R * 0.13, R * 0.25, R * 0.26, R * 0.03); ctx.fillRect(-R * 0.13, R * 0.31, R * 0.26, R * 0.03); ctx.fillRect(-R * 0.13, R * 0.37, R * 0.26, R * 0.03);
      ctx.restore();
    },
    crossing(ctx, R, t, color) {            // a busy crossing: zebra stripes and people walking every way
      pen(ctx, R);
      for (let i = 0; i < 6; i++) { const x = (-0.66 + i * 0.25) * R; poly(ctx, [[x, R * 0.05], [x + R * 0.14, R * 0.05], [x + R * 0.1, R * 0.62], [x - R * 0.06, R * 0.62]]); }
      const ppl = [[0.5, -0.1, 1], [0.15, 0.25, -1], [0.8, 0.4, 1], [0.35, -0.02, -1], [0.65, 0.18, 1]];
      ppl.forEach(([o, y, dir], i) => {
        const x = ((((o + t * 0.18 * dir) % 1) + 1) % 1 * 1.6 - 0.8) * R;
        ctx.fillStyle = i % 2 ? BRAND.navy : BRAND.sun;
        circle(ctx, x, (y - 0.17) * R, R * 0.05); ctx.fill();
        roundRect(ctx, x - R * 0.045, (y - 0.11) * R, R * 0.09, R * 0.16, R * 0.04); ctx.fill();
      });
      ctx.fillStyle = "#fff"; roundRect(ctx, -R * 0.12, -R * 0.82, R * 0.24, R * 0.34, R * 0.05); ctx.fill();
      ctx.fillStyle = (t % 2) < 1.4 ? "#3FD08B" : color; circle(ctx, 0, -R * 0.65, R * 0.08); ctx.fill();
    },
    sushi(ctx, R, t, color) {               // two pieces of sushi on a board, chopsticks coming in
      pen(ctx, R);
      roundRect(ctx, -R * 0.7, R * 0.22, R * 1.4, R * 0.16, R * 0.05); ctx.fill();
      ctx.fillRect(-R * 0.6, R * 0.38, R * 0.1, R * 0.08); ctx.fillRect(R * 0.5, R * 0.38, R * 0.1, R * 0.08);
      [-0.3, 0.25].forEach((x, i) => {
        const p = easeBack(prog(t, 0.3 + i * 0.25, 0.45)); if (p <= 0) return;
        ctx.save(); ctx.translate(x * R, R * 0.22); ctx.scale(p, p);
        ctx.fillStyle = "#fff"; roundRect(ctx, -R * 0.22, -R * 0.16, R * 0.44, R * 0.16, R * 0.07); ctx.fill();
        ctx.fillStyle = i ? BRAND.sun : "#FF8A65"; roundRect(ctx, -R * 0.25, -R * 0.27, R * 0.5, R * 0.13, R * 0.06); ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = R * 0.02;
        for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(k * R * 0.12 - R * 0.03, -R * 0.26); ctx.lineTo(k * R * 0.12 + R * 0.03, -R * 0.15); ctx.stroke(); }
        ctx.restore();
      });
      const c = easeOut(prog(t, 0.9, 0.7));
      ctx.save(); ctx.translate((1 - c) * R * 0.5, -(1 - c) * R * 0.3); ctx.strokeStyle = "#fff"; ctx.lineWidth = R * 0.045;
      ctx.beginPath(); ctx.moveTo(R * 0.75, -R * 0.62); ctx.lineTo(R * 0.05, -R * 0.15); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(R * 0.82, -R * 0.52); ctx.lineTo(R * 0.12, -R * 0.08); ctx.stroke();
      ctx.restore();
    },
    bag(ctx, R, t, color) {                 // a shop bag, a rice ball popping out and a receipt printing
      pen(ctx, R);
      ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.arc(-R * 0.12, -R * 0.2, R * 0.16, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-R * 0.5, -R * 0.2); ctx.lineTo(R * 0.26, -R * 0.2); ctx.lineTo(R * 0.32, R * 0.55); ctx.lineTo(-R * 0.56, R * 0.55); ctx.closePath(); ctx.fill();
      const p = easeBack(prog(t, 0.5, 0.5));
      if (p > 0) {
        ctx.save(); ctx.translate(-R * 0.12, -R * 0.2 - p * R * 0.18); ctx.scale(p, p);
        ctx.fillStyle = "#fff"; poly(ctx, [[-R * 0.16, R * 0.08], [0, -R * 0.2], [R * 0.16, R * 0.08]]);
        ctx.fillStyle = BRAND.navy; ctx.fillRect(-R * 0.08, -R * 0.02, R * 0.16, R * 0.1);
        ctx.restore();
      }
      ctx.fillStyle = color; ctx.fillRect(-R * 0.42, R * 0.08, R * 0.6, R * 0.06);
      const rp = easeOut(prog(t, 1, 1));
      ctx.fillStyle = "#fff"; ctx.fillRect(R * 0.42, R * 0.55 - rp * R * 0.6, R * 0.26, rp * R * 0.6);
      ctx.fillStyle = color;
      for (let i = 0; i < 4; i++) { const y = R * 0.55 - rp * R * 0.6 + R * (0.08 + i * 0.12); if (y < R * 0.5) ctx.fillRect(R * 0.46, y, R * (i === 3 ? 0.1 : 0.18), R * 0.03); }
    },
    tower(ctx, R, t, color, st) {           // "eiffel" (iron lattice, twinkling lights) or "skytree" (tall, two decks)
      pen(ctx, R);
      if (st && st.style === "skytree") {
        poly(ctx, [[-R * 0.3, R * 0.62], [-R * 0.05, -R * 0.5], [R * 0.05, -R * 0.5], [R * 0.3, R * 0.62]]);
        roundRect(ctx, -R * 0.14, -R * 0.12, R * 0.28, R * 0.1, R * 0.04); ctx.fill();
        roundRect(ctx, -R * 0.1, -R * 0.42, R * 0.2, R * 0.08, R * 0.03); ctx.fill();
        ctx.fillRect(-R * 0.015, -R * 0.82, R * 0.03, R * 0.34);
        ctx.fillStyle = color;
        for (let i = 0; i < 6; i++) { const y = R * (0.5 - i * 0.12), w = R * (0.22 - i * 0.03); ctx.fillRect(-w, y, w * 2, R * 0.015); }
        ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = BRAND.sun; circle(ctx, 0, -R * 0.07 - Math.abs(Math.sin(t * 1.5)) * R * 0.1, R * 0.03); ctx.fill(); ctx.restore();
        return;
      }
      ctx.beginPath(); ctx.moveTo(-R * 0.55, R * 0.62); ctx.quadraticCurveTo(-R * 0.2, R * 0.0, -R * 0.07, -R * 0.62);
      ctx.lineTo(R * 0.07, -R * 0.62); ctx.quadraticCurveTo(R * 0.2, R * 0.0, R * 0.55, R * 0.62);
      ctx.lineTo(R * 0.3, R * 0.62); ctx.quadraticCurveTo(0, R * 0.25, -R * 0.3, R * 0.62); ctx.closePath(); ctx.fill();
      ctx.fillRect(-R * 0.4, R * 0.22, R * 0.8, R * 0.06); ctx.fillRect(-R * 0.2, -R * 0.15, R * 0.4, R * 0.05);
      ctx.fillRect(-R * 0.015, -R * 0.85, R * 0.03, R * 0.25);
      ctx.fillStyle = color; ctx.globalAlpha = 0.6;
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-R * (0.08 + i * 0.07), R * (-0.45 + i * 0.22)); ctx.lineTo(R * (0.08 + i * 0.07), R * (-0.35 + i * 0.22)); ctx.lineWidth = R * 0.015; ctx.strokeStyle = color; ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.fillStyle = BRAND.sun;
      for (let i = 0; i < 7; i++) { const a = 0.5 + 0.5 * Math.sin(t * 7 + i * 2.3); if (a < 0.6) continue; ctx.globalAlpha = a; star(ctx, R * Math.sin(i * 1.7) * (0.08 + i * 0.05), R * (-0.5 + i * 0.16), R * 0.045); }
      ctx.globalAlpha = 1;
    },
    taxi(ctx, R, t, color) {                // a taxi driving in, with its roof sign
      pen(ctx, R);
      const x = (1 - easeOut(prog(t, 0.3, 1.1))) * -R * 1.2;
      ctx.save(); ctx.translate(x, Math.abs(Math.sin(t * 9)) * -R * 0.015);
      roundRect(ctx, -R * 0.66, -R * 0.08, R * 1.32, R * 0.34, R * 0.1); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-R * 0.36, -R * 0.06); ctx.lineTo(-R * 0.22, -R * 0.32); ctx.lineTo(R * 0.26, -R * 0.32); ctx.lineTo(R * 0.42, -R * 0.06); ctx.closePath(); ctx.fill();
      ctx.fillStyle = color; poly(ctx, [[-R * 0.28, -R * 0.08], [-R * 0.18, -R * 0.26], [-R * 0.02, -R * 0.26], [-R * 0.02, -R * 0.08]]);
      poly(ctx, [[R * 0.03, -R * 0.08], [R * 0.03, -R * 0.26], [R * 0.22, -R * 0.26], [R * 0.33, -R * 0.08]]);
      for (let i = 0; i < 8; i++) if (i % 2) ctx.fillRect(-R * 0.5 + i * R * 0.1, R * 0.06, R * 0.1, R * 0.05);
      ctx.fillStyle = "#fff"; roundRect(ctx, -R * 0.12, -R * 0.46, R * 0.24, R * 0.12, R * 0.03); ctx.fill();
      ctx.fillStyle = color; setFont(ctx, "sub", R * 0.08, 800); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("TAXI", 0, -R * 0.395);
      [-0.38, 0.38].forEach(dx => wheel(ctx, dx * R, R * 0.28, R * 0.12, t, color));
      ctx.restore();
      ctx.fillStyle = "#fff"; ctx.fillRect(-R, R * 0.42, R * 2, R * 0.04);
    },
    screens(ctx, R, t, color) {             // giant flashing screens on tall buildings
      pen(ctx, R);
      ctx.fillRect(-R * 0.7, -R * 0.2, R * 0.3, R * 0.9); ctx.fillRect(-R * 0.36, -R * 0.62, R * 0.36, R * 1.3); ctx.fillRect(R * 0.04, -R * 0.4, R * 0.32, R * 1.1); ctx.fillRect(R * 0.4, -R * 0.08, R * 0.3, R * 0.8);
      const cols = [BRAND.sun, BRAND.navy, "#3FD08B", BRAND.red, BRAND.sky];
      [[-0.66, -0.1, 0.22, 0.2], [-0.32, -0.5, 0.28, 0.24], [-0.32, -0.18, 0.28, 0.14], [0.08, -0.3, 0.24, 0.3], [0.44, 0.02, 0.22, 0.16], [-0.66, 0.2, 0.22, 0.12], [0.08, 0.1, 0.24, 0.12]].forEach(([x, y, w, hh], i) => {
        const k = Math.floor(t * 2.2 + i * 1.7);
        ctx.fillStyle = cols[(k + i) % cols.length]; ctx.fillRect(x * R, y * R, w * R, hh * R);
        ctx.fillStyle = "#fff"; ctx.globalAlpha = 0.6; ctx.fillRect(x * R + w * R * 0.12, y * R + hh * R * 0.35, w * R * ((k % 3) + 1) * 0.25, hh * R * 0.12); ctx.globalAlpha = 1;
      });
    },
    bagel(ctx, R, t, color) {               // a bagel with seeds and a coffee to go, steaming
      pen(ctx, R);
      const p = easeBack(prog(t, 0.3, 0.5));
      ctx.save(); ctx.translate(-R * 0.22, R * 0.2); ctx.scale(Math.max(0, p), Math.max(0, p));
      ctx.beginPath(); ctx.ellipse(0, 0, R * 0.38, R * 0.3, 0, 0, Math.PI * 2); ctx.ellipse(0, 0, R * 0.11, R * 0.08, 0, 0, Math.PI * 2, true); ctx.fill("evenodd");
      ctx.fillStyle = color; [[-0.22, -0.12], [0.05, -0.2], [0.24, -0.05], [-0.25, 0.1], [0.2, 0.14], [-0.02, 0.18]].forEach(([x, y]) => { ctx.beginPath(); ctx.ellipse(x * R, y * R, R * 0.03, R * 0.015, x * 3, 0, Math.PI * 2); ctx.fill(); });
      ctx.restore();
      ctx.fillStyle = "#fff";
      poly(ctx, [[R * 0.3, -R * 0.3], [R * 0.66, -R * 0.3], [R * 0.6, R * 0.5], [R * 0.36, R * 0.5]]);
      roundRect(ctx, R * 0.26, -R * 0.4, R * 0.44, R * 0.1, R * 0.03); ctx.fill();
      ctx.fillStyle = color; ctx.fillRect(R * 0.33, -R * 0.05, R * 0.3, R * 0.16);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = R * 0.035;
      [0.42, 0.54].forEach((x, i) => { ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 3 + i); ctx.beginPath(); ctx.moveTo(x * R, -R * 0.46); ctx.bezierCurveTo(x * R + R * 0.06, -R * 0.56, x * R - R * 0.06, -R * 0.66, x * R, -R * 0.78); ctx.stroke(); });
      ctx.globalAlpha = 1;
    },
    bike(ctx, R, t, color) {                // a bike ride under a park tree
      pen(ctx, R);
      ctx.fillRect(-R * 0.48, -R * 0.2, R * 0.08, R * 0.5);
      [[-0.44, -0.42, 0.26], [-0.62, -0.28, 0.18], [-0.26, -0.3, 0.2]].forEach(([x, y, r]) => { circle(ctx, x * R, y * R + Math.sin(t * 1.5) * R * 0.01, r * R); ctx.fill(); });
      ctx.fillRect(-R, R * 0.42, R * 2, R * 0.05);
      const x = (Math.sin(t * 0.8) * 0.1 + 0.25) * R, y = R * 0.26, r = R * 0.16;
      ctx.lineWidth = R * 0.04;
      [-0.2, 0.2].forEach(dx => { ctx.beginPath(); ctx.arc(x + dx * R, y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.save(); ctx.lineWidth = R * 0.015; for (let i = 0; i < 3; i++) { const a = t * 5 + i * Math.PI / 1.5; ctx.beginPath(); ctx.moveTo(x + dx * R, y); ctx.lineTo(x + dx * R + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke(); } ctx.restore(); });
      ctx.beginPath(); ctx.moveTo(x - R * 0.2, y); ctx.lineTo(x - R * 0.04, y - R * 0.2); ctx.lineTo(x + R * 0.12, y - R * 0.2); ctx.lineTo(x + R * 0.2, y); ctx.moveTo(x - R * 0.04, y - R * 0.2); ctx.lineTo(x, y); ctx.lineTo(x + R * 0.12, y - R * 0.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + R * 0.12, y - R * 0.2); ctx.lineTo(x + R * 0.14, y - R * 0.3); ctx.stroke();
      ctx.fillStyle = color; circle(ctx, x - R * 0.02, y - R * 0.5, R * 0.07); ctx.fill();
      ctx.strokeStyle = color; ctx.lineWidth = R * 0.06; ctx.beginPath(); ctx.moveTo(x - R * 0.02, y - R * 0.42); ctx.lineTo(x - R * 0.04, y - R * 0.24); ctx.lineTo(x + R * 0.12, y - R * 0.28); ctx.stroke();
    },
    boat(ctx, R, t, color, st) {            // a boat on the water: "ferry", "longtail" or "tour"
      pen(ctx, R);
      const bob = Math.sin(t * 2) * R * 0.03, x = Math.sin(t * 0.5) * R * 0.08;
      ctx.save(); ctx.translate(x, bob);
      const style = st && st.style;
      if (style === "longtail") {
        ctx.beginPath(); ctx.moveTo(-R * 0.7, R * 0.05); ctx.quadraticCurveTo(-R * 0.62, -R * 0.2, -R * 0.78, -R * 0.36); ctx.lineTo(-R * 0.5, R * 0.05); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-R * 0.72, -R * 0.02); ctx.lineTo(R * 0.52, -R * 0.02); ctx.quadraticCurveTo(R * 0.4, R * 0.2, R * 0.2, R * 0.2); ctx.lineTo(-R * 0.5, R * 0.2); ctx.closePath(); ctx.fill();
        ctx.fillRect(-R * 0.3, -R * 0.32, R * 0.6, R * 0.05); ctx.fillRect(-R * 0.28, -R * 0.3, R * 0.03, R * 0.3); ctx.fillRect(R * 0.25, -R * 0.3, R * 0.03, R * 0.3);
        ctx.lineWidth = R * 0.03; ctx.beginPath(); ctx.moveTo(R * 0.45, -R * 0.05); ctx.lineTo(R * 0.9, R * 0.22); ctx.stroke();
        ctx.fillStyle = BRAND.sun; [-0.6, -0.1, 0.3].forEach(k => { ctx.beginPath(); ctx.arc(k * R, -R * 0.36, R * 0.05, 0, Math.PI * 2); ctx.fill(); });
      } else {
        ctx.beginPath(); ctx.moveTo(-R * 0.72, -R * 0.02); ctx.lineTo(R * 0.72, -R * 0.02); ctx.lineTo(R * 0.55, R * 0.22); ctx.lineTo(-R * 0.6, R * 0.22); ctx.closePath(); ctx.fill();
        roundRect(ctx, -R * 0.46, -R * 0.26, R * 0.84, R * 0.24, R * 0.06); ctx.fill();
        if (style === "ferry") { roundRect(ctx, -R * 0.3, -R * 0.44, R * 0.5, R * 0.18, R * 0.05); ctx.fill(); ctx.fillRect(R * 0.05, -R * 0.62, R * 0.08, R * 0.18); }
        ctx.fillStyle = color; for (let i = 0; i < 5; i++) { roundRect(ctx, (-0.4 + i * 0.16) * R, -R * 0.2, R * 0.1, R * 0.1, R * 0.03); ctx.fill(); }
      }
      ctx.restore();
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "#fff"; waves(ctx, R, t, 0.32, 3, 0.9);
    },
    croissant(ctx, R, t, color) {           // a croissant and a small coffee
      pen(ctx, R);
      const p = easeBack(prog(t, 0.3, 0.5));
      ctx.save(); ctx.translate(-R * 0.18, R * 0.12); ctx.scale(Math.max(0, p), Math.max(0, p));
      [[-0.36, 0.12, 0.1, -0.5], [-0.2, 0.0, 0.14, -0.25], [0.0, -0.05, 0.17, 0], [0.2, 0.0, 0.14, 0.25], [0.36, 0.12, 0.1, 0.5]].forEach(([x, y, r, a]) => {
        ctx.save(); ctx.translate(x * R, y * R); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, r * R, r * R * 1.25, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = R * 0.02; ctx.beginPath(); ctx.moveTo(-r * R * 0.8, 0); ctx.lineTo(r * R * 0.8, 0); ctx.stroke(); ctx.restore();
      });
      ctx.restore();
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.ellipse(R * 0.48, R * 0.42, R * 0.24, R * 0.05, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(R * 0.32, R * 0.16); ctx.lineTo(R * 0.64, R * 0.16); ctx.quadraticCurveTo(R * 0.62, R * 0.4, R * 0.48, R * 0.4); ctx.quadraticCurveTo(R * 0.34, R * 0.4, R * 0.32, R * 0.16); ctx.fill();
      ctx.lineWidth = R * 0.04; ctx.beginPath(); ctx.arc(R * 0.66, R * 0.25, R * 0.06, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.lineWidth = R * 0.03; [0.42, 0.54].forEach((x, i) => { ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 3 + i); ctx.beginPath(); ctx.moveTo(x * R, R * 0.1); ctx.bezierCurveTo(x * R + R * 0.05, 0, x * R - R * 0.05, -R * 0.08, x * R, -R * 0.18); ctx.stroke(); });
      ctx.globalAlpha = 1;
    },
    portrait(ctx, R, t, color) {            // a famous painting in a gold frame, with a soft spotlight
      pen(ctx, R);
      ctx.save(); ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 2); poly(ctx, [[-R * 0.1, -R], [R * 0.1, -R], [R * 0.6, R * 0.5], [-R * 0.6, R * 0.5]]); ctx.restore();
      roundRect(ctx, -R * 0.4, -R * 0.55, R * 0.8, R * 1.0, R * 0.04); ctx.fill();
      ctx.fillStyle = color; ctx.fillRect(-R * 0.32, -R * 0.47, R * 0.64, R * 0.84);
      ctx.fillStyle = "#fff"; ctx.globalAlpha = 0.9;
      ctx.beginPath(); ctx.ellipse(0, -R * 0.14, R * 0.12, R * 0.15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-R * 0.3, R * 0.37); ctx.quadraticCurveTo(-R * 0.26, R * 0.02, 0, R * 0.02); ctx.quadraticCurveTo(R * 0.26, R * 0.02, R * 0.3, R * 0.37); ctx.fill();
      ctx.globalAlpha = 1; ctx.strokeStyle = color; ctx.lineWidth = R * 0.015; ctx.beginPath(); ctx.arc(0, -R * 0.12, R * 0.05, 0.3, Math.PI - 0.3); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.fillRect(-R * 0.5, R * 0.6, R * 1.0, R * 0.04);
    },
    easel(ctx, R, t, color) {               // an easel; the brush paints a sunset picture
      pen(ctx, R);
      ctx.lineWidth = R * 0.05;
      ctx.beginPath(); ctx.moveTo(-R * 0.36, R * 0.66); ctx.lineTo(0, -R * 0.6); ctx.lineTo(R * 0.36, R * 0.66); ctx.moveTo(0, -R * 0.6); ctx.lineTo(0, R * 0.66); ctx.stroke();
      ctx.fillRect(-R * 0.46, R * 0.22, R * 0.92, R * 0.05);
      roundRect(ctx, -R * 0.42, -R * 0.46, R * 0.84, R * 0.66, R * 0.03); ctx.fill();
      const p = clamp(prog(t, 0.4, 2.2));
      ctx.save(); ctx.beginPath(); ctx.rect(-R * 0.38, -R * 0.42, R * 0.76 * p, R * 0.58); ctx.clip();
      ctx.fillStyle = BRAND.sun; circle(ctx, R * 0.08, -R * 0.04, R * 0.14); ctx.fill();
      ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-R * 0.38, R * 0.16); ctx.quadraticCurveTo(-R * 0.1, -R * 0.12, R * 0.12, R * 0.04); ctx.quadraticCurveTo(R * 0.26, -R * 0.06, R * 0.38, R * 0.0); ctx.lineTo(R * 0.38, R * 0.16); ctx.closePath(); ctx.fill();
      ctx.restore();
      const bx = -R * 0.38 + R * 0.76 * p, by = -R * 0.1 + Math.sin(t * 8) * R * 0.08;
      if (p < 1) { ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.7); ctx.fillStyle = "#fff"; ctx.fillRect(-R * 0.02, -R * 0.3, R * 0.04, R * 0.26); ctx.fillStyle = color; roundRect(ctx, -R * 0.03, -R * 0.06, R * 0.06, R * 0.08, R * 0.02); ctx.fill(); ctx.restore(); }
    },
    tuktuk(ctx, R, t, color) {              // a three-wheeled tuk-tuk buzzing along, puffing
      pen(ctx, R);
      const x = Math.sin(t * 0.9) * R * 0.08, jig = Math.sin(t * 14) * R * 0.01;
      ctx.save(); ctx.translate(x, jig);
      roundRect(ctx, -R * 0.66, -R * 0.42, R * 1.12, R * 0.1, R * 0.05); ctx.fill();
      ctx.fillRect(-R * 0.6, -R * 0.34, R * 0.04, R * 0.36); ctx.fillRect(R * 0.38, -R * 0.34, R * 0.04, R * 0.36);
      roundRect(ctx, -R * 0.66, -R * 0.02, R * 1.22, R * 0.3, R * 0.1); ctx.fill();
      ctx.fillStyle = color; ctx.fillRect(-R * 0.66, R * 0.06, R * 1.22, R * 0.05);
      for (let i = 0; i < 6; i++) if (i % 2 === 0) ctx.fillRect(-R * 0.6 + i * R * 0.18, -R * 0.41, R * 0.18, R * 0.08);
      ctx.restore();
      [[-0.44, 0.3], [0.4, 0.3]].forEach(([dx, dy]) => wheel(ctx, x + dx * R, dy * R, R * 0.12, t, color));
      ctx.fillStyle = "#fff"; ctx.fillRect(-R, R * 0.43, R * 2, R * 0.04);
      for (let i = 0; i < 3; i++) { const k = (t * 1.2 + i / 3) % 1; ctx.globalAlpha = (1 - k) * 0.8; circle(ctx, x - R * 0.72 - k * R * 0.3, R * 0.18 - k * R * 0.2, R * (0.04 + k * 0.06)); ctx.fill(); }
      ctx.globalAlpha = 1;
    },
    noodles(ctx, R, t, color) {             // a hot bowl of noodles: chopsticks lift them, a chilli on the side
      pen(ctx, R);
      ctx.beginPath(); ctx.moveTo(-R * 0.56, R * 0.02); ctx.lineTo(R * 0.56, R * 0.02); ctx.quadraticCurveTo(R * 0.52, R * 0.48, 0, R * 0.5); ctx.quadraticCurveTo(-R * 0.52, R * 0.48, -R * 0.56, R * 0.02); ctx.fill();
      ctx.fillRect(-R * 0.18, R * 0.48, R * 0.36, R * 0.07);
      ctx.fillStyle = color; ctx.fillRect(-R * 0.52, R * 0.12, R * 1.04, R * 0.04);
      const lift = Math.abs(Math.sin(t * 1.4)) * R * 0.14;
      ctx.strokeStyle = "#fff"; ctx.lineWidth = R * 0.03;
      [-0.06, 0.0, 0.06].forEach(dx => { ctx.beginPath(); ctx.moveTo(dx * R + R * 0.1, R * 0.0); ctx.bezierCurveTo(dx * R + R * 0.18, -R * 0.12 - lift * 0.5, dx * R + R * 0.06, -R * 0.2 - lift, dx * R + R * 0.14, -R * 0.3 - lift); ctx.stroke(); });
      ctx.lineWidth = R * 0.045; ctx.beginPath(); ctx.moveTo(R * 0.02, -R * 0.36 - lift); ctx.lineTo(R * 0.6, -R * 0.78); ctx.moveTo(R * 0.12, -R * 0.3 - lift); ctx.lineTo(R * 0.68, -R * 0.7); ctx.stroke();
      ctx.save(); ctx.translate(-R * 0.52, -R * 0.3); ctx.rotate(-0.6 + Math.sin(t * 2) * 0.05);
      ctx.fillStyle = BRAND.red; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(R * 0.24, R * 0.02, R * 0.32, R * 0.16); ctx.quadraticCurveTo(R * 0.14, R * 0.12, 0, R * 0.08); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#3FD08B"; ctx.fillRect(-R * 0.06, R * 0.01, R * 0.07, R * 0.05); ctx.restore();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = R * 0.035;
      [-0.32, -0.16].forEach((x, i) => { ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 3 + i); ctx.beginPath(); ctx.moveTo(x * R, -R * 0.04); ctx.bezierCurveTo(x * R + R * 0.06, -R * 0.14, x * R - R * 0.06, -R * 0.22, x * R, -R * 0.34); ctx.stroke(); });
      ctx.globalAlpha = 1;
    },
    tea(ctx, R, t, color) {                 // a cup of tea on a saucer, steaming
      pen(ctx, R);
      ctx.beginPath(); ctx.ellipse(0, R * 0.34, R * 0.56, R * 0.1, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-R * 0.36, -R * 0.02); ctx.lineTo(R * 0.36, -R * 0.02);
      ctx.quadraticCurveTo(R * 0.34, R * 0.3, 0, R * 0.3); ctx.quadraticCurveTo(-R * 0.34, R * 0.3, -R * 0.36, -R * 0.02); ctx.fill();
      ctx.lineWidth = R * 0.06; ctx.beginPath(); ctx.arc(R * 0.38, R * 0.1, R * 0.1, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.fillStyle = "#E8C9A0"; ctx.beginPath(); ctx.ellipse(0, -R * 0.02, R * 0.32, R * 0.06, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = R * 0.04;
      [-0.16, 0, 0.16].forEach((x, i) => {
        ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * 3 + i);
        ctx.beginPath(); ctx.moveTo(x * R, -R * 0.14);
        ctx.bezierCurveTo(x * R + R * 0.08, -R * 0.26, x * R - R * 0.08, -R * 0.38, x * R, -R * 0.52 - Math.sin(t * 2 + i) * R * 0.03); ctx.stroke();
      });
      ctx.globalAlpha = 1;
    },
    market(ctx, R, t, color, st) {          // a market stall: striped awning, fruit and a swinging price tag
      pen(ctx, R);
      ctx.fillRect(-R * 0.56, -R * 0.36, R * 0.06, R * 0.8); ctx.fillRect(R * 0.5, -R * 0.36, R * 0.06, R * 0.8);
      const aw = R * 1.24, n = 6, sw = aw / n, top = -R * 0.56, bot = -R * 0.3;
      for (let i = 0; i < n; i++) {
        const x = -aw / 2 + i * sw;
        ctx.fillStyle = i % 2 ? color : "#fff";
        ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + sw, top); ctx.lineTo(x + sw, bot); ctx.arc(x + sw / 2, bot, sw / 2, 0, Math.PI); ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = "#fff"; ctx.lineWidth = R * 0.025; ctx.strokeRect(-aw / 2, top, aw, bot - top);
      ctx.fillStyle = "#fff"; ctx.fillRect(-R * 0.6, R * 0.18, R * 1.2, R * 0.08);
      [[-0.32, 0.08], [-0.14, 0.08], [0.04, 0.08], [-0.23, -0.06], [-0.05, -0.06]].forEach(([x, y], i) => {
        const p = easeBack(prog(t, 0.3 + i * 0.12, 0.4)); if (p <= 0) return;
        circle(ctx, x * R, y * R + (1 - p) * -R * 0.3, R * 0.09); ctx.fill();
      });
      ctx.save(); ctx.translate(R * 0.3, -R * 0.2); ctx.rotate(Math.sin(t * 2.2) * 0.18);
      ctx.lineWidth = R * 0.02; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, R * 0.12); ctx.stroke();
      const tag = (st && st.tag) || "$2"; setFont(ctx, "sub", R * 0.1, 800); const tw = Math.max(R * 0.3, ctx.measureText(tag).width + R * 0.1);
      roundRect(ctx, -tw / 2, R * 0.12, tw, R * 0.18, R * 0.04); ctx.fill();
      ctx.fillStyle = color; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(tag, 0, R * 0.215);
      ctx.restore();
    },
    sunset(ctx, R, t, color) {              // the sun going down over a lake, birds flying home
      pen(ctx, R);
      const d = easeInOut(prog(t, 0.2, 4));
      ctx.save(); ctx.beginPath(); ctx.rect(-R, -R, R * 2, R * 1.2); ctx.clip();
      ctx.fillStyle = BRAND.sun; circle(ctx, 0, -R * 0.1 + d * R * 0.25, R * 0.3); ctx.fill(); ctx.restore();
      ctx.fillStyle = "#fff"; ctx.fillRect(-R, R * 0.2, R * 2, R * 0.04);
      ctx.strokeStyle = "#fff"; waves(ctx, R, t, 0.36, 3, 0.8);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = R * 0.03;
      for (let i = 0; i < 3; i++) {
        const x = (-0.5 + i * 0.3 + Math.sin(t * 0.5) * 0.05) * R, y = (-0.5 + i * 0.08) * R, s = R * 0.07, f = Math.sin(t * 6 + i) * s * 0.4;
        ctx.beginPath(); ctx.moveTo(x - s, y - f); ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.5, x, y); ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.5, x + s, y - f); ctx.stroke();
      }
    },
  };

  /* ---------- skyline silhouettes (base at y = 0, size k) ---------- */
  const SKY = {
    shwedagon(ctx, k) {
      ctx.fillRect(-0.55 * k, -0.1 * k, 1.1 * k, 0.1 * k); ctx.fillRect(-0.42 * k, -0.2 * k, 0.84 * k, 0.1 * k);
      ctx.beginPath(); ctx.moveTo(-0.34 * k, -0.2 * k); ctx.bezierCurveTo(-0.34 * k, -0.5 * k, -0.16 * k, -0.62 * k, -0.1 * k, -0.68 * k);
      ctx.lineTo(0.1 * k, -0.68 * k); ctx.bezierCurveTo(0.16 * k, -0.62 * k, 0.34 * k, -0.5 * k, 0.34 * k, -0.2 * k); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 5; i++) { const w = 0.1 - i * 0.016; ctx.fillRect(-w * k, (-0.74 - i * 0.06) * k, w * 2 * k, 0.05 * k); }
      tri(ctx, -0.025 * k, -1.0 * k, 0, -1.32 * k, 0.025 * k, -1.0 * k);
      [-0.48, 0.48].forEach(x => { tri(ctx, (x - 0.04) * k, -0.1 * k, x * k, -0.36 * k, (x + 0.04) * k, -0.1 * k); });
    },
    colonial(ctx, k) {
      ctx.fillRect(-0.6 * k, -0.42 * k, 1.2 * k, 0.42 * k); ctx.fillRect(-0.18 * k, -0.6 * k, 0.36 * k, 0.2 * k);
      ctx.beginPath(); ctx.arc(0, -0.6 * k, 0.16 * k, Math.PI, 0); ctx.fill(); ctx.fillRect(-0.01 * k, -0.86 * k, 0.02 * k, 0.12 * k);
      ctx.save(); ctx.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 8; i++) { if (i === 3 || i === 4) continue; ctx.fillRect((-0.52 + i * 0.135) * k, -0.34 * k, 0.06 * k, 0.12 * k); ctx.fillRect((-0.52 + i * 0.135) * k, -0.16 * k, 0.06 * k, 0.1 * k); }
      ctx.restore();
    },
    palm(ctx, k, t) {
      const lw = ctx.lineWidth; ctx.lineWidth = 0.05 * k; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(0.08 * k, -0.5 * k, 0.02 * k, -0.95 * k); ctx.stroke();
      ctx.lineWidth = 0.035 * k; const sw = Math.sin(t * 1.2) * 0.04;
      [-2.6, -2.0, -1.3, -0.7, -0.2].forEach(a => { const aa = a + sw; ctx.beginPath(); ctx.moveTo(0.02 * k, -0.95 * k); ctx.quadraticCurveTo(0.02 * k + Math.cos(aa) * 0.3 * k, -0.95 * k + Math.sin(aa) * 0.3 * k - 0.1 * k, 0.02 * k + Math.cos(aa) * 0.45 * k, -0.95 * k + Math.sin(aa) * 0.3 * k + 0.12 * k); ctx.stroke(); });
      ctx.lineWidth = lw;
    },
    karaweik(ctx, k, t) {
      const b = Math.sin(t * 1.5) * 0.01 * k; ctx.save(); ctx.translate(0, b);
      ctx.beginPath(); ctx.moveTo(-0.7 * k, -0.15 * k); ctx.lineTo(0.7 * k, -0.15 * k); ctx.lineTo(0.55 * k, 0); ctx.lineTo(-0.55 * k, 0); ctx.closePath(); ctx.fill();
      [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(s * 0.62 * k, -0.15 * k); ctx.quadraticCurveTo(s * 0.86 * k, -0.3 * k, s * 0.76 * k, -0.5 * k); ctx.quadraticCurveTo(s * 0.66 * k, -0.4 * k, s * 0.5 * k, -0.15 * k); ctx.fill(); });
      ctx.fillRect(-0.3 * k, -0.3 * k, 0.6 * k, 0.15 * k);
      [0.36, 0.26, 0.16].forEach((w, i) => tri(ctx, -w * k, (-0.3 - i * 0.1) * k, 0, (-0.44 - i * 0.1) * k, w * k, (-0.3 - i * 0.1) * k));
      ctx.fillRect(-0.015 * k, -0.8 * k, 0.03 * k, 0.2 * k);
      ctx.restore();
    },
    fuji(ctx, k) {
      poly(ctx, [[-1.0 * k, 0], [-0.18 * k, -0.62 * k], [0.18 * k, -0.62 * k], [1.0 * k, 0]]);
      ctx.save(); ctx.fillStyle = "#fff"; ctx.globalAlpha = 0.85;
      poly(ctx, [[-0.18 * k, -0.62 * k], [0.18 * k, -0.62 * k], [0.36 * k, -0.48 * k], [0.2 * k, -0.5 * k], [0.08 * k, -0.44 * k], [-0.06 * k, -0.5 * k], [-0.2 * k, -0.45 * k], [-0.36 * k, -0.48 * k]]);
      ctx.restore();
    },
    fivePagoda(ctx, k) {
      ctx.fillRect(-0.12 * k, -0.9 * k, 0.24 * k, 0.9 * k);
      for (let i = 0; i < 5; i++) { const w = 0.36 - i * 0.045, y = (-0.12 - i * 0.17) * k;
        ctx.beginPath(); ctx.moveTo(-w * k, y); ctx.quadraticCurveTo(-w * 0.6 * k, y - 0.03 * k, -w * 0.4 * k, y - 0.08 * k); ctx.lineTo(w * 0.4 * k, y - 0.08 * k); ctx.quadraticCurveTo(w * 0.6 * k, y - 0.03 * k, w * k, y); ctx.closePath(); ctx.fill(); }
      ctx.fillRect(-0.012 * k, -1.2 * k, 0.024 * k, 0.32 * k);
    },
    skytree(ctx, k) {
      poly(ctx, [[-0.14 * k, 0], [-0.03 * k, -1.2 * k], [0.03 * k, -1.2 * k], [0.14 * k, 0]]);
      roundRect(ctx, -0.08 * k, -0.78 * k, 0.16 * k, 0.07 * k, 0.03 * k); ctx.fill();
      roundRect(ctx, -0.06 * k, -1.02 * k, 0.12 * k, 0.05 * k, 0.02 * k); ctx.fill();
      ctx.fillRect(-0.008 * k, -1.5 * k, 0.016 * k, 0.32 * k);
    },
    torii(ctx, k) {
      ctx.fillRect(-0.32 * k, -0.62 * k, 0.07 * k, 0.62 * k); ctx.fillRect(0.25 * k, -0.62 * k, 0.07 * k, 0.62 * k);
      ctx.fillRect(-0.42 * k, -0.52 * k, 0.84 * k, 0.05 * k);
      ctx.beginPath(); ctx.moveTo(-0.55 * k, -0.62 * k); ctx.quadraticCurveTo(0, -0.66 * k, 0.55 * k, -0.62 * k); ctx.lineTo(0.5 * k, -0.7 * k); ctx.quadraticCurveTo(0, -0.76 * k, -0.5 * k, -0.7 * k); ctx.closePath(); ctx.fill();
      ctx.fillRect(-0.03 * k, -0.62 * k, 0.06 * k, 0.1 * k);
    },
    tokyoTower(ctx, k) {
      poly(ctx, [[-0.3 * k, 0], [-0.05 * k, -0.85 * k], [0.05 * k, -0.85 * k], [0.3 * k, 0], [0.18 * k, 0], [0, -0.25 * k], [-0.18 * k, 0]]);
      ctx.fillRect(-0.16 * k, -0.38 * k, 0.32 * k, 0.05 * k); ctx.fillRect(-0.07 * k, -0.68 * k, 0.14 * k, 0.04 * k);
      ctx.fillRect(-0.01 * k, -1.1 * k, 0.02 * k, 0.26 * k);
    },
    shinkansen(ctx, k) {
      ctx.beginPath(); ctx.moveTo(-0.7 * k, -0.08 * k); ctx.lineTo(-0.7 * k, -0.3 * k); ctx.lineTo(0.2 * k, -0.3 * k); ctx.quadraticCurveTo(0.62 * k, -0.28 * k, 0.75 * k, -0.08 * k); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.fillStyle = "#fff"; ctx.globalAlpha = 0.6; for (let i = 0; i < 6; i++) ctx.fillRect((-0.62 + i * 0.13) * k, -0.25 * k, 0.08 * k, 0.06 * k); ctx.restore();
      ctx.fillRect(-0.8 * k, -0.06 * k, 1.6 * k, 0.03 * k);
    },
    empire(ctx, k) {
      ctx.fillRect(-0.22 * k, -0.5 * k, 0.44 * k, 0.5 * k); ctx.fillRect(-0.16 * k, -0.85 * k, 0.32 * k, 0.36 * k);
      ctx.fillRect(-0.1 * k, -1.05 * k, 0.2 * k, 0.21 * k); ctx.fillRect(-0.05 * k, -1.18 * k, 0.1 * k, 0.14 * k);
      ctx.fillRect(-0.012 * k, -1.45 * k, 0.024 * k, 0.28 * k);
    },
    chrysler(ctx, k) {
      ctx.fillRect(-0.16 * k, -0.85 * k, 0.32 * k, 0.85 * k);
      [0.13, 0.1, 0.07, 0.045].forEach((w, i) => { ctx.beginPath(); ctx.arc(0, (-0.85 - i * 0.07) * k, w * k, Math.PI, 0); ctx.fill(); });
      tri(ctx, -0.03 * k, -1.08 * k, 0, -1.38 * k, 0.03 * k, -1.08 * k);
    },
    liberty(ctx, k) {
      poly(ctx, [[-0.2 * k, 0], [-0.16 * k, -0.3 * k], [0.16 * k, -0.3 * k], [0.2 * k, 0]]);
      ctx.fillRect(-0.1 * k, -0.38 * k, 0.2 * k, 0.08 * k);
      poly(ctx, [[-0.09 * k, -0.38 * k], [-0.06 * k, -0.78 * k], [0.06 * k, -0.78 * k], [0.09 * k, -0.38 * k]]);
      circle(ctx, 0, -0.83 * k, 0.05 * k); ctx.fill();
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.35; tri(ctx, Math.cos(a - 0.08) * 0.05 * k, -0.85 * k + Math.sin(a - 0.08) * 0.05 * k, Math.cos(a) * 0.12 * k, -0.85 * k + Math.sin(a) * 0.12 * k, Math.cos(a + 0.08) * 0.05 * k, -0.85 * k + Math.sin(a + 0.08) * 0.05 * k); }
      poly(ctx, [[0.04 * k, -0.74 * k], [0.12 * k, -1.06 * k], [0.16 * k, -1.05 * k], [0.08 * k, -0.72 * k]]);
      ctx.beginPath(); ctx.moveTo(0.1 * k, -1.06 * k); ctx.lineTo(0.18 * k, -1.06 * k); ctx.lineTo(0.17 * k, -1.14 * k); ctx.quadraticCurveTo(0.14 * k, -1.2 * k, 0.12 * k, -1.14 * k); ctx.closePath(); ctx.fill();
    },
    brooklyn(ctx, k) {
      const lw = ctx.lineWidth;
      [-0.4, 0.4].forEach(x => {
        ctx.beginPath(); ctx.rect((x - 0.09) * k, -0.75 * k, 0.18 * k, 0.75 * k);
        [-0.04, 0.04].forEach(dx => { ctx.moveTo((x + dx + 0.025) * k, -0.3 * k); ctx.lineTo((x + dx + 0.025) * k, -0.55 * k); ctx.arc((x + dx) * k, -0.55 * k, 0.025 * k, 0, Math.PI, true); ctx.lineTo((x + dx - 0.025) * k, -0.3 * k); ctx.closePath(); });
        ctx.fill("evenodd");
      });
      ctx.fillRect(-1.0 * k, -0.2 * k, 2.0 * k, 0.04 * k);
      ctx.lineWidth = 0.015 * k;
      ctx.beginPath(); ctx.moveTo(-1.0 * k, -0.22 * k); ctx.quadraticCurveTo(-0.7 * k, -0.25 * k, -0.4 * k, -0.74 * k); ctx.quadraticCurveTo(0, -0.18 * k, 0.4 * k, -0.74 * k); ctx.quadraticCurveTo(0.7 * k, -0.25 * k, 1.0 * k, -0.22 * k); ctx.stroke();
      ctx.lineWidth = lw;
    },
    blocks(ctx, k) {
      [[-0.45, 0.22, 0.55], [-0.2, 0.2, 0.8], [0.02, 0.18, 0.62], [0.22, 0.22, 0.95]].forEach(([x, w, hh]) => ctx.fillRect(x * k, -hh * k, w * k, hh * k));
      ctx.fillRect(0.32 * k, -1.08 * k, 0.02 * k, 0.14 * k);
    },
    cab(ctx, k, t) {
      const b = Math.abs(Math.sin(t * 3)) * -0.01 * k; ctx.save(); ctx.translate(0, b);
      roundRect(ctx, -0.5 * k, -0.3 * k, 1.0 * k, 0.22 * k, 0.06 * k); ctx.fill();
      poly(ctx, [[-0.28 * k, -0.29 * k], [-0.18 * k, -0.48 * k], [0.2 * k, -0.48 * k], [0.32 * k, -0.29 * k]]);
      ctx.fillRect(-0.06 * k, -0.56 * k, 0.12 * k, 0.07 * k);
      [-0.3, 0.3].forEach(x => { circle(ctx, x * k, -0.08 * k, 0.08 * k); ctx.fill(); });
      ctx.restore();
    },
    eiffel(ctx, k) {
      ctx.beginPath(); ctx.moveTo(-0.42 * k, 0); ctx.quadraticCurveTo(-0.16 * k, -0.45 * k, -0.04 * k, -1.2 * k);
      ctx.lineTo(0.04 * k, -1.2 * k); ctx.quadraticCurveTo(0.16 * k, -0.45 * k, 0.42 * k, 0);
      ctx.lineTo(0.26 * k, 0); ctx.quadraticCurveTo(0, -0.28 * k, -0.26 * k, 0); ctx.closePath(); ctx.fill();
      ctx.fillRect(-0.3 * k, -0.34 * k, 0.6 * k, 0.04 * k); ctx.fillRect(-0.15 * k, -0.7 * k, 0.3 * k, 0.03 * k);
      ctx.fillRect(-0.008 * k, -1.42 * k, 0.016 * k, 0.24 * k);
    },
    arc(ctx, k) {
      ctx.beginPath(); ctx.rect(-0.38 * k, -0.62 * k, 0.76 * k, 0.62 * k);
      ctx.moveTo(0.14 * k, 0); ctx.lineTo(0.14 * k, -0.28 * k); ctx.arc(0, -0.28 * k, 0.14 * k, 0, Math.PI, true); ctx.lineTo(-0.14 * k, 0); ctx.closePath();
      ctx.fill("evenodd"); ctx.fillRect(-0.42 * k, -0.68 * k, 0.84 * k, 0.07 * k);
    },
    sacre(ctx, k) {
      ctx.fillRect(-0.4 * k, -0.35 * k, 0.8 * k, 0.35 * k);
      ctx.beginPath(); ctx.ellipse(0, -0.42 * k, 0.17 * k, 0.24 * k, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-0.17 * k, -0.42 * k, 0.34 * k, 0.08 * k);
      ctx.fillRect(-0.02 * k, -0.78 * k, 0.04 * k, 0.14 * k);
      [-0.3, 0.3].forEach(x => { ctx.beginPath(); ctx.ellipse(x * k, -0.35 * k, 0.08 * k, 0.12 * k, 0, Math.PI, 0); ctx.fill(); });
      ctx.fillRect(0.44 * k, -0.75 * k, 0.1 * k, 0.75 * k); ctx.beginPath(); ctx.ellipse(0.49 * k, -0.75 * k, 0.05 * k, 0.08 * k, 0, Math.PI, 0); ctx.fill();
    },
    notre(ctx, k) {
      ctx.fillRect(-0.36 * k, -0.62 * k, 0.24 * k, 0.62 * k); ctx.fillRect(0.12 * k, -0.62 * k, 0.24 * k, 0.62 * k);
      ctx.fillRect(-0.12 * k, -0.4 * k, 0.24 * k, 0.4 * k);
      tri(ctx, -0.04 * k, -0.4 * k, 0, -0.95 * k, 0.04 * k, -0.4 * k);
      ctx.save(); ctx.globalCompositeOperation = "destination-out"; circle(ctx, 0, -0.28 * k, 0.07 * k); ctx.fill(); ctx.restore();
    },
    pyramid(ctx, k) {
      tri(ctx, -0.45 * k, 0, 0, -0.5 * k, 0.45 * k, 0);
      ctx.save(); ctx.globalCompositeOperation = "destination-out"; ctx.lineWidth = 0.012 * k; ctx.strokeStyle = "#000";
      for (let i = 1; i < 4; i++) { const y = -0.5 * k + i * 0.125 * k, hw = 0.45 * k * (i * 0.125 / 0.5); ctx.beginPath(); ctx.moveTo(-hw, y); ctx.lineTo(hw, y); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(0, -0.5 * k); ctx.lineTo(0, 0); ctx.stroke(); ctx.restore();
    },
    lamp(ctx, k) {
      ctx.fillRect(-0.02 * k, -0.85 * k, 0.04 * k, 0.85 * k); ctx.fillRect(-0.08 * k, -0.06 * k, 0.16 * k, 0.06 * k);
      poly(ctx, [[-0.07 * k, -0.85 * k], [0.07 * k, -0.85 * k], [0.05 * k, -1.0 * k], [-0.05 * k, -1.0 * k]]);
      tri(ctx, -0.08 * k, -1.0 * k, 0, -1.08 * k, 0.08 * k, -1.0 * k);
    },
    watArun(ctx, k) {
      ctx.fillRect(-0.5 * k, -0.12 * k, 1.0 * k, 0.12 * k);
      ctx.beginPath(); ctx.moveTo(-0.2 * k, -0.12 * k); ctx.bezierCurveTo(-0.2 * k, -0.6 * k, -0.06 * k, -0.95 * k, -0.02 * k, -1.15 * k);
      ctx.lineTo(0.02 * k, -1.15 * k); ctx.bezierCurveTo(0.06 * k, -0.95 * k, 0.2 * k, -0.6 * k, 0.2 * k, -0.12 * k); ctx.closePath(); ctx.fill();
      ctx.fillRect(-0.008 * k, -1.35 * k, 0.016 * k, 0.22 * k);
      [-0.38, 0.38].forEach(x => { ctx.beginPath(); ctx.moveTo((x - 0.08) * k, -0.12 * k); ctx.quadraticCurveTo((x - 0.06) * k, -0.45 * k, x * k, -0.6 * k); ctx.quadraticCurveTo((x + 0.06) * k, -0.45 * k, (x + 0.08) * k, -0.12 * k); ctx.closePath(); ctx.fill(); });
    },
    thaiRoof(ctx, k) {
      ctx.fillRect(-0.45 * k, -0.3 * k, 0.9 * k, 0.3 * k);
      [[0.55, -0.3], [0.42, -0.45], [0.3, -0.6]].forEach(([w, y]) => {
        tri(ctx, -w * k, y * k, 0, (y - 0.3) * k, w * k, y * k);
        [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(s * w * k, y * k); ctx.quadraticCurveTo(s * (w + 0.06) * k, (y - 0.02) * k, s * (w + 0.04) * k, (y - 0.1) * k); ctx.lineTo(s * (w - 0.04) * k, y * k); ctx.fill(); });
      });
      tri(ctx, -0.04 * k, -0.85 * k, 0, -1.25 * k, 0.04 * k, -0.85 * k);
    },
    mahanakhon(ctx, k) {
      ctx.fillRect(-0.12 * k, -1.3 * k, 0.24 * k, 1.3 * k);
      ctx.save(); ctx.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 14; i++) { const y = (-1.25 + i * 0.07) * k, x = (Math.sin(i * 0.8) * 0.07 + 0.05) * k; ctx.fillRect(x, y, 0.06 * k, 0.04 * k); }
      ctx.restore();
    },
    tuktuk(ctx, k, t) {
      const b = Math.abs(Math.sin(t * 4)) * -0.01 * k; ctx.save(); ctx.translate(0, b);
      roundRect(ctx, -0.45 * k, -0.6 * k, 0.85 * k, 0.07 * k, 0.03 * k); ctx.fill();
      ctx.fillRect(-0.42 * k, -0.55 * k, 0.03 * k, 0.3 * k); ctx.fillRect(0.34 * k, -0.55 * k, 0.03 * k, 0.3 * k);
      roundRect(ctx, -0.48 * k, -0.28 * k, 0.95 * k, 0.2 * k, 0.07 * k); ctx.fill();
      [-0.32, 0.32].forEach(x => { circle(ctx, x * k, -0.07 * k, 0.07 * k); ctx.fill(); });
      ctx.restore();
    },
    longtail(ctx, k, t) {
      const b = Math.sin(t * 1.6) * 0.01 * k; ctx.save(); ctx.translate(0, b);
      ctx.beginPath(); ctx.moveTo(-0.62 * k, -0.1 * k); ctx.quadraticCurveTo(-0.6 * k, -0.25 * k, -0.7 * k, -0.35 * k); ctx.lineTo(-0.5 * k, -0.1 * k); ctx.lineTo(0.45 * k, -0.1 * k); ctx.quadraticCurveTo(0.35 * k, 0.02 * k, 0.15 * k, 0.02 * k); ctx.lineTo(-0.5 * k, 0.02 * k); ctx.closePath(); ctx.fill();
      ctx.fillRect(-0.3 * k, -0.3 * k, 0.55 * k, 0.04 * k);
      const lw = ctx.lineWidth; ctx.lineWidth = 0.015 * k; ctx.beginPath(); ctx.moveTo(0.4 * k, -0.12 * k); ctx.lineTo(0.75 * k, 0.04 * k); ctx.stroke(); ctx.lineWidth = lw;
      ctx.restore();
    },
  };

  /* =========================================================
     make(): build the scenes and sounds for one city
     ========================================================= */
  function make(C) {
    const STOPS = C.stops, BPM = C.bpm, BEAT = 60 / BPM, BAR = BEAT * 4, beats = n => n * BEAT;
    const CLOUD = C.cloud || "#B9C4D6", CITY = C.city, NAME = C.city.charAt(0) + C.city.slice(1).toLowerCase();

    function sky(S, t, alpha = 0.5) {
      const { ctx, W, H, u, portrait } = S;
      if (C.sun) {
        ctx.save(); ctx.globalAlpha = alpha * 0.5; ctx.fillStyle = BRAND.sun;
        circle(ctx, W * (portrait ? 0.8 : 0.86), H * (portrait ? 0.08 : 0.14), (portrait ? 70 : 80) * u); ctx.fill(); ctx.restore();
      }
      ctx.save(); ctx.globalAlpha = alpha * 0.55; ctx.fillStyle = CLOUD;
      [[0.1, 0.16, 1], [0.5, 0.09, 0.75], [0.86, 0.2, 1.15]].forEach(([x0, y0, sc], i) => {
        const x = (((x0 + t * (0.006 + i * 0.002)) % 1.3) - 0.15) * W, y = H * (portrait ? y0 * 0.7 + 0.05 : y0 + 0.06);
        cloud(ctx, x, y, 130 * u * sc);
      });
      ctx.restore();
      ctx.save(); ctx.globalAlpha = alpha * 0.7; ctx.strokeStyle = BRAND.navy; ctx.lineWidth = 4 * u; ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (let i = 0; i < 3; i++) {
        const x = (((i * 0.37 + t * (0.025 + i * 0.006)) % 1.2) - 0.1) * W, y = H * (0.1 + i * 0.07) + Math.sin(t * 1.3 + i * 2) * 12 * u;
        const s = (16 + i * 4) * u, flap = Math.sin(t * 6 + i) * 0.35 * s;
        ctx.beginPath(); ctx.moveTo(x - s, y - flap); ctx.quadraticCurveTo(x - s * 0.45, y - s * 0.55 - flap * 0.3, x, y);
        ctx.quadraticCurveTo(x + s * 0.45, y - s * 0.55 - flap * 0.3, x + s, y - flap); ctx.stroke();
      }
      ctx.restore();
    }

    function skyline(S, baseY, hgt, t, start, { label = false } = {}) {
      const { ctx, W, u, portrait } = S;
      C.skyline.forEach((it, i) => {
        const p = easeOut(prog(t, start + i * 0.1, 0.7));
        if (p <= 0) return;
        const x = portrait ? W * (0.5 + (it.x - 0.5) * 1.05) : W * it.x, k = hgt * it.k;
        ctx.save(); ctx.globalAlpha = it.a * p;
        ctx.translate(x, baseY + (1 - p) * hgt * 0.35);
        ctx.fillStyle = it.c; ctx.strokeStyle = it.c; SKY[it.f](ctx, k, t); ctx.restore();
      });
      if (C.river) {
        const wp = easeOut(prog(t, start, 0.8));
        if (wp > 0) {
          ctx.save(); ctx.globalAlpha = 0.16 * wp; ctx.strokeStyle = C.river; ctx.lineWidth = 4 * u;
          for (let r = 0; r < 2; r++) {
            ctx.beginPath();
            for (let x = 0; x <= W; x += 20 * u) { const y = baseY - 10 * u - r * 16 * u + Math.sin(x / (60 * u) + t * 1.2 + r) * 4 * u; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      if (label) {
        const p = easeOut(prog(t, start + 0.8, 0.5));
        if (p > 0) {
          ctx.save(); ctx.globalAlpha = p * 0.8; setFont(ctx, "sub", (portrait ? 26 : 20) * u, 800); spacing(ctx, 6 * u);
          ctx.fillStyle = BRAND.muted; ctx.textAlign = "center"; ctx.fillText(`${CITY} · ${C.country}`, W / 2, baseY - hgt * 1.55); ctx.restore();
        }
      }
    }

    const icon = (ctx, st, R, t) => ICONS[st.icon](ctx, R, t, st.color, st);

    const intro = {
      dur: 3.4, chrome: false,
      draw(S, t) {
        const { ctx, W, H, portrait } = S;
        const lw = W * (portrait ? 0.82 : 0.56) * (0.94 + 0.06 * easeOut(prog(t, 0, 3.2))), lh = lw * LOGO_RATIO;
        drawLogo(ctx, t * 1.2, (W - lw) / 2, (H - lh) / 2, lw);
      },
    };

    const title = {
      dur: BAR * 4,
      draw(S, t) {
        const { ctx, W, H, u, portrait } = S;
        sky(S, t, 0.45);
        skyline(S, H - 8 * u, H * (portrait ? 0.14 : 0.21), t, 0.1);
        const py = H * (portrait ? 0.26 : 0.2), t1 = C.hello[0], t2 = `WELCOME TO ${CITY}!`, gp = 24 * u;
        let ps = 34 * u; setFont(ctx, "sub", ps, 800);
        let w1 = ctx.measureText(t1).width + ps * 1.8, w2 = ctx.measureText(t2).width + ps * 1.8;
        const fit = Math.min(1, (W * 0.92) / (w1 + gp + w2)); ps *= fit; w1 *= fit; w2 *= fit;
        const x1 = W / 2 - (w1 + gp + w2) / 2 + w1 / 2, x2 = x1 + w1 / 2 + gp + w2 / 2;
        pill(S, t1, x1, py, ps, prog(t, beats(1), 0.45), { bg: BRAND.red, fg: "#fff" });
        pill(S, t2, x2, py, ps, prog(t, beats(2), 0.45), { bg: BRAND.navy, fg: "#fff" });
        const g = easeOut(prog(t, beats(2.5), 0.4));
        if (g > 0) {
          ctx.save(); ctx.globalAlpha = g; setFont(ctx, "sub", (portrait ? 28 : 24) * u, 700); ctx.fillStyle = BRAND.muted; ctx.textAlign = "center";
          ctx.fillText(C.hello[1], W / 2, py + 34 * u * 2.1); ctx.restore();
        }
        eyebrow(S, "TRAVEL ENGLISH · A2–B1", W / 2, H * (portrait ? 0.4 : 0.38), easeOut(prog(t, beats(4), 0.4)));
        const sub = C.subtitle || "ENGLISH FOR TRAVEL";
        if (portrait) {
          const s = fitSize(ctx, `IN ${CITY}`, "display", 290 * u, W * 0.86), y = H * 0.52;
          riseText(ctx, "A DAY", W / 2, y, s, BRAND.navy, prog(t, beats(4.5), 0.6));
          riseText(ctx, `IN ${CITY}`, W / 2, y + s * 0.92, s, BRAND.navy, prog(t, beats(5), 0.6));
          slabText(ctx, sub, W / 2, y + s * 1.85, Math.min(s * 0.42, fitSize(ctx, sub, "display", s * 0.42, W * 0.8)), prog(t, beats(7), 0.45), prog(t, beats(7) + 0.15, 0.5));
        } else {
          const s = fitSize(ctx, `A DAY IN ${CITY}`, "display", 240 * u, W * 0.8), y = H * 0.58;
          riseText(ctx, `A DAY IN ${CITY}`, W / 2, y, s, BRAND.navy, prog(t, beats(4.5), 0.6));
          slabText(ctx, sub, W / 2, y + s * 0.76, s * 0.4, prog(t, beats(7), 0.45), prog(t, beats(7) + 0.15, 0.5));
        }
      },
    };

    const route = {
      dur: BAR * 3,
      draw(S, t) {
        const { ctx, W, H, u, portrait } = S;
        eyebrow(S, "TODAY'S TRIP", W / 2, H * (portrait ? 0.22 : 0.2), easeOut(prog(t, beats(0.5), 0.4)));
        const ts = fitSize(ctx, "6 STOPS · 6 USEFUL PHRASES", "display", 120 * u, W * 0.88);
        riseText(ctx, "6 STOPS · 6 USEFUL PHRASES", W / 2, H * (portrait ? 0.3 : 0.33), ts, BRAND.navy, prog(t, beats(1), 0.55));
        const pts = STOPS.map((_, i) => portrait
          ? [W * (i % 2 ? 0.68 : 0.32), H * (0.42 + i * 0.085)]
          : [W * (0.12 + i * 0.152), H * (0.62 + (i % 2 ? 0.1 : -0.04))]);
        const lp = easeInOut(prog(t, beats(2), beats(6)));
        ctx.save(); ctx.strokeStyle = BRAND.line; ctx.lineWidth = 6 * u; ctx.setLineDash([2 * u, 16 * u]); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(...pts[0]);
        const seg = lp * (pts.length - 1);
        for (let i = 1; i < pts.length && i - 1 < seg; i++) {
          const f = clamp(seg - (i - 1)), [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
          ctx.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f);
        }
        ctx.stroke(); ctx.restore();
        STOPS.forEach((st, i) => {
          const p = easeBack(prog(t, beats(2 + i), 0.4));
          if (p <= 0) return;
          const [x, y] = pts[i], R = (portrait ? 58 : 50) * u;
          ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
          shadow(ctx, u, true, 0.2); ctx.fillStyle = st.color; circle(ctx, 0, 0, R); ctx.fill(); shadow(ctx, u, false);
          ctx.save(); circle(ctx, 0, 0, R * 0.98); ctx.clip(); icon(ctx, st, R * 0.95, t + 2); ctx.restore();
          ctx.restore();
          ctx.save(); ctx.globalAlpha = clamp(p); setFont(ctx, "sub", (portrait ? 24 : 18) * u, 800); spacing(ctx, 2 * u);
          ctx.fillStyle = BRAND.navy; ctx.textAlign = portrait ? (i % 2 ? "right" : "left") : "center";
          const lx = portrait ? x + (i % 2 ? -R - 20 * u : R + 20 * u) : x, ly = portrait ? y + 8 * u : y + R + 40 * u;
          ctx.fillText(`${i + 1}. ${portrait ? st.place : st.short}`, lx, ly); ctx.restore();
        });
      },
    };

    const STOP_BARS = 4;
    function stopScene(i) {
      const st = STOPS[i];
      return {
        dur: BAR * STOP_BARS, wipe: i === 0,
        draw(S, t, dur) {
          const { ctx, W, H, u, portrait } = S;
          const out = i < STOPS.length - 1 ? easeInOut(prog(t, dur - 0.35, 0.35)) : 0;
          ctx.translate(-out * 80 * u, 0);
          const L = portrait
            ? { cx: W / 2, cy: H * 0.27, R: 230 * u, x: W / 2, align: "center", maxW: W * 0.88, yNum: H * 0.47, yPlace: H * 0.56, yCard: H * 0.6, placeSize: 170 * u, fPh: 54 * u }
            : { cx: W * 0.27, cy: H * 0.53, R: 225 * u, x: W * 0.47, align: "left", maxW: W * 0.47, yNum: H * 0.25, yPlace: H * 0.42, yCard: H * 0.48, placeSize: 140 * u, fPh: 46 * u };
          const pop = easeBack(prog(t, beats(1), 0.55));
          if (pop > 0) {
            ctx.save(); ctx.translate(L.cx, L.cy);
            ctx.save(); ctx.rotate(t * 0.25); ctx.setLineDash([6 * u, 16 * u]); ctx.strokeStyle = BRAND.line; ctx.lineWidth = 3 * u;
            ctx.globalAlpha = clamp(pop); circle(ctx, 0, 0, L.R * 1.2 * Math.min(1, pop)); ctx.stroke(); ctx.restore();
            ctx.scale(pop, pop);
            shadow(ctx, u, true, 0.22); ctx.fillStyle = st.color; circle(ctx, 0, 0, L.R); ctx.fill(); shadow(ctx, u, false);
            ctx.save(); circle(ctx, 0, 0, L.R * 0.98); ctx.clip(); icon(ctx, st, L.R, t - beats(1)); ctx.restore();
            ctx.restore();
          }
          eyebrow(S, `STOP ${i + 1} / ${STOPS.length}`, L.x, L.yNum, easeOut(prog(t, beats(2), 0.4)), L.align, st.color);
          const ps = fitSize(ctx, st.place, "display", L.placeSize, L.maxW);
          riseText(ctx, st.place, L.x, L.yPlace, ps, BRAND.navy, prog(t, beats(2.5), 0.55), L.align);
          const bp = easeOut(prog(t, beats(4), 0.45));
          let cardBottom = L.yCard;
          if (bp > 0) {
            const fs = L.fPh, padB = 32 * u, bar = 10 * u, bw = L.maxW, top = 40 * u;
            setFont(ctx, "sub", fs, 700);
            const lines = layoutRich(ctx, st.phrase, bw - padB * 2 - bar);
            const lh = fs * 1.4, bh = top + (lines.length - 1) * lh + fs * 1.1 + padB * 2;
            const bx = L.align === "center" ? L.x - bw / 2 : L.x, by = L.yCard + (1 - bp) * 30 * u;
            cardBottom = L.yCard + bh;
            ctx.save(); ctx.globalAlpha = bp;
            shadow(ctx, u, true, 0.12); ctx.fillStyle = "#fff"; roundRect(ctx, bx, by, bw, bh, 22 * u); ctx.fill(); shadow(ctx, u, false);
            ctx.save(); roundRect(ctx, bx, by, bw, bh, 22 * u); ctx.clip(); ctx.fillStyle = st.color; ctx.fillRect(bx, by, bar, bh); ctx.restore();
            setFont(ctx, "sub", 20 * u, 800); spacing(ctx, 4 * u); ctx.fillStyle = BRAND.muted; ctx.textAlign = "left";
            ctx.fillText(C.cardLabel || "SAY IT LIKE THIS", bx + bar + padB, by + padB + 14 * u); spacing(ctx, 0);
            ctx.restore();
            const ntok = lines.reduce((a, l) => a + l.tokens.length, 0);
            setFont(ctx, "sub", fs, 700);
            drawRich(ctx, lines, L.align === "center" ? bx + bw / 2 + bar / 2 : bx + bar + padB, by + padB + top + fs * 0.88, fs, lh, {
              align: L.align === "center" ? "center" : "left", color: BRAND.navy, hlBg: st.color, hlColor: "#fff",
              reveal: k => prog(t, beats(4.5) + k * BEAT / 4, 0.3), hlP: prog(t, beats(4.5) + Math.max(ntok * BEAT / 4, beats(2)) + beats(0.5), 0.35),
            });
          }
          const wp = easeBack(prog(t, beats(9), 0.45));
          if (wp > 0) {
            const fs = (portrait ? 40 : 34) * u, y = cardBottom + (portrait ? 100 : 90) * u;
            ctx.save(); ctx.globalAlpha = clamp(wp);
            setFont(ctx, "sub", 22 * u, 800); spacing(ctx, 4 * u); ctx.fillStyle = st.color; ctx.textAlign = L.align;
            ctx.fillText("USEFUL WORD", L.x, y - fs * 1.2); spacing(ctx, 0);
            let f = fs;
            setFont(ctx, "sub", f, 800); let ww = ctx.measureText(st.word).width;
            setFont(ctx, "sub", f * 0.9, 600); let mw = ctx.measureText(" = " + st.means).width;
            if (ww + mw > L.maxW) { const s = L.maxW / (ww + mw); f *= s; ww *= s; mw *= s; }
            const x0 = L.align === "center" ? L.x - (ww + mw) / 2 : L.x;
            setFont(ctx, "sub", f, 800); ctx.fillStyle = BRAND.navy; ctx.textAlign = "left"; ctx.fillText(st.word, x0, y);
            setFont(ctx, "sub", f * 0.9, 600); ctx.fillStyle = BRAND.muted; ctx.fillText(" = " + st.means, x0 + ww, y);
            ctx.restore();
          }
          fadeOut(S, out);
        },
      };
    }

    const recap = {
      dur: BAR * 4,
      draw(S, t) {
        const { ctx, W, H, u, portrait } = S;
        eyebrow(S, "WELL DONE!", W / 2, H * 0.15, easeOut(prog(t, beats(0.5), 0.4)));
        const head = `YOUR ${CITY} PHRASES`, ts = fitSize(ctx, head, "display", 110 * u, W * 0.86);
        riseText(ctx, head, W / 2, H * (portrait ? 0.22 : 0.26), ts, BRAND.navy, prog(t, beats(1), 0.5));
        const cols = portrait ? 1 : 3, gap = 26 * u, gw = W * (portrait ? 0.88 : 0.9);
        const cw = (gw - gap * (cols - 1)) / cols, ch = (portrait ? 170 : 200) * u, top = H * (portrait ? 0.26 : 0.33);
        STOPS.forEach((st, k) => {
          const p = easeBack(prog(t, beats(2 + k), 0.4));
          if (p <= 0) return;
          const c = k % cols, r = Math.floor(k / cols);
          const x = W / 2 - gw / 2 + c * (cw + gap), y = top + r * (ch + gap);
          ctx.save(); ctx.translate(x + cw / 2, y + ch / 2); ctx.scale(p, p);
          shadow(ctx, u, true, 0.12); ctx.fillStyle = "#fff"; roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 20 * u); ctx.fill(); shadow(ctx, u, false);
          ctx.save(); roundRect(ctx, -cw / 2, -ch / 2, cw, ch, 20 * u); ctx.clip(); ctx.fillStyle = st.color; ctx.fillRect(-cw / 2, -ch / 2, 10 * u, ch); ctx.restore();
          const R = 30 * u, ix = -cw / 2 + 34 * u + R, iy = -ch / 2 + 30 * u + R;
          ctx.fillStyle = st.color; circle(ctx, ix, iy, R); ctx.fill();
          ctx.save(); circle(ctx, ix, iy, R * 0.98); ctx.clip(); ctx.translate(ix, iy); icon(ctx, st, R, 3); ctx.restore();
          setFont(ctx, "sub", 18 * u, 800); spacing(ctx, 3 * u); ctx.fillStyle = st.color; ctx.textAlign = "left";
          const pl = st.place, maxPl = cw - (ix + R + 16 * u + cw / 2) - 16 * u;
          if (ctx.measureText(pl).width > maxPl) setFont(ctx, "sub", 18 * u * maxPl / ctx.measureText(pl).width, 800);
          ctx.fillText(pl, ix + R + 16 * u, iy + 6 * u); spacing(ctx, 0);
          const fs = (portrait ? 34 : 28) * u; setFont(ctx, "sub", fs, 700);
          const lines = layoutRich(ctx, st.phrase, cw - 70 * u);
          drawRich(ctx, lines, -cw / 2 + 34 * u, iy + R + fs * 1.5, fs, fs * 1.35, { color: BRAND.navy, hlBg: null, hlText: st.color });
          ctx.restore();
        });
      },
    };

    const tip = {
      dur: BAR * 3,
      draw(S, t) {
        const { ctx, W, H, u, portrait } = S;
        sky(S, t, 0.3);
        eyebrow(S, C.tip.eyebrow, W / 2, H * (portrait ? 0.27 : 0.2), easeOut(prog(t, beats(0.5), 0.4)));
        const head = C.tip.head || "SPEAK LIKE A LOCAL!";
        const s1 = fitSize(ctx, head, "display", (portrait ? 150 : 140) * u, W * 0.88);
        riseText(ctx, head, W / 2, H * (portrait ? 0.36 : 0.35), s1, BRAND.navy, prog(t, beats(1), 0.55));
        let fs = (portrait ? 40 : 36) * u;
        setFont(ctx, "sub", fs, 800);
        const widest = Math.max(...C.tip.words.map(([w, m]) => ctx.measureText(`${w} = ${m}`).width + fs * 1.8));
        const room = portrait ? W * 0.9 : W * 0.32;
        if (widest > room) fs *= room / widest;
        C.tip.words.forEach(([w, m], i) => {
          const x = portrait ? W / 2 : W / 2 + (i % 2 ? 1 : -1) * W * 0.17;
          const y = portrait ? H * 0.44 + i * (portrait ? 40 : 36) * u * 2.45 : H * 0.47 + Math.floor(i / 2) * 36 * u * 2.6;
          pill(S, `${w} = ${m}`, x, y, fs, prog(t, beats(3 + i), 0.4), { bg: i % 2 ? "#fff" : BRAND.navy, fg: i % 2 ? BRAND.navy : "#fff" });
        });
        const yT = H * (portrait ? 0.7 : 0.72), tp = prog(t, beats(8), 0.4);
        if (tp > 0) {
          ctx.save(); ctx.globalAlpha = clamp(tp); ctx.fillStyle = BRAND.muted; ctx.textAlign = "center";
          setFont(ctx, "sub", fitSize(ctx, C.tip.q, "sub", (portrait ? 40 : 36) * u, W * 0.9, 700), 700);
          ctx.fillText(C.tip.q, W / 2, yT); ctx.restore();
        }
        pill(S, C.tip.a, W / 2, yT + (portrait ? 110 : 95) * u, (portrait ? 56 : 50) * u, prog(t, beats(9), 0.45), { bg: BRAND.red, fg: "#fff" });
      },
    };

    const endCard = {
      dur: BAR * 3, chrome: false,
      draw(S, t) {
        const { ctx, W, H, u, portrait } = S;
        sky(S, t, 0.4);
        skyline(S, H, H * (portrait ? 0.13 : 0.18), t, 0.4, { label: true });
        const lw = W * (portrait ? 0.7 : 0.3), lh = lw * LOGO_RATIO, ly = H * (portrait ? 0.17 : 0.09);
        const p = easeOut(prog(t, 0.2, 0.6));
        if (p > 0) {
          ctx.save(); ctx.globalAlpha = p; const s = 0.92 + 0.08 * p;
          ctx.translate(W / 2, ly + lh / 2); ctx.scale(s, s); drawLogo(ctx, 99, -lw / 2, -lh / 2, lw); ctx.restore();
        }
        const yA = ly + lh + (portrait ? 130 : 95) * u;
        eyebrow(S, "MORE LESSONS AT", W / 2, yA, easeOut(prog(t, beats(1), 0.4)), "center", BRAND.navy);
        const s2 = fitSize(ctx, "YORKEDU.STUDY", "display", (portrait ? 150 : 130) * u, W * 0.8);
        slabText(ctx, "YORKEDU.STUDY", W / 2, yA + s2 * 0.98, s2, prog(t, beats(2), 0.45), prog(t, beats(2) + 0.15, 0.5));
        const sp = easeOut(prog(t, beats(4), 0.5));
        if (sp > 0) {
          ctx.save(); ctx.globalAlpha = sp; ctx.fillStyle = BRAND.muted; ctx.textAlign = "center";
          const slogan = "Connect with the world. Grow beyond borders.";
          setFont(ctx, "sub", fitSize(ctx, slogan, "sub", (portrait ? 40 : 32) * u, W * 0.88, 600), 600);
          ctx.fillText(slogan, W / 2, yA + s2 * 0.98 + (portrait ? 100 : 80) * u); ctx.restore();
        }
      },
    };

    const ORDER = [["intro", intro], ["title", title], ["route", route], ...STOPS.map((_, i) => [`stop${i}`, stopScene(i)]), ["recap", recap], ["tip", tip], ["end", endCard]];
    const scenes = ORDER.map(([, s]) => s);
    const IDX = Object.fromEntries(ORDER.map(([n], i) => [n, i]));

    /* sound: the city's tune plus effects on the beat (all notes in D major / B minor) */
    function cues(tl, sfx) {
      const out = [], at = (k, x, fn) => out.push({ t: tl.starts[k] + x, fn });
      const P = [74, 76, 78, 81, 83, 86];
      at(IDX.intro, 0, T => sfx.sting(T, 1.2));
      at(IDX.title, beats(1), T => sfx.pop(T, 78));
      at(IDX.title, beats(2), T => sfx.pop(T, 83));
      at(IDX.title, beats(4.5), T => sfx.impact(T, 0.3));
      at(IDX.title, beats(7), T => sfx.whoosh(T, 0.04));
      at(IDX.route, beats(1), T => sfx.pop(T, 74, 0.06));
      STOPS.forEach((_, i) => at(IDX.route, beats(2 + i), T => sfx.pluck(T, P[i], 0.06)));
      STOPS.forEach((_, i) => {
        const k = IDX[`stop${i}`];
        at(k, beats(1), T => sfx.pop(T, P[i] - 12, 0.07));
        at(k, beats(2.5), T => sfx.pluck(T, P[i], 0.04));
        at(k, beats(4), T => sfx.ding(T, 78, 0.02));
        at(k, beats(9), T => sfx.pluck(T, 81, 0.04));
      });
      at(IDX.recap, beats(1), T => sfx.pop(T, 74, 0.06));
      STOPS.forEach((_, i) => at(IDX.recap, beats(2 + i), T => sfx.pluck(T, P[i], 0.05)));
      [0, 1, 2, 3].forEach(i => at(IDX.tip, beats(3 + i), T => sfx.pop(T, [74, 78, 81, 78][i], 0.05)));
      at(IDX.tip, beats(9), T => sfx.correct(T));
      at(IDX.end, 0, T => sfx.finale(T));
      const S0 = tl.starts, start = n => S0[IDX[n]];
      return out.concat(C.music(sfx, S0[IDX.title], S0[IDX.end] + 0.1, start));
    }

    return YorkVideo.mount({
      el: document.getElementById("app"),
      title: `York English · Lesson video · A day in ${C.name || NAME}`,
      label: "TRAVEL ENGLISH",
      fileBase: `york-a-day-in-${C.file}`,
      scenes, cues,
    });
  }

  window.CityDay = { make, ICONS, SKY };
})();
