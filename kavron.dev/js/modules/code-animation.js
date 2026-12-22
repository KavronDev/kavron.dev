(function () {
  "use strict";

  /* ============================================================
     CODE LINES DATA — 15 сатр
     ============================================================ */
  const CODE_LINES = [
    [
      { text: "<!DOCTYPE", cls: "c-tag" },
      { text: " ", cls: "" },
      { text: "html", cls: "c-attr" },
      { text: ">", cls: "c-tag" }
    ],
    [
      { text: "<html", cls: "c-tag" },
      { text: " ", cls: "" },
      { text: "lang", cls: "c-attr" },
      { text: "=", cls: "c-tag" },
      { text: '"en"', cls: "c-str" },
      { text: ">", cls: "c-tag" }
    ],
    [{ text: "<head>", cls: "c-tag" }],
    [
      { text: "  ", cls: "" },
      { text: "<title>", cls: "c-tag" },
      { text: "KAVRON.DEV", cls: "" },
      { text: "</title>", cls: "c-tag" }
    ],
    [
      { text: "  ", cls: "" },
      { text: "<meta", cls: "c-tag" },
      { text: " ", cls: "" },
      { text: "charset", cls: "c-attr" },
      { text: "=", cls: "c-tag" },
      { text: '"UTF-8"', cls: "c-str" },
      { text: ">", cls: "c-tag" }
    ],
    [
      { text: "  ", cls: "" },
      { text: "<meta", cls: "c-tag" },
      { text: " ", cls: "" },
      { text: "name", cls: "c-attr" },
      { text: "=", cls: "c-tag" },
      { text: '"viewport"', cls: "c-str" },
      { text: " ", cls: "" },
      { text: "content", cls: "c-attr" },
      { text: "=", cls: "c-tag" }
    ],
    [
      { text: "  ", cls: "" },
      { text: '"width=device-width, initial-scale=1.0"', cls: "c-str" },
      { text: ">", cls: "c-tag" }
    ],
    [{ text: "</head>", cls: "c-tag" }],
    [{ text: "<body>", cls: "c-tag" }],
    [
      { text: "  ", cls: "" },
      { text: "<main", cls: "c-tag" },
      { text: " ", cls: "" },
      { text: "class", cls: "c-attr" },
      { text: "=", cls: "c-tag" },
      { text: '"hero"', cls: "c-str" },
      { text: ">", cls: "c-tag" }
    ],
    [
      { text: "    ", cls: "" },
      { text: "<h1>", cls: "c-tag" },
      { text: "Build Something Great.", cls: "" },
      { text: "</h1>", cls: "c-tag" }
    ],
    [
      { text: "    ", cls: "" },
      { text: "<p>", cls: "c-tag" },
      { text: "With KAVRON.DEV", cls: "" },
      { text: "</p>", cls: "c-tag" }
    ],
    [
      { text: "  ", cls: "" },
      { text: "</main>", cls: "c-tag" }
    ],
    [{ text: "</body>", cls: "c-tag" }],
    [{ text: "</html>", cls: "c-tag" }]
  ];

  /* ============================================================
     PREVIEW TRIGGERS
     ============================================================ */
  const PREVIEW_TRIGGERS = {
    8: "landscape",
    10: "title",
    11: "sub",
    12: "btn"
  };

  /* ============================================================
     STATE
     ============================================================ */
  const state = {
    running: false,
    paused: false,
    token: 0
  };

  const delay = (ms) => new Promise((res) => setTimeout(res, ms));

  /* ============================================================
     HELPERS
     ============================================================ */
  function escapeHtml(str) {
    return str.replace(/[&<>]/g, (ch) => {
      if (ch === "&") return "&amp;";
      if (ch === "<") return "&lt;";
      if (ch === ">") return "&gt;";
      return ch;
    });
  }

  function totalChars(tokens) {
    let n = 0;
    for (let i = 0; i < tokens.length; i++) n += tokens[i].text.length;
    return n;
  }

  function buildPartialHTML(tokens, count) {
    let remaining = count;
    let html = "";
    for (let i = 0; i < tokens.length; i++) {
      if (remaining <= 0) break;
      const tok = tokens[i];
      const take = Math.min(remaining, tok.text.length);
      const chunk = escapeHtml(tok.text.slice(0, take));
      html += tok.cls ? '<span class="' + tok.cls + '">' + chunk + "</span>" : chunk;
      remaining -= take;
    }
    return html;
  }

  function renderFullCode(codeList) {
    codeList.innerHTML = CODE_LINES.map((tokens) => {
      const inner = tokens
        .map((t) =>
          t.cls ? '<span class="' + t.cls + '">' + escapeHtml(t.text) + "</span>" : escapeHtml(t.text)
        )
        .join("");
      return "<li>" + inner + "</li>";
    }).join("");
  }

  /* ============================================================
     PAUSE RESILIENT WAIT
     ============================================================ */
  async function waitWhilePaused(token) {
    while (state.paused) {
      await delay(120);
      if (token !== state.token || !state.running) return false;
    }
    return true;
  }

  /* ============================================================
     ONE TYPING CYCLE — pre-allocated lines (no layout shift)
     ============================================================ */
  async function runCycle(codeList, previewEls, token) {
    /* isMobile — як бор санҷ */
    const isMobile = window.matchMedia("(pointer: coarse)").matches;

    // 1. Reset UI
    codeList.innerHTML = "";
    Object.keys(previewEls).forEach((k) => {
      const el = previewEls[k];
      if (el) el.classList.remove("is-in");
    });

    // 2. Pre-create ALL 15 lines upfront
    const lineEls = [];
    for (let i = 0; i < CODE_LINES.length; i++) {
      const li = document.createElement("li");
      li.style.visibility = "hidden";
      codeList.appendChild(li);
      lineEls.push(li);
    }

    // 3. Create cursor element once
    const cursor = document.createElement("span");
    cursor.className = "code-cursor";
    cursor.setAttribute("aria-hidden", "true");

    // 4. Iterate lines
    for (let i = 0; i < CODE_LINES.length; i++) {
      if (token !== state.token || !state.running) return false;
      if (!(await waitWhilePaused(token))) return false;

      const tokens = CODE_LINES[i];
      const li = lineEls[i];

      // Reveal this line
      li.style.visibility = "visible";
      li.appendChild(cursor);

      const total = totalChars(tokens);

      // === Type character by character ===
      for (let c = 1; c <= total; c++) {
        if (token !== state.token || !state.running) return false;
        if (!(await waitWhilePaused(token))) return false;

        li.innerHTML = buildPartialHTML(tokens, c);
        li.appendChild(cursor);

        // Mobile — 3× тезтар; Desktop — ҳамон суръати пеш
        const ms = isMobile
          ? 3 + Math.random() * 4
          : 10 + Math.random() * 12;
        await delay(ms);
      }

      // === Trigger preview reveal — БАЪДИ цикл ҳарф ===
      const key = PREVIEW_TRIGGERS[i];
      if (key && previewEls[key]) {
        previewEls[key].classList.add("is-in");
      }

      // === Pause at end of line ===
      await delay(100 + Math.random() * 80);
    }

    cursor.classList.add("is-idle");
    return true;
  }

  /* ============================================================
     HOLD
     ============================================================ */
  async function hold(ms, token) {
    let elapsed = 0;
    const step = 120;
    while (elapsed < ms) {
      if (token !== state.token || !state.running) return;
      if (!state.paused) elapsed += step;
      await delay(step);
    }
  }

  /* ============================================================
     MAIN LOOP
     ============================================================ */
  async function playLoop(codeList, previewEls) {
    state.running = true;
    while (state.running) {
      const token = ++state.token;
      const finished = await runCycle(codeList, previewEls, token);
      if (!finished) continue;
      await hold(5500, token);
    }
  }

  /* ============================================================
     INIT
     ============================================================ */
  function initCodeAnimation() {
    const codeList = document.getElementById("code-lines");
    if (!codeList) return;

    const previewEls = {
      landscape: document.querySelector(".pv-landscape"),
      title: document.querySelector(".pv-title"),
      sub: document.querySelector(".pv-sub"),
      btn: document.querySelector(".pv-btn")
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      renderFullCode(codeList);
      Object.keys(previewEls).forEach((k) => {
        const el = previewEls[k];
        if (el) el.classList.add("is-in");
      });
      return;
    }

    let heroVisible = false;
    let tabHidden = document.hidden;

    function updatePaused() {
      state.paused = !heroVisible || tabHidden;
    }

    document.addEventListener("visibilitychange", () => {
      tabHidden = document.hidden;
      updatePaused();
    });

    const heroEl = document.getElementById("home");

    if (heroEl && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            heroVisible = entry.isIntersecting;
            updatePaused();
            if (entry.isIntersecting && !state.running) {
              playLoop(codeList, previewEls);
            }
          });
        },
        { threshold: 0.15 }
      );
      io.observe(heroEl);
    } else {
      playLoop(codeList, previewEls);
    }
  }

  window.KavronCodeAnim = { init: initCodeAnimation };
})();