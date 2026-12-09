"""Talks to the running main chatbot and checks the answers.
Needs: Module 3 (python app.py, port 5000), rasa run actions (5055), rasa run --enable-api --cors "*" --port 5006.
Module 4 (npm start, port 3000, with its Rasa NLU on 5005) is optional: without it the campus questions must say
that Module 4 is not answering, which also counts as PASS.
   python tests/chat_test.py            (prints PASS / FAIL for each line)
Restart the Rasa server (port 5006) before running it again, so old conversations are forgotten."""
import json
import sys
import urllib.request

URL = "http://127.0.0.1:5006/webhooks/rest/webhook"


def say(sender, text):
    req = urllib.request.Request(URL, data=json.dumps({"sender": sender, "message": text}).encode(), headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        out = []
        for m in json.loads(r.read().decode()):
            if m.get("text"):
                out.append(m["text"])
            data = (m.get("custom") or {}).get("data") or {}
            if (data.get("m4") or {}).get("text"):   # Module 4 cards (the chat page draws them as cards)
                out.append(data["m4"]["text"])
            if data.get("open_url"):   # a Module 3 page the chat page opens
                out.append("[opens " + data["open_url"] + "]")
        return " ".join(out)


CASES = [  # (conversation id, what the student says, text the answer must contain; "a|b" = either)
    ("a", "hello", "UTAR admission assistant"),
    ("a", "How much is Computer Science?", "58,500"),
    ("a", "what is the fee for Accounting for international students", "International"),
    ("b", "Which scholarships can I get with STPM?", "STPM"),
    ("b", "tell me about the study grant", "Study Grant"),
    ("c", "How much are Accounting and Nursing?", "Nursing"),
    # the cost estimate runs in the chat: it asks for each missing detail, then shows the total
    ("d", "estimate my cost for Computer Science", "qualification"),
    ("d", '/inform{"m3_pick": "qual:STPM"}', "grades"),
    ("d", "3A 1A-", "household income"),
    ("d", "RM 45000", "Malaysian (local) or an international"),
    ("d", "Malaysian", "sibling"),
    ("d", "no", "Estimated total cost"),
    ("d", "what if I am international?", "international student"),
    ("e", "Estimate my cost for Accounting, I am international", "qualification"),
    ("e", "how much is Nursing?", "Back to your estimate"),
    ("e", "stop", "stopped the cost estimate"),
    ("f", "Show me all the programme fees", "/fees"),
    ("g", "where is the library", "library|Module 4"),
    ("g", "Is the library open now?", "library|Module 4"),
    ("h", "I am interested in computer science clubs", "Computer Society|Module 4"),
    ("i", "How do I get from Library to Faculty of Science?", "route|Module 4"),
    ("j", "blah blah purple monkey", "did not understand"),
    ("k", "never mind", "stopped"),
]
bad = 0
for cid, q, must in CASES:
    a = say("test-" + cid, q)
    ok = any(m.lower() in a.lower() for m in must.split("|"))
    bad += 0 if ok else 1
    print("PASS" if ok else "FAIL", "|", q, "->", a[:110].replace("\n", " "), "" if ok else "   (expected: %s)" % must)
print("%d of %d passed" % (len(CASES) - bad, len(CASES)))
sys.exit(1 if bad else 0)
