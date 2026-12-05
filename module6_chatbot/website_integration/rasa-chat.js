/* Rasa chatbot connection for the website chat (Module 6 integration).
   Typed questions go to Rasa over WebSocket (socket.io channel, port 5006).
   If the socket cannot connect, the REST channel is tried. If Rasa is not running at all,
   send() returns false so the page uses its built-in / AI assistant instead.

   Settings (put before this script if you need to change them):
     window.RASA_URL = "http://localhost:5006";                                                    */
(function () {
  var URL_BASE = (window.RASA_URL || "http://localhost:5006").replace(/\/$/, "");
  var api = null, socket = null, connected = false, sessionId = null, waiting = null, busy = false;

  try { sessionId = sessionStorage.getItem("rasaSession"); } catch (e) {}
  if (!sessionId) {
    sessionId = "web-" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    try { sessionStorage.setItem("rasaSession", sessionId); } catch (e) {}
  }

  function quick() { return document.getElementById("quickQs"); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function clearWaiting() { if (waiting) { waiting.remove(); waiting = null; } }

  // Show one Rasa message (text and optional buttons)
  function show(m) {
    clearWaiting();
    if (m.text) { api.addMsg("bot", api.toHtml(m.text)); if (window.UISound) { UISound.play("crest"); } }
    if (m.image) { api.addMsg("bot", '<img src="' + esc(m.image) + '" alt="" style="max-width:100%">'); }
    var box = quick();
    if (m.buttons && m.buttons.length) {
      box.innerHTML = m.buttons.map(function (b) {
        return '<button type="button" class="btn btn-sm btn-outline-secondary me-1 mb-1" data-rasa="' + esc(b.payload) + '">' + esc(b.title) + "</button>";
      }).join("");
    } else if (m.text) {
      box.innerHTML = "";   // the built-in suggestion buttons do not apply to Rasa answers
    }
  }

  function connect() {
    if (typeof io === "undefined") { return; }   // socket.io client not loaded: REST only
    try {
      socket = io(URL_BASE, { path: "/socket.io", transports: ["websocket", "polling"], reconnectionAttempts: 3, timeout: 4000 });
      socket.on("connect", function () { socket.emit("session_request", { session_id: sessionId }); });
      socket.on("session_confirm", function () { connected = true; });
      socket.on("bot_uttered", show);
      socket.on("disconnect", function () { connected = false; });
      socket.on("connect_error", function () { connected = false; });
    } catch (e) { connected = false; }
  }

  function restSend(text, payload) {
    return fetch(URL_BASE + "/webhooks/rest/webhook", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sender: sessionId, message: payload || text })
    }).then(function (r) { if (!r.ok) { throw new Error("Rasa " + r.status); } return r.json(); })
      .then(function (list) { if (!list.length) { throw new Error("empty"); } list.forEach(show); });
  }

  // Send a message. display = what the user sees; payload = what Rasa receives (button payloads).
  // fallback() is called when Rasa cannot be reached. Returns nothing; always one of: Rasa answers, or fallback().
  function send(display, payload, fallback) {
    api.addMsg("user", esc(display));
    if (window.UISound) { UISound.play("petal"); }
    waiting = api.addMsg("bot", '<span class="text-muted">Thinking...</span>');
    var btn = document.querySelector("#askForm button");
    if (btn) { btn.disabled = true; }
    var done = function () { if (btn) { btn.disabled = false; } busy = false; };
    busy = true;

    var failed = function () {
      clearWaiting(); done();
      // do not repeat the user's bubble: the fallback re-adds it, so remove the one we just added
      var log = document.getElementById("chatLog");
      if (log && log.lastElementChild && log.lastElementChild.classList.contains("msg-user")) { log.lastElementChild.remove(); }
      if (fallback) { fallback(); }
    };

    if (connected && socket) {
      socket.emit("user_uttered", { message: payload || display, session_id: sessionId });
      // answer arrives through "bot_uttered"; if nothing comes back in 20 s, treat Rasa as unavailable
      var t = setTimeout(function () { if (waiting) { connected = false; failed(); } }, 20000);
      var stop = setInterval(function () { if (!waiting) { clearTimeout(t); clearInterval(stop); done(); } }, 250);
    } else {
      restSend(display, payload).then(done).catch(failed);
    }
  }

  window.RasaChat = {
    init: function (a) {
      api = a;
      connect();
      quick().addEventListener("click", function (e) {
        var b = e.target.closest("[data-rasa]");
        if (!b) { return; }
        e.stopPropagation();
        quick().innerHTML = "";
        send(b.textContent, b.getAttribute("data-rasa"), null);
      }, true);
    },
    // true when typed text should go to Rasa (we try it first; fallback runs if Rasa is down)
    enabled: function () { return !!api && !window.RASA_DISABLED; },
    send: send,
    status: function () { return connected ? "websocket" : "rest/unknown"; }
  };
})();
