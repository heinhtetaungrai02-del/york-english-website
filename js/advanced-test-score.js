/* =========================================================
   YORK ENGLISH — Advanced English test: marking (advanced-test.html)

   Everything is marked in the student's browser. Nothing is sent anywhere.
   - Reading and listening: item response theory, like the quick level test.
   - Writing and speaking: an automatic estimate from what the student
     wrote or said: length, spelling (against assets/data/en-words.txt),
     range of words, less common words, linking words, sentence length
     and grammar patterns. It's a guide, not an examiner: a teacher
     confirms the level before a student joins a class.
   ========================================================= */
(function (root) {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

  /* ---------- Levels and the 10–160 scale ---------- */
  /* theta: A1 < -2 ≤ A2 < -1 ≤ B1 < 0 ≤ B2 < 1 ≤ C1 < 2 ≤ C2 */
  const levelOf = (th) => Math.max(0, Math.min(5, Math.floor(th + 3)));
  /* York score: 10–160 in steps of 5, with the same bands as many online
     English tests use (A1 10–55, A2 60–85, B1 90–115, B2 120–135, C1 140–155, C2 160). */
  const BANDS = [[10, 55], [60, 85], [90, 115], [120, 135], [140, 155], [160, 160]];
  function scoreOf(th) {
    const i = levelOf(th);
    const [lo, hi] = BANDS[i];
    const pos = clamp(th + 3 - i);
    return Math.round((lo + (hi - lo) * pos) / 5) * 5;
  }

  /* ---------- Item response theory ---------- */
  const SLOPE = 1.3;
  const GRID = [];
  for (let x = -4.5; x <= 4.5001; x += 0.05) GRID.push(x);
  const pKnow = (th, b) => 1 / (1 + Math.exp(-SLOPE * (th - b)));
  /* resp: [{ b: difficulty (-2.5 … 2.5), ok: true/false, g: chance of guessing right }] */
  function estimate(resp, mean, sd) {
    let sw = 0, sx = 0, sxx = 0;
    for (const th of GRID) {
      let w = Math.exp(-0.5 * ((th - mean) / sd) ** 2);
      for (const r of resp) {
        const p = (r.g || 0) + (1 - (r.g || 0)) * pKnow(th, r.b);
        w *= r.ok ? p : 1 - p;
      }
      sw += w; sx += w * th; sxx += w * th * th;
    }
    const m = sx / sw;
    return { m, sd: Math.sqrt(Math.max(sxx / sw - m * m, 0)) };
  }
  const diffOf = (lvl) => lvl - 2.5; /* 1 = A2 → -1.5 … 5 = C2 → 2.5 */

  /* ---------- Comparing what was heard or said with the real sentence ---------- */
  const NUM = { 0: "zero", 1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine", 10: "ten", 11: "eleven", 12: "twelve", 15: "fifteen", 20: "twenty", 30: "thirty", 40: "forty", 50: "fifty" };
  const CONTRACT = {
    "it's": "it is", "that's": "that is", "what's": "what is", "there's": "there is", "here's": "here is", "he's": "he is", "she's": "she is",
    "i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are", "i've": "i have", "you've": "you have", "we've": "we have", "they've": "they have",
    "i'll": "i will", "you'll": "you will", "we'll": "we will", "they'll": "they will", "he'll": "he will", "she'll": "she will", "it'll": "it will",
    "can't": "cannot", "can not": "cannot", "won't": "will not", "don't": "do not", "doesn't": "does not", "didn't": "did not", "isn't": "is not", "aren't": "are not",
    "wasn't": "was not", "weren't": "were not", "haven't": "have not", "hasn't": "has not", "hadn't": "had not", "couldn't": "could not", "wouldn't": "would not",
    "shouldn't": "should not", "let's": "let us", "o'clock": "oclock", "okay": "ok"
  };
  function normWords(s) {
    let t = String(s || "").toLowerCase().replace(/[’‘`]/g, "'").replace(/-/g, " ");
    t = t.replace(/\bcan not\b/g, "cannot");
    t = t.replace(/[a-z]+'[a-z]+/g, (w) => CONTRACT[w] || w.replace(/'/g, ""));
    t = t.replace(/\d+/g, (d) => NUM[+d] || d);
    t = t.replace(/[^a-z0-9\s]/g, " ");
    return t.split(/\s+/).filter(Boolean).map((w) => (w === "centre" ? "center" : w.replace(/our$/, w.length > 5 ? "or" : "our").replace(/ise$/, "ize").replace(/ised$/, "ized").replace(/ising$/, "izing")));
  }
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 3;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const near = (a, b) => a === b || (a.length >= 6 && b.length >= 6 && lev(a, b) <= 1);
  /* Share of the sentence that matches, in the right order (0–1). */
  function sentenceMatch(target, answer) {
    const t = normWords(target), u = normWords(answer);
    if (!t.length || !u.length) return 0;
    const m = Array.from({ length: t.length + 1 }, () => new Array(u.length + 1).fill(0));
    for (let i = 1; i <= t.length; i++) for (let j = 1; j <= u.length; j++)
      m[i][j] = near(t[i - 1], u[j - 1]) ? m[i - 1][j - 1] + 1 : Math.max(m[i - 1][j], m[i][j - 1]);
    return m[t.length][u.length] / Math.max(t.length, u.length);
  }

  /* ---------- Writing and speaking ---------- */
  const LINK_ADV = ["however", "although", "though", "whereas", "moreover", "furthermore", "nevertheless", "nonetheless", "consequently", "therefore", "thus", "hence", "meanwhile", "despite", "in spite of", "on the other hand", "as a result", "in contrast", "for instance", "for example", "in addition", "in conclusion", "to sum up", "overall", "even though", "as long as", "unless", "otherwise", "instead", "while", "whilst", "similarly", "likewise", "in fact", "indeed", "not only", "rather than", "as well as", "first of all", "firstly", "secondly", "finally", "on the whole", "in my opinion", "in my view", "to some extent", "all in all", "admittedly", "ultimately", "particularly", "especially"];
  const LINK_BASIC = ["and", "but", "because", "so", "also", "then", "or", "if", "when", "after", "before", "since", "until", "too"];
  const COMPLEX = [
    /\b(which|who|whom|whose|where)\b/g,                              /* relative clauses */
    /\b(would|could|might|should)\s+(have\s+)?\w+/g,                  /* modals and conditionals */
    /\b(has|have|had)\s+(been\s+)?\w+(ed|en|wn|ght|un|ne)\b/g,        /* perfect tenses */
    /\b(is|are|was|were|be|been|being)\s+\w+(ed|en)\b/g,              /* passives */
    /\b(had|were|should)\s+(i|we|you|they|he|she|it)\b/g,             /* inversion: Had I known… */
    /\b(not only|no sooner|hardly|rarely|seldom)\b/g,
    /\b\w+ing\b,?\s+(i|we|you|they|he|she|it|people|the)\b/g          /* -ing clauses */
  ];
  const countPhrase = (t, p) => (t.match(new RegExp("\\b" + p.replace(/ /g, "\\s+") + "\\b", "g")) || []).length;

  /* dict: Map of word → frequency rank (1 = most common), or null if the list didn't load. */
  function analyse(text, opts) {
    const o = Object.assign({ target: 100, prompt: "", keys: [], dict: null, spoken: false, secs: 0 }, opts);
    const raw = String(text || "").replace(/[’‘]/g, "'");
    const promptWords = new Set(normWords(o.prompt));
    /* drop anything copied from the prompt (6 or more words in a row) */
    let toks = raw.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || [];
    const lower = toks.map((w) => w.toLowerCase());
    const pw = normWords(o.prompt).join(" ");
    const copied = new Array(lower.length).fill(false);
    for (let i = 0; i + 6 <= lower.length; i++) if (pw.includes(lower.slice(i, i + 6).join(" ").replace(/'/g, ""))) for (let k = i; k < i + 6; k++) copied[k] = true;
    const keep = lower.map((w, i) => (copied[i] ? null : w)).filter(Boolean);
    const caps = toks.filter((w, i) => !copied[i]);
    const n = keep.length;
    const f = { n, copied: copied.filter(Boolean).length };
    if (n < 3) return Object.assign(f, { theta: -3, q: 0, tips: ["write"] });

    /* spelling. Words that aren't in the list but are one letter away from a
       listed word count as spelling mistakes. Other unknown words are either
       rare words (fine) or random letters (counted in f.unknown). */
    const variants = (w) => {
      const x = w.replace(/'s$/, "").replace(/'/g, "");
      const out = [x];
      const add = (re, to) => { if (re.test(x)) out.push(x.replace(re, to)); };
      add(/is(e|es|ed|ing|ation|ations)$/, "iz$1"); add(/our$/, "or"); add(/ours$/, "ors"); add(/tre$/, "ter"); add(/ogue$/, "og"); add(/ll(ed|ing|er)$/, "l$1");
      add(/ies$/, "y"); add(/ied$/, "y"); add(/ier$/, "y"); add(/iest$/, "y"); add(/ily$/, "y"); add(/es$/, ""); add(/s$/, ""); add(/ed$/, ""); add(/ed$/, "e"); add(/d$/, "");
      add(/ing$/, ""); add(/ing$/, "e"); add(/([a-z])\1(ed|ing|er|est)$/, "$1"); add(/er$/, ""); add(/er$/, "e"); add(/est$/, ""); add(/est$/, "e"); add(/ly$/, ""); add(/ally$/, ""); add(/ness$/, ""); add(/ment$/, ""); add(/ments$/, "");
      return out;
    };
    const rankOf = (w) => {
      if (!o.dict) return null;
      let best = null;
      variants(w).forEach((v) => { const r = o.dict.get(v); if (r && (best === null || r < best)) best = r; });
      return best;
    };
    let nearCache = null;
    const nearWord = (w) => {
      if (!o.dict || w.length < 3 || w.length > 14) return false;
      if (!nearCache) {
        nearCache = new Map();
        o.dict.forEach((r, k) => { if (r <= 25000) { const key = k[0] + k.length; if (!nearCache.has(key)) nearCache.set(key, []); nearCache.get(key).push(k); } });
      }
      for (const len of [w.length - 1, w.length, w.length + 1]) {
        for (const c of [w[0]]) {
          const list = nearCache.get(c + len);
          if (list && list.some((k) => lev(k, w) <= 1)) return true;
        }
      }
      /* first letter wrong: check a few common words of the same length */
      return false;
    };
    let checked = 0, wrong = 0, unknown = 0;
    const unknownLong = new Set();
    const names = new Set();
    let cursor = 0;
    caps.forEach((w, i) => {
      const at = raw.indexOf(w, cursor);
      const before = raw.slice(0, at);
      cursor = at + w.length;
      const atStart = i === 0 || /[.!?]["')\]]?\s*$/.test(before);
      if (/^[A-Z]/.test(w) && w !== "I" && !atStart) { names.add(w.toLowerCase()); return; } /* names */
      checked++;
      const lw = w.toLowerCase();
      if (rankOf(lw) !== null || !o.dict) return;
      if (nearWord(lw.replace(/'/g, ""))) wrong++;
      else { unknown++; if (lw.length >= 8 && /[aeiouy]/.test(lw)) unknownLong.add(lw); }
    });
    f.spellErr = o.spoken || !o.dict ? 0 : wrong / Math.max(1, checked);
    f.unknown = o.dict ? unknown / Math.max(1, checked) : 0;

    /* range of words: moving-average type/token ratio (window 40) */
    const win = Math.min(40, n);
    let sumTtr = 0, nWin = 0;
    for (let i = 0; i + win <= n; i++) { sumTtr += new Set(keep.slice(i, i + win)).size / win; nWin++; }
    f.mattr = sumTtr / nWin;
    /* short texts look more varied than they are */
    if (n < 40) f.mattr -= (40 - n) * 0.005;

    /* less common words: beyond the most common 4,000 (after taking off endings
       like -s, -ed, -ing), not taken from the prompt */
    const rare = keep.filter((w) => {
      if (w.length < 4) return false;
      if (!o.dict) return w.length >= 8;
      const base = w.replace(/'s$/, "");
      if (promptWords.has(base) || names.has(base)) return false;
      const r = rankOf(base);
      return r ? r > 4000 : unknownLong.has(w) && f.unknown < 0.15;
    });
    f.rare = rare.length / n;
    f.rareWords = Array.from(new Set(rare)).slice(0, 8);
    f.avgLen = keep.reduce((s, w) => s + w.length, 0) / n;

    /* linking words and grammar patterns */
    const t = " " + keep.join(" ") + " ";
    f.linkAdv = LINK_ADV.filter((p) => countPhrase(t, p) > 0);
    f.linkBasic = LINK_BASIC.filter((p) => countPhrase(t, p) > 0);
    f.complex = COMPLEX.reduce((s, re) => s + (t.match(re) || []).length, 0);
    f.complexPer100 = (f.complex / n) * 100;

    /* sentences (writing only: speech has no full stops) */
    const sents = raw.split(/[.!?]+/).map((s) => (s.match(/[A-Za-z]+/g) || []).length).filter((x) => x > 0);
    f.sentences = sents.length;
    f.msl = o.spoken ? 0 : n / Math.max(1, sents.length);
    f.onTopic = !o.keys.length || keep.some((w) => o.keys.includes(w));

    /* scores 0–1 */
    const L = clamp(n / o.target);
    const A = o.spoken ? 1 : clamp(1 - f.spellErr / 0.1);
    const D = clamp((f.mattr - 0.6) / (0.85 - 0.6));
    const S = o.spoken ? clamp((f.rare - 0.01) / (0.08 - 0.01)) : clamp((f.rare - 0.03) / (0.24 - 0.03));
    const C = clamp(f.linkAdv.length * 0.12 + f.linkBasic.length * 0.02 + f.complexPer100 * 0.015);
    let q;
    if (o.spoken) {
      f.wpm = o.secs ? n / (o.secs / 60) : 0;
      const F = clamp((f.wpm - 45) / (125 - 45));
      q = 0.22 * F + 0.12 * D + 0.24 * S + 0.2 * C + 0.22 * L;
    } else {
      const X = clamp((f.msl - 8) / (24 - 8));
      q = 0.3 * S + 0.08 * D + 0.14 * A + 0.18 * C + 0.18 * X + 0.12 * L;
    }
    let th = -3.1 + q * 5.8;
    /* limits */
    if (n < o.target * 0.3) th = Math.min(th, -1.2);
    else if (n < o.target * 0.6) th = Math.min(th, 0.2);
    if (f.spellErr > 0.2) th = Math.min(th, -1);
    if (f.unknown > 0.3) th = Math.min(th, -2.5); /* random letters */
    if (f.mattr < 0.45) th = Math.min(th, -1.5); /* the same few words again and again */
    if (!f.onTopic && n > 15) th -= 0.8;
    f.q = q; f.theta = clamp(th, -3, 3);

    /* tips (most useful first) */
    const tips = [];
    if (n < o.target * 0.8) tips.push(o.spoken ? "speak-longer" : "write-longer");
    if (!o.spoken && f.spellErr > 0.06) tips.push("spelling");
    if (f.linkAdv.length < 2) tips.push("linking");
    if (S < 0.4) tips.push("vocab");
    if (!o.spoken && f.msl < 11) tips.push("sentences");
    if (o.spoken && f.wpm < 80) tips.push("fluency");
    if (f.complexPer100 < 3) tips.push("grammar");
    if (!f.onTopic && n > 15) tips.push("topic");
    f.tips = tips;
    f.parts = { L, A, D, S, C };
    return f;
  }

  root.YORK_ADV_SCORE = { clamp, levelOf, scoreOf, estimate, diffOf, normWords, sentenceMatch, analyse };
})(typeof window !== "undefined" ? window : globalThis);
