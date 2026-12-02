/* =========================================================
   YORK ENGLISH — Student accounts
   - Switched off until SITE.firebase.apiKey is set in components.js.
   - Firebase is only downloaded on the login, progress and teacher
     pages, or on any page once a student has logged in on this browser,
     so ordinary visitors never load it.
   - When a student is logged in, quiz progress (YorkProgress) is copied
     to their account so it follows them to any device.
   ========================================================= */
(function () {
  const site = window.YORK_SITE || {};
  const cfg = site.firebase || {};
  const configured = !!(cfg.apiKey && cfg.projectId);
  const scriptSrc = document.currentScript && document.currentScript.src;
  const page = document.body.dataset.page || "";
  const HINT = "york-auth-v1";            // { uid, email, name } while logged in on this browser
  const OWNER = "york-progress-owner";    // uid whose progress is in local storage

  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  let state = { status: configured ? "loading" : "off", user: null, name: "", teacher: false };
  const listeners = [];
  function emit() {
    listeners.forEach((cb) => { try { cb(state); } catch (e) { console.error(e); } });
    document.dispatchEvent(new CustomEvent("york:account", { detail: state }));
  }
  function setState(patch) { state = Object.assign({}, state, patch); emit(); }

  let backend = null;
  let backendReady = null;

  const Account = {
    configured,
    get state() { return state; },
    onChange(cb) { listeners.push(cb); cb(state); },
    async signIn(email, password) {
      const b = await backendReady;
      await b.signIn(email.trim(), password);
      window.yorkTrack && window.yorkTrack("login", { method: "email" });
    },
    async signOut() {
      const b = await backendReady;
      await pushNow();
      await b.signOut();
    },
    async resetPassword(email) { const b = await backendReady; await b.sendReset(email.trim()); },
    async setName(name) {
      name = String(name || "").trim().slice(0, 60);
      setState({ name });
      const hint = store.get(HINT); if (hint) { hint.name = name; store.set(HINT, hint); }
      await pushNow();
    },
    async listStudents() { const b = await backendReady; return b.listStudents(); },
    /* Turn Firebase error codes into plain messages */
    message(err) {
      const code = (err && err.code) || "";
      if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(code)) return "That email and password don't match. Please check and try again.";
      if (/invalid-email/.test(code)) return "Please enter a valid email address.";
      if (/user-disabled/.test(code)) return "This account has been switched off. Please contact YORK ENGLISH.";
      if (/too-many-requests/.test(code)) return "Too many attempts. Please wait a few minutes and try again.";
      if (/network-request-failed|unavailable/.test(code)) return "No internet connection. Please check your connection and try again.";
      if (/permission-denied/.test(code)) return "You don't have permission to do that.";
      return "Something went wrong. Please try again.";
    }
  };
  window.YorkAccount = Account;
  if (!configured) return;

  /* ---------- Header button ---------- */
  function paintHeader() {
    const btn = document.querySelector("[data-header-login]");
    if (!btn) return;
    const hint = store.get(HINT);
    const inNow = state.status === "signed-in" || (state.status === "loading" && hint);
    const name = state.name || (hint && hint.name) || "";
    const email = (state.user && state.user.email) || (hint && hint.email) || "";
    btn.classList.toggle("is-in", !!inNow);
    btn.querySelector("b").textContent = inNow ? (name || email || "?").charAt(0) : "";
    const label = inNow ? `My account${name ? " (" + name + ")" : ""}` : "Student login";
    btn.setAttribute("aria-label", label);
    btn.title = label;
  }
  listeners.push(paintHeader);
  paintHeader();

  /* ---------- Progress page notice ---------- */
  function paintStrip() {
    const el = document.querySelector("[data-account-strip]");
    if (!el) return;
    if (state.status === "signed-in") {
      el.hidden = false;
      el.innerHTML = `<strong style="color:var(--navy)">Logged in as ${esc(state.name || state.user.email)}.</strong> Your progress is saved to your student account, so you can see it on any device. <a class="link-arrow" href="login.html" style="margin-left:.4rem">My account</a>`;
    } else if (state.status === "signed-out") {
      el.hidden = false;
      el.innerHTML = `<strong style="color:var(--navy)">Are you a YORK ENGLISH student?</strong> Log in to save your progress to your account and see it on any device. <a class="link-arrow" href="login.html?next=progress.html" style="margin-left:.4rem">Log in</a>`;
    } else el.hidden = true;
  }
  listeners.push(paintStrip);
  function esc(s) { return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  /* ---------- Load Firebase only when it's needed ---------- */
  const needed = ["login", "progress", "teacher"].includes(page) || !!store.get(HINT);
  if (!needed) { state = Object.assign({}, state, { status: "signed-out" }); return; }

  backendReady = import(new URL("account-firebase.js", scriptSrc).href)
    .then((m) => m.init(cfg))
    .then((b) => { backend = b; b.onAuth(handleAuth); return b; })
    .catch((err) => { console.error("Student login failed to load", err); setState({ status: "error" }); throw err; });
  backendReady.catch(() => {});

  /* ---------- Progress sync ---------- */
  let P = null, origSave = null, origReset = null;
  function hookProgress() {
    if (P || !window.YorkProgress) return;
    P = window.YorkProgress;
    origSave = P.save; origReset = P.reset;
    P.save = function (d) {
      d.updated = Date.now();
      origSave(d);
      if (state.status === "signed-in") schedulePush();
    };
    P.reset = function () {
      origReset();
      if (state.status === "signed-in") { origSave(Object.assign(P.blank(), { updated: Date.now() })); pushNow(); }
    };
  }
  hookProgress();
  document.addEventListener("DOMContentLoaded", hookProgress);

  let pushTimer = null, pushing = Promise.resolve();
  function schedulePush() { clearTimeout(pushTimer); pushTimer = setTimeout(pushNow, 700); }
  function pushNow() {
    clearTimeout(pushTimer);
    // Teachers aren't listed as students, so their own practice isn't uploaded
    if (state.status !== "signed-in" || state.teacher || !backend || !P) return pushing;
    const user = state.user;
    const data = { email: user.email, name: state.name || "", progress: P.read() };
    pushing = pushing.then(() => backend.save(user.uid, data)).catch((e) => {
      console.warn("Could not save progress to account; will retry", e);
      window.addEventListener("online", schedulePush, { once: true });
    });
    return pushing;
  }
  window.addEventListener("pagehide", () => { if (pushTimer) pushNow(); });

  /* Add guest progress made before logging in to the account's progress */
  function merge(a, b) {
    const out = P.blank();
    ["xp", "games", "correct", "answered"].forEach((k) => { out[k] = (a[k] || 0) + (b[k] || 0); });
    new Set([...Object.keys(a.cats || {}), ...Object.keys(b.cats || {})]).forEach((k) => {
      const x = (a.cats || {})[k] || {}, y = (b.cats || {})[k] || {};
      out.cats[k] = { correct: (x.correct || 0) + (y.correct || 0), total: (x.total || 0) + (y.total || 0), games: (x.games || 0) + (y.games || 0) };
    });
    new Set([...Object.keys(a.best || {}), ...Object.keys(b.best || {})]).forEach((k) => { out.best[k] = Math.max((a.best || {})[k] || 0, (b.best || {})[k] || 0); });
    out.days = Array.from(new Set([...(a.days || []), ...(b.days || [])])).sort();
    out.log = [...(a.log || []), ...(b.log || [])].sort((m, n) => (n.at || 0) - (m.at || 0)).slice(0, 20);
    out.goals = Object.assign({}, a.goals, b.goals);
    out.updated = Date.now();
    return out;
  }
  const hasActivity = (d) => d && (d.games > 0 || Object.values(d.goals || {}).some(Boolean));

  async function handleAuth(user) {
    hookProgress();
    if (!user) {
      // Logged out (here or elsewhere): remove this student's data from this browser
      if (store.get(OWNER) && origReset) origReset();
      store.del(OWNER);
      store.del(HINT);
      setState({ status: "signed-out", user: null, name: "", teacher: false });
      document.dispatchEvent(new CustomEvent("york:progress-sync"));
      return;
    }
    let cloudDoc = null, teacher = false;
    try { [cloudDoc, teacher] = await Promise.all([backend.load(user.uid), backend.isTeacher(user.uid).catch(() => false)]); }
    catch (e) { console.warn("Could not load account data", e); }
    const name = (cloudDoc && cloudDoc.name) || "";
    store.set(HINT, { uid: user.uid, email: user.email, name });

    if (P) {
      const local = P.read();
      const owner = store.get(OWNER);
      const cloud = cloudDoc && cloudDoc.progress ? Object.assign(P.blank(), cloudDoc.progress) : null;
      let result;
      if (owner === user.uid) result = cloud && (cloud.updated || 0) > (local.updated || 0) ? cloud : local;
      else if (!owner && hasActivity(local)) result = cloud ? merge(cloud, local) : local;
      else result = cloud || P.blank();
      origSave(result);
      store.set(OWNER, user.uid);
      state = Object.assign({}, state, { status: "signed-in", user, name, teacher });
      // Upload first (max 4s) so a redirect after login can't interrupt it
      if (!cloud || JSON.stringify(result) !== JSON.stringify(cloud)) {
        await Promise.race([pushNow(), new Promise((r) => setTimeout(r, 4000))]);
      }
      emit();
      document.dispatchEvent(new CustomEvent("york:progress-sync"));
    } else {
      setState({ status: "signed-in", user, name, teacher });
    }
  }
})();
