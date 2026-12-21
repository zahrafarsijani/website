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
      btn.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) { meta.setAttribute("content", dark ? "#0A0F1A" : "#F5F7FA"); }
    }
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      sync();
    });
    sync();
  }

  /* Mobile menu */
  function initMenu() {
    var btn = document.querySelector(".menu-toggle");
    var list = document.getElementById("nav-links");
    if (!btn || !list) { return; }
    function setOpen(open) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      list.classList.toggle("is-open", open);
    }
    btn.addEventListener("click", function () {
      setOpen(btn.getAttribute("aria-expanded") !== "true");
    });
    list.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) { setOpen(false); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        btn.focus();
      }
    });
  }

  /* Hero graph: white noise low-pass filtered on a graph */
  function initGraph() {
    var canvas = document.getElementById("graph-canvas");
    if (!canvas || !canvas.getContext) { return; }
    var ctx = canvas.getContext("2d");
    if (!ctx) { return; }

    var N = 24;
    var MIN_DIST = 0.15; // in normalised units, measured with x scaled by aspect
    var ALPHA = 0.12;
    var NOISE = 0.22;
    var EDGE_REVEAL_MS = 2500;
    var STEP_EVERY = 4; // frames

    // mulberry32: small seeded PRNG so the layout is identical on every load
    function prng(seed) {
      var a = seed >>> 0;
      return function () {
        a = (a + 0x6D2B79F5) >>> 0;
        var t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    var rand = prng(20210606);
    function gauss() {
      var u = Math.max(rand(), 1e-9), v = rand();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    }

    // Rejection-sampled node positions in a 1.4 x 1 box (roughly the canvas aspect)
    var ASPECT = 1.4;
    var nodes = [];
    var tries = 0;
    var dist = MIN_DIST;
    while (nodes.length < N && tries < 20000) {
      tries++;
      var p = { x: rand() * ASPECT, y: rand() };
      var ok = true;
      for (var i = 0; i < nodes.length; i++) {
        var dx = nodes[i].x - p.x, dy = nodes[i].y - p.y;
        if (dx * dx + dy * dy < dist * dist) { ok = false; break; }
      }
      if (ok) {
        p.phase = rand() * Math.PI * 2;
        p.phase2 = rand() * Math.PI * 2;
        p.x /= ASPECT;
        nodes.push(p);
      }
      if (tries % 2000 === 0) { dist *= 0.92; }
    }
    N = nodes.length;

    // Each node links to its 2-3 nearest neighbours; undirected, deduplicated
    var edgeSet = {};
    var edges = [];
    var nbrs = [];
    for (var a = 0; a < N; a++) { nbrs.push([]); }
    for (var n = 0; n < N; n++) {
      var order = [];
      for (var m = 0; m < N; m++) {
        if (m === n) { continue; }
        var ddx = (nodes[n].x - nodes[m].x) * ASPECT, ddy = nodes[n].y - nodes[m].y;
        order.push({ m: m, d: ddx * ddx + ddy * ddy });
      }
      order.sort(function (u, v) { return u.d - v.d; });
      var k = 2 + (n % 2);
      for (var j = 0; j < k; j++) {
        var b = order[j].m;
        var lo = Math.min(n, b), hi = Math.max(n, b);
        var key = lo + "-" + hi;
        if (!edgeSet[key]) {
          edgeSet[key] = true;
          edges.push([lo, hi]);
          nbrs[lo].push(hi);
          nbrs[hi].push(lo);
        }
      }
    }
    // Draw edges in a stable, spatially sweeping order for the "learning" reveal
    edges.sort(function (e1, e2) {
      return (nodes[e1[0]].x + nodes[e1[1]].x) - (nodes[e2[0]].x + nodes[e2[1]].x);
    });

    var x = new Array(N);
    var tmp = new Array(N);
    for (var q = 0; q < N; q++) { x[q] = gauss(); }

    // x <- x - alpha * L x + noise, then recentre and rescale towards unit variance
    function step() {
      for (var i2 = 0; i2 < N; i2++) {
        var lx = nbrs[i2].length * x[i2];
        for (var t = 0; t < nbrs[i2].length; t++) { lx -= x[nbrs[i2][t]]; }
        tmp[i2] = x[i2] - ALPHA * lx + NOISE * gauss();
      }
      var mean = 0, v2 = 0;
      for (var i3 = 0; i3 < N; i3++) { mean += tmp[i3]; }
      mean /= N;
      for (var i4 = 0; i4 < N; i4++) { tmp[i4] -= mean; v2 += tmp[i4] * tmp[i4]; }
      var sd = Math.sqrt(v2 / N) || 1;
      var gain = 1 + 0.15 * (1 / sd - 1); // gentle, so the signal keeps evolving
      for (var i5 = 0; i5 < N; i5++) { x[i5] = tmp[i5] * gain; }
    }

    var colors = { accent: [240, 179, 90], muted: [147, 161, 184] };
    function parse(hex, fallback) {
      var h = (hex || "").trim();
      if (/^#[0-9a-f]{6}$/i.test(h)) {
        return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
      }
      return fallback;
    }
    function readColors() {
      var cs = getComputedStyle(root);
      colors.accent = parse(cs.getPropertyValue("--accent"), colors.accent);
      colors.muted = parse(cs.getPropertyValue("--muted"), colors.muted);
    }

    var w = 0, h = 0, dpr = 1;
    var PAD = 22;
    function resize() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) { return false; }
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      w = rect.width; h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return true;
    }

    function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }

    function pos(i, time) {
      var nd = nodes[i];
      var drift = reduceMotion ? 0 : 3;
      return {
        x: PAD + nd.x * (w - 2 * PAD) + drift * Math.sin(time * 0.00031 + nd.phase),
        y: PAD + nd.y * (h - 2 * PAD) + drift * Math.cos(time * 0.00027 + nd.phase2)
      };
    }

    function draw(time, edgeProgress) {
      ctx.clearRect(0, 0, w, h);
      var P = [];
      for (var i = 0; i < N; i++) { P.push(pos(i, time)); }

      var shown = edgeProgress * edges.length;
      ctx.lineWidth = 1;
      for (var e = 0; e < edges.length; e++) {
        if (e > shown) { break; }
        var frac = Math.min(1, shown - e);
        var A = P[edges[e][0]], B = P[edges[e][1]];
        ctx.strokeStyle = rgba(colors.muted, 0.38);
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.lineTo(A.x + (B.x - A.x) * frac, A.y + (B.y - A.y) * frac);
        ctx.stroke();
      }
      for (var k2 = 0; k2 < N; k2++) {
        var s = Math.max(0, Math.min(1, (x[k2] + 2) / 4));
        var r = 3.5 + 3.5 * s;
        ctx.fillStyle = rgba(colors.accent, 0.2 + 0.8 * s);
        ctx.beginPath();
        ctx.arc(P[k2].x, P[k2].y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Settle the signal before the first frame so it already looks filtered
    for (var warm = 0; warm < 40; warm++) { step(); }
    readColors();

    var raf = 0, running = false, frame = 0, t0 = 0, onScreen = true;
    function loop(now) {
      if (!running) { return; }
      if (!t0) { t0 = now; }
      frame++;
      if (frame % STEP_EVERY === 0) { step(); }
      draw(now, Math.min(1, (now - t0) / EDGE_REVEAL_MS));
      raf = requestAnimationFrame(loop);
    }
    function start() {
      if (running || reduceMotion || !onScreen || document.hidden) { return; }
      running = true;
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    function drawStatic() {
      draw(0, 1);
    }

    if (resize()) {
      // First paint: nodes are visible immediately; edges follow if animating
      if (reduceMotion) { drawStatic(); } else { draw(0, 0); }
    }

    if (reduceMotion) {
      for (var more = 0; more < 60; more++) { step(); }
      if (w) { drawStatic(); }
    }

    if ("ResizeObserver" in window) {
      new ResizeObserver(function () {
        if (resize()) {
          if (reduceMotion || !running) { drawStatic(); }
        }
      }).observe(canvas);
    } else {
      window.addEventListener("resize", function () { if (resize() && !running) { drawStatic(); } });
    }

    if ("MutationObserver" in window) {
      new MutationObserver(function () {
        readColors();
        if (!running && w) { drawStatic(); }
      }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    }

    if (!reduceMotion) {
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          onScreen = entries[entries.length - 1].isIntersecting;
          if (onScreen) { start(); } else { stop(); }
        }).observe(canvas);
      }
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) { stop(); } else { start(); }
      });
      start();
    }
  }

  initTheme();
  initMenu();
  try { initGraph(); } catch (err) { /* the page works without the figure */ }
})();
