/* Stefano Berti — site behaviour. No dependencies; the MIDI player libraries
   are loaded lazily, only when the Calliope section comes into view. */
(function () {
  "use strict";

  var root = document.documentElement;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- theme ---------------- */
  function currentTheme() {
    var set = root.getAttribute("data-theme");
    if (set) return set;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  var themeBtn = $("#theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  /* ---------------- nav: shadow, mobile menu, current section ---------------- */
  var nav = $(".nav");
  function onScroll() { if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var burger = $("#nav-burger");
  var menu = $("#mobile-menu");
  function closeMenu() { if (!menu) return; menu.hidden = true; burger.setAttribute("aria-expanded", "false"); }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.hidden;
      menu.hidden = !open;
      burger.setAttribute("aria-expanded", String(open));
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  if ("IntersectionObserver" in window) {
    var navLinks = $$(".nav__links a");
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove("is-current"); });
        var link = byId[en.target.id];
        if (link) link.classList.add("is-current");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    /* observe every section, so the highlight clears on sections without a nav link */
    $$("main section").forEach(function (s) { spy.observe(s); });

    /* reveal on scroll (added by JS so the page is complete without it) */
    if (!reduceMotion) {
      var revealables = $$(".section__head, .card, .feature, .tl, .pub, .fact, .skill-group, .demo, .contact");
      var rv = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("is-in"); rv.unobserve(en.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px" });
      revealables.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) return; /* already on screen: leave as is */
        el.classList.add("reveal");
        rv.observe(el);
      });
    }
  }

  /* ---------------- publication filters ---------------- */
  var chips = $$(".filters .chip");
  var pubs = $$(".pub");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.getAttribute("data-filter");
      chips.forEach(function (c) {
        var on = c === chip;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", String(on));
      });
      pubs.forEach(function (p) {
        var tags = (p.getAttribute("data-tags") || "").split(/\s+/);
        p.hidden = !(f === "all" || tags.indexOf(f) !== -1);
        p.classList.add("is-in");
      });
    });
  });

  /* ---------------- copy email ---------------- */
  var copyBtn = $("#copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email");
      var done = function () {
        var old = copyBtn.textContent;
        copyBtn.textContent = "Copied ✓";
        setTimeout(function () { copyBtn.textContent = old; }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done, function () { window.location.href = "mailto:" + email; });
      } else {
        window.location.href = "mailto:" + email;
      }
    });
  }

  /* ---------------- Calliope demo ---------------- */
  var demo = $("[data-midi-root]");
  if (!demo) return;

  var LIBS = [
    "https://unpkg.com/tone@14.7.58/build/Tone.js",
    "https://unpkg.com/@magenta/music@1.21.0/es6/core.js",
    "https://unpkg.com/html-midi-player@1.5.0"
  ];
  var libsState = "idle"; /* idle | loading | ready | failed */
  var status = $("#midi-status");
  var slots = $$(".midi-slot", demo);
  var vizCounter = 0;

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error("Could not load " + src)); };
      document.head.appendChild(s);
    });
  }

  function loadLibs() {
    if (libsState !== "idle") return;
    libsState = "loading";
    slots.forEach(function (slot) {
      if (!slot.firstChild) slot.innerHTML = '<p class="midi-loading">Loading player…</p>';
    });
    LIBS.reduce(function (p, src) { return p.then(function () { return loadScript(src); }); }, Promise.resolve())
      .then(function () { return window.customElements ? customElements.whenDefined("midi-player") : null; })
      .then(function () {
        libsState = "ready";
        slots.forEach(function (slot) { renderSlot(slot, slot.getAttribute("data-src")); });
      })
      .catch(function () {
        libsState = "failed";
        if (status) status.textContent = "The MIDI player could not be loaded. You can still download the files from GitHub.";
        slots.forEach(function (slot) {
          var src = slot.getAttribute("data-src");
          slot.innerHTML = '<p class="midi-loading"><a href="' + src + '">Download ' + src.split("/").pop() + "</a></p>";
        });
      });
  }

  function renderSlot(slot, src) {
    slot.setAttribute("data-src", src);
    if (libsState !== "ready") return;
    var id = "viz-" + (++vizCounter);
    slot.innerHTML = "";
    var viz = document.createElement("midi-visualizer");
    viz.id = id;
    viz.setAttribute("type", "piano-roll");
    viz.setAttribute("src", src);
    viz.config = { noteHeight: 4, pixelsPerTimeStep: 60, noteRGB: "47, 91, 255", activeNoteRGB: "255, 122, 26" };
    var player = document.createElement("midi-player");
    player.setAttribute("src", src);
    player.setAttribute("sound-font", "");
    player.setAttribute("visualizer", "#" + id);
    slot.appendChild(viz);
    slot.appendChild(player);
  }

  function stopAll() {
    $$("midi-player", demo).forEach(function (p) { try { if (p.playing) p.stop(); } catch (e) {} });
    $$("audio", demo).forEach(function (a) { a.pause(); });
  }

  if ("IntersectionObserver" in window) {
    var lazy = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { loadLibs(); lazy.disconnect(); }
    }, { rootMargin: "400px 0px" });
    lazy.observe(demo);
  } else {
    loadLibs();
  }

  /* tabs (WAI-ARIA pattern with arrow keys) */
  var tabs = $$('[role="tab"]', demo);
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    stopAll();
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { selectTab(tab); });
    tab.addEventListener("keydown", function (e) {
      var j = null;
      if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") j = 0;
      if (e.key === "End") j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); selectTab(tabs[j], true); }
    });
  });

  function activate(group, btn) {
    $$(".chip", group).forEach(function (c) { c.classList.toggle("is-active", c === btn); });
  }

  /* reconstruction pairs */
  $$("[data-pair]", demo).forEach(function (btn) {
    btn.addEventListener("click", function () {
      stopAll();
      activate(btn.parentNode, btn);
      var k = btn.getAttribute("data-pair");
      renderSlot($("#rec-orig"), "./assets/audio/REC_original" + k + ".mid");
      renderSlot($("#rec-recon"), "./assets/audio/REC_reconstructed" + k + ".mid");
    });
  });

  /* interpolations */
  $$("[data-int]", demo).forEach(function (btn) {
    btn.addEventListener("click", function () {
      stopAll();
      activate(btn.parentNode, btn);
      renderSlot($("#int-slot"), "./assets/audio/2bar_int_" + btn.getAttribute("data-int") + ".mid");
    });
  });

  /* generation explorer: samples 0..99 */
  var gen = 0, GEN_N = 100;
  var genCount = $("#gen-count");
  $$("[data-gen]", demo).forEach(function (btn) {
    btn.addEventListener("click", function () {
      var v = btn.getAttribute("data-gen");
      if (v === "rand") {
        var r = gen;
        while (r === gen) r = Math.floor(Math.random() * GEN_N);
        gen = r;
      } else {
        gen = (gen + parseInt(v, 10) + GEN_N) % GEN_N;
      }
      stopAll();
      genCount.textContent = "Sample " + (gen + 1) + " / " + GEN_N;
      renderSlot($("#gen-slot"), "./assets/audio/gen2/GEN_generated_" + gen + ".mid");
    });
  });
})();
