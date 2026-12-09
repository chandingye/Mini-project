/* MP Chatbot widget (Module 6) - the team's one chatbot, on every page.
   Add ONE line to a module's pages (served by Module 6: python -m http.server 8006 in module6_chatbot\web):

     <script src="http://localhost:8006/mp-widget.js" defer></script>

   Optional attributes on that script tag:
     data-rasa="http://localhost:5006"   where the main chatbot (Rasa) runs
     data-skip="/chat"                   do not show the widget on these paths (a page that already is a full chat)
     data-context="scholarships"         force the page topic (otherwise it is worked out from the address):
                                         home | fees | scholarships | estimate | aid | campus | housing | clubs | intl | safety
   What it does: a round chat button in the bottom-right corner; the panel talks to Rasa over WebSocket (Socket.IO)
   and falls back to REST; it reconnects by itself; its greeting and suggested questions follow the page you are on,
   so the scholarships page starts with scholarship questions, the Student Life page with campus questions, etc.
   It draws itself inside a Shadow DOM, so the page's own CSS cannot change it and it cannot change the page. */
(function () {
  // Shown inside the MP Chatbot's page panel: the chat is right beside it, so no second chat button here
  if (window.self !== window.top) { return; }
  if (window.__mpWidget) { return; }

  window.__mpWidget = true;

  var me = document.currentScript || (function () { var s = document.getElementsByTagName("script"); return s[s.length - 1]; })();
  // pages that already are a full chat (e.g. Module 3's /chat) keep their own chat only; checked again when the page
  // changes without reloading (Module 3 switches pages with history.pushState)
  var skip = ((me && me.getAttribute("data-skip")) || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
  function skipped() { return skip.some(function (p) { return p === "/" ? location.pathname === "/" : location.pathname.indexOf(p) === 0; }); }
  var RASA = ((me && me.getAttribute("data-rasa")) || window.MP_RASA_URL || "http://localhost:5006").replace(/\/$/, "");
  var BASE = (me && me.src) ? me.src.replace(/[^\/]*$/, "") : "";
  var LOGO = (me && me.getAttribute("data-logo")) || BASE + "logo.png";

  // ---------- which module does this page belong to ----------
  var CONTEXTS = {
    home:         { label: "Home", hello: "Hi! I'm the MP Chatbot. Ask me about tuition fees, scholarships and campus life at UTAR.",
                    sugg: ["How much is Computer Science?", "Which scholarships can I get with STPM?", "Is the library open now?", "I want to join a sports club"] },
    fees:         { label: "Tuition fees · Module 3", hello: "You're looking at tuition fees. Ask me about any programme's fee.",
                    sugg: ["How much is Computer Science?", "What is the fee for Accounting for international students?", "How much are Accounting and Nursing?", "Show me all the programme fees"] },
    scholarships: { label: "Scholarships · Module 3", hello: "You're on the scholarships page. Tell me your qualification and I'll list what you can get.",
                    sugg: ["Which scholarships can I get with STPM?", "Which scholarships are for SPM?", "List all scholarships for UEC", "Estimate my cost"] },
    estimate:     { label: "Cost estimate · Module 3", hello: "I can work out your total cost right here in the chat, step by step.",
                    sugg: ["Estimate my cost for Computer Science", "Estimate my cost for Accounting, I am international", "How much is Nursing?"] },
    aid:          { label: "Financial aid · Module 3", hello: "Ask me about study grants, PTPTN and other financial aid.",
                    sugg: ["Tell me about the study grant", "Is there financial aid for poor students?", "What about PTPTN?"] },
    campus:       { label: "Campus life · Module 4", hello: "You're exploring campus life. Ask about facilities, routes, clubs, hostels or safety.",
                    sugg: ["Is the library open now?", "How do I get from the Library to the Sports Complex?", "I am interested in computer science clubs", "Who do I call in an emergency?"] },
    housing:      { label: "Hostels · Module 4", hello: "Ask me about hostels and accommodation near campus.",
                    sugg: ["Hostels near Kampar campus", "Show me single room options", "How far is the accommodation from campus?"] },
    clubs:        { label: "Clubs & events · Module 4", hello: "Looking for a club or an event? Tell me what you like.",
                    sugg: ["I am interested in computer science clubs", "What events are coming up on campus?", "I want to join a sports club"] },
    intl:         { label: "International · Module 4", hello: "International students: ask me about support, contacts and settling in.",
                    sugg: ["How do I contact international student services?", "Does UTAR provide student accommodation?", "Are there any language societies?"] },
    safety:       { label: "Safety · Module 4", hello: "Ask me about campus safety, emergencies and who to contact.",
                    sugg: ["Who do I call in an emergency?", "How can I contact campus security?", "Can I stay on campus after midnight?"] }
  };
  function detectContext() {
    var forced = me && me.getAttribute("data-context");
    if (forced && CONTEXTS[forced]) { return forced; }
    var p = location.pathname.toLowerCase(), h = location.hash.toLowerCase(), port = location.port;
    if (/student-life/.test(p) || port === "3000") {
      return { "#housing": "housing", "#clubs": "clubs", "#intl": "intl", "#faq": "safety" }[h] || "campus";
    }
    if (/\/scholarships/.test(p)) { return "scholarships"; }
    if (/\/estimate/.test(p)) { return "estimate"; }
    if (/\/aid/.test(p)) { return "aid"; }
    if (/\/fees/.test(p) || port === "5000") { return "fees"; }
    return "home";
  }
  var ctx = detectContext();

  // ---------- remember the chat while moving between pages of the same site ----------
  var KEY = "mpWidget";
  var state = { id: null, msgs: [], open: false };
  try { state = JSON.parse(sessionStorage.getItem(KEY)) || state; } catch (e) {}
  if (!state.id) { state.id = "mpw-" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
  function save() { try { state.msgs = state.msgs.slice(-40); sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  // ---------- draw ----------
  var host = document.createElement("div");
  host.id = "mp-widget";
  host.style.cssText = "position:fixed;right:0;bottom:0;z-index:2147483000;";
  var root = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;
  root.innerHTML =
    '<style>' +
    ':host{all:initial}' +
    '*{box-sizing:border-box;font-family:Inter,"Segoe UI",system-ui,-apple-system,sans-serif}' +
    '.w{--bg:#fff;--sub:#f4f5f8;--line:#e3e6ee;--ink:#111827;--mut:#6b7280;--acc:#2563eb;--acc2:#0ea5e9;--link:#1d4ed8;--me:#111827;--meink:#fff;--sh:0 18px 48px -12px rgba(15,23,42,.28),0 4px 12px rgba(15,23,42,.08)}' +
    '@media (prefers-color-scheme:dark){.w{--bg:#14161d;--sub:#1d2029;--line:#2a2e3a;--ink:#eef1f7;--mut:#9aa3b5;--acc:#60a5fa;--acc2:#38bdf8;--link:#7cc8ff;--me:#eef1f7;--meink:#111827;--sh:0 18px 48px -12px rgba(0,0,0,.6)}}' +
    '.fab{position:fixed;right:22px;bottom:22px;width:62px;height:62px;border-radius:50%;border:0;cursor:pointer;padding:0;' +
      'background:linear-gradient(135deg,var(--acc),var(--acc2));box-shadow:var(--sh);display:grid;place-items:center;transition:transform .15s}' +
    '.fab:hover{transform:scale(1.06)}.fab img{width:44px;height:44px;border-radius:50%;background:#fff;object-fit:contain}' +
    '.fab .dot{position:absolute;right:4px;top:4px;width:14px;height:14px;border-radius:50%;border:2px solid #fff;background:#9ca3af}' +
    '.fab .dot.on{background:#22c55e}' +
    '.tip{position:fixed;right:94px;bottom:36px;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:14px;padding:8px 12px;' +
      'font-size:13px;box-shadow:var(--sh);max-width:240px;animation:in .3s ease}' +
    '.panel{position:fixed;right:22px;bottom:22px;width:min(390px,calc(100vw - 20px));height:min(610px,calc(100vh - 40px));background:var(--bg);color:var(--ink);' +
      'border:1px solid var(--line);border-radius:22px;box-shadow:var(--sh);display:none;flex-direction:column;overflow:hidden;animation:in .18s ease}' +
    '.panel.open{display:flex}@keyframes in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    'header{display:flex;align-items:center;gap:10px;padding:12px 12px 12px 14px;background:linear-gradient(135deg,var(--acc),var(--acc2));color:#fff}' +
    'header img{width:34px;height:34px;border-radius:50%;background:#fff;object-fit:contain}header .t{flex:1;min-width:0}' +
    'header b{display:block;font-size:15px}header small{display:block;font-size:12px;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    'header button,header a.home{border:0;background:rgba(255,255,255,.18);color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:16px;line-height:1}' +
    'header a.home{display:grid;place-items:center;text-decoration:none;flex:none}header a.home:hover,header button:hover{background:rgba(255,255,255,.3)}header a.home svg{width:16px;height:16px}' +
    '.log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:8px}' +
    '.m{max-width:88%;padding:8px 12px;border-radius:15px;font-size:14px;line-height:1.5;white-space:pre-line;overflow-wrap:anywhere}' +
    '.m.me{align-self:flex-end;background:var(--me);color:var(--meink);border-bottom-right-radius:5px}' +
    '.m.bot{align-self:flex-start;background:var(--sub);border-bottom-left-radius:5px}.m.note{align-self:center;background:none;color:var(--mut);font-size:12.5px;text-align:center}' +
    '.m a{color:var(--link);font-weight:600}' +
    '.btns{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:92%}' +
    '.b{border:1px solid var(--acc);background:var(--bg);color:var(--ink);border-radius:999px;padding:5px 12px;font-size:13px;cursor:pointer;text-decoration:none}' +
    '.b:hover{background:var(--acc);color:#fff}.b.go{background:var(--acc);color:#fff}' +
    '.typing span{display:inline-block;width:6px;height:6px;margin:0 2px;border-radius:50%;background:var(--mut);animation:bl 1.2s infinite}' +
    '.typing span:nth-child(2){animation-delay:.15s}.typing span:nth-child(3){animation-delay:.3s}' +
    '@keyframes bl{0%,60%,100%{opacity:.3}30%{opacity:1}}' +
    '.sugg{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px}' +
    '.sugg[hidden]{display:none}' +
    'form{display:flex;gap:8px;padding:10px 12px 12px;border-top:1px solid var(--line)}' +
    'input{flex:1;min-width:0;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:999px;padding:10px 14px;font-size:14px;outline:none}' +
    'input:focus{border-color:var(--acc)}' +
    '.send{border:0;border-radius:999px;background:var(--acc);color:#fff;font-weight:600;padding:0 16px;cursor:pointer;font-size:14px}.send:disabled{opacity:.5}' +
    '.st{font-size:11.5px;color:var(--mut);padding:0 14px 8px;display:flex;align-items:center;gap:6px}' +
    '.st i{width:7px;height:7px;border-radius:50%;background:#9ca3af;display:inline-block}.st.on i{background:#22c55e}' +
    '</style>' +
    '<div class="w">' +
      '<button class="fab" type="button" aria-label="Open the MP Chatbot"><img alt="" src="' + LOGO + '"><span class="dot"></span></button>' +
      '<div class="panel" role="dialog" aria-label="MP Chatbot">' +
        '<header><img alt="" src="' + LOGO + '"><div class="t"><b>MP Chatbot</b><small></small></div>' +
          '<a class="home" href="' + BASE + 'chat.html?skipintro" target="mpChatbot" title="Back to the MP Chatbot page" aria-label="Back to the MP Chatbot page">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg></a>' +
          '<button class="new" type="button" title="New chat" aria-label="New chat">↺</button><button class="x" type="button" aria-label="Close">✕</button></header>' +
        '<div class="log" aria-live="polite"></div>' +
        '<div class="sugg"></div>' +
        '<div class="st"><i></i><span>Connecting…</span></div>' +
        '<form><input placeholder="Ask about fees, scholarships, campus life…" maxlength="400" aria-label="Your question"><button class="send" type="submit">Send</button></form>' +
      '</div>' +
    '</div>';
  (document.body || document.documentElement).appendChild(host);

  var $ = function (s) { return root.querySelector(s); };
  var fab = $(".fab"), panel = $(".panel"), log = $(".log"), sugg = $(".sugg"), input = $("input"), sendBtn = $(".send");
  $("header small").textContent = CONTEXTS[ctx].label + " · ask me anything";
  LOGO_FALLBACK();

  function LOGO_FALLBACK() {   // no logo file next to the script: show a simple monogram instead
    Array.prototype.forEach.call(root.querySelectorAll("img"), function (img) {
      img.onerror = function () { img.onerror = null; img.src = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="20" fill="#fff"/><text x="20" y="26" font-size="15" font-family="Arial" font-weight="700" text-anchor="middle" fill="#2563eb">MP</text></svg>'); };
    });
  }

  // ---------- messages ----------
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  // a short name for a web address: "Open in Google Maps", "Facebook page", "Instagram", or the site name
  function linkLabel(u) {
    if (/google\.[a-z.]+\/maps|maps\.google/.test(u)) { return "Open in Google Maps"; }
    if (/facebook\.com/i.test(u)) { return "Facebook page"; }
    if (/instagram\.com/i.test(u)) { return "Instagram"; }
    return u.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0];
  }
  function fmt(t) {
    return esc(t).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/https?:\/\/[^\s<"]+/g, function (u) {
      var label = linkLabel(u);
      return '<a href="' + u + '" target="_blank" rel="noopener noreferrer">' + label + "</a>";
    });
  }
  function add(kind, html, keep) {
    var d = document.createElement("div");
    d.className = kind === "btns" ? "btns" : "m " + kind;
    d.innerHTML = html;
    log.appendChild(d); log.scrollTop = log.scrollHeight;
    if (keep !== false && kind !== "note") { state.msgs.push({ k: kind, h: html }); save(); }
    return d;
  }
  var typingEl = null, waitTimer = null, busy = false;
  function typing(on) {
    if (on && !typingEl) { typingEl = add("bot", '<span class="typing"><span></span><span></span><span></span></span>', false); }
    if (!on && typingEl) { typingEl.remove(); typingEl = null; }
  }
  function done() { typing(false); busy = false; sendBtn.disabled = false; clearTimeout(waitTimer); }

  function show(m) {
    done();
    if (m.text) { add("bot", fmt(m.text)); }
    var b = (m.buttons && m.buttons.length) ? m.buttons : (m.quick_replies || []);
    var link = (m.custom && (m.custom.data || m.custom)) || m.data || (m.open_url ? m : null);
    if (link && link.m4 && link.m4.text) { add("bot", fmt(link.m4.text)); }   // Module 4 cards as text (the full chat page draws them as cards)
    var html = b.map(function (x) { return '<button class="b" type="button" data-p="' + esc(x.payload) + '">' + esc(x.title) + "</button>"; }).join("");
    if (link && link.open_url) {
      html += '<a class="b go" href="' + esc(link.open_url) + '" target="_blank" rel="noopener noreferrer">' + esc(link.label || "Open the page") + " ↗</a>";
      if (link.auto) {   // one tab per module, reused when the student asks again
        var tabName = "mp_" + String(link.open_url).replace(/^https?:\/\/([^\/]+).*$/, "$1").replace(/\W/g, "_");
        var w = null;
        try { w = window.open(link.open_url, tabName); } catch (e) {}
        if (w) { try { w.focus(); } catch (e) {} }
      }
    }
    if (html) { add("btns", html); }
  }

  // ---------- connection: WebSocket first, REST if needed, keeps retrying ----------
  var socket = null, live = false, lastTry = 0, up = false;
  function status(on, text) {
    up = on;
    $(".st").className = "st" + (on ? " on" : ""); $(".st span").textContent = text;
    $(".dot").className = "dot" + (on ? " on" : "");
  }
  function loadIo(cb) {
    if (window.io) { cb(); return; }
    var s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/socket.io/4.7.5/socket.io.min.js";
    s.onload = cb; s.onerror = function () {}; document.head.appendChild(s);
  }
  function connect() {
    if (!window.io) { return; }
    if (socket) { socket.off(); socket.disconnect(); }
    lastTry = Date.now(); live = false;
    socket = window.io(RASA, { path: "/socket.io", transports: ["websocket", "polling"], reconnectionAttempts: 3, timeout: 4000, forceNew: true });
    socket.on("connect", function () { socket.emit("session_request", { session_id: state.id }); });
    socket.on("session_confirm", function () { live = true; status(true, "Online · WebSocket"); });
    socket.on("bot_uttered", show);
    socket.on("disconnect", function () { live = false; status(false, "Offline · retrying…"); });
    socket.on("connect_error", function () { live = false; });
  }
  function check() {
    if (live) { return; }
    fetch(RASA + "/", { cache: "no-store" }).then(function () {
      status(true, window.io ? "Online" : "Online · REST");
      if (window.io && (!socket || !socket.connected) && Date.now() - lastTry > 8000) { connect(); }
    }).catch(function () { status(false, "Offline · retrying…"); });
  }
  loadIo(connect);
  check(); setInterval(check, 4000);

  function rest(message) {
    return fetch(RASA + "/webhooks/rest/webhook", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sender: state.id, message: message }) })
      .then(function (r) { if (!r.ok) { throw new Error(r.status); } return r.json(); })
      .then(function (list) { if (!list.length) { show({ text: "Sorry, I have no answer for that. Try asking another way." }); } list.forEach(show); });
  }
  function offline() { done(); status(false, "Offline · retrying…"); add("note", "The MP Chatbot is not running yet. It connects by itself once it is started (port 5006).", false); }

  function send(text, payload) {
    text = String(text || "").trim();
    if (!text || busy) { return; }
    busy = true; sendBtn.disabled = true; sugg.hidden = true;
    add("me", esc(text)); typing(true);
    var msg = payload || text;
    if (live && socket) {
      socket.emit("user_uttered", { message: msg, session_id: state.id });
      // a module can be slow: only ask again over REST if the socket really dropped (else the answer comes twice)
      waitTimer = setTimeout(function () {
        if (!busy) { return; }
        if (socket && socket.connected) { waitTimer = setTimeout(function () { if (busy) { done(); add("note", "No answer yet: a module may be slow or not running. Please try again.", false); } }, 24000); return; }
        live = false; rest(msg).catch(offline);
      }, 6000);
    } else {
      rest(msg).catch(offline);
    }
  }

  // ---------- open / close / restore ----------
  function drawSuggestions() {
    sugg.innerHTML = CONTEXTS[ctx].sugg.map(function (s) { return '<button class="b" type="button" data-q="' + esc(s) + '">' + esc(s) + "</button>"; }).join("");
    sugg.hidden = false;
  }
  function restore() {
    log.innerHTML = "";
    if (!state.msgs.length) { add("bot", esc(CONTEXTS[ctx].hello)); drawSuggestions(); return; }
    state.msgs.forEach(function (m) { add(m.k, m.h, false); });
    Array.prototype.forEach.call(log.querySelectorAll("button.b"), function (b) { b.disabled = true; });
    add("note", "You moved to: " + CONTEXTS[ctx].label, false);
    drawSuggestions();
  }
  function open() { panel.classList.add("open"); fab.style.display = "none"; var t = $(".tip"); if (t) { t.remove(); } state.open = true; save(); setTimeout(function () { input.focus(); }, 50); }
  function close() { panel.classList.remove("open"); fab.style.display = ""; state.open = false; save(); }
  fab.addEventListener("click", open);
  $(".x").addEventListener("click", close);
  $(".new").addEventListener("click", function () {
    state = { id: "mpw-" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36), msgs: [], open: true };
    save(); restore(); connect();
  });
  root.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); var q = input.value; input.value = ""; send(q); });
  sugg.addEventListener("click", function (e) { var b = e.target.closest("[data-q]"); if (b) { send(b.getAttribute("data-q")); } });
  log.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-p]");
    if (b && !b.disabled) { Array.prototype.forEach.call(b.parentNode.querySelectorAll("button"), function (x) { x.disabled = true; }); send(b.textContent, b.getAttribute("data-p")); }
  });
  // follow the page: hidden on skipped paths and while a page's opening screen (Module 3's intro) is showing;
  // the topic changes when the student moves to another page or tab
  function visible() {
    var hide = skipped() || document.documentElement.classList.contains("intro-open");
    host.style.display = hide ? "none" : "";
  }
  var where = location.pathname + location.hash;
  function follow() {
    visible();
    var now = location.pathname + location.hash;
    if (now === where) { return; }
    where = now;
    var c = detectContext();
    if (c !== ctx) { ctx = c; $("header small").textContent = CONTEXTS[ctx].label + " · ask me anything"; if (!busy && !state.msgs.length) { log.innerHTML = ""; add("bot", esc(CONTEXTS[ctx].hello), false); } if (!busy) { drawSuggestions(); } }
  }
  window.addEventListener("hashchange", follow);
  window.addEventListener("popstate", follow);
  setInterval(follow, 700);
  if (window.MutationObserver) { new MutationObserver(visible).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] }); }
  visible();

  // a page can open the widget with a question: MPWidget.ask("How much is Computer Science?")
  window.MPWidget = { open: open, close: close, ask: function (q) { open(); send(q); } };

  restore();
  if (state.open) { open(); }
  else if (!state.msgs.length) {   // first visit: a small hint next to the button
    var tip = document.createElement("div"); tip.className = "tip"; tip.textContent = CONTEXTS[ctx].hello;
    $(".w").appendChild(tip); setTimeout(function () { if (tip.parentNode) { tip.remove(); } }, 7000);
  }
})();
