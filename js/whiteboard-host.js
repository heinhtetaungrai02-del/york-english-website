/* =========================================================
   YORK ENGLISH — York Whiteboard, teacher portal section

   Loaded before js/teachers.js, which calls window.YORK_WHITEBOARD(P)
   and shows the "York Whiteboard" section returned here. A teacher
   starts a shared board (wb_host_create in supabase/whiteboard.sql)
   and gets a 6-digit code plus a secret teacher token. The token is
   kept in this browser (localStorage "york-wb-rooms", the same list
   js/whiteboard.js reads) and the board opens on whiteboard?code=….
   ========================================================= */
(function () {
  "use strict";

  const ROOMS = "york-wb-rooms";
  const rooms = () => { try { return JSON.parse(localStorage.getItem(ROOMS) || "{}") || {}; } catch (e) { return {}; } };
  const fmtPin = (p) => `${p.slice(0, 3)} ${p.slice(3)}`;
  const linkFor = (pin) => `${location.origin}/whiteboard?code=${pin}`;

  window.YORK_WHITEBOARD = function (P) {
    const { S, esc, fail } = P;
    const api = () => S.api;
    const NOT_READY = "Shared boards need a one-time database update (supabase/whiteboard.sql). Please ask the school admin.";
    const notReady = (e) => /wb_|schema cache|does not exist|PGRST20/i.test(String(e && e.message));

    const mine = () => Object.entries(rooms())
      .filter(([, v]) => v && v.host && Date.now() - (v.at || 0) < 12 * 3600e3)
      .sort((a, b) => b[1].at - a[1].at);

    const view = {
      roles: ["admin", "office", "teacher"],
      async load() {},
      render() {
        const open = mine();
        return `
          <div class="tch-school">
            <header class="tch-prof__head">
              <h2 class="tch-title">York Whiteboard</h2>
              <p>Draw together in class. Start a shared board and show it on the class screen. Students open <strong>yorkedu.study/whiteboard</strong>, press <strong>Draw together</strong> and type the code. They don't need an account.</p>
            </header>
            <section class="tch-box">
              <h3 class="tch-h">Start a shared board</h3>
              <p class="tch-muted">You get a code and a link to send your students. Opening the link joins the board straight away. You can lock the board so students only watch, clear it for everyone, and end it when the lesson is over. Boards close by themselves after 12 hours.</p>
              <button class="btn" type="button" data-wb-start>Start a shared board</button>
              <p class="tch-muted" data-wb-msg role="status"></p>
            </section>
            ${open.length ? `<section class="tch-box">
              <h3 class="tch-h">Boards you opened today</h3>
              <ul class="lq-sets">${open.map(([pin, v]) => `
                <li>
                  <div><strong>Code ${esc(fmtPin(pin))}</strong><span>Started ${esc(new Date(v.at).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit" }))}</span></div>
                  <div class="lq-sets__btns">
                    <a class="btn btn--navy" href="whiteboard?code=${esc(pin)}" target="_blank" rel="noopener">Open</a>
                    <button class="tch-btn-sm" type="button" data-wb-copy="${esc(pin)}">Copy link</button>
                  </div>
                </li>`).join("")}</ul>
            </section>` : ""}
            <p class="tch-muted">Only want to draw on your own? Open <a href="whiteboard" target="_blank" rel="noopener">York Whiteboard</a> without a code.</p>
          </div>`;
      },
      wire() {
        const root = P.root;
        const btn = root.querySelector("[data-wb-start]"), msg = root.querySelector("[data-wb-msg]");
        root.querySelectorAll("[data-wb-copy]").forEach((b) => b.addEventListener("click", async () => {
          const url = linkFor(b.dataset.wbCopy);
          try { await navigator.clipboard.writeText(url); b.textContent = "Copied ✓"; }
          catch (e) { window.prompt("Copy this link:", url); }
          setTimeout(() => { if (b.isConnected) b.textContent = "Copy link"; }, 2000);
        }));
        if (!btn) return;
        btn.addEventListener("click", async () => {
          btn.disabled = true; msg.textContent = "Starting…";
          // Open the tab now (a tab opened after waiting can be blocked).
          const tab = window.open("", "_blank");
          try {
            const r = await api().rpc("wb_host_create", {});
            const all = rooms();
            all[r.pin] = { token: r.token, host: true, at: Date.now() };
            try { localStorage.setItem(ROOMS, JSON.stringify(all)); } catch (e) { /* private mode */ }
            const url = `whiteboard?code=${encodeURIComponent(r.pin)}`;
            if (tab) { tab.opener = null; tab.location.href = url; } else location.href = url;
            msg.textContent = `Board ${fmtPin(r.pin)} is open in a new tab. Link for students: ${linkFor(r.pin)}`;
            P.renderApp();
          } catch (e) {
            if (tab) tab.close();
            msg.textContent = "";
            if (notReady(e)) fail(new Error(NOT_READY)); else fail(e);
          } finally { btn.disabled = false; }
        });
      },
    };
    return { views: { board: view } };
  };
})();
