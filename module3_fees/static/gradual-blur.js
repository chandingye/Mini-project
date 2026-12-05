/* GradualBlur: a stack of backdrop-filter layers whose blur grows towards one edge, so content
   scrolling under that edge melts away instead of being cut off.
   Plain-JavaScript port of the GradualBlur React component.

   Usage:   var b = GradualBlur.attach(hostElement, { position: "top", scroller: chatLogElement, autoHide: true });
            b.update();    // call after the scroller's content changes (autoHide reads the scroll position)
            b.destroy();
   The host must be position: relative (the blur sits inside it, on the chosen edge).
   Options: position ("top" | "bottom" | "left" | "right"), height, width, strength, layers, curve
            ("linear" | "bezier" | "ease-in" | "ease-out" | "ease-in-out"), exponential, opacity,
            saturation, tint (CSS colour washed in at the edge), autoHide (only show the blur when there
            is content to scroll back to on that side), scroller (the scrolling element),
            hoverIntensity, duration, easing, zIndex. */
(function () {
  "use strict";

  var CURVES = {
    linear: function (t) { return t; },
    bezier: function (t) { return t * t * (3 - 2 * t); },
    "ease-in": function (t) { return t * t; },
    "ease-out": function (t) { return 1 - (1 - t) * (1 - t); },
    "ease-in-out": function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  };
  var DIRECTIONS = { top: "to top", bottom: "to bottom", left: "to left", right: "to right" };

  function clamp01(v) { return Math.min(Math.max(v, 0), 1); }
  function toLength(v) { return typeof v === "number" ? v + "px" : v; }
  function toTime(v) { return typeof v === "number" ? v + "s" : v; }

  function attach(host, options) {
    var o = Object.assign({
      position: "bottom", height: "6rem", strength: 2, layers: 8, curve: "linear", exponential: true,
      opacity: 1, saturation: 1, tint: "transparent", autoHide: false, scroller: null,
      hoverIntensity: 1, duration: 0.3, easing: "ease-out", zIndex: 2
    }, options || {});
    var edge = DIRECTIONS[o.position] ? o.position : "bottom";
    var vertical = edge === "top" || edge === "bottom";

    var root = document.createElement("div");
    root.className = "gradual-blur gradual-blur--" + edge;
    root.setAttribute("aria-hidden", "true");
    var rs = root.style;
    rs.position = "absolute";
    rs.zIndex = String(o.zIndex);
    rs.pointerEvents = "none";
    if (edge !== "bottom") { rs.top = "0"; }
    if (edge !== "top") { rs.bottom = "0"; }
    if (edge !== "right") { rs.left = "0"; }
    if (edge !== "left") { rs.right = "0"; }
    var depth = toLength(vertical ? o.height : (o.width != null ? o.width : o.height));
    if (vertical) { rs.height = depth; } else { rs.width = depth; }
    // Round the two corners on this edge like the host
    if (edge === "top" || edge === "left") { rs.borderTopLeftRadius = "inherit"; }
    if (edge === "top" || edge === "right") { rs.borderTopRightRadius = "inherit"; }
    if (edge === "bottom" || edge === "left") { rs.borderBottomLeftRadius = "inherit"; }
    if (edge === "bottom" || edge === "right") { rs.borderBottomRightRadius = "inherit"; }

    // Each layer blurs a little more than the one before and is masked to its slice of the edge,
    // so the blur grows smoothly. Radii add in quadrature so the stack sums to the target blur.
    var count = Math.min(Math.max(Math.round(o.layers) || 1, 1), 16);
    var shape = CURVES[o.curve] || CURVES.linear;
    var maxBlur = Math.max(o.strength, 0) * 12;
    function level(u) {
      var t = shape(clamp01(u));
      return maxBlur * (o.exponential ? (Math.pow(2, 4 * t) - 1) / 15 : t);
    }
    var boost = Math.pow(Math.max(o.saturation, 0), 1 / count);
    var fade = toTime(o.duration) + " " + o.easing;
    var direction = DIRECTIONS[edge];
    for (var i = 0; i < count; i++) {
      var from = level(i / count);
      var to = level((i + 1) / count);
      var radius = Math.sqrt(Math.max(to * to - from * from, 0));
      var filter = "blur(calc(" + radius.toFixed(3) + "px * var(--gradual-blur-reveal, 1) * var(--gradual-blur-hover, 1)))" +
        (boost !== 1 ? " saturate(calc(1 + " + (boost - 1).toFixed(4) + " * var(--gradual-blur-reveal, 1)))" : "");
      var mask = "linear-gradient(" + direction + ", transparent " + ((i / count) * 100).toFixed(2) + "%, #000 " + (((i + 1) / count) * 100).toFixed(2) + "%)";
      var layer = document.createElement("div");
      var ls = layer.style;
      ls.position = "absolute";
      ls.inset = "0";
      ls.borderRadius = "inherit";
      ls.backdropFilter = filter;
      ls.webkitBackdropFilter = filter;
      ls.maskImage = mask;
      ls.webkitMaskImage = mask;
      ls.opacity = String(o.opacity);
      ls.transition = "backdrop-filter " + fade + ", -webkit-backdrop-filter " + fade;
      root.appendChild(layer);
    }
    // Optional colour wash that fades in towards the edge (smootherstep stops)
    if (o.tint && o.tint !== "transparent") {
      var stops = [];
      for (var k = 0; k <= 8; k++) {
        var u = k / 8;
        var t = shape(u);
        var alpha = t * t * t * (t * (t * 6 - 15) + 10);
        stops.push("rgba(0, 0, 0, " + alpha.toFixed(3) + ") " + (u * 100).toFixed(1) + "%");
      }
      var tintMask = "linear-gradient(" + direction + ", " + stops.join(", ") + ")";
      var wash = document.createElement("div");
      var ws = wash.style;
      ws.position = "absolute";
      ws.inset = "0";
      ws.borderRadius = "inherit";
      ws.background = o.tint;
      ws.maskImage = tintMask;
      ws.webkitMaskImage = tintMask;
      ws.opacity = "calc(var(--gradual-blur-reveal, 1) * min(var(--gradual-blur-hover, 1), 1))";
      ws.transition = "opacity " + fade;
      root.appendChild(wash);
    }
    host.appendChild(root);

    // autoHide: the blur shows in proportion to how much content is hidden past this edge
    var scroller = o.scroller;
    var start = edge === "top" || edge === "left";
    function update() {
      if (!o.autoHide || !scroller) { root.style.removeProperty("--gradual-blur-reveal"); return; }
      var offset = vertical ? scroller.scrollTop : scroller.scrollLeft;
      var limit = vertical ? scroller.scrollHeight - scroller.clientHeight : scroller.scrollWidth - scroller.clientWidth;
      var box = root.getBoundingClientRect();
      var reach = Math.max(vertical ? box.height : box.width, 1);
      var room = start ? offset : limit - offset;
      root.style.setProperty("--gradual-blur-reveal", clamp01(room / reach).toFixed(3));
    }
    var observer = null;
    if (o.autoHide && scroller) {
      scroller.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      if (window.ResizeObserver) {
        observer = new ResizeObserver(update);
        observer.observe(scroller);
      }
    }
    update();

    // Optional: stronger (or weaker) blur while the pointer is over the edge
    var frameId = 0, inside = false, point = null;
    function check() {
      frameId = 0;
      if (!point) { return; }
      var box = root.getBoundingClientRect();
      var now = point.x >= box.left && point.x <= box.right && point.y >= box.top && point.y <= box.bottom;
      if (now === inside) { return; }
      inside = now;
      root.style.setProperty("--gradual-blur-hover", inside ? String(Math.max(o.hoverIntensity, 0)) : "1");
    }
    function onMove(e) { point = { x: e.clientX, y: e.clientY }; if (!frameId) { frameId = requestAnimationFrame(check); } }
    if (o.hoverIntensity !== 1) { window.addEventListener("pointermove", onMove, { passive: true }); }

    return {
      el: root,
      update: update,
      destroy: function () {
        if (scroller) { scroller.removeEventListener("scroll", update); }
        window.removeEventListener("resize", update);
        window.removeEventListener("pointermove", onMove);
        if (observer) { observer.disconnect(); }
        cancelAnimationFrame(frameId);
        root.remove();
      }
    };
  }

  window.GradualBlur = { attach: attach };
})();
