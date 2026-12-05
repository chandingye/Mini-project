"""OPTIONAL: lets the website's chat box talk to Rasa through the Flask server (no CORS problems, one address).
Paste this into app.py (after the other @app.route functions). It needs only the standard library.

The page then does:
    fetch("/api/rasa-chat", {method: "POST", headers: {"Content-Type": "application/json"},
                             body: JSON.stringify({sender: "student-1", message: "How much is Computer Science?"})})
      .then(r => r.json()).then(j => j.messages.forEach(m => show(m.text, m.buttons)));
If Rasa is not running, the reply is {"ok": false, ...} with HTTP 503, so the page can fall back to the
built-in assistant or to Claude (/api/chat).
"""
import json as _json
import os as _os
import urllib.request as _urlreq

RASA_URL = _os.environ.get("RASA_URL", "http://127.0.0.1:5005/webhooks/rest/webhook")


@app.route("/api/rasa-chat", methods=["POST"])
def api_rasa_chat():
    body = request.get_json(silent=True) or {}
    text = str(body.get("message", "")).strip()[:500]
    sender = str(body.get("sender", "web"))[:64]
    if not text:
        return jsonify({"ok": False, "error": "Send a message."}), 400
    try:
        req = _urlreq.Request(RASA_URL, data=_json.dumps({"sender": sender, "message": text}).encode("utf-8"),
                              headers={"Content-Type": "application/json"})
        with _urlreq.urlopen(req, timeout=20) as r:
            replies = _json.loads(r.read().decode("utf-8"))
    except Exception:
        return jsonify({"ok": False, "error": "The chatbot service is not running."}), 503
    return jsonify({"ok": True, "messages": [{"text": m.get("text"), "buttons": m.get("buttons")} for m in replies if m.get("text")]})
