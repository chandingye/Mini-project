/* Landing layer of the student page: the pages and the top bar, the background, the live cost receipt,
   the stats band, the "How your estimate is worked out" scroll section and reveal-on-scroll.
   Needs grid-scan.js and module3.js. The data arrives with the "module3:ready" event that index.html
   sends once it has loaded the data (from MySQL or data.js). The only scroll listeners are two small
   rAF-throttled checks (top bar and background pause); the rest uses IntersectionObserver or CSS. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function money(n, dp) {
    return n.toLocaleString("en-MY", { minimumFractionDigits: dp ? 2 : 0, maximumFractionDigits: 2 });
  }
  function shortName(name) { return name.replace(/^UTAR Scholarship for /, "").replace(/\s*\((Undergraduate|Foundation)\)/, ""); }

  // ---- Light / dark switch (there is one in the hero and one in the sticky tab bar) ----
  function paintToggles() {
    var dark = document.documentElement.getAttribute("data-bs-theme") === "dark";
    Array.prototype.forEach.call(document.querySelectorAll(".theme-toggle"), function (b) {
      b.innerHTML = '<i class="ph ' + (dark ? "ph-sun" : "ph-moon") + '" aria-hidden="true"></i>';
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".theme-toggle");
    if (!b) { return; }
    var next = document.documentElement.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-bs-theme", next);
    try { localStorage.setItem("theme", next); } catch (err) {}
    paintToggles();
  });
  paintToggles();

  // ---- Click sparks everywhere (click-spark.js): neon on the opening title screen, the site's blues after ----
  function sparkLook() {
    if (document.documentElement.classList.contains("intro-open")) {
      return { sparkColor: ["#ff4fd8", "#a855f7", "#38bdf8"], sparkCount: 10, sparkRadius: 42, sparkSize: 16,
               sparkWidth: 2.2, glow: 0.7, ring: true, duration: 560 };
    }
    var dark = document.documentElement.getAttribute("data-bs-theme") === "dark";
    return { sparkColor: dark ? ["#b9ccf7", "#6f9bf5"] : ["#1f4fb8", "#5b86e5"], sparkCount: 8, sparkRadius: 26,
             sparkSize: 12, sparkWidth: 2, glow: dark ? 0.4 : 0, ring: false, duration: 450 };
  }
  var sparks = window.ClickSpark ? window.ClickSpark.start(sparkLook()) : null;
  if (sparks) {
    document.addEventListener("intro:done", function () { sparks.set(sparkLook()); });
    new MutationObserver(function () { sparks.set(sparkLook()); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-bs-theme"] });
  }

  // ---- Whole-page background: GridScan 3D grid room, coloured for the current theme ----
  // Line and scan colours follow the page's own palette (cool greys and the app blue).
  function gridColours() {
    var light = document.documentElement.getAttribute("data-bs-theme") !== "dark";
    return light
      ? { lightMode: true, linesColor: "#cfd6e2", scanColor: "#1f4fb8" }
      : { lightMode: false, linesColor: "#334058", scanColor: "#8fb0f7" };
  }
  var grid = window.GridScan && $("siteBg")
    ? window.GridScan.start($("siteBg"), Object.assign({
        cells: 9, depth: 3, depthFade: 0.6, parallax: 0.6, points: true, reflection: 0.3, shading: 0.7,
        scanDuration: 2.6, scanDelay: 3.2, trail: 0.5, glow: 0.6, clickEffect: "ping", dpr: 1.5,
        // Clicks on controls and panels belong to the page, not to the background
        clickIgnore: "a, button, input, select, textarea, label, .panel, .card, .receipt, .site-header, .how-visual, .msg"
      }, gridColours()))
    : null;
  if (!grid) { document.documentElement.classList.add("no-grid"); }
  new MutationObserver(function () { if (grid) { grid.set(gridColours()); } })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-bs-theme"] });

  // Background layers (see theme.css "Background layers"): the grid shows fully behind the hero, through a
  // light veil behind the stats, a heavier one behind the workspace, and not at all behind "How it works"
  // and the footer. Once those solid layers fill the screen the grid stops drawing, to save the GPU.
  // ("How it works" is only on the home page; on the other pages it is not shown, so it never covers.)
  var solidFrom = document.querySelector(".how");
  if (grid && grid.pause && solidFrom) {
    var coverTick = 0;
    var checkCover = function () {
      coverTick = 0;
      var shown = solidFrom.getClientRects().length > 0;
      grid.pause(shown && solidFrom.getBoundingClientRect().top <= 0);
    };
    window.addEventListener("scroll", function () { if (!coverTick) { coverTick = requestAnimationFrame(checkCover); } }, { passive: true });
    window.addEventListener("resize", checkCover);
    document.addEventListener("page:change", function () { requestAnimationFrame(checkCover); });
    checkCover();
  }

  // ================= Chat polish =================
  function isLight() { return document.documentElement.getAttribute("data-bs-theme") !== "dark"; }

  // Welcome board: the title flips into place letter by letter
  if (window.SplitFlap && $("welcomeFlap")) {
    window.SplitFlap.start($("welcomeFlap"), {
      words: ["HOW CAN I HELP?", "ASK ABOUT FEES", "FIND A SCHOLARSHIP"],
      padTo: 18, align: "center", flipsPerChar: 6, flipDuration: 0.09, stagger: 0.035,
      cycleDelay: 3600, order: "left"
    });
  }

  // Suggested-question cards: a soft electric glow runs round the card under the mouse.
  // One shared WebGL canvas moves between the cards (browsers only allow a few WebGL contexts).
  var cards = document.querySelectorAll(".prompt-card");
  var spark = cards.length && window.ElectricBorder ? window.ElectricBorder.create({
    color: isLight() ? "#1f4fb8" : "#8fb0f7", theme: isLight() ? "light" : "dark",
    borderRadius: 16, speed: 0.8, chaos: 0.35, spread: 0.45, thickness: 1.1, strands: 2,
    glow: 0.5, intensity: 0.55, arcs: 0.4, flicker: 0.3, cursorRadius: 80
  }) : null;
  if (spark) {
    Array.prototype.forEach.call(cards, function (card) {
      card.addEventListener("pointerenter", function () { spark.attach(card); spark.setActive(true); });
      card.addEventListener("pointerleave", function () { spark.setActive(false); });
      card.addEventListener("focus", function () { spark.attach(card); spark.setActive(true); });
      card.addEventListener("blur", function () { spark.setActive(false); });
    });
    new MutationObserver(function () {
      spark.set({ color: isLight() ? "#1f4fb8" : "#8fb0f7", theme: isLight() ? "light" : "dark" });
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-bs-theme"] });
  }

  // Chat history: messages melt into a blur at the top and bottom edges instead of being cut off.
  // Each edge only shows when there is more to scroll to on that side.
  var log = $("chatLog"), logWrap = $("chatLogWrap");
  if (log && logWrap && window.GradualBlur) {
    var tint = "var(--app-surface-2)";
    var edges = [
      window.GradualBlur.attach(logWrap, { position: "top", height: "4.5rem", strength: 1.6, layers: 6, curve: "bezier", tint: tint, autoHide: true, scroller: log }),
      window.GradualBlur.attach(logWrap, { position: "bottom", height: "3.5rem", strength: 1.4, layers: 6, curve: "bezier", tint: tint, autoHide: true, scroller: log })
    ];
    var refresh = function () { edges.forEach(function (b) { b.update(); }); };
    // New messages change the scroll height, and the log becomes visible when the chat starts
    new MutationObserver(function () { requestAnimationFrame(refresh); }).observe(log, { childList: true, subtree: true });
    document.addEventListener("chat:started", function () { requestAnimationFrame(refresh); });
    document.addEventListener("page:change", function () { requestAnimationFrame(refresh); });   // the log was hidden
  }

  // ================= Pages =================
  // Home ("/") plus one page per section: /chat, /estimate, /fees, /scholarships, /aid.
  // The server sends the same file for each address and the <head> script marks which page it is
  // (html[data-page]); CSS shows only that page. Links between the pages switch without reloading,
  // so the chat keeps its messages, and the back / forward buttons still work.
  var PAGES = {
    home:         { path: "/",             title: "Tuition Fees & Scholarship Information · UTAR" },
    chat:         { path: "/chat",         title: "Chat" },
    estimate:     { path: "/estimate",     title: "Estimate cost" },
    fees:         { path: "/fees",         title: "Tuition fees" },
    scholarships: { path: "/scholarships", title: "Scholarships" },
    aid:          { path: "/aid",          title: "Financial aid" }
  };
  var root = document.documentElement;
  // Opened straight from the folder (file://.../index.html) there is no server to answer /chat, and the
  // browser does not allow changing the path of a file. Then the page goes after "#/" (index.html#/chat).
  var fileMode = location.protocol === "file:";
  function urlOf(page) { return fileMode ? "#/" + (page === "home" ? "" : page) : PAGES[page].path; }
  if (fileMode) {
    Array.prototype.forEach.call(document.querySelectorAll("a[data-page]"), function (a) { a.setAttribute("href", urlOf(a.getAttribute("data-page"))); });
    Array.prototype.forEach.call(document.querySelectorAll('a[href="/admin"]'), function (a) { a.setAttribute("href", "admin.html"); });
  }
  function pageFromPath(path) {
    var name = String(path).replace(/\/+$/, "").replace(/^.*\//, "");
    return PAGES[name] && name !== "home" ? name : "home";
  }
  // The page in the current address, or null when the address names no page (e.g. "#content" in file mode)
  function pageFromLocation() {
    if (!fileMode) { return pageFromPath(location.pathname); }
    if (!location.hash || location.hash === "#") { return "home"; }
    return /^#\//.test(location.hash) ? pageFromPath(location.hash.slice(2)) : null;
  }
  function markPage(page) {
    root.setAttribute("data-page", page);
    document.title = page === "home" ? PAGES.home.title : PAGES[page].title + " · Tuition Fees & Scholarship Information";
    Array.prototype.forEach.call(document.querySelectorAll(".site-nav [data-page]"), function (a) {
      var on = a.getAttribute("data-page") === page;
      a.classList.toggle("active", on);
      if (on) { a.setAttribute("aria-current", "page"); } else { a.removeAttribute("aria-current"); }
    });
    document.dispatchEvent(new CustomEvent("page:change", { detail: { page: page } }));
  }
  function go(page, opts) {
    opts = opts || {};
    if (!PAGES[page]) { page = "home"; }
    var same = root.getAttribute("data-page") === page;
    if (!opts.fromHistory && !same) {
      // If the address cannot be changed, still switch the page (only back / forward are lost)
      try { history.pushState({ page: page }, "", urlOf(page)); } catch (err) {}
    }
    markPage(page);
    if (!opts.fromHistory) { window.scrollTo(0, 0); }
    // Keyboard and screen-reader users continue from the top of the new page, not from the old link
    if (!opts.fromHistory && $("content")) { $("content").focus({ preventScroll: true }); }
  }
  window.SitePages = { go: go, current: function () { return root.getAttribute("data-page"); } };
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-page]");
    // New tab, new window and so on keep the browser's own behaviour
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
    e.preventDefault();
    go(a.getAttribute("data-page"));
  });
  window.addEventListener("popstate", function () {
    var page = pageFromLocation();
    if (page) { go(page, { fromHistory: true }); }
  });
  markPage(root.getAttribute("data-page") || pageFromLocation() || "home");

  // ---- Top bar: see-through over the hero, frosted once the page scrolls under it ----
  var header = $("siteHeader");
  if (header) {
    var headerTick = 0;
    var paintHeader = function () {
      headerTick = 0;
      header.classList.toggle("is-scrolled", window.scrollY > 8 || root.getAttribute("data-page") !== "home");
    };
    window.addEventListener("scroll", function () { if (!headerTick) { headerTick = requestAnimationFrame(paintHeader); } }, { passive: true });
    document.addEventListener("page:change", paintHeader);
    paintHeader();
  }

  // ---- Reveal on scroll (once) ----
  function watchReveals(root) {
    var els = (root || document).querySelectorAll(".reveal:not(.is-in)");
    if (reduce || !window.IntersectionObserver) {
      Array.prototype.forEach.call(els, function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
    Array.prototype.forEach.call(els, function (el) { io.observe(el); });
  }
  watchReveals();

  // ---- Number tween (used by the stats and the receipt total) ----
  function tween(el, from, to, opts) {
    opts = opts || {};
    var fmt = opts.format || function (v) { return Math.round(v).toLocaleString("en-MY"); };
    if (reduce || from === to) { el.textContent = fmt(to); return; }
    if (el._tween) { cancelAnimationFrame(el._tween); }
    var start = null, dur = opts.duration || 900;
    function step(now) {
      if (start === null) { start = now; }
      var k = Math.min(1, (now - start) / dur);
      var e = 1 - Math.pow(1 - k, 4);          // ease-out
      el.textContent = fmt(from + (to - from) * e);
      if (k < 1) { el._tween = requestAnimationFrame(step); } else { el._tween = 0; el.textContent = fmt(to); }
    }
    el._tween = requestAnimationFrame(step);
  }
  function whenVisible(el, fn) {
    if (!window.IntersectionObserver) { fn(); return; }
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { io.disconnect(); fn(); }
    }, { threshold: 0.4 });
    io.observe(el);
  }

  // ================= Everything below needs the data =================
  document.addEventListener("module3:ready", function (ev) {
    var m3 = ev.detail.m3;
    var programmes = m3.repository.loadProgrammes();
    var scholarships = m3.repository.loadScholarships();
    buildStats(programmes, scholarships);
    buildReceipt(m3);
    buildBento(m3, ev.detail.origin);
    buildHow(m3, scholarships.length);
  });

  // ---- Home "What makes it different": the two innovations and the data, with live numbers ----
  function buildBento(m3, origin) {
    if (!$("bentoRanks")) { return; }
    var x = EXAMPLES[0], r = m3.estimate(x.input);
    var w1 = m3.matcher.w1, w2 = m3.matcher.w2;
    $("bentoFormula").innerHTML = "Score = " + w1 + " &times; Match + " + w2 + " &times; Award";
    if (r.ok) {
      // Each row shows its own sum, so the formula can be checked by eye
      $("bentoRanks").innerHTML = r.ranked.slice(0, 3).map(function (m) {
        var award = m.awardPercent / 100;
        return '<li class="' + (m.rank === 1 ? "is-top" : "") + '">' +
          '<div class="rank-line"><span class="rank-no">#' + m.rank + "</span>" +
          '<span class="rank-name">' + esc(shortName(m.name)) + "</span>" +
          '<span class="rank-score">' + m.score.toFixed(2) + "</span></div>" +
          '<div class="rank-sum">' + w1 + " &times; " + m.match.toFixed(2) + " match + " + w2 + " &times; " + award.toFixed(2) + " award</div>" +
          '<div class="rank-meter"><span style="width:' + Math.round(m.score * 100) + '%"></span></div></li>';
      }).join("") || '<li class="rank-none">No scholarship fits this example.</li>';
      var total = m3.repository.loadScholarships().length;
      $("bentoRankWho").innerHTML = '<span class="rank-funnel"><strong>' + total + "</strong> rules checked " +
        '<i class="ph ph-arrow-right" aria-hidden="true"></i> <strong>' + r.ranked.length + "</strong> fit</span>" +
        esc(r.programme.name + ", " + x.who + ".");
      $("bentoNet").innerHTML =
        '<span class="net-from">RM ' + money(r.programmeFee) + "</span>" +
        '<i class="ph ph-arrow-right" aria-hidden="true"></i>' +
        '<strong class="net-to">RM ' + money(r.totalCost, true) + "</strong>";
      $("bentoNetWho").textContent = r.programme.name.replace(/ \(Honours\)$/, "") + " · " + x.who +
        (r.bestScholarship ? " · " + r.bestScholarship.awardPercent + "% off the tuition part" : "");
    }
    // Data badges: counts and where the data came from
    var programmes = m3.repository.loadProgrammes(), rules = m3.repository.loadScholarships();
    var records = programmes.concat(rules);
    var official = records.filter(function (d) { return d.source && d.source.type === "official"; }).length;
    var badges = [
      programmes.length + " programmes",
      rules.length + " scholarship rules",
      Math.round(official / Math.max(1, records.length) * 100) + "% from official UTAR pages",
      "Loaded from " + (origin || "data")
    ];
    $("bentoBadges").innerHTML = badges.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("");
  }

  // ---- Stats band: real counts from the data ----
  function buildStats(programmes, scholarships) {
    var groups = {};
    programmes.forEach(function (p) { if (p.level !== "Postgraduate" && p.category) { groups[p.category] = true; } });
    var topAward = 0;
    scholarships.forEach(function (r) { if (r.awardType === "percent_tuition" && r.awardValue > topAward) { topAward = r.awardValue; } });
    var values = { statProgrammes: programmes.length, statFaculties: Object.keys(groups).length, statRules: scholarships.length, statTop: topAward };
    Object.keys(values).forEach(function (id) {
      var el = $(id);
      if (!el) { return; }
      el.textContent = "0";
      whenVisible(el, function () { tween(el, 0, values[id], { duration: 1100 }); });
    });
  }

  // ---- Hero receipt: three real example students, worked out by module3.js ----
  var EXAMPLES = [
    { tab: "Computer Science", input: { programme: "P001", studentType: "Local", qualification: "STPM", result: 2, income: "RM50,001 to RM100,000" },
      who: "Malaysian, STPM with 2 As" },
    { tab: "Nursing", input: { programme: "P043", studentType: "Local", qualification: "UEC", result: 8, income: "RM50,001 to RM100,000" },
      who: "Malaysian, UEC with 8 As" },
    { tab: "Architecture", input: { programme: "P078", studentType: "Local", qualification: "Foundation/Diploma", result: 3.9, income: "RM50,001 to RM100,000" },
      who: "Malaysian, Diploma with CGPA 3.90" }
  ];
  function buildReceipt(m3) {
    var box = $("heroReceipt");
    if (!box) { return; }
    var list = EXAMPLES.map(function (x) { return { ex: x, r: m3.estimate(x.input) }; })
      .filter(function (x) { return x.r.ok && x.r.totalCost !== null; });
    if (!list.length) { box.innerHTML = '<p class="receipt-note m-0">Examples are not available for this data.</p>'; return; }

    box.innerHTML =
      '<div class="receipt-tabs" role="tablist" aria-label="Example students">' +
        list.map(function (x, i) {
          return '<button type="button" role="tab" id="rtab' + i + '" aria-controls="receiptBody" aria-selected="' + (i === 0) + '" data-i="' + i + '">' + esc(x.ex.tab) + "</button>";
        }).join("") +
      "</div>" +
      '<div id="receiptBody" role="tabpanel" aria-live="polite"></div>' +
      '<div class="receipt-total"><span>Estimated total</span><strong>RM <span id="receiptTotal">0</span></strong></div>' +
      '<p class="receipt-period" id="receiptPeriod"></p>' +
      '<p class="receipt-note"><i class="ph ph-seal-check" aria-hidden="true"></i>Worked out live from UTAR\'s published rules.</p>';
    box.classList.remove("is-loading");

    var current = -1, timer = 0, userPicked = false, lastTotal = 0;
    function show(i) {
      if (i === current) { return; }
      current = i;
      var x = list[i], r = x.r;
      Array.prototype.forEach.call(box.querySelectorAll(".receipt-tabs button"), function (b, k) { b.setAttribute("aria-selected", String(k === i)); });
      var pct = r.programmeFee ? Math.max(0, Math.min(100, r.scholarshipValue / r.programmeFee * 100)) : 0;
      var body = $("receiptBody");
      body.innerHTML =
        '<div class="receipt-who"><strong>' + esc(r.programme.name) + "</strong><span>" + esc(x.ex.who) + "</span></div>" +
        '<dl class="receipt-rows">' +
          "<div><dt>Programme fee</dt><dd>RM " + money(r.programmeFee) + "</dd></div>" +
          (r.bestScholarship
            ? '<div class="is-saving"><dt><i class="ph ph-medal" aria-hidden="true"></i>' + esc(shortName(r.bestScholarship.name)) + "</dt><dd>- RM " + money(r.scholarshipValue, true) + "</dd></div>"
            : "<div><dt>Scholarship</dt><dd>None for this result</dd></div>") +
          "<div><dt>Fixed fees (not covered)</dt><dd>RM " + money(r.fixedFees) + "</dd></div>" +
        "</dl>" +
        '<div class="receipt-bar" role="img" aria-label="Scholarship covers ' + Math.round(pct) + ' percent of the programme fee">' +
          '<span class="pay" style="flex-basis:' + (100 - pct).toFixed(1) + '%"></span><span class="save" style="flex-basis:' + pct.toFixed(1) + '%"></span>' +
        "</div>" +
        '<div class="receipt-legend"><span><i class="key pay"></i>You pay</span><span><i class="key save"></i>Scholarship covers ' + Math.round(pct) + "%</span></div>";
      body.classList.remove("swap-in"); void body.offsetWidth; body.classList.add("swap-in");
      tween($("receiptTotal"), lastTotal, r.totalCost, { duration: 800, format: function (v) { return money(Math.round(v * 100) / 100, true); } });
      lastTotal = r.totalCost;
      // Average per year and per long trimester (UTAR: 2 long + 1 short trimester a year)
      $("receiptPeriod").textContent = r.totalCostPerYear !== null && r.totalCostPerYear !== undefined
        ? "\u2248 RM " + money(Math.round(r.totalCostPerYear)) + " / year \u00b7 RM " + money(Math.round(r.totalCostPerTrimester.long)) + " / trimester"
        : "";
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest(".receipt-tabs button");
      if (!b) { return; }
      userPicked = true; stop();
      show(Number(b.getAttribute("data-i")));
    });
    // Arrow keys move between the example tabs
    box.addEventListener("keydown", function (e) {
      if (!e.target.closest(".receipt-tabs") || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) { return; }
      var n = (current + (e.key === "ArrowRight" ? 1 : list.length - 1)) % list.length;
      userPicked = true; stop(); show(n); $("rtab" + n).focus();
    });
    function stop() { if (timer) { clearInterval(timer); timer = 0; } }
    function play() { if (!timer && !userPicked && !reduce && list.length > 1) { timer = setInterval(function () { show((current + 1) % list.length); }, 6500); } }
    box.addEventListener("pointerenter", stop);
    box.addEventListener("pointerleave", play);
    box.addEventListener("focusin", stop);
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (entries) { if (entries[0].isIntersecting) { play(); } else { stop(); } }).observe(box);
    } else { play(); }
    show(0);
  }

  // ---- "How your estimate is worked out": sticky visual that follows the step being read ----
  function buildHow(m3, ruleCount) {
    var visual = $("howVisual");
    if (!visual) { return; }
    var input = EXAMPLES[0].input;
    var r = m3.estimate(input);
    if (!r.ok) { return; }
    var fitIds = {};
    r.ranked.forEach(function (x) { fitIds[x.ruleId] = true; });
    var allRules = m3.repository.loadScholarships();
    var best = r.bestScholarship;
    var tuition = r.programmeFee - r.fixedFees;

    var frames = [
      // Check
      '<div class="how-frame-head">Does the qualification fit the programme?</div>' +
      '<div class="route ok"><span class="chip">STPM, 2 As</span><i class="ph ph-arrow-right" aria-hidden="true"></i><span class="chip">' + esc(r.programme.name) + '</span><i class="ph ph-check-circle route-mark" aria-label="Allowed"></i></div>' +
      '<div class="route no"><span class="chip">SPM</span><i class="ph ph-arrow-right" aria-hidden="true"></i><span class="chip">Any Bachelor degree</span><i class="ph ph-x-circle route-mark" aria-label="Not allowed"></i></div>' +
      '<p class="how-caption">SPM goes to Foundation first, so the form stops before any number is shown.</p>',
      // Filter
      '<div class="how-frame-head">' + ruleCount + " rules in, " + r.ranked.length + " fit</div>" +
      '<div class="rule-grid" aria-hidden="true">' +
        allRules.map(function (x, i) {
          return '<span class="' + (fitIds[x.ruleId] ? "fit" : "") + '" style="--i:' + i + '"></span>';
        }).join("") +
      "</div>" +
      '<p class="how-caption">Each square is one rule. Only the two STPM Top Achievers tiers that 2 As reach are left.</p>',
      // Rank
      '<div class="how-frame-head">Score = 0.4 &times; match + 0.6 &times; award</div>' +
      '<div class="rank-list">' +
        r.ranked.map(function (x) {
          return '<div class="rank-row"><div class="rank-top"><span>' + esc(shortName(x.name)) + "</span><strong>" + x.score.toFixed(2) + "</strong></div>" +
            '<div class="rank-bar" style="--w:' + Math.round(x.score * 100) + '%"></div>' +
            '<div class="rank-sub">match ' + x.match.toFixed(2) + ", award " + (x.awardPercent / 100).toFixed(2) + "</div></div>";
        }).join("") +
      "</div>" +
      '<p class="how-caption">A tie goes to the larger award.</p>',
      // Price
      '<div class="how-frame-head">' + esc(best ? shortName(best.name) : "No scholarship") + "</div>" +
      '<div class="calc">' +
        '<div class="calc-row"><span>Programme fee</span><span>RM ' + money(r.programmeFee) + "</span></div>" +
        '<div class="calc-row muted"><span>minus fixed fees</span><span>- RM ' + money(r.fixedFees) + "</span></div>" +
        '<div class="calc-row rule"><span>Tuition part</span><span>RM ' + money(tuition) + "</span></div>" +
        '<div class="calc-row save"><span>' + (best ? best.awardPercent : 0) + "% of tuition</span><span>- RM " + money(r.scholarshipValue, true) + "</span></div>" +
        '<div class="calc-row total"><span>You pay</span><span>RM ' + money(r.totalCost, true) + "</span></div>" +
      "</div>" +
      '<p class="how-caption">Example: ' + esc(r.programme.name) + ", " + esc(EXAMPLES[0].who) + ".</p>"
    ];

    visual.innerHTML = frames.map(function (f, i) {
      return '<div class="how-frame' + (i === 0 ? " is-active" : "") + '" data-frame="' + i + '">' + f + "</div>";
    }).join("");
    // Small screens: the visual sits inside each step instead of beside it
    Array.prototype.forEach.call(document.querySelectorAll(".how-step"), function (li, i) {
      var slot = li.querySelector(".how-inline");
      if (slot) { slot.innerHTML = '<div class="how-frame is-active is-inline" data-frame="' + i + '">' + frames[i] + "</div>"; }
    });

    var steps = document.querySelectorAll(".how-step");
    function activate(i) {
      Array.prototype.forEach.call(steps, function (s, k) { s.classList.toggle("is-active", k === i); });
      Array.prototype.forEach.call(visual.querySelectorAll(".how-frame"), function (f, k) { f.classList.toggle("is-active", k === i); });
      visual.setAttribute("data-step", String(i));
    }
    activate(0);
    if (window.IntersectionObserver) {
      // A step counts as "being read" when it crosses the middle band of the window
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { activate(Array.prototype.indexOf.call(steps, en.target)); }
        });
      }, { rootMargin: "-45% 0px -45% 0px" });
      Array.prototype.forEach.call(steps, function (s) { io.observe(s); });
      // Inline copies (small screens) animate when they come into view
      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { en.target.classList.toggle("is-live", en.isIntersecting); });
      }, { threshold: 0.35 });
      Array.prototype.forEach.call(document.querySelectorAll(".how-frame.is-inline"), function (f) { io2.observe(f); });
    }
  }
})();
