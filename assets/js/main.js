(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Theme toggle */
  function initTheme() {
    var btn = document.querySelector(".theme-toggle");
    if (!btn) { return; }
    function sync() {
      var dark = root.getAttribute("data-theme") !== "light";
      btn.textContent = dark ? "Light" : "Dark";
      btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) { meta.setAttribute("content", dark ? "#111111" : "#FFFFFF"); }
    }
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      sync();
    });
    sync();
  }

  /* Hero figure: the sample review checks each clause in turn */
  function initReview() {
    var fig = document.getElementById("review");
    if (!fig || reduceMotion) { return; }
    var clauses = fig.querySelectorAll(".clause");
    var replay = fig.querySelector(".review__replay");
    if (!clauses.length || !replay) { return; }

    var START_DELAY = 600;
    var CHECK_MS = 650;
    var GAP_MS = 250;
    var timers = [];
    var running = false;

    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clearTimers() {
      timers.forEach(clearTimeout);
      timers = [];
    }
    function reset() {
      clearTimers();
      fig.classList.remove("is-complete");
      for (var i = 0; i < clauses.length; i++) {
        clauses[i].classList.remove("is-checking", "is-done");
      }
    }
    function check(i) {
      if (i >= clauses.length) {
        fig.classList.add("is-complete");
        replay.hidden = false;
        running = false;
        return;
      }
      clauses[i].classList.add("is-checking");
      later(function () {
        clauses[i].classList.remove("is-checking");
        clauses[i].classList.add("is-done");
        later(function () { check(i + 1); }, GAP_MS);
      }, CHECK_MS);
    }
    function run() {
      reset();
      running = true;
      replay.hidden = true;
      later(function () { check(0); }, START_DELAY);
    }

    fig.classList.add("is-armed");
    replay.addEventListener("click", function () {
      if (!running) { run(); }
    });

    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            io.disconnect();
            run();
            return;
          }
        }
      }, { threshold: 0.4 });
      io.observe(fig);
    } else {
      run();
    }
  }

  initTheme();
  initReview();
})();
