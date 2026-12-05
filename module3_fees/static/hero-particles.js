/* Hero particles: a field of soft blue particles floating in 3D behind the home page headline (Three.js).
   - Moving the mouse pushes the particles away and swirls them; faster movement pushes harder.
   - The camera follows the mouse a little, so the field has depth.
   - On load the particles spread out from the centre.
   - Colours follow the light / dark theme (the site's own blues).
   - Draws only while the hero is on screen and the tab is visible; not started at all when the
     system asks for reduced motion, or when Three.js could not be loaded (no internet).
   The canvas sits inside .hero-stage, above the GridScan background and under the hero shade and text. */
(function () {
  "use strict";
  var THREE = window.THREE;
  var stage = document.querySelector(".hero-stage");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!THREE || !stage || reduce) { return; }

  var holder = document.createElement("div");
  holder.className = "hero-particles";
  holder.setAttribute("aria-hidden", "true");
  stage.insertBefore(holder, stage.firstChild);

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
  } catch (e) { holder.remove(); return; }
  var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  holder.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(55, 1, 0.1, 60);
  camera.position.set(0, 0, 10);

  // ---- The particles: a box of space in front of and behind the screen ----
  var small = window.innerWidth < 768;
  var COUNT = small ? 1800 : 4200;
  var pos = new Float32Array(COUNT * 3);
  var seed = new Float32Array(COUNT * 3);
  var size = new Float32Array(COUNT);
  var tone = new Float32Array(COUNT);
  for (var i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() * 2 - 1) * 15;
    pos[i * 3 + 1] = (Math.random() * 2 - 1) * 8.5;
    pos[i * 3 + 2] = -13 + Math.random() * 17;
    seed[i * 3] = 0.4 + Math.random();
    seed[i * 3 + 1] = Math.random();
    seed[i * 3 + 2] = Math.random();
    // Mostly fine dust, a few larger soft "bokeh" dots
    size[i] = Math.random() < 0.07 ? 3.2 + Math.random() * 3 : 1.1 + Math.random() * 1.5;
    tone[i] = Math.random();
  }
  var geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("seed", new THREE.BufferAttribute(seed, 3));
  geo.setAttribute("size", new THREE.BufferAttribute(size, 1));
  geo.setAttribute("tone", new THREE.BufferAttribute(tone, 1));

  var uniforms = {
    uTime: { value: 0 },
    uIntro: { value: 0 },
    uMouse: { value: new THREE.Vector2(9, 9) },   // far away until the mouse enters
    uSwirl: { value: new THREE.Vector2(0, 0) },
    uPush: { value: 0 },
    uAspect: { value: 1 },
    uPixel: { value: dpr },
    uOpacity: { value: 1 },
    uColA: { value: new THREE.Color() },
    uColB: { value: new THREE.Color() },
    uColC: { value: new THREE.Color() }
  };

  var material = new THREE.ShaderMaterial({
    uniforms: uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: [
      "attribute vec3 seed; attribute float size; attribute float tone;",
      "uniform float uTime, uIntro, uPush, uAspect, uPixel;",
      "uniform vec2 uMouse, uSwirl;",
      "uniform vec3 uColA, uColB, uColC;",
      "varying vec3 vColor; varying float vAlpha;",
      "void main() {",
      "  vec3 p = position;",
      // slow drift, each particle on its own loop
      "  float t = uTime * 0.18 * seed.x;",
      "  p.x += sin(t + seed.y * 6.2831) * 0.45;",
      "  p.y += cos(t * 0.8 + seed.z * 6.2831) * 0.4;",
      "  p.z += sin(t * 0.6 + seed.x * 6.2831) * 0.35;",
      // load-in: spread out from the centre
      "  float e = 1.0 - pow(1.0 - uIntro, 3.0);",
      "  p *= mix(0.06, 1.0, e);",
      "  vec4 mv = modelViewMatrix * vec4(p, 1.0);",
      "  vec4 clip = projectionMatrix * mv;",
      // distance to the mouse on screen (aspect-corrected)
      "  vec2 d = clip.xy / clip.w - uMouse; d.x *= uAspect;",
      "  float dist = length(d);",
      "  float f = smoothstep(0.6, 0.0, dist); f = f * f * uPush;",
      "  vec2 dir = dist > 0.0001 ? d / dist : vec2(0.0);",
      "  vec2 side = vec2(-dir.y, dir.x);",
      "  float depth = -mv.z;",
      "  mv.xy += (dir * 0.8 + side * 0.9 + uSwirl * 0.8) * f * depth * 0.085;",
      "  gl_Position = projectionMatrix * mv;",
      "  gl_PointSize = size * uPixel * (48.0 / depth) * (1.0 + f * 0.9);",
      "  vec3 c = mix(uColA, uColB, smoothstep(0.0, 0.7, tone));",
      "  c = mix(c, uColC, step(0.9, tone));",
      "  vColor = c + f * 0.35;",
      "  vAlpha = smoothstep(32.0, 12.0, depth) * smoothstep(1.2, 3.5, depth) * (0.8 + f * 0.5);",
      "}"
    ].join("\n"),
    fragmentShader: [
      "uniform float uOpacity;",
      "varying vec3 vColor; varying float vAlpha;",
      "void main() {",
      "  float r = length(gl_PointCoord - 0.5);",
      "  float a = pow(smoothstep(0.5, 0.0, r), 1.7);",
      "  if (a < 0.01) discard;",
      "  gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);",
      "}"
    ].join("\n")
  });
  scene.add(new THREE.Points(geo, material));

  // ---- Colours: the site's blues. Dark page: glowing (additive). Light page: deeper blues, normal blend. ----
  function paint() {
    var dark = document.documentElement.getAttribute("data-bs-theme") === "dark";
    if (dark) {
      uniforms.uColA.value.set("#6f9bf5"); uniforms.uColB.value.set("#b9ccf7"); uniforms.uColC.value.set("#7dd3fc");
      material.blending = THREE.AdditiveBlending; uniforms.uOpacity.value = 1;
    } else {
      uniforms.uColA.value.set("#1f4fb8"); uniforms.uColB.value.set("#5b86e5"); uniforms.uColC.value.set("#0e7490");
      material.blending = THREE.NormalBlending; uniforms.uOpacity.value = 0.75;
    }
    material.needsUpdate = true;
  }
  paint();
  new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["data-bs-theme"] });

  // ---- Size follows the hero ----
  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) { return; }
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    uniforms.uAspect.value = w / h;
  }
  if (window.ResizeObserver) { new ResizeObserver(resize).observe(stage); } else { window.addEventListener("resize", resize); }
  resize();

  // ---- Mouse: target position, smoothed position, speed ----
  var target = { x: 9, y: 9 }, smooth = { x: 9, y: 9 }, inside = false, speed = 0, last = null;
  window.addEventListener("pointermove", function (e) {
    if (!visible) { return; }
    var r = stage.getBoundingClientRect();
    var x = ((e.clientX - r.left) / r.width) * 2 - 1;
    var y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    inside = x >= -1 && x <= 1 && y >= -1 && y <= 1;
    if (last) { speed = Math.min(speed + Math.hypot(x - last.x, y - last.y) * 6, 1.6); }
    last = { x: x, y: y };
    target.x = x; target.y = y;
    if (smooth.x > 5) { smooth.x = x; smooth.y = y; }   // first move: no slide in from far away
  }, { passive: true });
  document.addEventListener("pointerleave", function () { inside = false; });

  // ---- Draw only while the hero is on screen and the tab is visible ----
  var visible = false, raf = 0, prev = 0, start = 0;
  function frame(now) {
    raf = 0;
    if (waiting || !visible || document.hidden) { return; }
    if (!start) { start = now; }
    var dt = prev ? Math.min((now - prev) / 1000, 0.05) : 0.016;
    prev = now;
    uniforms.uTime.value += dt;
    uniforms.uIntro.value = Math.min(1, (now - start) / 2200);

    var vx = target.x - smooth.x, vy = target.y - smooth.y;
    smooth.x += vx * 0.12; smooth.y += vy * 0.12;
    uniforms.uMouse.value.set(smooth.x, smooth.y);
    uniforms.uSwirl.value.set(vx * 2, vy * 2);   // drag the particles a little in the direction of travel
    speed *= 0.94;
    var want = inside ? 0.55 + Math.min(speed, 0.7) : 0;
    uniforms.uPush.value += (want - uniforms.uPush.value) * 0.08;

    // camera leans toward the mouse
    var cx = (inside ? smooth.x : 0) * 0.9, cy = (inside ? smooth.y : 0) * 0.55;
    camera.position.x += (cx - camera.position.x) * 0.04;
    camera.position.y += (cy - camera.position.y) * 0.04;
    camera.lookAt(0, 0, -2);

    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  // While the opening title screen is up (intro.js), wait: the spread-out plays once it has been clicked
  var waiting = document.documentElement.classList.contains("intro-open");
  document.addEventListener("intro:done", function () { waiting = false; start = 0; wake(); });
  function wake() {
    if (!waiting && visible && !document.hidden && !raf) { prev = 0; raf = requestAnimationFrame(frame); }
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) { resize(); }
      wake();
    }).observe(stage);
  } else { visible = true; wake(); }
  document.addEventListener("visibilitychange", wake);
})();
