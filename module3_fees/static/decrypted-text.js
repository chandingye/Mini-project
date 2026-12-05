/* Decrypted text: the letters start as random characters and are decoded one by one; moving the mouse over
   the text scrambles the letters near the pointer for a moment.
   Plain-JavaScript port of the "DecryptedText" React component (the scramble effect, sequential reveal and
   hover radius). Spaces are kept, and each scrambled glyph is squeezed to the width of the real letter, so
   the line never changes width.
   Usage:   DecryptedText.start(element, { speed: 50, sequential: true, revealDirection: "start",
                                           delay: 800, hoverRadius: 80, characters: "ABC..." });
   The element keeps its text for screen readers through aria-label on its parent (or add one yourself). */
(function () {
  "use strict";
  var DEFAULTS = {
    speed: 50, maxIterations: 10, sequential: true, revealDirection: "start", useOriginalCharsOnly: false,
    characters: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*+?", delay: 0, hoverRadius: 0,
    encryptedClass: "dt-enc"
  };
  function isSpace(c) { return /\s/.test(c); }
  var measureCtx = null, widths = {};
  function advance(font, glyph) {
    var key = font + "|" + glyph;
    if (widths[key] === undefined) {
      measureCtx = measureCtx || document.createElement("canvas").getContext("2d");
      if (!measureCtx) { return 0; }
      measureCtx.font = font;
      widths[key] = measureCtx.measureText(glyph).width;
    }
    return widths[key];
  }

  function start(el, options) {
    var s = Object.assign({}, DEFAULTS, options || {});
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var text = el.textContent;
    var chars = Array.from(text);
    var letters = chars.filter(function (c) { return !isSpace(c); });
    var pool = s.useOriginalCharsOnly ? Array.from(new Set(letters)) : Array.from(s.characters);
    if (!pool.length) { pool = letters; }
    var step = Math.max(16, s.speed);
    var upper = getComputedStyle(el).textTransform === "uppercase";

    // Build one cell per letter, grouped in words that never break inside
    el.textContent = "";
    var cells = [];
    var word = null;
    chars.forEach(function (c, i) {
      if (isSpace(c)) { el.appendChild(document.createTextNode(c)); word = null; cells[i] = null; return; }
      if (!word) { word = document.createElement("span"); word.className = "dt-word"; el.appendChild(word); }
      var cell = document.createElement("span");
      cell.textContent = c;
      word.appendChild(cell);
      cells[i] = cell;
    });

    var font = null;
    function readFont() {
      var st = getComputedStyle(el);
      font = { font: st.fontStyle + " " + st.fontWeight + " " + st.fontSize + " " + st.fontFamily, spacing: parseFloat(st.letterSpacing) || 0 };
    }
    function fit(i, glyph) {
      if (!font) { readFont(); }
      var real = upper ? chars[i].toUpperCase() : chars[i];
      var room = advance(font.font, real) + font.spacing;
      var need = advance(font.font, glyph) + font.spacing;
      return need > room + 0.01 ? Math.max(0.05, room / need) : 1;
    }

    var mask = chars.map(function (c) { return reduced || isSpace(c); });
    var heat = chars.map(function () { return 0; });
    var run = null, timer = null, pointer = null, centers = [], warmActive = false;

    function show(i, scrambled) {
      var cell = cells[i];
      if (!cell) { return; }
      if (!scrambled) {
        if (cell.classList.contains(s.encryptedClass)) { cell.className = ""; cell.textContent = chars[i]; }
        return;
      }
      var glyph = pool[Math.floor(Math.random() * pool.length)];
      if (!cell.classList.contains(s.encryptedClass)) {
        cell.className = s.encryptedClass;
        cell.textContent = "";
        var ghost = document.createElement("span"); ghost.className = "dt-ghost"; ghost.textContent = chars[i];
        var g = document.createElement("span"); g.className = "dt-glyph";
        cell.appendChild(ghost); cell.appendChild(g);
      }
      var gl = cell.lastChild;
      gl.textContent = glyph;
      var sq = fit(i, upper ? glyph.toUpperCase() : glyph);
      gl.style.transform = sq < 1 ? "translateX(-50%) scaleX(" + sq.toFixed(3) + ")" : "translateX(-50%)";
    }
    function paint() {
      chars.forEach(function (c, i) {
        if (isSpace(c)) { return; }
        var hot = heat[i] || 0;
        show(i, !mask[i] || (hot > 0 && Math.random() < hot * 2));
      });
    }

    function revealOrder() {
      var order = [];
      chars.forEach(function (c, i) { if (!isSpace(c)) { order.push(i); } });
      if (s.revealDirection === "end") { return order.reverse(); }
      if (s.revealDirection === "center") {
        var mid = Math.floor(chars.length / 2);
        return order.sort(function (a, b) { return Math.abs(a - mid) - Math.abs(b - mid); });
      }
      if (s.revealDirection === "random") {
        for (var k = order.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)); var t = order[k]; order[k] = order[j]; order[j] = t; }
      }
      return order;
    }

    function warm() {
      var box = pointer ? el.getBoundingClientRect() : null;
      var cool = 1 / Math.max(1, s.maxIterations);
      var active = false;
      chars.forEach(function (c, i) {
        if (isSpace(c)) { return; }
        var target = 0, center = centers[i];
        if (box && center) {
          var d = Math.hypot(box.left + center.x - pointer.x, box.top + center.y - pointer.y) / Math.max(1, s.hoverRadius);
          if (d < 1) { target = 1 - d * d * (3 - 2 * d); }
        }
        var v = Math.max((heat[i] || 0) - cool, target);
        heat[i] = v > 0.001 ? v : 0;
        if (heat[i] > 0) { active = true; }
      });
      warmActive = active;
    }

    function tick() {
      if (run) {
        run.iteration += 1;
        var done;
        if (s.sequential) {
          var idx = run.queue.shift();
          if (idx !== undefined) { mask[idx] = true; }
          done = run.queue.length === 0;
        } else {
          done = run.iteration >= s.maxIterations;
          if (done) { mask = chars.map(function () { return true; }); }
        }
        if (done) { run = null; }
      }
      if (s.hoverRadius > 0) { warm(); } else { warmActive = false; }
      paint();
      if (!run && !warmActive) { clearInterval(timer); timer = null; }
    }
    function ensureTicker() { if (!timer) { timer = setInterval(tick, step); } }

    function measure() {
      var box = el.getBoundingClientRect();
      centers = chars.map(function (c, i) {
        if (isSpace(c) || !cells[i]) { return null; }
        var r = cells[i].getBoundingClientRect();
        return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
      });
    }

    if (s.hoverRadius > 0 && !reduced) {
      el.addEventListener("mouseenter", function (e) { measure(); pointer = { x: e.clientX, y: e.clientY }; ensureTicker(); });
      el.addEventListener("mousemove", function (e) { if (!pointer) { measure(); } pointer = { x: e.clientX, y: e.clientY }; ensureTicker(); });
      el.addEventListener("mouseleave", function () { pointer = null; });
    }
    if (window.ResizeObserver) { new ResizeObserver(function () { widths = {}; font = null; }).observe(el); }

    paint();
    if (!reduced) {
      setTimeout(function () {
        run = { iteration: 0, queue: s.sequential ? revealOrder().filter(function (i) { return !mask[i]; }) : [] };
        ensureTicker();
      }, Math.max(0, s.delay));
    }
    return {
      stop: function () { clearInterval(timer); timer = null; run = null; mask = chars.map(function () { return true; }); heat = heat.map(function () { return 0; }); paint(); }
    };
  }

  window.DecryptedText = { start: start };
})();
