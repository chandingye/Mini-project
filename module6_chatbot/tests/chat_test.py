"""Talks to the running bot (rasa run --enable-api + rasa run actions + python app.py) and checks the answers.
   python tests/chat_test.py            (prints PASS / FAIL for each line)"""
import json
import sys
import urllib.request

URL = "http://127.0.0.1:5006/webhooks/rest/webhook"


def say(sender, text):
    req = urllib.request.Request(URL, data=json.dumps({"sender": sender, "message": text}).encode(), headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return " ".join(m.get("text", "") for m in json.loads(r.read().decode()))


CASES = [  # (conversation id, what the student says, text the answer must contain)
    ("a", "hello", "UTAR admission assistant"),
    ("a", "How much is Computer Science?", "58,500"),
    ("a", "what is the fee for Accounting for international students", "International"),
    ("b", "Which scholarships can I get with STPM?", "STPM"),
    ("b", "tell me about the study grant", "Study Grant"),
    ("c", "estimate my cost for Computer Science", "local"),
    ("c", "I am Malaysian", "qualification"),
    ("c", "STPM", "How many As"),
    ("c", "2", "household income"),
    ("c", "45000", "29,854.50"),
    ("d", "I got 2 As in STPM, how much will Computer Science cost me as a local student", "household income"),
    ("d", "Up to RM50,000", "29,854.50"),
    ("e", "where is the library", "library|Module 4"),   # Module 4 answer, or "Module 4 is not running"
    ("f", "blah blah purple monkey", "did not understand"),
    ("g", "never mind", "stopped"),
]
bad = 0
for cid, q, must in CASES:
    a = say("test-" + cid, q)
    ok = any(m.lower() in a.lower() for m in must.split("|"))
    bad += 0 if ok else 1
    print("PASS" if ok else "FAIL", "|", q, "->", a[:110].replace("\n", " "), "" if ok else "   (expected: %s)" % must)
sys.exit(1 if bad else 0)
