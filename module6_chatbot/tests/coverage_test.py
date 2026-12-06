"""Coverage test: asks MP Chatbot about EVERYTHING in both modules and checks that each question gets a real answer
from the right module.

Questions are built from the modules' own data, so new programmes, scholarships, facilities, hostels, clubs, events,
contacts and FAQs are tested automatically:
    Module 3   GET http://127.0.0.1:5000/api/data          every programme (short and full name) and scholarship
    Module 4   GET http://127.0.0.1:3000/api/student-life  every facility, hostel, club, event, contact and FAQ
plus loose keywords ("parking", "PTPTN", "visa" ...).

Needs everything running (start_all.bat), then from the module6_chatbot folder:
    python tests/coverage_test.py              all questions (about 750, takes a few minutes)
    python tests/coverage_test.py --quick      one in five
A question passes when the answer is not "I did not understand" / "not sure", comes from the right module, and
(for a named item) talks about that item. Failures are listed at the end and saved to tests/coverage_result.json.
"""
import json
import random
import re
import sys
import urllib.request
import uuid
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor

RASA = "http://127.0.0.1:5006"
M3 = "http://127.0.0.1:5000"
M4 = "http://127.0.0.1:3000"
BAD = ["sorry, i did not understand", "not completely sure", "is not answering right now", "could not find a programme",
       "could not find a club matching", "cannot reach the fee data", "i could not find"]
M3_ACTIONS = {"action_programme_fee", "action_list_scholarships", "action_financial_aid", "action_open_estimate"}
M4_ACTIONS = {"action_module4_answer"}
BOTH = {"action_smart_fallback", "action_small_talk"}   # these hand the question to either module


def get(url):
    with urllib.request.urlopen(url, timeout=30) as r:
        return json.loads(r.read().decode("utf-8"))


def post(path, body=None):
    req = urllib.request.Request(RASA + path, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=90) as r:
        return json.loads(r.read().decode())


def build_cases():
    random.seed(3)
    m3 = get(M3 + "/api/data")["module3"]
    m4 = get(M4 + "/api/student-life")
    cases = []

    def add(q, module, expect, kind):
        cases.append({"q": q, "module": module, "expect": [e for e in expect if e], "kind": kind})

    def short(name):
        a = re.sub(r"\((Honours|Hons)\)", "", name, flags=re.I)
        a = re.sub(r"^(Bachelor|Master|Doctor)( of| in)?\s+", "", a, flags=re.I)
        return re.sub(r"\s+", " ", a).strip()

    for p in m3["programmes"]:
        add(random.choice(["How much is {}?", "What is the fee for {}?", "{} fees", "tuition fee for {}"]).format(short(p["name"])), "m3", [p["name"]], "programme")
        add(random.choice(["fee of {}", "{} tuition"]).format(p["name"]), "m3", [p["name"]], "programme_full")
    for r in m3["scholarships"]:
        add(random.choice(["Tell me about the {}", "What is the {}?", "{}"]).format(r["name"]), "m3", [r["name"]], "scholarship")
    for k in ["fees", "tuition fee", "scholarship", "financial aid", "PTPTN", "study grant", "loan", "estimate my cost",
              "programme fees", "intake", "fee rebate", "sibling discount", "STPM scholarship", "foundation fees",
              "postgraduate fees", "international student fees", "which programmes are there"]:
        add(k, "m3", [], "m3_keyword")
    for f in m4["facilities"]:
        add(random.choice(["Where is the {}?", "Is the {} open now?", "Tell me about the {}", "{} opening hours", "{}"]).format(f["name"]), "m4", [f["name"]], "facility")
    for h in m4["accommodation"]:
        add(random.choice(["Tell me about {}", "{} rooms", "Is {} near campus?", "{}"]).format(h["property"]), "m4", [h["property"]], "hostel")
    for c in m4["clubs"]:
        add(random.choice(["Tell me about the {}", "How do I join the {}?", "{}", "Is there a {}?"]).format(c["name"]), "m4", [c["name"]], "club")
    for e in m4["events"]:
        add("When is the {}?".format(e["name"]), "m4", [e["name"]], "event")
    for c in m4["contacts"]:
        add("How do I contact the {}?".format(re.sub(r"\s*\([^)]*\)", "", c["name"])), "m4", [], "contact")
    for q in m4["faqs"]:
        add(re.sub(r"^\[[^\]]+\]\s*", "", q["question"]), "m4", [], "faq")
    for k in ["library", "gym", "hostel", "clubs", "events", "cafeteria", "parking", "wifi", "shuttle bus", "locker",
              "counselling", "security", "emergency", "visa", "international student support", "badminton court",
              "how do I get to the library", "where can I eat", "where to stay near Sungai Long", "ATM", "printing"]:
        add(k, "m4", [], "m4_keyword")
    return cases


def words(s):
    return [w for w in re.findall(r"[a-z0-9]+", s.lower().replace("&", " and "))
            if len(w) > 2 and w not in ("the", "and", "for", "honours", "hons", "with")]


def check(c):
    sid = "cov-" + uuid.uuid4().hex[:10]
    try:
        out = post("/webhooks/rest/webhook", {"sender": sid, "message": c["q"]})
        tracker = post("/conversations/%s/tracker" % sid)
    except Exception as e:
        return dict(c, ok=False, why="error " + str(e)[:80], reply="")
    reply = "\n".join(m.get("text", "") for m in out if m.get("text"))
    extra = " ".join(json.dumps(m.get("custom", {})) for m in out if m.get("custom")).lower()
    acts = {e["name"] for e in tracker["events"] if e["event"] == "action"}
    low = reply.lower()
    why = ""
    if not reply.strip():
        why = "no reply"
    elif any(b in low for b in BAD):
        why = "not understood / not found"
    elif not (acts & ((M3_ACTIONS if c["module"] == "m3" else M4_ACTIONS) | BOTH)):
        why = "answered by the wrong module"
    elif c["expect"] and not any(sum(x in low + " " + extra for x in words(e)) / max(1, len(words(e))) >= 0.7 for e in c["expect"]):
        why = "answer is about something else"
    return dict(c, ok=not why, why=why, reply=reply[:300])


def main():
    cases = build_cases()
    if "--quick" in sys.argv:
        cases = cases[::5]
    print("Asking %d questions ..." % len(cases))
    with ThreadPoolExecutor(6) as ex:
        res = list(ex.map(check, cases))
    by = defaultdict(lambda: [0, 0])
    for r in res:
        by[r["kind"]][0] += r["ok"]
        by[r["kind"]][1] += 1
    for k, (a, b) in sorted(by.items()):
        print("  %-15s %4d / %4d" % (k, a, b))
    fails = [r for r in res if not r["ok"]]
    print("PASS %d / %d" % (len(res) - len(fails), len(res)))
    for r in fails:
        print("FAIL | %s | %s | %s" % (r["q"], r["why"], r["reply"][:120].replace("\n", " ")))
    print(Counter(r["why"] for r in fails) if fails else "")
    json.dump(res, open("tests/coverage_result.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)


if __name__ == "__main__":
    main()
