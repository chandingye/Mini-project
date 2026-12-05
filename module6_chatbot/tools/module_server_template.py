"""Template for a teammate's module server, so the main chatbot (Rasa) can answer questions about your module.
Copy this file into your module, put your own logic in answer(), and run it:

    python module_server_template.py            (listens on http://127.0.0.1:5004/answer)
    python module_server_template.py 5007       (another port; then change the url in actions/modules.json)

It uses only the Python standard library. The contract it implements is in MODULE_API.md:

    POST /answer   {"question": "...", "intent": "...", "entities": [...], "sender_id": "..."}
    200            {"reply": "...", "buttons": [{"title": "...", "payload": "..."}]}      (buttons optional)
    GET  /health   {"ok": true, "module": "..."}

If your module already has a Flask (or other) server, you do not need this file: just add a POST route that
takes and returns the same JSON, and put its URL in actions/modules.json.
"""
import json
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

MODULE_NAME = "Module 4: Campus facilities and student life"   # change to your module

# Example answers. Replace answer() with your own data (database, JSON file, your module's functions ...).
FACTS = {
    "library": "Example answer: the library is open 8am to 10pm on weekdays.",
    "hostel": "Example answer: on-campus hostels are near Block A; ask the Department of Student Affairs for rooms.",
    "club": "Example answer: there are more than 100 student clubs and societies.",
    "sport": "Example answer: the sports complex has a gym, a pool and courts.",
}


def answer(question, intent, entities):
    """Return (reply_text, buttons) for one question, or (None, None) when this module has no answer."""
    q = question.lower()
    for word, text in FACTS.items():
        if word in q:
            return text, [{"title": "Something else about campus", "payload": "tell me about campus facilities"}]
    if intent == "ask_facilities":
        return "Example answer: ask me about the library, hostels or sports facilities.", None
    if intent == "ask_student_life":
        return "Example answer: ask me about clubs and societies.", None
    return None, None


class Handler(BaseHTTPRequestHandler):
    def _send(self, status, body):
        data = json.dumps(body).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path.rstrip("/") == "/health":
            self._send(200, {"ok": True, "module": MODULE_NAME})
        else:
            self._send(404, {"error": "use POST /answer"})

    def do_POST(self):
        if self.path.rstrip("/") != "/answer":
            self._send(404, {"error": "use POST /answer"})
            return
        try:
            length = int(self.headers.get("Content-Length") or 0)
            req = json.loads(self.rfile.read(length).decode("utf-8") or "{}")
        except ValueError:
            self._send(400, {"error": "the body must be JSON"})
            return
        reply, buttons = answer(str(req.get("question", "")), str(req.get("intent", "")), req.get("entities") or [])
        if not reply:
            self._send(404, {"error": "no answer"})   # the chatbot then says the module cannot answer that
            return
        body = {"reply": reply}
        if buttons:
            body["buttons"] = buttons
        self._send(200, body)

    def log_message(self, fmt, *args):   # one short line per request
        sys.stderr.write("%s  %s\n" % (self.address_string(), fmt % args))


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5004
    print("%s listening on http://127.0.0.1:%d/answer" % (MODULE_NAME, port))
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
