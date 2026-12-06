/* =====================================================================
   WOOMBIE.EXE — behaviour
   Reads everything from CONFIG (js/config.js). No personal text lives here.
   Sections: 1 helpers · 2 render · 3 reveal/progress · 4 intro · 5 flow
             6 music · 7 shell (easter egg) · 8 boot
   ===================================================================== */
(function () {
  "use strict";

  if (typeof CONFIG === "undefined") {
    console.error("config.js did not load.");
    return;
  }

  /* ---------------------------------------------------------------
     1 · helpers
     --------------------------------------------------------------- */
  const $ = (id) => document.getElementById(id);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sleep = (ms) => new Promise((r) => setTimeout(r, reduceMotion.matches ? 0 : ms));

  const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
  const numberWord = (n) => NUMBER_WORDS[n] || String(n);

  function ordinal(n) {
    const v = n % 100;
    if (v >= 11 && v <= 13) return n + "th";
    return n + (["th", "st", "nd", "rd"][n % 10] || "th");
  }

  function listJoin(items) {
    if (items.length <= 1) return items.join("");
    if (items.length === 2) return items.join(" and ");
    return items.slice(0, -1).join(", ") + ", and " + items[items.length - 1];
  }

  const cfg = CONFIG;
  const nick = cfg.nicknames || [];
  const baseTokens = {
    name: cfg.recipient.name,
    age: String(cfg.recipient.age),
    ageOrdinal: ordinal(cfg.recipient.age),
    ageDifference: String(cfg.recipient.ageDifference),
    ageDifferenceWord: numberWord(cfg.recipient.ageDifference),
    title: cfg.project.title,
    author: cfg.project.author,
    nicknames: listJoin(nick),
    nicknamesLead: nick.slice(0, -1).join(", "),
    nicknameCount: String(nick.length),
    nicknameCountWord: numberWord(nick.length),
    lastNickname: nick[nick.length - 1] || ""
  };

  function fmt(str, extra) {
    const tokens = Object.assign({}, baseTokens, extra || {});
    return String(str).replace(/\{(\^?)(\w+)\}/g, (m, cap, key) => {
      if (!(key in tokens)) return m;
      const v = String(tokens[key]);
      return cap ? v.charAt(0).toUpperCase() + v.slice(1) : v;
    });
  }
  // version may itself contain placeholders such as "{age}.0"
  baseTokens.version = fmt(cfg.project.version);
  const T = (s, extra) => fmt(s, extra);

  /** Create an element; text is always set with textContent (never HTML). */
  function el(tag, props, text) {
    const n = document.createElement(tag);
    if (props) for (const k in props) {
      if (k === "class") n.className = props[k];
      else if (k === "style") n.setAttribute("style", props[k]);
      else n.setAttribute(k, props[k]);
    }
    if (text != null) n.textContent = text;
    return n;
  }
  const clear = (n) => { while (n.firstChild) n.removeChild(n.firstChild); };
  const scrollToEl = (n) => n.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });

  /* ---------------------------------------------------------------
     2 · render static content from CONFIG
     --------------------------------------------------------------- */
  const els = {
    body: document.body,
    main: $("main"),
    sections: [1, 2, 3, 4].map((n) => $("s" + n)),
    s1: $("s1"), s4: $("s4"), s5: $("s5")
  };

  function dlRows(target, rows, withClass) {
    clear(target);
    rows.forEach((r) => {
      const d = el("div");
      d.appendChild(el("dt", null, T(r.label)));
      d.appendChild(el("dd", null, T(r.value)));
      target.appendChild(d);
    });
  }

  function renderStatic() {
    document.title = T(cfg.project.documentTitle);
    $("ver-btn").textContent = T(cfg.ui.versionText);
    $("ver-btn").setAttribute("aria-label", T(cfg.ui.versionButtonLabel));

    // 01
    dlRows($("s1-meta"), cfg.terminal.meta);
    $("s1-title").textContent = T(cfg.terminal.heading);
    $("s1-sub").textContent = T(cfg.terminal.subheading);
    $("execute-btn").textContent = T(cfg.terminal.button);
    $("skip-hint").textContent = T(cfg.ui.skipHint);

    // 02
    $("s2-title").textContent = T(cfg.profile.heading);
    const specs = $("specs");
    clear(specs);
    cfg.profile.specs.forEach((r) => {
      const d = el("div");
      d.appendChild(el("dt", null, T(r.label)));
      const dd = el("dd");
      dd.appendChild(el("span", { class: "sr" }, T(r.value)));
      dd.appendChild(el("span", { class: "dec", "aria-hidden": "true", "data-final": T(r.value) }, T(r.value)));
      d.appendChild(dd);
      specs.appendChild(d);
    });
    const ah = $("attrs-heading");
    clear(ah);
    ah.appendChild(el("span", null, T(cfg.profile.attributesHeading)));
    ah.appendChild(el("span", { class: "checks", id: "checks", "aria-hidden": "true" }, ""));
    const attrs = $("attrs");
    clear(attrs);
    cfg.profile.attributes.forEach((a, i) => {
      const li = el("li");
      li.appendChild(el("span", { class: "idx", "aria-hidden": "true" }, String(i + 1).padStart(2, "0")));
      li.appendChild(el("h4", null, T(a.title)));
      li.appendChild(el("p", null, T(a.text)));
      attrs.appendChild(li);
    });

    // 03
    $("s3-title").textContent = T(cfg.personalMessages.heading);
    const st = $("statements");
    clear(st);
    cfg.personalMessages.items.forEach((m) => {
      const li = el("li");
      const sp = el("p", { class: "stmt" });
      T(m.text).split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) sp.appendChild(document.createTextNode(part));
        else sp.appendChild(el("span", { class: "w" }, part));
      });
      li.appendChild(sp);
      if (m.note) li.appendChild(el("span", { class: "note mono", "aria-hidden": "true" }, "// " + T(m.note)));
      st.appendChild(li);
    });

    // 04
    const c = cfg.commit;
    $("s4-title").textContent = T(c.heading);
    $("diff-file").textContent = T(c.diffFile);
    $("diff-stat").textContent = T(c.diffAdded);
    const meta = $("diff-meta");
    clear(meta);
    c.meta.forEach((r, i) => {
      meta.appendChild(el("span", { class: "k" }, T(r.label) + ": "));
      meta.appendChild(document.createTextNode(T(r.value) + (i < c.meta.length - 1 ? "\n" : "")));
    });
    const hunk = $("diff-hunk");
    clear(hunk);
    hunk.appendChild(el("div", { class: "hh" }, "@@ " + T(c.diffFile) + " @@"));
    hunk.appendChild(el("div", { class: "add" }, T(c.diffPreview)));
    for (let i = 0; i < Math.min(c.diffHiddenLines, 8); i++) {
      const row = el("div", { class: "add redact" });
      row.appendChild(el("span", { style: "width:" + (38 + ((i * 37) % 52)) + "%" }));
      hunk.appendChild(row);
    }
    $("review-btn").textContent = T(c.button);
    $("letter-meta").textContent = T(c.letterMeta);
    $("deploy-btn").textContent = T(c.deployButton);

    const L = cfg.letter;
    $("letter-title").textContent = T(L.heading);
    const body = $("letter-body");
    clear(body);
    L.content.forEach((p) => body.appendChild(el("p", null, T(p))));
    $("letter-sig").textContent = T(L.signature);

    // 05
    const E = cfg.ending;
    const log = $("buildlog");
    clear(log);
    E.buildLog.forEach((l) => log.appendChild(el("li", null, T(l))));
    const h = $("s5-title");
    clear(h);
    E.heading.forEach((l) => h.appendChild(el("span", null, T(l))));
    h.setAttribute("tabindex", "-1");
    $("s5-bday").textContent = T(E.birthdayLine);
    $("s5-msg").textContent = T(E.message);
    const sign = $("s5-sign");
    clear(sign);
    E.footer.forEach((l, i) => {
      if (i) sign.appendChild(el("br"));
      sign.appendChild(document.createTextNode(T(l)));
    });
    $("restart-btn").textContent = T(E.restartButton);
    ["s5-title", "s5-bday", "s5-msg"].forEach((id) => $(id).setAttribute("data-seq", ""));
    document.querySelector(".s5__foot").setAttribute("data-seq", "");

    // shell labels
    $("term-title").textContent = T(cfg.ui.terminalLabel) + " — " + T(cfg.project.title);
    $("term-close").textContent = T(cfg.ui.terminalClose);
    $("term-prompt").textContent = T(cfg.terminal.prompt);
    $("term-input").setAttribute("placeholder", T(cfg.ui.terminalPlaceholder));
  }

  /* ---------------------------------------------------------------
     3 · reveal on scroll + progress indicator
     --------------------------------------------------------------- */
  const state = { unlocked: 1, current: 1, final: false };

  const revealIO = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); }
        });
      }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" })
    : null;

  function observeReveals(scope) {
    (scope || document).querySelectorAll("[data-reveal]").forEach((n) => {
      if (revealIO) revealIO.observe(n); else n.classList.add("in");
    });
  }
  function resetReveals() {
    document.querySelectorAll("[data-reveal].in").forEach((n) => n.classList.remove("in"));
    observeReveals();
  }

  // letter paragraphs fade in as they are read
  const letterIO = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add("in"); letterIO.unobserve(e.target); }
        });
      }, { threshold: 0.4 })
    : null;
  function observeLetter() {
    const nodes = [...$("letter-body").children, $("letter-sig")];
    nodes.forEach((n) => { if (letterIO) letterIO.observe(n); else n.classList.add("in"); });
  }
  function resetLetter() {
    [...$("letter-body").children, $("letter-sig")].forEach((n) => { n.classList.remove("in"); if (letterIO) letterIO.unobserve(n); });
  }

  const progressBtns = [];
  function buildProgress() {
    const ol = $("progress-list");
    clear(ol);
    cfg.ui.sectionNames.forEach((name, i) => {
      const n = i + 1;
      const b = el("button", { type: "button", "data-n": String(n), "aria-label": n + " of 5: " + name });
      b.appendChild(el("span", null, String(n).padStart(2, "0")));
      b.addEventListener("click", () => {
        if (state.final || n > state.unlocked || n === 5) return;
        scrollToEl($("s" + n));
      });
      const li = el("li");
      li.appendChild(b);
      ol.appendChild(li);
      progressBtns.push(b);
    });
    paintProgress();
  }
  function paintProgress() {
    progressBtns.forEach((b, i) => {
      const n = i + 1;
      const locked = state.final ? n !== 5 : n > state.unlocked || n === 5;
      b.disabled = locked;
      b.classList.toggle("is-done", n < state.current);
      if (n === state.current) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
  }
  function setCurrent(n) { state.current = n; paintProgress(); }

  const sectionIO = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        if (state.final) return;
        entries.forEach((e) => { if (e.isIntersecting) setCurrent(Number(e.target.dataset.index)); });
      }, { rootMargin: "-50% 0px -50% 0px", threshold: 0 })
    : null;

  /* ---------------------------------------------------------------
     3b · page 02 "live readout" and page 03 "read-along"
     --------------------------------------------------------------- */
  const clamp01 = (n) => Math.min(1, Math.max(0, n));

  const profile = (function () {
    const GLYPHS = "01<>/_-+*#";
    let played = false, timers = [], rafs = [], io = null;
    const rnd = () => GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
    const scramble = (txt) => [...txt].map((c) => (c === " " ? c : rnd())).join("");

    function decode(node, delay, dur) {
      const chars = [...node.dataset.final];
      const start = performance.now() + delay;
      let last = 0;
      function frame(now) {
        if (now >= start && now - last > 45) {
          last = now;
          const t = clamp01((now - start) / dur);
          const done = Math.floor(t * chars.length);
          node.textContent = t >= 1 ? node.dataset.final
            : chars.map((c, i) => (i < done || c === " " ? c : rnd())).join("");
          if (t >= 1) return;
        }
        rafs.push(requestAnimationFrame(frame));
      }
      rafs.push(requestAnimationFrame(frame));
    }

    function setChecks(n, total) {
      const c = $("checks");
      if (c) c.textContent = String(n).padStart(2, "0") + "/" + String(total).padStart(2, "0") + " " + T(cfg.profile.checksLabel || "");
    }

    function reset() {
      played = false;
      timers.forEach(clearTimeout); timers = [];
      rafs.forEach(cancelAnimationFrame); rafs = [];
      const rows = [...document.querySelectorAll("#attrs li")];
      document.querySelectorAll("#specs .dec").forEach((n) => { n.textContent = reduceMotion.matches ? n.dataset.final : scramble(n.dataset.final); });
      rows.forEach((li) => li.classList.toggle("on", reduceMotion.matches));
      $("attrs").style.setProperty("--p", reduceMotion.matches ? 1 : 0);
      setChecks(reduceMotion.matches ? rows.length : 0, rows.length);
      if (io) { const g = document.querySelector(".s2__grid"); io.unobserve(g); io.observe(g); }
    }

    function play() {
      if (played) return;
      played = true;
      if (reduceMotion.matches) { reset(); played = true; return; }
      document.querySelectorAll("#specs .dec").forEach((n, i) => decode(n, i * 110, 650));
      const rows = [...document.querySelectorAll("#attrs li")];
      rows.forEach((li, i) => {
        timers.push(setTimeout(() => {
          li.classList.add("on");
          $("attrs").style.setProperty("--p", (i + 1) / rows.length);
          setChecks(i + 1, rows.length);
        }, 350 + i * 170));
      });
    }

    function init() {
      if ("IntersectionObserver" in window) {
        io = new IntersectionObserver((entries) => {
          entries.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); play(); } });
        }, { threshold: 0.3 });
      }
      reset();
      if (!io) play();
    }
    return { init, reset };
  })();

  // Page 03: words light up as the sentence travels up the screen.
  const reader = (function () {
    let items = [], ticking = false;
    function build() {
      items = [...document.querySelectorAll("#statements li")].map((li) => ({
        li, p: li.querySelector(".stmt"), words: [...li.querySelectorAll(".w")], last: -1
      }));
    }
    function update() {
      ticking = false;
      const vh = window.innerHeight;
      items.forEach((it) => {
        const r = it.p.getBoundingClientRect();
        if (!r.height) return;
        const prog = reduceMotion.matches ? 1 : clamp01((vh * 0.88 - r.top) / (vh * 0.38 + r.height));
        if (Math.abs(prog - it.last) < 0.002) return;
        it.last = prog;
        const n = it.words.length;
        it.words.forEach((w, i) => w.style.setProperty("--o", (0.16 + 0.84 * clamp01(prog * (n + 1) - i)).toFixed(3)));
        it.li.classList.toggle("done", prog >= 0.98);
      });
    }
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    function init() {
      build();
      window.addEventListener("scroll", request, { passive: true });
      window.addEventListener("resize", request);
    }
    return { init, update, reset() { items.forEach((it) => { it.last = -1; }); } };
  })();

  /* ---------------------------------------------------------------
     4 · opening terminal sequence
     --------------------------------------------------------------- */
  let introRun = 0;

  async function runIntro() {
    const run = ++introRun;
    const logEl = $("s1-log");
    const wrap = $("s1-logwrap");
    const intro = $("s1-intro");
    const hint = $("skip-hint");
    clear(logEl);
    wrap.classList.remove("is-dim", "is-collapsed");
    els.s1.classList.remove("is-leaving");
    intro.hidden = true;
    hint.hidden = false;

    const cursor = el("span", { class: "cursor", "aria-hidden": "true" });
    let skip = reduceMotion.matches;
    const onSkip = (e) => {
      if (e.type === "keydown" && (e.key === "Tab" || e.metaKey || e.ctrlKey || e.altKey || e.key === "Shift")) return;
      skip = true;
    };
    document.addEventListener("pointerdown", onSkip);
    document.addEventListener("keydown", onSkip);

    const lines = cfg.terminal.openingMessages.map((m) => T(m));
    for (let i = 0; i < lines.length; i++) {
      if (run !== introRun) break;
      const row = el("span", { class: "ln", style: "--i:" + i });
      logEl.appendChild(row);
      row.appendChild(cursor);
      const text = lines[i];
      if (skip) {
        row.insertBefore(document.createTextNode(text), cursor);
      } else {
        const node = document.createTextNode("");
        row.insertBefore(node, cursor);
        for (let c = 0; c < text.length; c++) {
          if (skip) { node.data = text; break; }
          node.data = text.slice(0, c + 1);
          await sleep(11);
        }
        await sleep(i === lines.length - 1 ? 200 : 130);
      }
    }
    document.removeEventListener("pointerdown", onSkip);
    document.removeEventListener("keydown", onSkip);
    if (run !== introRun) return;

    hint.hidden = true;
    wrap.classList.add("is-dim");
    intro.hidden = false;
  }

  /* ---------------------------------------------------------------
     5 · experience flow
     --------------------------------------------------------------- */
  function showSections(on) {
    els.sections.slice(1).forEach((s) => { s.hidden = !on; });
  }

  async function execute() {
    const btn = $("execute-btn");
    if (btn.disabled) return;
    btn.disabled = true;
    music.startFromInteraction();

    els.s1.classList.add("is-leaving");
    await sleep(650);
    $("s1-logwrap").classList.add("is-collapsed");
    $("s1-logwrap").hidden = true;

    showSections(true);
    els.body.classList.remove("is-locked");
    state.unlocked = 4;
    paintProgress();
    observeReveals();
    reader.update();
    await sleep(60);
    scrollToEl($("s2"));
  }

  function reviewChanges() {
    const btn = $("review-btn");
    if (btn.getAttribute("aria-expanded") === "true") return;
    btn.setAttribute("aria-expanded", "true");
    els.s4.classList.add("is-reviewing", "is-letter");
    observeLetter();
    setTimeout(() => {
      scrollToEl($("s4-title"));
      $("letter").focus({ preventScroll: true });
    }, reduceMotion.matches ? 0 : 450);
  }

  async function openFinal() {
    state.final = true;
    state.unlocked = 5;
    setCurrent(5);
    els.body.classList.add("is-final");
    els.main.inert = true;
    els.s5.hidden = false;
    void els.s5.offsetWidth; // commit the closed state before opening
    els.s5.classList.add("is-open");
    els.s5.scrollTop = 0;

    await sleep(850);
    const logItems = [...$("buildlog").children];
    for (const li of logItems) { li.classList.add("in"); await sleep(420); }
    await sleep(200);
    const seq = els.s5.querySelectorAll("[data-seq]");
    for (const n of seq) { n.classList.add("in"); await sleep(380); }
    $("s5-title").focus({ preventScroll: true });
  }

  async function restart() {
    // reset everything underneath the final layer, then wipe it away
    music.noteRestart();
    window.scrollTo({ top: 0, behavior: "instant" });
    showSections(false);
    els.s4.classList.remove("is-reviewing", "is-letter");
    $("review-btn").setAttribute("aria-expanded", "false");
    resetLetter();
    resetReveals();
    profile.reset();
    reader.reset();
    $("s1-logwrap").hidden = false;
    $("execute-btn").disabled = false;
    els.body.classList.add("is-locked");
    state.unlocked = 1; state.final = false; state.current = 1;
    paintProgress();
    els.main.inert = false;

    els.s5.classList.remove("is-open");
    els.body.classList.remove("is-final");
    runIntro();
    await sleep(1150);
    els.s5.hidden = true;
    els.s5.querySelectorAll(".in").forEach((n) => n.classList.remove("in"));
  }

  /* ---------------------------------------------------------------
     6 · music
     --------------------------------------------------------------- */
  const music = (function () {
    const audio = $("audio");
    const box = $("player");
    const playBtn = $("play-btn");
    const muteBtn = $("mute-btn");
    const label = $("track-label");
    let available = true;
    let userStopped = false;

    function paint() {
      const playing = !audio.paused && available;
      box.classList.toggle("is-playing", playing);
      box.classList.toggle("is-muted", audio.muted);
      box.classList.toggle("is-unavailable", !available);
      playBtn.setAttribute("aria-label", playing ? T(cfg.ui.musicPause) : T(cfg.ui.musicPlay));
      playBtn.setAttribute("aria-pressed", String(playing));
      muteBtn.setAttribute("aria-label", audio.muted ? T(cfg.ui.musicUnmute) : T(cfg.ui.musicMute));
      muteBtn.setAttribute("aria-pressed", String(audio.muted));
      label.textContent = available ? T(cfg.music.trackName) : T(cfg.music.missingLabel);
    }
    function markUnavailable(why) {
      available = false;
      const code = audio.error ? audio.error.code : "n/a";
      console.warn("[music] cannot play " + cfg.music.file + " (" + (typeof why === "string" ? why : "load error") +
        ", MediaError code " + code + "). Code 4 = file not found at that URL or format not supported.");
      playBtn.removeAttribute("aria-disabled");
      muteBtn.removeAttribute("aria-disabled");
      paint();
    }
    function retry() {
      // one fresh attempt with a cache-busting query, in case the first load failed or was cached
      available = true;
      audio.src = cfg.music.file + "?v=" + Date.now();
      audio.load();
      paint();
      tryPlay();
    }
    async function tryPlay() {
      if (!available) return;
      try { await audio.play(); }
      catch (err) {
        // NotAllowedError: the browser wants another gesture. Anything else: file is unusable.
        if (err && err.name !== "NotAllowedError" && err.name !== "AbortError") markUnavailable(err.name);
      }
      paint();
    }

    function init() {
      audio.volume = Math.min(1, Math.max(0, Number(cfg.music.volume)));
      audio.addEventListener("play", paint);
      audio.addEventListener("pause", paint);
      audio.addEventListener("volumechange", paint);
      audio.addEventListener("error", markUnavailable);
      playBtn.addEventListener("click", () => {
        if (!available) { userStopped = false; retry(); return; }
        if (audio.paused) { userStopped = false; tryPlay(); } else { userStopped = true; audio.pause(); }
      });
      muteBtn.addEventListener("click", () => { audio.muted = !audio.muted; });
      if (!cfg.music.file) { markUnavailable("no file configured"); return; }
      audio.preload = "metadata";
      audio.src = cfg.music.file;
      paint();
    }

    // Browsers block sound until the visitor interacts with the page. So: try straight away,
    // and if that is refused, start on the very first click, tap or key press.
    function autoplay() {
      if (!cfg.music.enabled || cfg.music.autoplay === false || !available) return;
      const events = ["pointerdown", "keydown", "touchstart"];
      const release = () => events.forEach((e) => document.removeEventListener(e, onGesture, true));
      function onGesture(ev) {
        if (ev.type === "keydown" && (ev.key === "Shift" || ev.key === "Control" || ev.key === "Alt" || ev.key === "Meta")) return;
        release();
        if (audio.paused && !userStopped) tryPlay();
      }
      audio.play().then(paint).catch(() => {
        if (!audio.paused || userStopped) return;
        events.forEach((e) => document.addEventListener(e, onGesture, true));
      });
    }

    return {
      init,
      autoplay,
      startFromInteraction() { if (cfg.music.enabled && audio.paused && !userStopped) tryPlay(); },
      noteRestart() { /* playback is deliberately continuous across restarts */ }
    };
  })();

  /* ---------------------------------------------------------------
     7 · hidden shell (Easter egg)
     No eval, no Function(), no innerHTML: input is only ever matched
     against the keys of CONFIG.terminal.commands and printed as text.
     --------------------------------------------------------------- */
  const shell = (function () {
    const dlg = $("term");
    const out = $("term-out");
    const form = $("term-form");
    const input = $("term-input");
    const history = [];
    let hIndex = 0;
    let welcomed = false;
    const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

    function print(text, cls) { out.appendChild(el("div", { class: "row" + (cls ? " " + cls : "") }, text)); }
    function toBottom() { out.scrollTop = out.scrollHeight; }

    function helpLines() {
      const names = Object.keys(cfg.terminal.commands);
      const w = Math.max.apply(null, names.map((n) => n.length));
      return names.map((n) => n.padEnd(w + 3) + T(cfg.terminal.commands[n].description || ""));
    }

    function run(raw) {
      const cmd = raw.trim().toLowerCase().replace(/\s+/g, " ");
      const row = el("div", { class: "row cmd" });
      row.appendChild(el("b", null, T(cfg.terminal.prompt) + " "));
      row.appendChild(document.createTextNode(raw));
      out.appendChild(row);
      if (!cmd) return;
      history.push(raw); hIndex = history.length;

      if (cmd === "clear" && has(cfg.terminal.commands, "clear")) { clear(out); return; }
      if (!has(cfg.terminal.commands, cmd)) { print(T(cfg.terminal.unknownCommand, { command: raw.trim().slice(0, 40) }), "err"); return; }

      let lines;
      if (cmd === "help" && !cfg.terminal.commands.help.output) lines = helpLines();
      else if (cmd === "secret" && !cfg.terminal.commands.secret.output) lines = [T(cfg.terminal.secretMessage)];
      else lines = (cfg.terminal.commands[cmd].output || []).map((l) => T(l));
      lines.forEach((l) => print(l));
    }

    function open() {
      if (typeof dlg.showModal !== "function" || dlg.open) return;
      dlg.showModal();
      if (!welcomed) { cfg.terminal.welcome.forEach((l) => print(T(l))); welcomed = true; }
      toBottom();
      input.focus();
    }

    function init() {
      $("ver-btn").addEventListener("click", open);
      $("term-close").addEventListener("click", () => dlg.close());
      dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        run(input.value);
        input.value = "";
        toBottom();
      });
      input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowUp" && history.length) { e.preventDefault(); hIndex = Math.max(0, hIndex - 1); input.value = history[hIndex]; }
        else if (e.key === "ArrowDown" && history.length) { e.preventDefault(); hIndex = Math.min(history.length, hIndex + 1); input.value = history[hIndex] || ""; }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key !== "`" || e.metaKey || e.ctrlKey || e.altKey) return;
        const t = e.target;
        if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
        e.preventDefault();
        open();
      });
    }
    return { init };
  })();

  /* ---------------------------------------------------------------
     8 · boot
     --------------------------------------------------------------- */
  function boot() {
    renderStatic();
    buildProgress();
    profile.init();
    reader.init();
    music.init();
    shell.init();
    music.autoplay();

    $("execute-btn").addEventListener("click", execute);
    $("review-btn").addEventListener("click", reviewChanges);
    $("deploy-btn").addEventListener("click", openFinal);
    $("restart-btn").addEventListener("click", restart);

    if (sectionIO) els.sections.forEach((s) => sectionIO.observe(s));
    window.scrollTo(0, 0);
    runIntro();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
