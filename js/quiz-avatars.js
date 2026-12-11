/* =========================================================
   YORK ENGLISH — Live quiz avatars ("quiz pals")

   Real animals only, drawn flat: solid friendly colours, no
   gradients and no outlines. A player's avatar is
   { animal, bg, extra }, for example
   { animal: "fox", bg: "sky", extra: "glasses" }.

   window.YorkPals.draw(avatar, { size, label }) returns an SVG string.
   window.YorkPals.random() returns a random avatar.
   Used by js/play.js (students) and js/live-quiz.js (class screen).
   ========================================================= */
(function () {
  "use strict";
  const INK = "#2A2540";
  const BLUSH = "#FF8FA3";
  let uid = 0;

  /* ---------- shared face parts (200 x 200 canvas) ---------- */
  const circle = (cx, cy, r, f) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}"/>`;
  const ellipse = (cx, cy, rx, ry, f, extra) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}"${extra || ""}/>`;
  const both = (fn) => fn(1) + fn(-1); // draw a part on the left (1) and mirrored on the right (-1)
  const mx = (x, s) => (s === 1 ? x : 200 - x);

  /* Dark eyes with a shine, or white eyes with a pupil (for dark faces). */
  const eyes = (y, gap, kind) => both((s) => {
    const x = mx(100 - (gap || 22), s);
    if (kind === "white") return circle(x, y, 8, "#fff") + circle(x + 1, y + 1, 5, INK) + circle(x + 2.6, y - 1.2, 1.8, "#fff");
    return ellipse(x, y, 7, 8.5, INK) + circle(x + 2.4, y - 3, 2.6, "#fff");
  });
  const cheeks = (y, gap) => both((s) => ellipse(mx(100 - (gap || 34), s), y, 9, 6, BLUSH, ' opacity=".6"'));
  const nose = (y, w, f) => `<path d="M${100 - w} ${y}Q100 ${y - w * 0.35} ${100 + w} ${y}Q${100 + w * 0.5} ${y + w} 100 ${y + w * 1.05}Q${100 - w * 0.5} ${y + w} ${100 - w} ${y}Z" fill="${f || INK}"/>`;
  const smile = (y, w) => `<path d="M100 ${y - 5}V${y}M${100 - (w || 10)} ${y - 2}Q${100 - (w || 10) / 2} ${y + 6} 100 ${y}Q${100 + (w || 10) / 2} ${y + 6} ${100 + (w || 10)} ${y - 2}" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const grin = (y, w) => `<path d="M${100 - w} ${y}Q100 ${y + w * 0.9} ${100 + w} ${y}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
  const whiskers = (y, c) => both((s) => `<path d="M${mx(66, s)} ${y}L${mx(34, s)} ${y - 6}M${mx(66, s)} ${y + 6}L${mx(34, s)} ${y + 8}" stroke="${c || INK}" stroke-width="2.2" stroke-linecap="round" opacity=".45"/>`);
  const shoulders = (c) => ellipse(100, 214, 66, 46, c);

  /* ---------- the animals ---------- */
  const ANIMALS = [
    { id: "fox", label: "Fox", c: "#F47B20", top: 60, eyeY: 108, avoid: ["orange", "sunny"], art: () => {
      const o = "#F47B20", w = "#FFF4E6";
      return shoulders(o) +
        both((s) => `<path d="M${mx(52, s)} 94L${mx(46, s)} 34L${mx(94, s)} 66Z" fill="${o}"/><path d="M${mx(58, s)} 80L${mx(54, s)} 48L${mx(82, s)} 66Z" fill="#4A2A1A"/>`) +
        `<path d="M100 58C138 58 160 82 162 108C163 128 140 156 100 166C60 156 37 128 38 108C40 82 62 58 100 58Z" fill="${o}"/>` +
        both((s) => `<path d="M${mx(38, s)} 108C${mx(54, s)} 112 ${mx(76, s)} 120 ${mx(88, s)} 134C${mx(94, s)} 144 ${mx(98, s)} 156 100 166C${mx(60, s)} 156 ${mx(37, s)} 128 ${mx(38, s)} 108Z" fill="${w}"/>`) +
        eyes(108) + nose(134, 7) + smile(150, 8) + cheeks(128, 40);
    } },
    { id: "cat", label: "Cat", c: "#8E99B0", top: 64, eyeY: 110, art: () => {
      const g = "#8E99B0", l = "#F4F1EC";
      return shoulders(g) +
        both((s) => `<path d="M${mx(46, s)} 100L${mx(52, s)} 36L${mx(96, s)} 70Z" fill="${g}"/><path d="M${mx(58, s)} 84L${mx(60, s)} 52L${mx(84, s)} 70Z" fill="#FFB3C1"/>`) +
        `<path d="M100 62C140 62 162 86 162 114C162 144 136 166 100 166C64 166 38 144 38 114C38 86 60 62 100 62Z" fill="${g}"/>` +
        `<path d="M100 66V82M86 68L89 80M114 68L111 80" stroke="#6E7890" stroke-width="5" stroke-linecap="round"/>` +
        circle(89, 140, 15, l) + circle(111, 140, 15, l) + ellipse(100, 152, 12, 9, l) +
        eyes(110, 24) + nose(132, 6, "#FF7F98") + smile(146, 9) + whiskers(140) + cheeks(126, 42);
    } },
    { id: "dog", label: "Dog", c: "#D99A5B", top: 60, eyeY: 108, art: () => {
      const t = "#D99A5B", w = "#FFF8EE", e = "#7A4A26";
      return shoulders(t) +
        `<path d="M100 60C136 60 154 84 154 116C154 146 132 168 100 168C68 168 46 146 46 116C46 84 64 60 100 60Z" fill="${t}"/>` +
        `<path d="M92 60C96 74 94 96 88 116H112C106 96 104 74 108 60C104 59 96 59 92 60Z" fill="${w}"/>` + ellipse(100, 142, 30, 25, w) +
        both((s) => `<path d="M${mx(58, s)} 72C${mx(34, s)} 74 ${mx(22, s)} 104 ${mx(28, s)} 140C${mx(31, s)} 156 ${mx(48, s)} 158 ${mx(56, s)} 146C${mx(62, s)} 128 ${mx(62, s)} 98 ${mx(66, s)} 80Z" fill="${e}"/>`) +
        eyes(108, 24) + nose(128, 10) + `<path d="M95 147Q100 162 105 147Z" fill="#FF6F91"/>` + smile(146, 10) + cheeks(130, 38);
    } },
    { id: "bear", label: "Bear", c: "#A0693F", top: 56, eyeY: 108, art: () => {
      const b = "#A0693F", l = "#E3B887";
      return shoulders(b) +
        both((s) => circle(mx(58, s), 66, 20, b) + circle(mx(58, s), 66, 11, l)) +
        circle(100, 114, 58, b) + ellipse(100, 140, 28, 22, l) +
        eyes(108) + nose(128, 9) + smile(144, 9) + cheeks(130, 38);
    } },
    { id: "panda", label: "Panda", c: "#FFFFFF", top: 56, eyeY: 110, art: () => {
      const k = "#2B2D3A";
      return shoulders(k) +
        both((s) => circle(mx(56, s), 64, 20, k)) +
        ellipse(100, 114, 60, 56, "#fff") +
        both((s) => ellipse(mx(76, s), 110, 14, 19, k, ` transform="rotate(${35 * s} ${mx(76, s)} 110)"`)) +
        ellipse(100, 140, 22, 16, "#EEF0F4") +
        eyes(110, 23, "white") + nose(132, 7, k) + smile(147, 8) + cheeks(134, 42);
    } },
    { id: "koala", label: "Koala", c: "#A7AFC0", top: 64, eyeY: 108, art: () => {
      const g = "#A7AFC0";
      return shoulders(g) +
        both((s) => circle(mx(50, s), 78, 30, g) + circle(mx(54, s), 82, 18, "#EDE7F1")) +
        ellipse(100, 116, 56, 52, g) +
        eyes(108, 26) + ellipse(100, 130, 12, 17, "#3D3A4B") + ellipse(96, 123, 3, 5, "#fff", ' opacity=".5"') +
        `<path d="M93 154Q100 160 107 154" stroke="${INK}" stroke-width="3" stroke-linecap="round" fill="none"/>` + cheeks(132, 38);
    } },
    { id: "tiger", label: "Tiger", c: "#FF9233", top: 60, eyeY: 108, avoid: ["orange", "sunny"], art: () => {
      const o = "#FF9233", w = "#FFF6EC", k = "#2B2D3A";
      return shoulders(o) +
        both((s) => circle(mx(58, s), 66, 18, o) + circle(mx(58, s), 66, 9, w)) +
        ellipse(100, 114, 60, 54, o) +
        ellipse(82, 142, 22, 16, w) + ellipse(118, 142, 22, 16, w) + ellipse(100, 154, 14, 10, w) +
        `<path d="M100 62L93 72L100 84L107 72Z" fill="${k}"/><path d="M84 66L86 78L80 72Z M116 66L114 78L120 72Z" fill="${k}"/>` +
        both((s) => `<path d="M${mx(41, s)} 100L${mx(62, s)} 106L${mx(42, s)} 112Z" fill="${k}"/><path d="M${mx(43, s)} 122L${mx(60, s)} 122L${mx(46, s)} 130Z" fill="${k}"/>`) +
        eyes(108) + nose(134, 7, "#FF7F98") + smile(148, 8) + cheeks(130, 44);
    } },
    { id: "lion", label: "Lion", c: "#FFC857", top: 50, eyeY: 110, avoid: ["sunny", "orange"], art: () => {
      const m = "#D9792B", f = "#FFC857";
      let mane = circle(100, 114, 62, m);
      for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; mane += circle((100 + Math.cos(a) * 62).toFixed(1), (114 + Math.sin(a) * 62).toFixed(1), 17, m); }
      return shoulders(f) + mane +
        both((s) => circle(mx(66, s), 72, 13, f) + circle(mx(66, s), 72, 7, "#E0A63A")) +
        ellipse(100, 116, 48, 46, f) + ellipse(100, 140, 26, 19, "#FFF0CC") +
        eyes(110, 20) + nose(132, 7, "#6B3A1E") + smile(146, 8) + cheeks(130, 34);
    } },
    { id: "rabbit", label: "Rabbit", c: "#E6E3EC", top: 70, eyeY: 112, art: () => {
      const g = "#E6E3EC";
      return shoulders(g) +
        both((s) => `<g transform="rotate(${-8 * s} ${mx(75, s)} 90)"><rect x="${mx(75, s) - 13}" y="12" width="26" height="80" rx="13" fill="${g}"/><rect x="${mx(75, s) - 7}" y="22" width="14" height="60" rx="7" fill="#FFB3C6"/></g>`) +
        ellipse(100, 120, 54, 50, g) +
        circle(92, 140, 11, "#fff") + circle(108, 140, 11, "#fff") +
        `<rect x="95" y="146" width="10" height="9" rx="2" fill="#fff"/><path d="M100 146V155" stroke="#E6E3EC" stroke-width="1.5"/>` +
        eyes(112, 22) + nose(130, 5, "#FF7F98") + cheeks(132, 36);
    } },
    { id: "mouse", label: "Mouse", c: "#A9ACBD", top: 70, eyeY: 112, art: () => {
      const g = "#A9ACBD";
      return shoulders(g) +
        both((s) => circle(mx(52, s), 70, 30, g) + circle(mx(52, s), 70, 19, "#FFB3C6")) +
        ellipse(100, 120, 50, 48, g) + ellipse(100, 144, 20, 14, "#C9CBD8") +
        eyes(112, 20) + circle(100, 136, 6, "#FF7F98") + smile(150, 7) + whiskers(142) + cheeks(132, 34);
    } },
    { id: "monkey", label: "Monkey", c: "#8B5A3C", top: 56, eyeY: 108, art: () => {
      const b = "#8B5A3C", k = "#F3C9A1";
      return shoulders(b) +
        both((s) => circle(mx(40, s), 112, 16, b) + circle(mx(40, s), 112, 9, k)) +
        circle(100, 112, 54, b) +
        `<path d="M92 60C94 46 108 44 112 52C106 51 102 55 101 60Z" fill="${b}"/>` +
        circle(82, 106, 20, k) + circle(118, 106, 20, k) + ellipse(100, 136, 34, 26, k) +
        eyes(108, 18) + circle(96, 128, 2.5, INK) + circle(104, 128, 2.5, INK) + grin(140, 14) + cheeks(130, 30);
    } },
    { id: "owl", label: "Owl", c: "#8C5A3C", top: 54, eyeY: 106, art: () => {
      const b = "#8C5A3C", l = "#F7E6C8";
      return both((s) => `<path d="M${mx(46, s)} 78L${mx(42, s)} 40L${mx(76, s)} 60Z" fill="${b}"/>`) +
        `<path d="M100 52C140 52 160 80 160 120C160 166 136 210 100 210C64 210 40 166 40 120C40 80 60 52 100 52Z" fill="${b}"/>` +
        ellipse(100, 176, 36, 30, l) +
        `<path d="M86 168l6 6 6-6M102 168l6 6 6-6M94 182l6 6 6-6" stroke="#C9A97F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>` +
        circle(77, 106, 24, l) + circle(123, 106, 24, l) +
        both((s) => circle(mx(77, s), 106, 14, "#fff") + circle(mx(77, s) + 1, 107, 8, INK) + circle(mx(77, s) + 3.5, 103.5, 2.6, "#fff")) +
        `<path d="M91 124H109L100 142Z" fill="#F9A03F"/>`;
    } },
    { id: "penguin", label: "Penguin", c: "#2E3448", top: 54, eyeY: 112, avoid: ["blue"], art: () => {
      const k = "#2E3448";
      return `<path d="M100 50C142 50 162 84 162 124C162 166 140 210 100 210C60 210 38 166 38 124C38 84 58 50 100 50Z" fill="${k}"/>` +
        ellipse(100, 196, 42, 30, "#fff") +
        circle(80, 114, 24, "#fff") + circle(120, 114, 24, "#fff") + ellipse(100, 138, 38, 30, "#fff") +
        eyes(112, 20) + `<path d="M88 128Q100 120 112 128Q100 142 88 128Z" fill="#FFA62B"/>` + cheeks(134, 34);
    } },
    { id: "frog", label: "Frog", c: "#6CC24A", top: 72, eyeY: 74, avoid: ["mint"], art: () => {
      const g = "#6CC24A";
      return shoulders(g) +
        both((s) => circle(mx(70, s), 74, 22, g)) +
        ellipse(100, 120, 62, 46, g) + ellipse(100, 146, 40, 18, "#A8E08A") +
        both((s) => circle(mx(70, s), 74, 15, "#fff") + circle(mx(70, s) + 1, 75, 8, INK) + circle(mx(70, s) + 3.5, 71.5, 2.6, "#fff")) +
        circle(94, 112, 2.5, "#3E7A2A") + circle(106, 112, 2.5, "#3E7A2A") +
        `<path d="M66 126Q100 152 134 126" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" fill="none"/>` + cheeks(130, 46);
    } },
    { id: "elephant", label: "Elephant", c: "#95A3C2", top: 54, eyeY: 104, art: () => {
      const g = "#95A3C2";
      return shoulders(g) +
        both((s) => ellipse(mx(46, s), 108, 32, 40, "#8392B4") + ellipse(mx(48, s), 110, 20, 27, "#F5B5C8")) +
        ellipse(100, 104, 48, 50, g) +
        `<path d="M88 118C88 150 90 172 104 178C114 182 122 174 116 166C108 168 106 162 106 150L112 118Z" fill="${g}"/>` +
        eyes(104, 20) + cheeks(124, 32) + `<path d="M84 140Q80 148 86 152" stroke="${INK}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    } },
    { id: "pig", label: "Pig", c: "#F7A1B5", top: 62, eyeY: 106, avoid: ["pink", "coral"], art: () => {
      const p = "#F7A1B5";
      return shoulders(p) +
        both((s) => `<path d="M${mx(54, s)} 80L${mx(50, s)} 40L${mx(88, s)} 62Z" fill="${p}"/><path d="M${mx(58, s)} 70L${mx(56, s)} 50L${mx(76, s)} 62Z" fill="#E9839C"/>`) +
        ellipse(100, 114, 58, 52, p) + ellipse(100, 134, 22, 16, "#F07E98") +
        ellipse(93, 134, 3.5, 5.5, "#B2506A") + ellipse(107, 134, 3.5, 5.5, "#B2506A") +
        eyes(106, 24) + grin(154, 8) + cheeks(128, 40);
    } },
    { id: "raccoon", label: "Raccoon", c: "#9A9EAD", top: 60, eyeY: 108, art: () => {
      const g = "#9A9EAD", l = "#F2F2F5", k = "#33364A";
      return shoulders(g) +
        both((s) => `<path d="M${mx(52, s)} 84L${mx(56, s)} 42L${mx(90, s)} 64Z" fill="${g}"/><path d="M${mx(60, s)} 74L${mx(62, s)} 52L${mx(80, s)} 64Z" fill="${l}"/>`) +
        `<path d="M100 60C140 60 162 86 162 112C162 138 138 160 100 166C62 160 38 138 38 112C38 86 60 60 100 60Z" fill="${g}"/>` +
        `<path d="M96 62H104L102 92H98Z" fill="${k}"/>` + ellipse(100, 142, 26, 20, l) +
        `<path d="M42 104C56 92 84 94 100 106C116 94 144 92 158 104C150 124 120 124 100 116C80 124 50 124 42 104Z" fill="${k}"/>` +
        eyes(108, 24, "white") + nose(134, 7) + smile(150, 8);
    } },
    { id: "chick", label: "Chick", c: "#FFD23F", top: 58, eyeY: 106, avoid: ["sunny", "orange"], art: () => {
      const y = "#FFD23F";
      return `<path d="M96 60C88 44 98 34 104 44C108 34 118 40 110 58Z" fill="${y}"/>` +
        circle(100, 124, 64, y) +
        both((s) => `<path d="M${mx(40, s)} 150C${mx(30, s)} 168 ${mx(40, s)} 186 ${mx(58, s)} 182Z" fill="#F2B90C"/>`) +
        eyes(106, 22) + `<path d="M88 124L100 116L112 124L100 136Z" fill="#FF8A1F"/>` + cheeks(128, 38);
    } },
  ];

  const COLOURS = [
    { id: "sky", label: "Sky blue", c: "#4CC9F0" },
    { id: "blue", label: "Blue", c: "#3A86FF" },
    { id: "lilac", label: "Purple", c: "#9B5DE5" },
    { id: "pink", label: "Pink", c: "#F15BB5" },
    { id: "coral", label: "Coral", c: "#FF6B6B" },
    { id: "orange", label: "Orange", c: "#FF9F1C" },
    { id: "sunny", label: "Yellow", c: "#FFD166" },
    { id: "mint", label: "Mint", c: "#06D6A0" },
  ];

  const EXTRAS = [
    { id: "none", label: "Nothing" },
    { id: "glasses", label: "Glasses" },
    { id: "shades", label: "Sunglasses" },
    { id: "bow", label: "Bow tie" },
    { id: "flower", label: "Flower" },
    { id: "hat", label: "Party hat" },
  ];

  const EXTRA = {
    none: () => "",
    glasses: (a) => both((s) => circle(mx(78, s), a.eyeY, 15, "rgba(255,255,255,.25)")) +
      both((s) => `<circle cx="${mx(78, s)}" cy="${a.eyeY}" r="15" fill="none" stroke="${INK}" stroke-width="4"/>`) +
      `<path d="M93 ${a.eyeY - 2}Q100 ${a.eyeY - 7} 107 ${a.eyeY - 2}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    shades: (a) => both((s) => `<rect x="${mx(78, s) - 17}" y="${a.eyeY - 11}" width="34" height="22" rx="10" fill="#22263A"/><path d="M${mx(78, s) - 9} ${a.eyeY - 4}l6 -4" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`) +
      `<path d="M95 ${a.eyeY - 3}H105" stroke="#22263A" stroke-width="5" stroke-linecap="round"/>`,
    bow: () => `<path d="M100 178L78 166V190ZM100 178L122 166V190Z" fill="#E50920"/>` + circle(100, 178, 6, "#B8061A"),
    flower: (a) => {
      const cx = 140, cy = a.top + 10;
      let p = "";
      for (let i = 0; i < 5; i++) { const t = (i / 5) * Math.PI * 2 - Math.PI / 2; p += circle((cx + Math.cos(t) * 9).toFixed(1), (cy + Math.sin(t) * 9).toFixed(1), 7, "#FF6FA5"); }
      return p + circle(cx, cy, 5.5, "#FFD23F");
    },
    hat: (a) => {
      const t = a.top;
      return `<path d="M82 ${t + 4}L100 ${t - 40}L118 ${t + 4}Z" fill="#3A86FF"/>` +
        `<path d="M93 ${t - 22}L107 ${t - 22}L110 ${t - 14}L90 ${t - 14}ZM86 ${t - 6}L114 ${t - 6}L117 ${t + 2}L83 ${t + 2}Z" fill="#FFD166"/>` +
        circle(100, t - 42, 7, "#FF6B6B");
    },
  };

  const find = (list, id, fallback) => list.find((x) => x.id === id) || list.find((x) => x.id === fallback);
  const rand = (list) => list[Math.floor(Math.random() * list.length)];

  function draw(av, opts) {
    const o = opts || {};
    const v = av || {};
    const a = find(ANIMALS, v.animal, "fox");
    const bg = find(COLOURS, v.bg, "sky");
    const ex = find(EXTRAS, v.extra, "none");
    const id = "yp" + (++uid);
    const size = o.size ? ` width="${o.size}" height="${o.size}"` : "";
    const label = String(o.label || a.label).replace(/[<>&"]/g, "");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"${size} role="img" aria-label="${label}">` +
      `<defs><clipPath id="${id}"><circle cx="100" cy="100" r="100"/></clipPath></defs>` +
      `<g clip-path="url(#${id})"><rect width="200" height="200" fill="${bg.c}"/>` +
      `<circle cx="168" cy="36" r="34" fill="#fff" opacity=".18"/><circle cx="24" cy="170" r="26" fill="#fff" opacity=".14"/>` +
      a.art() + EXTRA[ex.id](a) + "</g></svg>";
  }

  function random(animal) {
    const a = animal ? find(ANIMALS, animal, "fox") : rand(ANIMALS);
    const bgs = COLOURS.filter((c) => !(a.avoid || []).includes(c.id));
    return { animal: a.id, bg: rand(bgs).id, extra: Math.random() < 0.6 ? rand(EXTRAS.slice(1)).id : "none" };
  }

  window.YorkPals = { draw, random, ANIMALS, COLOURS, EXTRAS };
})();
