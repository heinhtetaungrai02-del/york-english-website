/* =========================================================
   YORK ENGLISH — York Salon: create your avatar (My Progress page)

   Students pick a character (real animals and fantasy creatures),
   then add a face, hats and a background, in the style of quiz-game avatars. It is
   saved only in this browser (localStorage "york-avatar-v2"),
   like the rest of My Progress. Some items unlock with XP.

   window.YorkAvatar.draw(choices) returns the avatar as SVG,
   so other pages can show it too.
   ========================================================= */
(function () {
  const KEY = "york-avatar-v2";
  const INK = "#1B1F2A";
  const LIP = "#5A2330";

  /* ---------- Unlocks (use the shared progress store) ---------- */
  const progress = () => (window.YorkProgress ? window.YorkProgress.read() : { xp: 0, log: [] });
  const LOCKS = {
    level3: { hint: "Reach level 3 (4,000 XP) to unlock", ok: (d) => d.xp >= 4000 },
    flyer: { hint: "Earn 10,000 XP to unlock", ok: (d) => d.xp >= 10000 },
    perfect: { hint: "Get 100% in a round of 5+ questions to unlock", ok: (d) => (d.log || []).some((l) => l.total >= 5 && l.correct === l.total) }
  };

  /* ---------- Drawing helpers (200 x 200 canvas, bold outlines) ---------- */
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = amt < 0 ? (c) => Math.round(c * (1 + amt)) : (c) => Math.round(c + (255 - c) * amt);
    return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((c) => f(c).toString(16).padStart(2, "0")).join("");
  }
  const LINE = `stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"`;
  const THIN = `stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"`;
  const PINK = "#FFB3CB";
  const ell = (cx, cy, rx, ry) => `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
  const mirror = (svg) => `${svg}<g transform="matrix(-1 0 0 1 200 0)">${svg}</g>`;
  /* A thick outlined line (antlers, trunks, antennas). */
  const tube = (d, c, w) => `<path d="${d}" stroke="${INK}" stroke-width="${w + 8}" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const fluffRing = (cx, cy, rad, r, n, c) => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      s += `<circle cx="${(cx + rad * Math.cos(a)).toFixed(1)}" cy="${(cy + rad * Math.sin(a)).toFixed(1)}" r="${r}" fill="${c}" ${LINE}/>`;
    }
    return s;
  };
  const whiskers = (y) => mirror(`<path d="M66 ${y}L38 ${y - 5}M66 ${y + 6}L38 ${y + 9}" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`);
  const noseDot = (y, w, c) => `<ellipse cx="100" cy="${y}" rx="${w}" ry="${w * 0.7}" fill="${c || INK}"/><ellipse cx="${100 - w * 0.35}" cy="${y - w * 0.25}" rx="${w * 0.3}" ry="${w * 0.18}" fill="#fff" opacity=".6"/>`;
  const triNose = (y, c) => `<path d="M91 ${y}H109L100 ${y + 10}Z" fill="${c}" ${THIN}/>`;

  const TUFTS = "M100 58C140 58 162 84 162 114L176 126L158 134C148 158 126 170 100 170C74 170 52 158 42 134L24 126L38 114C38 84 60 58 100 58Z";
  const FOXHEAD = "M100 58C138 58 160 82 162 110L178 126L150 142C138 160 120 170 100 172C80 170 62 160 50 142L22 126L38 110C40 82 62 58 100 58Z";

  /* ---------- Characters ----------
     Each one: head (path), fill, eye height (ey), eye spacing (dx), mouth height (my),
     head top for hats (top) and drawing layers:
     behind (ears, horns), marks (inside the head), extra (on the face), front (beaks, trunks).
     All characters share the background the student picks. */
  const CHARS = [
    /* Real animals (non-fiction) */
    { id: "fox", label: "Fox", iris: "#C0661A", nose: 142, group: "real", head: FOXHEAD, fill: "#FF8A2B", ey: 106, my: 150, top: 58,
      behind: () => mirror(`<path d="M50 96L46 24L94 62Z" fill="#FF8A2B" ${LINE}/><path d="M57 80L54 42L81 63Z" fill="#FFE3C7"/><path d="M46 24L47.5 44L62 36Z" fill="${INK}"/>`),
      marks: () => `<path d="M22 126L50 142C62 160 80 170 100 172C120 170 138 160 150 142L178 126C150 116 128 120 112 134Q100 124 88 134C72 120 50 116 22 126Z" fill="#FFF6EC"/>`,
      extra: () => noseDot(137, 8) },
    { id: "wolf", label: "Wolf", iris: "#2F7FD8", nose: 142, group: "real", head: TUFTS, fill: "#8C97A8", ey: 108, my: 152, top: 58,
      behind: () => mirror(`<path d="M52 98L48 28L94 64Z" fill="#8C97A8" ${LINE}/><path d="M58 82L56 46L81 65Z" fill="#D5DCE6"/>`),
      marks: () => `<path d="M100 84L86 100C68 104 50 118 44 134C58 160 78 172 100 172C122 172 142 160 156 134C150 118 132 104 114 100Z" fill="#F1F4F8"/><path d="M70 62Q100 50 130 62L112 90L100 80L88 90Z" fill="#6E798B"/>`,
      extra: () => noseDot(136, 10) },
    { id: "raccoon", label: "Raccoon", brow: false, nose: 140, group: "real", head: TUFTS, fill: "#9AA0AB", eyeLine: "#fff", ey: 106, my: 152, top: 58,
      behind: () => mirror(`<circle cx="60" cy="66" r="18" fill="#9AA0AB" ${LINE}/><circle cx="60" cy="66" r="9" fill="#2F3440"/>`),
      marks: () => `<path d="M100 62L93 92H107Z" fill="#2F3440"/><path d="M40 102C58 86 84 90 100 104C116 90 142 86 160 102C156 122 138 128 124 124C112 120 106 116 100 116C94 116 88 120 76 124C62 128 44 122 40 102Z" fill="#2F3440"/><path d="M56 92Q76 78 94 92M106 92Q124 78 144 92" stroke="#F2F4F7" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="100" cy="146" rx="32" ry="24" fill="#F2F4F7"/>`,
      extra: () => noseDot(134, 9) },
    { id: "panda", label: "Panda", nose: 138, brow: "#2B2F38", group: "real", head: ell(100, 114, 64, 58), fill: "#FFFFFF", eyeLine: "#fff", ey: 106, my: 148, top: 56,
      behind: () => mirror(`<circle cx="54" cy="64" r="22" fill="#2B2F38" ${LINE}/>`),
      marks: () => mirror(`<ellipse cx="76" cy="106" rx="18" ry="23" transform="rotate(-32 76 106)" fill="#2B2F38"/>`),
      extra: () => `<path d="M90 128Q100 123 110 128Q108 137 100 139Q92 137 90 128Z" fill="${INK}"/>` },
    { id: "bear", label: "Bear", nose: 140, group: "real", head: ell(100, 114, 64, 58), fill: "#A8683A", ey: 104, my: 152, top: 56,
      behind: () => mirror(`<circle cx="54" cy="66" r="21" fill="#A8683A" ${LINE}/><circle cx="54" cy="66" r="11" fill="#EBC7A0"/>`),
      marks: () => `<ellipse cx="100" cy="142" rx="31" ry="23" fill="#EBC7A0"/>`,
      extra: () => `<path d="M89 128Q100 122 111 128Q109 138 100 141Q91 138 89 128Z" fill="${INK}"/>` },
    { id: "koala", label: "Koala", nose: 147, group: "real", head: ell(100, 116, 60, 56), fill: "#A7B0BE", ey: 104, dx: 30, my: 158, top: 60,
      behind: () => mirror(`<circle cx="42" cy="84" r="30" fill="#A7B0BE" ${LINE}/><circle cx="44" cy="86" r="18" fill="#EEF1F5"/>`),
      marks: () => `<ellipse cx="100" cy="160" rx="34" ry="18" fill="#D9DEE6"/>`,
      extra: () => `<ellipse cx="100" cy="130" rx="14" ry="18" fill="#3B4150" ${THIN}/><ellipse cx="95" cy="122" rx="4" ry="5" fill="#fff" opacity=".35"/>` },
    { id: "tiger", label: "Tiger", iris: "#C88A10", nose: 140, brow: false, group: "real", head: TUFTS, fill: "#FF9F1C", ey: 106, my: 154, top: 58,
      behind: () => mirror(`<circle cx="60" cy="66" r="17" fill="#FF9F1C" ${LINE}/><circle cx="60" cy="66" r="8" fill="#FFF4E0"/>`),
      marks: () => `<path d="M58 132C68 118 88 120 100 128C112 120 132 118 142 132C142 154 124 168 100 168C76 168 58 154 58 132Z" fill="#FFF4E0"/><path d="M100 60V82M86 62L90 80M114 62L110 80M30 108H54M32 124H50M170 108H146M168 124H150" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`,
      extra: () => triNose(131, "#FF7A8A") },
    { id: "lion", label: "Lion", iris: "#A0611C", nose: 141, group: "real", head: ell(100, 116, 54, 52), fill: "#FFC845", ey: 108, dx: 22, my: 156, top: 52,
      behind: () => fluffRing(100, 112, 64, 22, 16, "#D9822B") + mirror(`<circle cx="62" cy="72" r="13" fill="#FFC845" ${LINE}/><circle cx="62" cy="72" r="6" fill="#E9A23B"/>`),
      marks: () => `<ellipse cx="100" cy="146" rx="28" ry="19" fill="#FFF1CC"/>`,
      extra: () => triNose(132, "#7A4B2A") },
    { id: "cat", label: "Cat", iris: "#3FA34D", nose: 137, group: "real", head: TUFTS, fill: "#FFFFFF", ey: 108, my: 148, top: 58,
      behind: () => `<path d="M48 98L50 34L94 64Z" fill="#FF9F43" ${LINE}/><path d="M152 98L150 34L106 64Z" fill="#3A3F4A" ${LINE}/><path d="M56 82L57 48L80 66Z" fill="${PINK}"/><path d="M144 82L143 48L120 66Z" fill="${PINK}"/>`,
      marks: () => `<circle cx="62" cy="76" r="36" fill="#FF9F43"/><circle cx="150" cy="150" r="24" fill="#3A3F4A"/>`,
      extra: () => whiskers(132) + triNose(128, "#FF7A9A") },
    { id: "pug", label: "Pug", nose: 139, brow: "#4E3F36", group: "real", head: ell(100, 114, 64, 58), fill: "#E9BE85", ey: 104, dx: 26, my: 152, top: 56,
      marks: () => `<ellipse cx="100" cy="142" rx="36" ry="27" fill="#7A6250"/><path d="M84 78Q100 70 116 78M88 88Q100 82 112 88" stroke="#C99A62" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      extra: () => mirror(`<path d="M44 68C24 72 20 104 34 116C46 110 56 94 62 78Z" fill="#4E3F36" ${LINE}/>`) + noseDot(132, 11) },
    { id: "bunny", label: "Bunny", iris: "#D2557E", nose: 141, group: "real", head: ell(100, 120, 58, 52), fill: "#F7F2FB", ey: 112, my: 146, top: 70,
      behind: () => mirror(`<ellipse cx="78" cy="36" rx="15" ry="38" transform="rotate(-8 78 36)" fill="#F7F2FB" ${LINE}/><ellipse cx="78" cy="40" rx="7" ry="26" transform="rotate(-8 78 40)" fill="${PINK}"/>`),
      extra: () => triNose(132, "#FF8FB1"),
      front: (my) => `<rect x="92.5" y="${my + 4}" width="7.5" height="10" rx="2" fill="#fff" ${THIN}/><rect x="100" y="${my + 4}" width="7.5" height="10" rx="2" fill="#fff" ${THIN}/>` },
    { id: "mouse", label: "Mouse", nose: 143, group: "real", head: ell(100, 120, 56, 52), fill: "#BDB5AB", ey: 112, dx: 22, my: 154, top: 70,
      behind: () => mirror(`<circle cx="50" cy="72" r="32" fill="#BDB5AB" ${LINE}/><circle cx="52" cy="74" r="19" fill="${PINK}"/>`),
      marks: () => `<ellipse cx="100" cy="150" rx="28" ry="18" fill="#E4DDD5"/>`,
      extra: () => whiskers(140) + noseDot(138, 7, "#FF7A9A") },
    { id: "monkey", label: "Monkey", group: "real", head: ell(100, 112, 62, 58), fill: "#8B5A2B", ey: 106, my: 152, top: 56,
      behind: () => mirror(`<circle cx="38" cy="114" r="18" fill="#8B5A2B" ${LINE}/><circle cx="38" cy="114" r="9" fill="#F2C9A0"/>`),
      marks: () => `<g fill="#F2C9A0"><circle cx="80" cy="106" r="24"/><circle cx="120" cy="106" r="24"/><ellipse cx="100" cy="142" rx="38" ry="28"/></g>`,
      extra: () => `<path d="M90 62Q94 42 104 52Q108 40 118 46Q110 54 110 64Z" fill="#8B5A2B" ${THIN}/><circle cx="95" cy="134" r="3" fill="${INK}"/><circle cx="105" cy="134" r="3" fill="${INK}"/>` },
    { id: "owl", label: "Owl", iris: "#E5A800", group: "real", head: ell(100, 114, 62, 58), fill: "#9B6A43", ey: 108, my: 152, top: 58,
      behind: () => mirror(`<path d="M50 92L40 40L88 66Z" fill="#9B6A43" ${LINE}/>`),
      marks: () => `<circle cx="76" cy="108" r="28" fill="#F6E3C6"/><circle cx="124" cy="108" r="28" fill="#F6E3C6"/><path d="M78 160Q86 168 94 160M106 160Q114 168 122 160M92 150Q100 158 108 150" stroke="#6B4428" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
      front: () => `<path d="M91 122H109L100 140Z" fill="#FFB020" ${THIN}/>` },
    { id: "penguin", label: "Penguin", iris: "#3D8BFF", brow: "#2E3B55", group: "real", head: ell(100, 114, 62, 58), fill: "#2E3B55", ey: 108, my: 150, top: 56, lid: "#FFFFFF",
      marks: () => `<g fill="#fff"><circle cx="80" cy="110" r="26"/><circle cx="120" cy="110" r="26"/><ellipse cx="100" cy="144" rx="40" ry="28"/></g>`,
      front: () => `<path d="M89 128Q100 121 111 128L100 141Z" fill="#FFA41B" ${THIN}/>` },
    { id: "chick", label: "Chick", iris: "#3B2A1A", group: "real", head: ell(100, 118, 62, 56), fill: "#FFD23F", ey: 110, my: 154, top: 62,
      behind: () => `<path d="M94 66Q84 40 100 34Q98 50 104 60Q108 42 122 42Q110 52 108 68Z" fill="#FFD23F" ${THIN}/>`,
      marks: () => `<ellipse cx="100" cy="168" rx="50" ry="16" fill="#FFE98A"/>`,
      front: () => `<path d="M87 132L100 123L113 132L100 143Z" fill="#FF8A1C" ${THIN}/><path d="M87 132H113" stroke="${INK}" stroke-width="2.6"/>` },
    { id: "frog", label: "Frog", iris: "#C88A10", group: "real", head: ell(100, 126, 72, 46), fill: "#6CC24A", ey: 76, dx: 30, my: 128, top: 50,
      behind: () => mirror(`<circle cx="70" cy="78" r="28" fill="#6CC24A" ${LINE}/>`),
      marks: () => `<ellipse cx="100" cy="156" rx="54" ry="20" fill="#D6F3B8"/><circle cx="54" cy="126" r="5" fill="#4E9A33"/><circle cx="146" cy="120" r="6" fill="#4E9A33"/><circle cx="136" cy="138" r="3.5" fill="#4E9A33"/>`,
      extra: () => `<circle cx="94" cy="112" r="2.6" fill="${INK}"/><circle cx="106" cy="112" r="2.6" fill="${INK}"/>` },
    { id: "deer", label: "Deer", nose: 145, group: "real", head: ell(100, 116, 56, 58), fill: "#C98A54", ey: 106, dx: 22, my: 158, top: 58,
      behind: () => mirror(tube("M70 66L56 34M60 44L40 38M56 34L54 16", "#8A5A35", 7) + `<ellipse cx="42" cy="96" rx="24" ry="11" transform="rotate(-25 42 96)" fill="#C98A54" ${LINE}/><ellipse cx="44" cy="95" rx="13" ry="5" transform="rotate(-25 44 95)" fill="#FFE3C7"/>`),
      marks: () => `<ellipse cx="100" cy="150" rx="28" ry="20" fill="#FFF1DE"/><circle cx="88" cy="76" r="4" fill="#FFF1DE"/><circle cx="106" cy="70" r="3.5" fill="#FFF1DE"/><circle cx="114" cy="84" r="3" fill="#FFF1DE"/>`,
      extra: () => noseDot(140, 9) },
    { id: "elephant", label: "Elephant", iris: "#3B2A1A", group: "real", head: ell(100, 112, 56, 56), fill: "#9FB3C8", ey: 102, dx: 22, my: 150, top: 56,
      behind: () => mirror(`<ellipse cx="40" cy="112" rx="32" ry="40" fill="#9FB3C8" ${LINE}/><ellipse cx="42" cy="112" rx="19" ry="27" fill="#F4C6D3"/>`),
      front: () => tube("M100 120Q98 156 118 168", "#9FB3C8", 13) + `<path d="M98 140Q104 142 108 138M100 152Q106 154 110 150" stroke="#7C93AD" stroke-width="2.6" fill="none" stroke-linecap="round"/>` },

    /* Fantasy (fiction) */
    { id: "unicorn", label: "Unicorn", iris: "#8E6CFF", brow: "#C9B8FF", group: "fantasy", head: ell(100, 118, 60, 56), fill: "#FFFFFF", ey: 110, my: 158, top: 62,
      behind: () => `<path d="M89 70L100 10L111 70Z" fill="#FFD45C" ${THIN}/><path d="M93 54L107 50M95 38L105 35M97 24L103 22" stroke="#E5A800" stroke-width="3" stroke-linecap="round"/>` + mirror(`<path d="M58 88L56 50L86 68Z" fill="#FFFFFF" ${LINE}/><path d="M63 78L62 58L78 68Z" fill="${PINK}"/>`),
      marks: () => `<ellipse cx="100" cy="152" rx="30" ry="19" fill="#FFE3F1"/>`,
      extra: () => `<g ${THIN}><circle cx="44" cy="112" r="13" fill="#7CC4FF"/><circle cx="50" cy="90" r="14" fill="#A98BFF"/><circle cx="64" cy="72" r="15" fill="#FF8FC7"/><circle cx="84" cy="64" r="13" fill="#A98BFF"/><circle cx="104" cy="64" r="11" fill="#7CC4FF"/></g><circle cx="93" cy="146" r="2.6" fill="${INK}"/><circle cx="107" cy="146" r="2.6" fill="${INK}"/>` },
    { id: "dragon", label: "Dragon", iris: "#D98E04", group: "fantasy", head: ell(100, 116, 62, 56), fill: "#3FB57A", ey: 104, my: 160, top: 60,
      behind: () => mirror(`<path d="M68 70Q48 50 56 22Q66 48 82 62Z" fill="#FFE08A" ${THIN}/><path d="M42 104L14 86L26 112L10 122L44 124Z" fill="#2A8A5A" ${LINE}/>`) + `<path d="M84 62L92 46L100 60L108 46L116 62Z" fill="#2A8A5A" ${THIN}/>`,
      marks: () => `<ellipse cx="100" cy="150" rx="42" ry="25" fill="#CDEFC0"/><circle cx="62" cy="80" r="5" fill="#2A8A5A"/><circle cx="140" cy="86" r="6" fill="#2A8A5A"/><circle cx="128" cy="72" r="3.5" fill="#2A8A5A"/>`,
      extra: () => `<ellipse cx="90" cy="140" rx="4.5" ry="3.2" fill="#1F6B45"/><ellipse cx="110" cy="140" rx="4.5" ry="3.2" fill="#1F6B45"/>` },
    { id: "alien", label: "Alien", iris: "#12B5A6", group: "fantasy", head: "M100 52C152 52 170 86 164 112C158 144 130 172 100 172C70 172 42 144 36 112C30 86 48 52 100 52Z", fill: "#7FE3C4", ey: 108, dx: 28, my: 150, top: 52,
      behind: () => mirror(tube("M80 58L64 24", "#7FE3C4", 6) + `<circle cx="64" cy="22" r="9" fill="#FF7AC6" ${LINE}/>`),
      marks: () => `<circle cx="58" cy="82" r="7" fill="#4FC7A6"/><circle cx="146" cy="96" r="9" fill="#4FC7A6"/><circle cx="132" cy="68" r="4.5" fill="#4FC7A6"/><circle cx="66" cy="148" r="5" fill="#4FC7A6"/>` },
    { id: "robot", label: "Robot", iris: "#3D8BFF", brow: false, group: "fantasy", head: "M62 58H138Q164 58 164 84V146Q164 170 140 170H60Q36 170 36 146V84Q36 58 62 58Z", fill: "#B8C2CF", ey: 110, my: 146, top: 58,
      behind: () => tube("M100 58V30", "#6B7686", 4) + `<circle cx="100" cy="26" r="9" fill="#E50920" ${LINE}/>` + mirror(`<rect x="22" y="98" width="18" height="36" rx="6" fill="#6B7686" ${LINE}/>`),
      marks: () => `<rect x="50" y="88" width="100" height="70" rx="16" fill="#E6ECF3"/><circle cx="82" cy="72" r="4.5" fill="#E50920"/><circle cx="100" cy="72" r="4.5" fill="#FFD23F"/><circle cx="118" cy="72" r="4.5" fill="#3FB57A"/>` + mirror(`<circle cx="48" cy="70" r="3.5" fill="#6B7686"/><circle cx="48" cy="158" r="3.5" fill="#6B7686"/>`) },
    { id: "ghost", label: "Ghost", iris: "#7B5CFF", brow: "#C9BEF0", group: "fantasy", head: "M40 120C40 80 66 54 100 54C134 54 160 80 160 120V170L144 158L128 172L114 158L100 172L86 158L72 172L56 158L40 170Z", fill: "#F7F4FF", ey: 106, my: 140, top: 54,
      marks: () => `<path d="M140 76C156 96 160 130 160 170L144 158L128 172L132 120C134 104 136 90 140 76Z" fill="#E2DAFF"/>` },
    { id: "monster", label: "Monster", iris: "#FF5A8A", group: "fantasy", head: ell(100, 114, 60, 56), fill: "#8E6CFF", ey: 106, my: 150, top: 56, fuzzy: true,
      behind: () => mirror(`<path d="M68 66L58 30L86 56Z" fill="#FFF3D6" ${THIN}/>`) + fluffRing(100, 114, 56, 15, 22, "#8E6CFF"),
      marks: () => `<circle cx="64" cy="86" r="8" fill="#B6A0FF"/><circle cx="140" cy="140" r="10" fill="#B6A0FF"/><circle cx="136" cy="80" r="5" fill="#B6A0FF"/>` },
    { id: "yeti", label: "Yeti", iris: "#2B6CB0", nose: 133, brow: "#5E9BD6", group: "fantasy", head: ell(100, 114, 60, 56), fill: "#FFFFFF", ey: 106, my: 150, top: 54, fuzzy: true, lid: "#9CCBF2",
      behind: () => fluffRing(100, 114, 56, 16, 22, "#FFFFFF"),
      marks: () => `<g fill="#9CCBF2"><circle cx="82" cy="108" r="23"/><circle cx="118" cy="108" r="23"/><ellipse cx="100" cy="138" rx="34" ry="25"/></g>`,
      extra: () => noseDot(128, 8, "#2B3A67") }
  ];
  const CHAR = Object.fromEntries(CHARS.map((c) => [c.id, c]));

  /* ---------- Choices ---------- */
  const OPTIONS = {
    type: CHARS.map(({ id, label, group }) => ({ id, label, group })),
    eyes: [
      { id: "big", label: "Big eyes" }, { id: "happy", label: "Happy" }, { id: "cyclops", label: "One eye" },
      { id: "sleepy", label: "Sleepy" }, { id: "stars", label: "Star eyes" }, { id: "fierce", label: "Fierce" }
    ],
    mouth: [
      { id: "smile", label: "Smile" }, { id: "grin", label: "Big grin" }, { id: "tongue", label: "Tongue out" },
      { id: "fangs", label: "Fangs" }, { id: "wow", label: "Wow" }
    ],
    hat: [
      { id: "none", label: "Nothing" }, { id: "party", label: "Party hat" }, { id: "cap", label: "Cap" },
      { id: "beanie", label: "Beanie" }, { id: "bow", label: "Bow" }, { id: "phones", label: "Headphones" },
      { id: "viking", label: "Viking helmet" },
      { id: "grad", label: "Graduation cap", lock: "level3" },
      { id: "crown", label: "Crown", lock: "flyer" }
    ],
    glasses: [
      { id: "none", label: "Nothing" }, { id: "round", label: "Glasses" }, { id: "shades", label: "Sunglasses" }, { id: "mask", label: "Hero mask" }
    ],
    bg: [
      { id: "grape", label: "Grape", c: "#5B3FA8" }, { id: "lilac", label: "Lilac", c: "#E1DAFF" },
      { id: "sky", label: "Sky", c: "#CFE2FF" }, { id: "mint", label: "Mint", c: "#C9F2E5" },
      { id: "lime", label: "Lime", c: "#DDF5C2" }, { id: "sun", label: "Sunshine", c: "#FFE7A6" },
      { id: "coral", label: "Coral", c: "#FFD2CC" }, { id: "navy", label: "Navy", c: "#0D2A55" },
      { id: "red", label: "YORK red", c: "#E50920" },
      { id: "gold", label: "Gold rays", c: "#FFD45C", lock: "perfect" }
    ]
  };
  const DEFAULT = { type: "fox", eyes: "big", mouth: "smile", hat: "none", glasses: "none", bg: "grape" };

  const opt = (key, id) => OPTIONS[key].find((o) => o.id === id) || OPTIONS[key].find((o) => o.id === DEFAULT[key]);
  const isLocked = (o, d) => !!(o.lock && !LOCKS[o.lock].ok(d || progress()));

  function star(cx, cy, r) {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
      d += (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return `<path d="${d}Z" fill="#FFD23F" ${THIN}/>`;
  }

  /* Eyes and mouths fit any character: y = eye height, dx = half the gap between the eyes. */
  const EYES = {
    big: (y, dx, lid, line, iris) => [100 - dx, 100 + dx].map((x) => `<circle cx="${x}" cy="${y}" r="14" fill="#fff" ${THIN}/><circle cx="${x + 1.5}" cy="${y + 1.5}" r="9.2" fill="${iris}"/><circle cx="${x + 1.5}" cy="${y + 1.5}" r="9.2" fill="url(#IRIS)"/><circle cx="${x + 1.5}" cy="${y + 1.5}" r="5" fill="${INK}"/><circle cx="${x + 5}" cy="${y - 2.6}" r="3.3" fill="#fff"/><circle cx="${x - 1.8}" cy="${y + 5.4}" r="1.5" fill="#fff" opacity=".85"/>`).join(""),
    happy: (y, dx, lid, line) => [100 - dx, 100 + dx].map((x) => `<path d="M${x - 11} ${y + 3}Q${x} ${y - 11} ${x + 11} ${y + 3}" stroke="${line || INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join(""),
    cyclops: (y, dx, lid, line, iris) => `<circle cx="100" cy="${y}" r="19" fill="#fff" ${THIN}/><circle cx="102" cy="${y + 2}" r="12.5" fill="${iris}"/><circle cx="102" cy="${y + 2}" r="12.5" fill="url(#IRIS)"/><circle cx="102" cy="${y + 2}" r="6.5" fill="${INK}"/><circle cx="106.5" cy="${y - 3}" r="4" fill="#fff"/><circle cx="97" cy="${y + 8}" r="1.8" fill="#fff" opacity=".85"/>`,
    sleepy: (y, dx, lid, line, iris) => [100 - dx, 100 + dx].map((x) => `<circle cx="${x}" cy="${y}" r="12" fill="#fff" ${THIN}/><circle cx="${x + 1}" cy="${y + 4}" r="7" fill="${iris}"/><circle cx="${x + 1}" cy="${y + 4}" r="4" fill="${INK}"/><circle cx="${x + 3.5}" cy="${y + 2.5}" r="1.6" fill="#fff"/><path d="M${x - 13} ${y}A13 13 0 0 1 ${x + 13} ${y}Z" fill="${lid}" ${THIN}/>`).join(""),
    stars: (y, dx) => star(100 - dx, y, 14) + star(100 + dx, y, 14),
    fierce: (y, dx, lid, line, iris) => EYES.big(y, dx, lid, line, iris) + `<path d="M${100 - dx - 15} ${y - 19}L${100 - dx + 12} ${y - 12}M${100 + dx + 15} ${y - 19}L${100 + dx - 12} ${y - 12}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`
  };

  const BROW_LIFT = { big: 21, sleepy: 19, stars: 21, happy: 16 };
  const brows = (eyes, y, dx, c) => BROW_LIFT[eyes] ? [100 - dx, 100 + dx].map((x, i) => {
    const b = y - BROW_LIFT[eyes], t = i ? 1 : -1;
    return `<path d="M${x - 9 * t} ${b + 2}Q${x - 2 * t} ${b - 4} ${x + 8 * t} ${b}" stroke="${c}" stroke-width="4.2" fill="none" stroke-linecap="round"/>`;
  }).join("") : "";

  const MOUTH = {
    smile: (y) => `<path d="M86 ${y}Q100 ${y + 12} 114 ${y}" stroke="${INK}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
    grin: (y) => `<path d="M82 ${y - 2}Q100 ${y + 26} 118 ${y - 2}Z" fill="${INK}" ${THIN}/><path d="M86 ${y - 1}H114L111 ${y + 5}H89Z" fill="#fff"/><ellipse cx="100" cy="${y + 11}" rx="7" ry="3.6" fill="#FF6B8A"/>`,
    tongue: (y) => `<path d="M94 ${y + 5}Q94 ${y + 18} 100 ${y + 18}Q106 ${y + 18} 106 ${y + 5}Z" fill="#FF6B8A" ${THIN}/>` + MOUTH.smile(y),
    fangs: (y) => `<path d="M88 ${y + 4}L91 ${y + 12}L94 ${y + 6}ZM112 ${y + 4}L109 ${y + 12}L106 ${y + 6}Z" fill="#fff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` + MOUTH.smile(y),
    wow: (y) => `<ellipse cx="100" cy="${y + 5}" rx="7" ry="9" fill="${INK}"/>`
  };

  const GLASSES = {
    none: () => "",
    round: (y, dx) => `<g stroke="${INK}" stroke-width="4" fill="rgba(255,255,255,.25)"><circle cx="${100 - dx}" cy="${y}" r="16"/><circle cx="${100 + dx}" cy="${y}" r="16"/><path d="M${116 - dx} ${y - 2}Q100 ${y - 8} ${84 + dx} ${y - 2}" fill="none"/></g>`,
    shades: (y, dx) => `<g fill="${INK}"><rect x="${83 - dx}" y="${y - 11}" width="34" height="22" rx="9"/><rect x="${83 + dx}" y="${y - 11}" width="34" height="22" rx="9"/></g><path d="M${117 - dx} ${y - 6}H${83 + dx}" stroke="${INK}" stroke-width="4"/><path d="M${90 - dx} ${y - 4}H${99 - dx}M${90 + dx} ${y - 4}H${99 + dx}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`,
    mask: (y, dx) => `<path d="M${76 - dx} ${y - 12}Q100 ${y - 24} ${124 + dx} ${y - 12}Q${128 + dx} ${y + 10} ${110 + dx} ${y + 15}Q${94 + dx} ${y + 16} 100 ${y + 5}Q${106 - dx} ${y + 16} ${90 - dx} ${y + 15}Q${72 - dx} ${y + 10} ${76 - dx} ${y - 12}Z" fill="#E50920" ${THIN}/>`
  };

  /* Hats are drawn for a head top at y 52 and moved to fit each character. */
  const HAT = {
    none: () => "",
    party: () => `<path d="M100 10L123 60Q100 68 77 60Z" fill="#FFD23F" ${THIN}/><path d="M89 34L113 40M83 48L119 54" stroke="#FF6B5A" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="10" r="7" fill="#FF7AC6" ${THIN}/>`,
    cap: () => `<path d="M64 66C64 28 136 28 136 66Z" fill="#E50920" ${THIN}/><path d="M56 64Q100 52 148 64Q102 78 56 64Z" fill="#B80619" ${THIN}/><circle cx="100" cy="31" r="4" fill="#B80619" ${THIN}/>`,
    beanie: () => `<path d="M62 70C60 28 140 28 138 70Z" fill="#12B5A6" ${THIN}/><rect x="56" y="58" width="88" height="17" rx="8.5" fill="#0D8E83" ${THIN}/><circle cx="100" cy="26" r="9" fill="#fff" ${THIN}/>`,
    bow: () => `<path d="M128 56L106 42V70ZM128 56L150 42V70Z" fill="#FF7AC6" ${THIN}/><circle cx="128" cy="56" r="6.5" fill="#FF4FA8" ${THIN}/>`,
    phones: () => `<path d="M40 116C34 28 166 28 160 116" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/><rect x="26" y="98" width="22" height="36" rx="10" fill="#E50920" ${THIN}/><rect x="152" y="98" width="22" height="36" rx="10" fill="#E50920" ${THIN}/>`,
    viking: () => `<path d="M62 60Q38 52 40 22Q50 44 70 46Z" fill="#FFF3D6" ${THIN}/><path d="M138 60Q162 52 160 22Q150 44 130 46Z" fill="#FFF3D6" ${THIN}/><path d="M58 74C58 28 142 28 142 74Z" fill="#B8BCC4" ${THIN}/><rect x="54" y="64" width="92" height="13" rx="6.5" fill="#8A8F99" ${THIN}/>`,
    grad: () => `<path d="M70 48V66Q100 76 130 66V48Q100 58 70 48Z" fill="#2B2F36" ${THIN}/><path d="M100 22L160 40L100 58L40 40Z" fill="${INK}" ${THIN}/><path d="M100 40L148 46V70" stroke="#FFD23F" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="148" cy="73" r="4.5" fill="#FFD23F"/>`,
    crown: () => `<path d="M66 64V32L83 46L100 22L117 46L134 32V64Z" fill="#FFD23F" ${THIN}/><circle cx="100" cy="54" r="5" fill="#E50920" ${THIN}/><circle cx="80" cy="56" r="3.5" fill="#3D8BFF"/><circle cx="120" cy="56" r="3.5" fill="#3D8BFF"/>`
  };

  function drawBg(o, id) {
    let s = `<radialGradient id="${id}bg" cx="50%" cy="42%" r="62%"><stop offset="0" stop-color="${shade(o.c, 0.28)}"/><stop offset="1" stop-color="${o.c}"/></radialGradient><rect width="200" height="200" fill="url(#${id}bg)"/>`;
    if (o.id === "gold") {
      for (let i = 0; i < 12; i++) {
        const a1 = (i / 12) * Math.PI * 2, a2 = a1 + Math.PI / 12;
        s += `<path d="M100 100L${(100 + 160 * Math.cos(a1)).toFixed(1)} ${(100 + 160 * Math.sin(a1)).toFixed(1)}L${(100 + 160 * Math.cos(a2)).toFixed(1)} ${(100 + 160 * Math.sin(a2)).toFixed(1)}Z" fill="#FFB800" opacity=".45"/>`;
      }
      return s;
    }
    return s + `<g fill="#fff" opacity=".3"><circle cx="26" cy="70" r="6"/><rect x="164" y="44" width="12" height="12" rx="3" transform="rotate(20 170 50)"/><path d="M20 150L32 146L28 158Z"/><circle cx="178" cy="150" r="5"/><circle cx="150" cy="16" r="3.5"/><circle cx="44" cy="22" r="3"/></g>`;
  }

  let uid = 0;
  function draw(choices, opts) {
    const a = Object.assign({}, DEFAULT, choices || {});
    const o = opts || {};
    const ch = CHAR[a.type] || CHAR[DEFAULT.type];
    const ey = ch.ey, dx = ch.dx || 24, my = ch.my;
    const id = "avc" + (++uid);
    const size = o.size ? ` width="${o.size}" height="${o.size}"` : "";
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.viewBox || "0 0 200 200"}"${size} role="img" aria-label="${o.label || "Avatar"}">`;
    s += `<defs><clipPath id="${id}"><circle cx="100" cy="100" r="100"/></clipPath><clipPath id="${id}h"><path d="${ch.head}"/></clipPath>`;
    s += `<radialGradient id="${id}g" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="${shade(ch.fill, 0.3)}"/><stop offset=".55" stop-color="${ch.fill}"/><stop offset="1" stop-color="${shade(ch.fill, -0.1)}"/></radialGradient>`;
    s += `<radialGradient id="${id}i" cx="50%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><g clip-path="url(#${id})">`;
    s += drawBg(opt("bg", a.bg), id);
    s += `<g transform="translate(100 114) scale(1.08) translate(-100 -114)">`;
    if (ch.behind) s += ch.behind();
    s += `<path d="${ch.head}" transform="translate(0 5)" fill="${INK}" opacity=".18"/>`;
    s += `<path d="${ch.head}" fill="url(#${id}g)"/>`;
    const cy = ch.top + 56;
    s += `<g clip-path="url(#${id}h)">${ch.marks ? ch.marks() : ""}`;
    s += `<path d="M0 0H200V200H0Z${ell(90, cy - 10, 70, 64)}" fill-rule="evenodd" fill="${INK}" opacity=".11"/>`;
    s += `<ellipse cx="74" cy="${ch.top + 18}" rx="24" ry="10" transform="rotate(-22 74 ${ch.top + 18})" fill="#fff" opacity=".45"/><circle cx="104" cy="${ch.top + 12}" r="4" fill="#fff" opacity=".4"/></g>`;
    if (!ch.fuzzy) s += `<path d="${ch.head}" fill="none" ${LINE}/>`;
    if (ch.extra) s += ch.extra();
    s += `<ellipse cx="${100 - dx - 20}" cy="${ey + 22}" rx="9" ry="5.5" fill="#FF6F9C" opacity=".4"/><ellipse cx="${100 + dx + 20}" cy="${ey + 22}" rx="9" ry="5.5" fill="#FF6F9C" opacity=".4"/>`;
    const gl = opt("glasses", a.glasses).id;
    if (gl === "mask") s += GLASSES.mask(ey, dx);
    const eyes = opt("eyes", a.eyes).id, mouth = opt("mouth", a.mouth).id;
    if (ch.brow !== false) s += brows(eyes, ey, dx, ch.brow || shade(ch.fill, -0.45));
    s += EYES[eyes](ey, dx, ch.lid || ch.fill, ch.eyeLine, ch.iris || "#7A4A26").replace(/url\(#IRIS\)/g, `url(#${id}i)`);
    if (ch.nose && ["smile", "tongue", "fangs"].includes(mouth)) s += `<path d="M100 ${ch.nose}V${my + 1}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
    s += MOUTH[mouth](my);
    if (ch.front) s += ch.front(my);
    if (gl !== "mask") s += GLASSES[gl](ey, dx);
    const hat = HAT[opt("hat", a.hat).id]();
    if (hat) s += `<g transform="translate(0 ${ch.top - 52})">${hat}</g>`;
    return s + "</g></g></svg>";
  }

  /* Tile close-ups follow the character's face and head. */
  function crop(kind, a) {
    const ch = CHAR[a.type] || CHAR[DEFAULT.type];
    if (kind === "face") return `36 ${ch.ey - 42} 128 128`;
    if (kind === "head") return `10 ${ch.top - 52} 180 180`;
    return "0 0 200 200";
  }

  /* ---------- Saved avatar ---------- */
  function read() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "null");
      return v && v.a ? { a: Object.assign({}, DEFAULT, ...Object.keys(DEFAULT).filter((k) => k in v.a).map((k) => ({ [k]: v.a[k] }))), name: String(v.name || "").slice(0, 20), saved: true } : { a: Object.assign({}, DEFAULT), name: "", saved: false };
    } catch (e) { return { a: Object.assign({}, DEFAULT), name: "", saved: false }; }
  }
  function save(v) { try { localStorage.setItem(KEY, JSON.stringify({ a: v.a, name: v.name })); } catch (e) { /* storage unavailable */ } }
  function remove() { try { localStorage.removeItem(KEY); } catch (e) {} }

  window.YorkAvatar = { draw, read, save, remove, OPTIONS, DEFAULT };

  /* ---------- Avatar maker ---------- */
  const root = document.querySelector("[data-avatar-maker]");
  if (!root) return;

  const TABS = [
    { id: "character", label: "Character", parts: [["type", "Real animals", "full", "real"], ["type", "Fantasy", "full", "fantasy"]] },
    { id: "face", label: "Face", parts: [["eyes", "Eyes", "face"], ["mouth", "Mouth", "face"]] },
    { id: "extras", label: "Extras", parts: [["hat", "On your head", "head"], ["glasses", "On your face", "face"]] },
    { id: "bg", label: "Background", parts: [["bg", "Background", "swatch"]] }
  ];
  const LOCK_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.4" fill="none"/></svg>';

  const $ = (s) => root.querySelector(s);
  const preview = $("[data-av-preview]"), nameIn = $("[data-av-name]"), nameOut = $("[data-av-name-out]");
  const tabsEl = $("[data-av-tabs]"), partsEl = $("[data-av-parts]"), note = $("[data-av-note]"), status = $("[data-av-status]");
  const noticeEl = $("[data-av-notice]"), jokeEl = $("[data-av-joke]");

  /* A little fun: a salon notice for each tab, and a new P.S. joke with every "Surprise me". */
  const NOTICES = {
    character: "All our customers are real animals. The dragon and the unicorn have very good paperwork.",
    face: "Big eyes help you read English faster. Science has not checked this yet. We are very confident.",
    extras: "Hats are free. The crown costs 10,000 XP. The lion at the front desk does not give discounts.",
    bg: "Pick any colour you like. The lion approves of every colour except \"boring\"."
  };
  const JOKES = [
    "Please don't use this avatar on your future ID card.",
    "Your passport photo wishes it looked this good.",
    "Warning: this much style may distract your classmates.",
    "Side effect of this avatar: extra confidence in speaking class.",
    "Sorry, teachers cannot give extra marks for a good hat. We asked.",
    "Looking this good is not a valid excuse for missing homework.",
    "This avatar speaks perfect English. It just chooses not to.",
    "No real animals had a bad hair day in this salon."
  ];
  let joke = 0;
  const track = (n, p) => window.yorkTrack && window.yorkTrack(n, p);

  let state = read();
  let tab = "character";
  let firstEdit = true;
  const d0 = progress();
  Object.keys(OPTIONS).forEach((k) => { const o = opt(k, state.a[k]); state.a[k] = isLocked(o, d0) ? DEFAULT[k] : o.id; });

  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  function paintPreview() {
    preview.innerHTML = draw(state.a, { label: state.name ? `${state.name}'s avatar` : "Your avatar" });
    nameOut.textContent = state.name || "Your name here";
    nameOut.classList.toggle("is-empty", !state.name);
  }

  function paintParts() {
    const d = progress();
    tabsEl.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tab === tab)));
    const t = TABS.find((x) => x.id === tab);
    partsEl.innerHTML = t.parts.map(([key, label, kind, group]) => {
      const items = OPTIONS[key].filter((o) => !group || o.group === group).map((o) => {
        const locked = isLocked(o, d);
        const on = state.a[key] === o.id;
        const look = kind === "swatch"
          ? `<span class="av-sw" style="background:${o.id === "gold" ? "conic-gradient(#FFD45C 0 25%,#FFB800 0 50%,#FFD45C 0 75%,#FFB800 0)" : o.c}"></span>`
          : draw(pick(key, o), { viewBox: crop(kind, pick(key, o)), label: "" });
        const lockAttr = locked ? ` aria-disabled="true" data-hint="${LOCKS[o.lock].hint}" title="${LOCKS[o.lock].hint}"` : "";
        return `<button type="button" class="av-opt av-opt--${kind === "swatch" ? "swatch" : "tile"}${locked ? " is-locked" : ""}" data-key="${key}" data-id="${o.id}" aria-pressed="${on}" aria-label="${o.label}${locked ? " (locked)" : ""}"${lockAttr}>${look}${locked ? `<i class="av-lock">${LOCK_ICON}</i>` : ""}</button>`;
      }).join("");
      return `<fieldset class="av-group"><legend>${label}</legend><div class="av-opts">${items}</div></fieldset>`;
    }).join("");
  }

  function commit(source) {
    save(state);
    if (source !== "name") { preview.classList.remove("is-pop"); void preview.offsetWidth; preview.classList.add("is-pop"); }
    status.textContent = "Saved on this device";
    if (firstEdit) { firstEdit = false; track("avatar_create", { source }); }
  }

  tabsEl.innerHTML = TABS.map((t) => `<button type="button" class="chip" data-tab="${t.id}" aria-pressed="false" aria-controls="av-parts">${t.label}</button>`).join("");
  tabsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]"); if (!b) return;
    tab = b.dataset.tab; note.textContent = ""; noticeEl.textContent = NOTICES[tab]; paintParts();
  });

  /* The avatar with one option changed. Every character shares the chosen background. */
  const pick = (key, o) => Object.assign({}, state.a, { [key]: o.id });

  partsEl.addEventListener("click", (e) => {
    const b = e.target.closest(".av-opt"); if (!b) return;
    if (b.classList.contains("is-locked")) { note.textContent = b.dataset.hint + "."; return; }
    state.a = pick(b.dataset.key, opt(b.dataset.key, b.dataset.id));
    note.textContent = "";
    paintPreview(); paintParts(); commit("pick");
    const again = partsEl.querySelector(`[data-key="${b.dataset.key}"][data-id="${b.dataset.id}"]`);
    again && again.focus();
  });

  nameIn.value = state.name;
  nameIn.addEventListener("input", () => {
    state.name = nameIn.value.replace(/\s+/g, " ").trimStart().slice(0, 20);
    paintPreview(); commit("name");
  });

  $("[data-av-random]").addEventListener("click", () => {
    const d = progress();
    Object.keys(OPTIONS).filter((k) => k !== "bg").forEach((k) => {
      const open = OPTIONS[k].filter((o) => !isLocked(o, d));
      state.a[k] = open[Math.floor(Math.random() * open.length)].id;
    });
    if (Math.random() < 0.6) state.a.glasses = "none";
    if (Math.random() < 0.4) state.a.hat = "none";
    joke = (joke + 1) % JOKES.length;
    jokeEl.textContent = JOKES[joke];
    paintPreview(); paintParts(); commit("random");
  });

  $("[data-av-download]").addEventListener("click", () => {
    const img = new Image();
    const url = URL.createObjectURL(new Blob([draw(state.a, { size: 600 })], { type: "image/svg+xml" }));
    img.onload = () => {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 600;
      cv.getContext("2d").drawImage(img, 0, 0, 600, 600);
      URL.revokeObjectURL(url);
      cv.toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = (state.name ? state.name.trim().replace(/[^\w-]+/g, "-").toLowerCase() + "-" : "my-") + "york-avatar.png";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        track("avatar_download");
      }, "image/png");
    };
    img.src = url;
  });

  $("[data-av-reset]").addEventListener("click", () => {
    state = { a: Object.assign({}, DEFAULT), name: "" };
    nameIn.value = "";
    remove();
    status.textContent = "Back to the start";
    paintPreview(); paintParts();
  });

  status.textContent = state.saved ? "Saved on this device" : "Pick your look. It saves by itself.";
  paintPreview(); paintParts();
})();
