/* Module 4 accounts and announcements, on the Student Life page (Module 4's only student page).
   Moved here from the old home page (index.html), whose chat was replaced by the team chatbot (MP Chatbot).
   The page needs three buttons in its top bar: #annBtn (with #annBadge inside), #authBtn and, optionally, a link to
   /admin.html. Everything else (the two dialogs, their styles and the logic) is added by this file.
   APIs (server.js): POST /api/auth/register, POST /api/auth/login, GET /api/auth/me, POST /api/auth/logout,
   PUT /api/auth/profile, GET /api/announcements, POST /api/announcements. */
(function () {
  var currentUser = null, cache = [];
  var PUBLISHERS = ["Staff", "Lecturer", "Club Committee", "Campus Admin"];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function token() { try { return localStorage.getItem("mooncell_token"); } catch (e) { return null; } }
  function setToken(t) { try { if (t) { localStorage.setItem("mooncell_token", t); } else { localStorage.removeItem("mooncell_token"); } } catch (e) {} }
  function authHeaders(json) {
    var h = json ? { "Content-Type": "application/json" } : {};
    if (token()) { h.Authorization = "Bearer " + token(); }
    return h;
  }

  // ---------- styles (use the Student Life page's colours) ----------
  var css = document.createElement("style");
  css.textContent = [
    ".acc-overlay{position:fixed;inset:0;z-index:80;background:rgba(9,9,11,.45);display:none;align-items:flex-start;justify-content:center;padding:6vh 14px;overflow-y:auto}",
    ".acc-overlay.open{display:flex}",
    ".acc-panel{width:min(440px,100%);background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:var(--r-lg,18px);box-shadow:var(--shadow);padding:18px 20px 20px}",
    ".acc-panel.wide{width:min(640px,100%)}",
    ".acc-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:12px}",
    ".acc-head strong{font-size:16px}.acc-head small{display:block;color:var(--muted);font-size:12px;margin-top:2px}",
    ".acc-x{border:0;background:none;font-size:22px;line-height:1;color:var(--muted);cursor:pointer}",
    ".acc-tabs{display:flex;gap:6px;background:var(--subtle);border-radius:999px;padding:4px;margin-bottom:14px}",
    ".acc-tabs button{flex:1;border:0;background:none;border-radius:999px;padding:7px 10px;font:inherit;font-size:13px;font-weight:600;color:var(--muted);cursor:pointer}",
    ".acc-tabs button.on{background:var(--surface);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.08)}",
    ".acc-panel label.l{display:block;font-size:12.5px;font-weight:600;color:var(--ink-2);margin:0 0 4px}",
    ".acc-in{width:100%;box-sizing:border-box;border:1px solid var(--line-strong);background:var(--surface);color:var(--ink);border-radius:10px;padding:9px 12px;font:inherit;font-size:14px;margin-bottom:10px;outline:none}",
    ".acc-in:focus{border-color:var(--accent)}",
    ".acc-hint{font-size:12px;color:var(--muted);margin:-4px 0 10px}",
    ".acc-check{display:flex;align-items:center;gap:8px;font-size:12.5px;margin:2px 0 14px;cursor:pointer}",
    ".acc-btn{border:1px solid var(--line-strong);background:var(--surface);color:var(--ink);border-radius:10px;padding:9px 14px;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}",
    ".acc-btn.primary{background:var(--accent);border-color:var(--accent);color:#fff}.acc-btn.full{width:100%}",
    ".acc-btn.danger{color:var(--bad);border-color:var(--bad)}.acc-btn:disabled{opacity:.6;cursor:default}",
    ".acc-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.acc-row>*{flex:1 1 200px}",
    ".acc-alert{display:none;border-radius:10px;padding:9px 12px;font-size:13px;margin-bottom:12px}",
    ".acc-alert.show{display:block}.acc-alert.err{background:var(--bad-bg);color:var(--bad)}.acc-alert.ok{background:var(--ok-bg);color:var(--ok)}",
    ".acc-box{background:var(--subtle);border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-bottom:14px}",
    ".acc-pill{display:inline-block;font-size:11.5px;font-weight:600;border-radius:999px;padding:2px 9px;background:var(--accent-soft);color:var(--accent-ink)}",
    ".acc-ann{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin-bottom:10px}",
    ".acc-ann p{margin:6px 0;font-size:13px;color:var(--ink-2);white-space:pre-line}",
    ".acc-ann .meta{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;font-size:11.5px;color:var(--muted)}",
    ".acc-badge{display:inline-block;min-width:18px;padding:0 5px;margin-left:4px;border-radius:999px;background:var(--bad);color:#fff;font-size:11px;line-height:18px;text-align:center}",
    "[hidden]{display:none!important}"
  ].join("\n");
  document.head.appendChild(css);

  // ---------- the two dialogs ----------
  var wrap = document.createElement("div");
  wrap.innerHTML =
    '<div id="authModal" class="acc-overlay" role="dialog" aria-modal="true" aria-labelledby="authTitle"><div class="acc-panel">' +
      '<div class="acc-head"><strong id="authTitle">UTAR Campus Account</strong><button class="acc-x" type="button" data-close="authModal" aria-label="Close">×</button></div>' +
      '<div id="authAlert" class="acc-alert"></div>' +
      '<div id="guestView">' +
        '<div class="acc-tabs"><button type="button" id="tabLogin" class="on">Sign In</button><button type="button" id="tabRegister">Create Account</button></div>' +
        '<form id="loginForm">' +
          '<label class="l" for="loginEmail">UTAR / personal email</label><input type="email" id="loginEmail" class="acc-in" placeholder="e.g. name@1utar.my" required />' +
          '<label class="l" for="loginPassword">Password</label><input type="password" id="loginPassword" class="acc-in" placeholder="Enter your password" required />' +
          '<button type="submit" class="acc-btn primary full">Sign In</button>' +
        "</form>" +
        '<form id="registerForm" hidden>' +
          '<label class="l" for="regName">Full name</label><input type="text" id="regName" class="acc-in" placeholder="e.g. Tan Wei Ming" required />' +
          '<label class="l" for="regEmail">Email (for campus announcements)</label><input type="email" id="regEmail" class="acc-in" placeholder="e.g. name@1utar.my" required />' +
          '<label class="l" for="regPosition">Position (cannot be changed later)</label>' +
          '<select id="regPosition" class="acc-in" required><option value="Student">Student</option><option value="Club Committee">Club Committee</option>' +
            '<option value="Lecturer">Lecturer</option><option value="Staff">Campus Staff</option><option value="Campus Admin">Campus Admin</option></select>' +
          '<div class="acc-hint">Lecturer, Campus Staff and Campus Admin need a UTAR staff email (@utar.edu.my).</div>' +
          '<label class="l" for="regPassword">Password (at least 8 characters)</label><input type="password" id="regPassword" class="acc-in" minlength="8" required />' +
          '<label class="l" for="regPasswordConfirm">Confirm password</label><input type="password" id="regPasswordConfirm" class="acc-in" minlength="8" required />' +
          '<label class="acc-check"><input type="checkbox" id="regEmailNotify" checked /><span>Email me new campus announcements</span></label>' +
          '<button type="submit" class="acc-btn primary full">Create Account &amp; Sign In</button>' +
        "</form>" +
      "</div>" +
      '<div id="profileView" hidden>' +
        '<div class="acc-box"><div class="acc-row" style="justify-content:space-between"><strong id="profName">-</strong><span id="profPosition" class="acc-pill" style="flex:0 0 auto">-</span></div>' +
          '<div id="profEmail" style="font-size:13px;color:var(--ink-2);margin-top:4px">-</div></div>' +
        '<form id="profileForm">' +
          '<div class="acc-hint" style="margin:0 0 12px">Your position was chosen when the account was created and cannot be changed.</div>' +
          '<label class="l" for="profNewPassword">New password (leave blank to keep the current one)</label><input type="password" id="profNewPassword" class="acc-in" minlength="8" />' +
          '<label class="acc-check"><input type="checkbox" id="profEmailNotify" /><span>Email me new campus announcements</span></label>' +
          '<div class="acc-row"><button type="submit" class="acc-btn primary">Save Changes</button><button type="button" id="logoutBtn" class="acc-btn danger" style="flex:0 0 auto">Log Out</button></div>' +
        "</form>" +
      "</div>" +
    "</div></div>" +
    '<div id="annModal" class="acc-overlay" role="dialog" aria-modal="true" aria-labelledby="annTitleH"><div class="acc-panel wide">' +
      '<div class="acc-head"><div><strong id="annTitleH">📢 Campus Announcements</strong><small>New announcements are emailed to accounts that asked for them</small></div>' +
        '<button class="acc-x" type="button" data-close="annModal" aria-label="Close">×</button></div>' +
      '<div id="annAlert" class="acc-alert"></div>' +
      '<div id="publishBox" class="acc-box" hidden><strong style="display:block;font-size:13.5px;margin-bottom:8px">Post a new announcement</strong>' +
        '<form id="annForm">' +
          '<input type="text" id="annTitle" class="acc-in" placeholder="Title (e.g. Library extended hours)" required />' +
          '<div class="acc-row"><select id="annTarget" class="acc-in"><option value="ALL">Send to: everyone</option><option value="Student">Send to: students</option>' +
            '<option value="Lecturer">Send to: lecturers</option><option value="Staff">Send to: staff</option><option value="Club Committee">Send to: club committees</option></select>' +
            '<label class="acc-check" style="margin:0 0 10px"><input type="checkbox" id="annSendEmail" checked /><span>Email subscribed users now</span></label></div>' +
          '<textarea id="annBody" rows="3" class="acc-in" placeholder="Write the announcement..." required></textarea>' +
          '<button type="submit" id="annPublish" class="acc-btn primary">Publish &amp; Send Email</button>' +
        "</form></div>" +
      '<div id="annHint" class="acc-hint" style="margin:0 0 12px"></div>' +
      '<div id="annList"></div>' +
    "</div></div>";
  document.body.appendChild(wrap);

  function alertBox(id, type, msg) { var el = $(id); el.className = "acc-alert show " + type; el.textContent = msg; }
  function clearAlert(id) { var el = $(id); el.className = "acc-alert"; el.textContent = ""; }
  function open(id) { $(id).classList.add("open"); }
  function close(id) { $(id).classList.remove("open"); }
  wrap.addEventListener("click", function (e) {
    var x = e.target.closest("[data-close]");
    if (x) { close(x.getAttribute("data-close")); return; }
    if (e.target.classList.contains("acc-overlay")) { e.target.classList.remove("open"); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { close("authModal"); close("annModal"); } });

  // ---------- account ----------
  function render() {
    var btn = $("authBtn");
    if (btn) {
      var label = btn.querySelector("[data-label]") || btn;
      label.textContent = currentUser ? currentUser.position + " · Account" : "Sign In";
      btn.title = currentUser ? currentUser.email : "Sign in or create an account";
    }
    // the staff status page link shows for Lecturer, Staff and Campus Admin accounts (they need no staff key there)
    if ($("staffLink")) { $("staffLink").hidden = !(currentUser && ["Lecturer", "Staff", "Campus Admin"].indexOf(currentUser.position) !== -1); }
    var canPublish = !!currentUser && PUBLISHERS.indexOf(currentUser.position) !== -1;
    $("publishBox").hidden = !canPublish;
    $("annHint").textContent = !currentUser ? "Sign in to see the announcements for your position and get them by email. Staff, lecturers, club committees and admins can post." :
      canPublish ? "Signed in as " + currentUser.position + " (" + currentUser.email + "). You can post announcements and email subscribers." :
      "Signed in as " + currentUser.position + " (" + currentUser.email + "). Email alerts are " + (currentUser.emailNotify ? "on" : "off") + ".";
  }
  function tab(which) {
    clearAlert("authAlert");
    var reg = which === "register";
    $("tabLogin").classList.toggle("on", !reg); $("tabRegister").classList.toggle("on", reg);
    $("loginForm").hidden = reg; $("registerForm").hidden = !reg;
  }
  function openAuth(mode) {
    clearAlert("authAlert");
    if (currentUser) {
      $("authTitle").textContent = "Account & email preferences";
      $("guestView").hidden = true; $("profileView").hidden = false;
      $("profName").textContent = currentUser.name; $("profEmail").textContent = currentUser.email;
      $("profPosition").textContent = currentUser.position; $("profEmailNotify").checked = !!currentUser.emailNotify;
      $("profNewPassword").value = "";
    } else {
      $("authTitle").textContent = "UTAR Campus Account";
      $("profileView").hidden = true; $("guestView").hidden = false;
      tab(mode === "register" ? "register" : "login");
    }
    open("authModal");
  }
  $("tabLogin").addEventListener("click", function () { tab("login"); });
  $("tabRegister").addEventListener("click", function () { tab("register"); });

  function post(url, body, method) {
    return fetch(url, { method: method || "POST", headers: authHeaders(true), body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d }; }); });
  }
  function signedIn(d) { setToken(d.token); currentUser = d.user; render(); close("authModal"); loadAnnouncements(false); }

  $("loginForm").addEventListener("submit", function (e) {
    e.preventDefault(); clearAlert("authAlert");
    post("/api/auth/login", { email: $("loginEmail").value.trim().toLowerCase(), password: $("loginPassword").value })
      .then(function (r) { if (!r.ok) { alertBox("authAlert", "err", r.data.error || "Invalid email or password."); } else { signedIn(r.data); } })
      .catch(function () { alertBox("authAlert", "err", "The server cannot be reached. Is node server.js running?"); });
  });
  $("registerForm").addEventListener("submit", function (e) {
    e.preventDefault(); clearAlert("authAlert");
    if ($("regPassword").value !== $("regPasswordConfirm").value) { alertBox("authAlert", "err", "Passwords do not match."); return; }
    post("/api/auth/register", { name: $("regName").value.trim(), email: $("regEmail").value.trim().toLowerCase(), position: $("regPosition").value,
      password: $("regPassword").value, emailNotify: $("regEmailNotify").checked })
      .then(function (r) { if (!r.ok) { alertBox("authAlert", "err", r.data.error || "Registration failed."); } else { signedIn(r.data); } })
      .catch(function () { alertBox("authAlert", "err", "The server cannot be reached. Is node server.js running?"); });
  });
  $("profileForm").addEventListener("submit", function (e) {
    e.preventDefault(); clearAlert("authAlert");
    post("/api/auth/profile", { newPassword: $("profNewPassword").value || undefined, emailNotify: $("profEmailNotify").checked }, "PUT")
      .then(function (r) {
        if (!r.ok) { alertBox("authAlert", "err", r.data.error || "Update failed."); return; }
        currentUser = r.data.user; render(); $("profNewPassword").value = "";
        alertBox("authAlert", "ok", "Account settings saved.");
      })
      .catch(function () { alertBox("authAlert", "err", "Could not update the account right now."); });
  });
  $("logoutBtn").addEventListener("click", function () {
    var t = token();
    (t ? fetch("/api/auth/logout", { method: "POST", headers: authHeaders(false) }).catch(function () {}) : Promise.resolve())
      .then(function () { setToken(null); currentUser = null; render(); close("authModal"); loadAnnouncements(false); });
  });
  function restore() {
    if (!token()) { render(); return Promise.resolve(); }
    return fetch("/api/auth/me", { headers: authHeaders(false) })
      .then(function (r) { return r.ok ? r.json().then(function (d) { currentUser = d.user; }) : setToken(null); })
      .catch(function () {}).then(render);
  }

  // ---------- announcements ----------
  function badge(n) {
    var b = $("annBadge");
    if (!b) { return; }
    b.textContent = n; b.hidden = !(n > 0);
  }
  function loadAnnouncements(markSeen) {
    return fetch("/api/announcements", { headers: authHeaders(false) })
      .then(function (r) { if (!r.ok) { throw new Error(); } return r.json(); })
      .then(function (list) {
        cache = Array.isArray(list) ? list : [];
        var seen = 0;
        try { seen = Number(localStorage.getItem("mooncell_seen_ann") || 0); if (markSeen) { localStorage.setItem("mooncell_seen_ann", String(cache.length)); } } catch (e) {}
        badge(markSeen ? 0 : Math.max(0, cache.length - seen));
        $("annList").innerHTML = cache.length ? cache.map(function (a) {
          return '<div class="acc-ann"><div class="acc-row" style="justify-content:space-between"><strong style="font-size:14px;flex:1 1 auto">' + esc(a.title) + "</strong>" +
            '<span class="acc-pill" style="flex:0 0 auto">' + esc(a.targetPosition === "ALL" ? "All campus" : a.targetPosition) + "</span></div>" +
            "<p>" + esc(a.body) + '</p><div class="meta"><span>Posted by ' + esc(a.authorName) + " (" + esc(a.authorPosition) + ")</span><span>" +
            esc(new Date(a.createdAt).toLocaleString()) + (a.emailedCount ? " · 📧 emailed " + esc(a.emailedCount) + " user(s)" : "") + "</span></div></div>";
        }).join("") : '<div class="acc-hint" style="text-align:center;padding:20px 0">No campus announcements yet.</div>';
      })
      .catch(function () { $("annList").innerHTML = '<div class="acc-hint">The announcements cannot be loaded right now.</div>'; });
  }
  $("annForm").addEventListener("submit", function (e) {
    e.preventDefault(); clearAlert("annAlert");
    var btn = $("annPublish"); btn.disabled = true; btn.textContent = "Publishing…";
    post("/api/announcements", { title: $("annTitle").value.trim(), targetPosition: $("annTarget").value, body: $("annBody").value.trim(), sendEmail: $("annSendEmail").checked })
      .then(function (r) {
        if (!r.ok) { alertBox("annAlert", "err", r.data.error || "Could not publish the announcement."); return; }
        $("annForm").reset(); $("annSendEmail").checked = true;
        alertBox("annAlert", "ok", r.data.message || "Announcement published.");
        return loadAnnouncements(true);
      })
      .catch(function () { alertBox("annAlert", "err", "Connection error while posting the announcement."); })
      .then(function () { btn.disabled = false; btn.textContent = "Publish & Send Email"; });
  });

  // ---------- top bar buttons ----------
  if ($("authBtn")) { $("authBtn").addEventListener("click", function () { openAuth("login"); }); }
  if ($("annBtn")) { $("annBtn").addEventListener("click", function () { clearAlert("annAlert"); open("annModal"); loadAnnouncements(true); }); }
  // /student-life.html#account or #announcements (the old home page's links) open the dialog straight away
  window.MooncellAccount = { openAuth: openAuth, openAnnouncements: function () { $("annBtn").click(); } };

  restore().then(function () {
    loadAnnouncements(false);
    if (location.hash === "#account") { openAuth("login"); }
    if (location.hash === "#announcements" && $("annBtn")) { $("annBtn").click(); }
  });
  setInterval(function () { loadAnnouncements(false); }, 30000);
})();
