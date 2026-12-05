/* Click sparks: a small burst of sparks where the mouse clicks.
   Plain-JavaScript port of the "ClickSpark" React component (shapes line / streak / dot / star, glow, ring,
   gravity, spread). Each burst gets its own small canvas in a fixed layer over the page, removed when done.
   Usage:   var sparks = ClickSpark.start({ sparkColor: ["#fff"], sparkCount: 8, shape: "line" });
            sparks.set({ sparkColor: "#1f4fb8" });     // change the look later
   Touch and keyboard clicks spark too (keyboard: from the middle of the element). */
(function () {
  "use strict";
  var EASINGS = {
    linear: function (t) { return t; },
    "ease-in": function (t) { return t * t; },
    "ease-out": function (t) { return 1 - Math.pow(1 - t, 3); },
    "ease-in-out": function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    spring: function (t) { return 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2); }
  };
  var SHAPES = ["line", "streak", "dot", "star"];
  var MAX_BURSTS = 32, GRAVITY = 500, REDUCED_MS = 320;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function smoothstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function toColors(v) { var l = (Array.isArray(v) ? v : [v]).filter(Boolean); return l.length ? l : ["#ffffff"]; }
  function starPath(ctx, x, y, radius, rotation) {
    var pinch = radius * 0.16;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(rotation) * radius, y + Math.sin(rotation) * radius);
    for (var i = 1; i <= 4; i++) {
      var a = rotation + (i * Math.PI) / 2, mid = a - Math.PI / 4;
      ctx.quadraticCurveTo(x + Math.cos(mid) * pinch, y + Math.sin(mid) * pinch, x + Math.cos(a) * radius, y + Math.sin(a) * radius);
    }
    ctx.closePath();
  }
  function channels(ctx, color) {
    ctx.fillStyle = color;
    var normal = String(ctx.fillStyle);
    var hex = /^#([0-9a-f]{6})$/i.exec(normal);
    if (hex) { var v = parseInt(hex[1], 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }
    var rgb = /^rgba?\(([^)]+)\)$/i.exec(normal);
    if (rgb) { return rgb[1].split(",").slice(0, 3).map(function (p) { return parseFloat(p); }); }
    return [0, 0, 0];
  }

  function start(options) {
    var opts = {};
    var s = {};
    function apply(o) {
      Object.assign(opts, o);
      var d = Object.assign({
        sparkColor: "#fff", sparkSize: 14, sparkRadius: 30, sparkCount: 8, sparkWidth: 2, duration: 500,
        easing: "ease-out", extraScale: 1, shape: "line", randomness: 0.2, gravity: 0, spread: 360, direction: 0,
        glow: 0, ring: false, disabled: false
      }, opts);
      s = {
        colors: toColors(d.sparkColor), size: Math.max(0, d.sparkSize),
        radius: Math.max(0, d.sparkRadius) * Math.max(0, d.extraScale), count: clamp(Math.round(d.sparkCount), 1, 64),
        width: Math.max(0.5, d.sparkWidth), duration: Math.max(60, d.duration), ease: EASINGS[d.easing] || EASINGS["ease-out"],
        shape: SHAPES.indexOf(d.shape) !== -1 ? d.shape : "line", randomness: clamp(d.randomness, 0, 1),
        gravity: Math.max(0, d.gravity), spread: clamp(d.spread, 0, 360), direction: d.direction,
        glow: clamp(d.glow, 0, 1), ring: d.ring, disabled: d.disabled
      };
    }
    apply(options || {});

    var layer = document.createElement("div");
    layer.className = "click-spark-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var bursts = [], raf = 0, lastPress = { time: -1e9, x: 0, y: 0 };

    function drop(st, seconds) { return 0.5 * st.gravity * GRAVITY * seconds * seconds; }
    function position(burst, spark, distance, seconds) {
      return [burst.x + Math.cos(spark.angle) * distance, burst.y + Math.sin(spark.angle) * distance + drop(burst.settings, seconds)];
    }

    function drawSpark(ctx, burst, spark, elapsed) {
      var st = burst.settings;
      var life = reduced ? REDUCED_MS : st.duration * spark.life;
      var p = elapsed / life;
      if (p >= 1) { return false; }
      var e = reduced ? 0.55 : st.ease(clamp(p, 0, 1));
      var seconds = reduced ? 0 : elapsed / 1000;
      var distance = st.radius * spark.reach * e;
      var width = st.width * spark.scale;
      var fade = reduced ? 1 - p : 1 - smoothstep(st.shape === "line" ? 0.55 : 0.7, 1, p);
      if (fade <= 0) { return true; }
      ctx.strokeStyle = spark.color;
      ctx.fillStyle = spark.color;

      if (st.shape === "line") {
        var length = st.size * spark.scale * (reduced ? 0.5 : Math.pow(1 - p, 1.6));
        var a = position(burst, spark, distance, seconds);
        var b = position(burst, spark, distance + Math.max(0.01, length), seconds);
        ctx.lineCap = "round";
        if (spark.glow > 0) {
          ctx.globalAlpha = fade * 0.14 * spark.glow;
          ctx.lineWidth = width * 4.5;
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
        ctx.globalAlpha = fade;
        ctx.lineWidth = width;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        return true;
      }

      if (st.shape === "streak") {
        var lag = reduced ? 0 : Math.min(elapsed, 70 + st.size * 4 * spark.scale);
        var back = reduced ? 0.4 : st.ease(clamp((elapsed - lag) / life, 0, 1));
        var hd = position(burst, spark, distance, seconds);
        var tl = position(burst, spark, st.radius * spark.reach * back, Math.max(0, seconds - lag / 1000));
        var dx = hd[0] - tl[0], dy = hd[1] - tl[1];
        var len = Math.hypot(dx, dy) || 1;
        var nx = (-dy / len) * width * 0.5, ny = (dx / len) * width * 0.5;
        var paint = function (spreadWidth, alpha) {
          var g = ctx.createLinearGradient(tl[0], tl[1], hd[0], hd[1]);
          g.addColorStop(0, spark.clear);
          g.addColorStop(1, spark.color);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(tl[0], tl[1]);
          ctx.lineTo(hd[0] + nx * spreadWidth, hd[1] + ny * spreadWidth);
          ctx.lineTo(hd[0] - nx * spreadWidth, hd[1] - ny * spreadWidth);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = spark.color;
          ctx.beginPath(); ctx.arc(hd[0], hd[1], width * 0.5 * spreadWidth, 0, Math.PI * 2); ctx.fill();
        };
        if (spark.glow > 0) { paint(3.2, fade * 0.16 * spark.glow); }
        paint(1, fade);
        return true;
      }

      if (st.shape === "dot") {
        var pd = position(burst, spark, distance, seconds);
        var r = width * 1.25 * (1 - 0.5 * e);
        if (spark.glow > 0) {
          ctx.globalAlpha = fade * 0.18 * spark.glow;
          ctx.beginPath(); ctx.arc(pd[0], pd[1], r * 2.6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = fade;
        ctx.beginPath(); ctx.arc(pd[0], pd[1], r, 0, Math.PI * 2); ctx.fill();
        return true;
      }

      var ps = position(burst, spark, distance, seconds);
      var twinkle = reduced ? 1 - p : Math.pow(Math.sin(Math.PI * clamp(p * 1.1, 0, 1)), 0.7);
      var radius = st.size * 0.6 * spark.scale * twinkle;
      var rotation = spark.angle + spark.spin * p * Math.PI * 0.5;
      if (radius <= 0.05) { return true; }
      if (spark.glow > 0) {
        ctx.globalAlpha = fade * 0.2 * spark.glow;
        ctx.beginPath(); ctx.arc(ps[0], ps[1], radius * 1.1, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = fade;
      starPath(ctx, ps[0], ps[1], radius, rotation);
      ctx.fill();
      return true;
    }

    function drawRing(ctx, burst, elapsed) {
      var st = burst.settings;
      var life = reduced ? REDUCED_MS : st.duration * 0.8;
      var p = elapsed / life;
      if (p >= 1) { return false; }
      var radius = 2 + st.radius * 0.6 * (reduced ? 0.6 : EASINGS["ease-out"](p));
      ctx.globalAlpha = Math.pow(1 - p, 2) * 0.7;
      ctx.strokeStyle = burst.sparks[0] ? burst.sparks[0].color : st.colors[0];
      ctx.lineWidth = Math.max(0.5, st.width * (1 - p) * 0.9);
      ctx.beginPath(); ctx.arc(burst.x, burst.y, radius, 0, Math.PI * 2); ctx.stroke();
      return true;
    }

    function remove(burst) {
      burst.canvas.remove();
      var i = bursts.indexOf(burst);
      if (i >= 0) { bursts.splice(i, 1); }
    }

    function frame(now) {
      raf = 0;
      bursts.slice().forEach(function (burst) {
        // the frame's timestamp can be a few ms earlier than the click's performance.now(): never let the time
        // run backwards, or the ring's radius comes out negative ("arc: the radius provided is negative")
        var elapsed = Math.max(0, now - burst.start);
        var ctx = burst.ctx;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, burst.canvas.width, burst.canvas.height);
        ctx.setTransform(burst.ratio, 0, 0, burst.ratio, -burst.left * burst.ratio, -burst.top * burst.ratio);
        var alive = false;
        if (burst.settings.ring && drawRing(ctx, burst, elapsed)) { alive = true; }
        burst.sparks.forEach(function (spark) { if (drawSpark(ctx, burst, spark, elapsed)) { alive = true; } });
        ctx.globalAlpha = 1;
        if (!alive) { remove(burst); }
      });
      if (bursts.length) { raf = requestAnimationFrame(frame); }
    }

    function spawn(clientX, clientY) {
      if (s.disabled) { return; }
      var offset = Math.floor(Math.random() * s.colors.length);
      var full = s.spread >= 359.5;
      var arc = (s.spread * Math.PI) / 180;
      var heading = ((s.direction - 90) * Math.PI) / 180;
      var stepA = full ? (Math.PI * 2) / s.count : s.count > 1 ? arc / (s.count - 1) : 0;
      var sparks = [];
      for (var i = 0; i < s.count; i++) {
        var base = full ? heading + stepA * i : s.count > 1 ? heading - arc / 2 + stepA * i : heading;
        var jitter = (Math.random() - 0.5) * s.randomness;
        sparks.push({
          angle: base + jitter * (stepA || arc || 1) * 0.9,
          reach: 1 + (Math.random() - 0.5) * 0.7 * s.randomness,
          scale: 1 + (Math.random() - 0.5) * 0.8 * s.randomness,
          life: 1 + (Math.random() - 0.5) * 0.5 * s.randomness,
          spin: Math.random() - 0.5,
          color: s.colors[(i + offset) % s.colors.length],
          clear: "", glow: 0
        });
      }
      var longest = s.duration * (1 + 0.25 * s.randomness);
      var fall = drop(s, longest / 1000);
      var reach = s.radius * (1 + 0.35 * s.randomness) * (s.ease === EASINGS.spring ? 1.15 : 1) +
        s.size * (1 + 0.4 * s.randomness) + s.width * (s.glow > 0 ? 6 : 2) + 6;
      var box = {
        left: Math.max(clientX - reach, 0), top: Math.max(clientY - reach, 0),
        right: Math.min(clientX + reach, window.innerWidth), bottom: Math.min(clientY + reach + fall, window.innerHeight)
      };
      if (box.right - box.left < 1 || box.bottom - box.top < 1) { return; }
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      var canvas = document.createElement("canvas");
      canvas.width = Math.ceil((box.right - box.left) * ratio);
      canvas.height = Math.ceil((box.bottom - box.top) * ratio);
      canvas.style.left = box.left + "px";
      canvas.style.top = box.top + "px";
      canvas.style.width = (box.right - box.left) + "px";
      canvas.style.height = (box.bottom - box.top) + "px";
      layer.appendChild(canvas);
      var ctx = canvas.getContext("2d");
      if (!ctx) { canvas.remove(); return; }
      sparks.forEach(function (spark) {
        var c = channels(ctx, spark.color);
        spark.clear = "rgba(" + c[0] + ", " + c[1] + ", " + c[2] + ", 0)";
        spark.glow = s.glow * (0.35 + 0.65 * ((0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255));
      });
      bursts.push({ x: clientX, y: clientY, start: performance.now(), sparks: sparks, settings: Object.assign({}, s),
                    canvas: canvas, ctx: ctx, ratio: ratio, left: box.left, top: box.top });
      while (bursts.length > MAX_BURSTS) { remove(bursts[0]); }
      if (!raf) { raf = requestAnimationFrame(frame); }
    }

    // Mouse: on press (feels instant). Touch / pen: on click. Keyboard (detail 0): from the element's middle.
    document.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) { return; }
      lastPress = { time: performance.now(), x: e.clientX, y: e.clientY };
      spawn(e.clientX, e.clientY);
    }, true);
    document.addEventListener("click", function (e) {
      if ("pointerType" in e && e.pointerType === "mouse") { return; }
      if (e.detail === 0) {
        var t = e.target instanceof Element ? e.target : document.body;
        var r = t.getBoundingClientRect();
        spawn(r.left + r.width / 2, r.top + r.height / 2);
        return;
      }
      var recent = performance.now() - lastPress.time < 700 && Math.hypot(e.clientX - lastPress.x, e.clientY - lastPress.y) < 12;
      if (!recent) { spawn(e.clientX, e.clientY); }
    }, true);

    return { set: apply, spark: spawn };
  }

  window.ClickSpark = { start: start };
})();
