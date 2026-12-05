/* SplitFlapText: a row of split-flap tiles (like a station board) that flip through random
   characters before landing on each phrase, then cycle to the next phrase.
   Plain-JavaScript port of the SplitFlapText React component (styles are in theme.css).

   Usage:   var flap = SplitFlap.start(element, { words: ["HOW CAN I HELP?", "有什么可以帮你？"] });
            flap.stop();
   Options: words, flipDuration (s), stagger (s), cycleDelay (ms), charset ("alpha" | "alphanumeric" |
            "numeric" | any string), flipsPerChar, padTo, align ("left" | "center" | "right"),
            loop, intro, order ("left" | "right" | "center" | "random"). */
(function () {
  "use strict";

  var CHARSETS = {
    alpha: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    alphanumeric: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
    numeric: "0123456789"
  };
  // Chinese, Japanese and full-width characters are wider than Latin letters, so they get a smaller size
  var WIDE = /[⺀-鿿가-힯豈-﫿＀-￯]/;

  function normalise(phrase, width, align) {
    // Array.from keeps each character whole (no split surrogate pairs)
    var chars = Array.from(String(phrase == null ? "" : phrase)).slice(0, width);
    var pad = width - chars.length;
    var left = align === "right" ? pad : align === "center" ? Math.floor(pad / 2) : 0;
    var out = [];
    for (var i = 0; i < left; i++) { out.push(" "); }
    out = out.concat(chars);
    while (out.length < width) { out.push(" "); }
    return out;
  }

  function sample(set) { return set.charAt(Math.floor(Math.random() * set.length)) || " "; }

  function shuffle(count) {
    var list = [];
    for (var i = 0; i < count; i++) { list.push(i); }
    for (var j = count - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var t = list[j]; list[j] = list[k]; list[k] = t;
    }
    return list;
  }

  function cascadeStep(index, width, order, random) {
    if (order === "right") { return width - 1 - index; }
    if (order === "center") { return Math.floor(Math.abs(index - (width - 1) / 2)); }
    if (order === "random" && random) { return random[index]; }
    return index;
  }

  function start(root, options) {
    var o = Object.assign({
      words: ["LAUNCH READY", "SYNC ONLINE", "SIGNAL LIVE"], flipDuration: 0.12, stagger: 0.06, cycleDelay: 2400,
      charset: "alphanumeric", flipsPerChar: 8, padTo: 12, align: "left", loop: true, intro: true, order: "left"
    }, options || {});
    var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false;
    var glyphs = CHARSETS[o.charset] || (typeof o.charset === "string" && o.charset.length ? o.charset : CHARSETS.alphanumeric);
    var phrases = o.words.length ? o.words : [""];
    var width = Math.max(1, Math.ceil(Number(o.padTo) || 0), phrases.reduce(function (m, p) { return Math.max(m, Array.from(String(p)).length); }, 1));
    var targets = phrases.map(function (p) { return normalise(p, width, o.align); });
    var flipMs = Math.max(40, o.flipDuration * 1000);
    var staggerMs = Math.max(0, o.stagger * 1000);
    var holdMs = Math.max(400, o.cycleDelay);
    var flips = Math.max(0, Math.floor(o.flipsPerChar));

    root.classList.add("split-flap-text");
    root.style.setProperty("--split-flap-flip-duration", Math.max(0.04, o.flipDuration) + "s");
    root.textContent = "";
    var label = document.createElement("span");
    label.className = "split-flap-text__sr";
    root.appendChild(label);

    // One tile per character position
    var tiles = [];
    for (var i = 0; i < width; i++) {
      var el = document.createElement("span");
      el.className = "split-flap-text__tile";
      el.setAttribute("aria-hidden", "true");
      root.appendChild(el);
      tiles.push({ el: el, current: " ", next: " ", flipping: false });
    }

    function charSpan(ch) {
      var c = document.createElement("span");
      c.className = "split-flap-text__char" + (WIDE.test(ch) ? " is-wide" : "");
      c.textContent = ch === " " ? " " : ch;
      return c;
    }
    function part(cls, ch) {
      var p = document.createElement("span");
      p.className = cls;
      p.appendChild(charSpan(ch));
      return p;
    }
    // Redraw one tile. While flipping: the top half already shows the next character, the bottom half
    // still shows the current one; the front flap (top of current) falls and the back flap (bottom of next) lands.
    function paint(t) {
      t.el.textContent = "";
      t.el.classList.toggle("is-flipping", t.flipping);
      t.el.appendChild(part("split-flap-text__half split-flap-text__half--top", t.flipping ? t.next : t.current));
      t.el.appendChild(part("split-flap-text__half split-flap-text__half--bottom", t.current));
      if (t.flipping) {
        t.el.appendChild(part("split-flap-text__flap split-flap-text__flap--front", t.current));
        t.el.appendChild(part("split-flap-text__flap split-flap-text__flap--back", t.next));
      }
    }
    function setAll(chars) {
      tiles.forEach(function (t, k) { t.current = t.next = chars[k]; t.flipping = false; paint(t); });
    }

    var shown = o.intro && !reduce ? normalise("", width, o.align) : targets[0];
    setAll(shown);

    var raf = 0, timer = 0, stopped = false, index = 0;

    function animateTo(target) {
      cancelAnimationFrame(raf);
      var from = shown;
      shown = target;
      var random = o.order === "random" ? shuffle(width) : null;
      var plans = [];
      if (!reduce) {
        for (var k = 0; k < width; k++) {
          if (from[k] === target[k]) { continue; }
          var seq = [];
          for (var f = 0; f < flips; f++) { seq.push(sample(glyphs)); }
          seq.push(target[k]);
          plans.push({ index: k, from: from[k], target: target[k], sequence: seq,
            start: cascadeStep(k, width, o.order, random) * staggerMs, step: -1, done: false });
        }
      }
      if (!plans.length) { setAll(target); return 0; }
      var total = plans.reduce(function (m, p) { return Math.max(m, p.start + p.sequence.length * flipMs); }, 0);
      var began = performance.now();
      function tick(now) {
        if (stopped) { return; }
        var elapsed = now - began;
        var running = false;
        plans.forEach(function (p) {
          var local = elapsed - p.start;
          if (local < 0) { running = true; return; }
          var step = Math.floor(local / flipMs);
          var t = tiles[p.index];
          if (step < p.sequence.length) {
            running = true;
            if (step !== p.step) {
              p.step = step;
              t.current = step === 0 ? p.from : p.sequence[step - 1];
              t.next = p.sequence[step];
              t.flipping = true;
              paint(t);
            }
          } else if (!p.done) {
            p.done = true;
            t.current = t.next = p.target;
            t.flipping = false;
            paint(t);
          }
        });
        if (running) { raf = requestAnimationFrame(tick); } else { raf = 0; }
      }
      raf = requestAnimationFrame(tick);
      return total;
    }

    function show(i) {
      index = i;
      label.textContent = String(phrases[i]).trim();
      return animateTo(targets[i]);
    }

    function scheduleNext(delay) {
      timer = window.setTimeout(function () {
        if (stopped) { return; }
        if (document.hidden) { scheduleNext(holdMs); return; }
        var next = index + 1;
        if (next >= targets.length && !o.loop) { return; }
        var duration = show(next % targets.length);
        scheduleNext(holdMs + duration);
      }, delay);
    }

    var firstDuration = show(0);
    if (targets.length > 1) { scheduleNext(holdMs + firstDuration); }

    return {
      stop: function () { stopped = true; window.clearTimeout(timer); cancelAnimationFrame(raf); }
    };
  }

  window.SplitFlap = { start: start };
})();
