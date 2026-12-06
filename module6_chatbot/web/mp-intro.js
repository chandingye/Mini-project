/* MP Chatbot opening screen (moved here from Module 3): the title must be clicked (or Enter pressed) to open the chat.
   Shown once per browser tab: the head script in chat.html adds "intro-open" to <html> when it should show,
   and ?skipintro in the address skips it. When the screen goes, "intro:done" is sent and the message box gets focus.
   Lightning and ring use the three colours of the MP Chatbot logo. */
(function () {
  "use strict";
  var root = document.documentElement;
  var intro = document.getElementById("intro");
  if (!intro) { return; }
  if (!root.classList.contains("intro-open")) { intro.remove(); return; }

  var title = document.getElementById("introTitle");
  var cv = document.getElementById("introSparks");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var running = true, ctx = cv.getContext("2d"), dots = [];

  function size() { cv.width = window.innerWidth; cv.height = window.innerHeight; }
  size();
  window.addEventListener("resize", size);
  for (var i = 0; i < 70; i++) {
    dots.push({ x: Math.random(), y: Math.random(), r: Math.random() * 2 + 0.6, v: Math.random() * 0.0007 + 0.0002,
                c: ["0,113,255", "200,255,0", "0,166,255"][i % 3], a: Math.random() * 0.6 + 0.2 });
  }
  function frame() {
    if (!running) { return; }
    ctx.clearRect(0, 0, cv.width, cv.height);
    dots.forEach(function (d) {
      d.y -= d.v;
      if (d.y < -0.02) { d.y = 1.02; d.x = Math.random(); }
      ctx.beginPath();
      ctx.arc(d.x * cv.width, d.y * cv.height, d.r, 0, 6.283);
      ctx.fillStyle = "rgba(" + d.c + "," + d.a + ")";
      ctx.shadowColor = "rgba(" + d.c + ",1)";
      ctx.shadowBlur = 10;
      ctx.fill();
    });
    requestAnimationFrame(frame);
  }
  if (!reduce) { frame(); }

  // Title: starts as random characters and decodes letter by letter while it fades in;
  // the mouse scrambles the letters near it again (decrypted-text.js)
  var decode = window.DecryptedText ? window.DecryptedText.start(title.querySelector(".txt"), {
    speed: 55, sequential: true, revealDirection: "start", delay: 950, hoverRadius: 90,
    characters: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+?"
  }) : null;

  // Lightning background: three bolts, one in each colour of the logo (blue, lime, sky blue).
  // Clicking anywhere except the title sends a strike to that point.
  var LOGO_COLORS = ["#0071ff", "#c8ff00", "#00a6ff"];
  var bolts = window.Lightning ? window.Lightning.start(document.getElementById("introLightning"), {
    color: "#0071ff", colors: LOGO_COLORS, bolts: 3, spread: 0.95, branches: 0.6, glow: 1, intensity: 1.1, speed: 1,
    flicker: 0.6, mouseStrength: 1, dpr: Math.min(window.devicePixelRatio || 1, 1.25), clickIgnore: "#introTitle"
  }) : null;

  // Fly-in ring: cards start far away (deep behind the screen), fly towards you one after another and settle
  // into a ring around the title, which then turns slowly. Click the title and the ring rushes past you.
  var ringSpin = document.getElementById("introRingSpin"), ringBox = document.getElementById("introRing");
  var RING_LABELS = ["Tuition Fees", "Scholarships", "Financial Aid", "Estimate Cost", "Facilities", "Hostels",
                     "Clubs & Events", "Directions", "Kampar", "Sungai Long",
                     "Tuition Fees & Scholarship Information", "Campus Facilities & Student Life"];
  var RING_COLORS = LOGO_COLORS;
  if (ringSpin) {
    var W = window.innerWidth, small = W < 700;
    var R = Math.round(Math.max(small ? 140 : 280, Math.min(W * 0.3, 440)));   // ring radius in px
    var n = RING_LABELS.length, stepDeg = 360 / n;
    var cardsEl = RING_LABELS.map(function (label, i) {
      var c = document.createElement("div");
      c.className = "ir-card";
      c.innerHTML = '<span class="irf">' + label + '</span><span class="irb">' + label + "</span>";   // both sides readable
      var col = RING_COLORS[i % 3];
      c.style.setProperty("--c", col);
      var a = i * stepDeg, rnd = function (m) { return (Math.random() * 2 - 1) * m; };
      var finalT = "translate3d(0,0,0) rotateY(" + a + "deg) translateZ(" + R + "px) rotateZ(0deg)";
      if (reduce) { c.style.transform = finalT; c.style.opacity = 1; }
      else {
        // start: far away (z -3200px), off to a random side, tilted and invisible
        c.style.transform = "translate3d(" + rnd(900) + "px," + rnd(500) + "px,-3200px) rotateY(" + (a + rnd(160)) + "deg) translateZ(" + R + "px) rotateZ(" + rnd(60) + "deg)";
        c.style.opacity = 0;
        c._final = finalT;
      }
      ringSpin.appendChild(c);
      return c;
    });
    if (!reduce) {
      void ringSpin.offsetWidth;   // let the start positions be drawn once, then fly
      cardsEl.forEach(function (c, i) {
        setTimeout(function () {
          c.style.transition = "transform 2.2s cubic-bezier(.16,.84,.24,1), opacity 1s ease";
          c.style.transform = c._final; c.style.opacity = 1;
        }, 250 + i * 140);
      });
      // when the last card has landed, the ring starts to turn
      setTimeout(function () { ringSpin.classList.add("turning"); }, 250 + n * 140 + 2200);
    } else { ringSpin.classList.add("turning"); }
  }

  // Enter or Space also opens the module (the title button can be reached with Tab as well)
  function onKey(e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); enter(); }
  }
  document.addEventListener("keydown", onKey);

  function enter() {
    if (title.classList.contains("enter")) { return; }   // already on its way out
    document.removeEventListener("keydown", onKey);
    try { sessionStorage.setItem("mpIntroSeen", "1"); } catch (e) {}
    if (window.UISound) { UISound.play("crest"); }
    if (decode) { decode.stop(); }   // show the real title as it zooms away
    title.classList.add("enter");
    if (ringBox) { ringBox.classList.add("out"); }
    setTimeout(function () {
      intro.classList.add("hide");
      root.classList.remove("intro-open");
      document.dispatchEvent(new CustomEvent("intro:done"));
    }, 350);
    setTimeout(function () {
      running = false; if (bolts) { bolts.stop(); } intro.remove();
      var box = document.querySelector('input[aria-label="Your message"]');
      if (box && box.offsetParent !== null) { box.focus(); }   // ready to type
    }, 1100);
  }
  title.addEventListener("click", enter);
})();
