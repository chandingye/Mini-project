"""The cost estimate as a conversation (moved here from Module 3's own chat page, which was removed).
Owner: Module 3. The rules and the numbers still come from Module 3: the programmes and scholarship rules are read
from its Flask API (GET /api/data) and the cost is worked out by its engine (POST /api/module3/estimate), so the
chat and the Estimate page on the Module 3 website always give the same answer.

How it works
  "Estimate my cost (for Accounting, I got 5A+ 3A in SPM ...)"  -> action_m3_estimate starts an estimate.
  The bot reads every message for the details it needs, keeps them in the slot m3_state (JSON), and asks for
  what is still missing, one question at a time, with buttons:
      programme (faculty first, then the programme) -> qualification (only those that can enter that programme)
      -> result (grades such as "5A+ 3A 1A-", the number of As, or a CGPA) -> how many As are A+ / A (only when
      it can change the scholarship) -> household income -> local / international
      -> UTAR family link (Study Grant), or "did you graduate from UTAR?" for a postgraduate programme.
  Then it shows the fee, the best scholarship, the grants, the total and the cost per year / per trimester.

  While an estimate is running, every answer action calls intercept() first, so an answer such as "5A+ 3A" or
  "RM 45k" stays with the estimate whatever intent Rasa gave it. A real question in the middle ("how much is
  Nursing?") is answered, and then the bot goes back to the question it was asking. "stop" ends the estimate,
  "start again" clears it. After the result, "what if I am international?" works out the cost again.

Buttons send /inform{"m3_pick": "<kind>:<value>"}, e.g. "programme:P001", "qual:SPM", "income:Up to RM50,000"."""
import json
import re
from typing import Any, Dict, List, Optional, Text

from rasa_sdk import Action, Tracker
from rasa_sdk.events import SlotSet
from rasa_sdk.executor import CollectingDispatcher
from rasa_sdk.types import DomainDict

from actions import m3

# Same rules as module3_engine.py / static/module3.js
QUALIFICATIONS = {
    "SPM": {"type": "count", "max": 10, "grades": ["A+", "A", "A-"], "countsAsA": ["A+", "A", "A-"], "topGrades": ["A+", "A"]},
    "STPM": {"type": "count", "max": 5, "grades": ["A", "A-"], "countsAsA": ["A"]},
    "A-Level": {"type": "count", "max": 4, "grades": ["A*", "A"], "countsAsA": ["A*", "A"]},
    "UEC": {"type": "count", "max": 10, "grades": ["A1", "A2"], "countsAsA": ["A1", "A2"]},
    "Foundation/Diploma": {"type": "cgpa", "max": 4},
    "Bachelor's degree": {"type": "none", "max": 0},
}
HINT = {
    "SPM": "0 to 10 subjects in total", "STPM": "0 to 5 subjects in total, only A counts as an A",
    "A-Level": "0 to 4 subjects in total", "UEC": "0 to 10 subjects in total", "Foundation/Diploma": "a number from 0.00 to 4.00",
}
ENTRY_LEVEL = {"SPM": "Foundation", "STPM": "Bachelor", "A-Level": "Bachelor", "UEC": "Bachelor", "Foundation/Diploma": "Bachelor",
               "Bachelor's degree": "Postgraduate"}
QUALS = ["SPM", "STPM", "A-Level", "UEC", "Foundation/Diploma", "Bachelor's degree"]
QUAL_LABEL = {"Foundation/Diploma": "Foundation / Diploma"}
GRADE_EXAMPLE = {"SPM": "5A+ 3A 1A-", "STPM": "2A 1A-", "A-Level": "1A* 2A", "UEC": "4A1 3A2"}
BANDS = ["Up to RM50,000", "RM50,001 to RM100,000", "Above RM100,000"]
# Words that do not tell programmes apart (same list as Module 3's chat page had)
GENERIC = {"tuition", "scholarship", "programme", "program", "bachelor", "honours", "about", "study", "much", "fees", "what", "how",
           "does", "cost", "price", "international", "student", "students", "malaysian", "foreign", "local", "estimate", "faculty",
           "undergraduate", "scholarships", "calculate", "total", "after", "income", "household", "grades", "result", "results",
           "qualification", "would", "could", "should", "there", "their", "where", "which", "please", "thanks", "graduate",
           "graduated", "alumni", "alumnus", "sibling", "siblings", "brother", "sister", "parent", "parents", "father", "mother"}
ABBREV = [(re.compile(r"\bcs\b"), "computer science"), (re.compile(r"\bcomp ?sci\b"), "computer science"),
          (re.compile(r"\bbba\b"), "business administration")]

STOP_WORDS = re.compile(r"^\W*(stop|cancel|quit|exit|never ?mind|forget it|stop the estimate|cancel the estimate)\W*$", re.I)
RESTART = re.compile(r"start over|restart|reset|start again|new estimate", re.I)
WHAT_IF = re.compile(r"\bwhat if\b|\bif i\b|\binstead\b|\bhow about\b|\bchange\b|\bactually\b", re.I)
OTHER_TOPICS = ("ask_fee", "ask_scholarships", "ask_financial_aid", "ask_facilities", "ask_student_life",
                "ask_help", "greet", "goodbye", "thanks", "bot_challenge")
QUESTION = re.compile(r"\?|^\W*(how|what|which|where|when|who|why|is|are|can|could|do|does|tell me|show me|list)\b", re.I)


# ------------------------------------------------------------------ state
def fresh() -> Dict[Text, Any]:
    return {"active": True, "done": False, "programme": None, "type": None, "qual": None, "result": None, "top": None,
            "gradeText": None, "grades": None, "income": None, "family": None, "alumni": None, "awaiting": None, "faculty": None}


def load_state(tracker: Tracker) -> Optional[Dict[Text, Any]]:
    raw = tracker.get_slot("m3_state")
    if not raw:
        return None
    try:
        s = json.loads(raw)
    except (TypeError, ValueError):
        return None
    return s if isinstance(s, dict) and s.get("active") else None


def save(state: Optional[Dict[Text, Any]]) -> List[Dict[Text, Any]]:
    # pending_intent goes back to "none" (the fee rule expects it, see data/rules.yml)
    return [SlotSet("m3_state", json.dumps(state) if state else None), SlotSet("pending_intent", "none")]


def get_pick(tracker: Tracker) -> Optional[Text]:
    """The value of a button of the estimate, e.g. "qual:SPM", or None for a typed message."""
    msg = tracker.latest_message or {}
    for e in msg.get("entities") or []:
        if e.get("entity") == "m3_pick" and e.get("value"):
            return str(e["value"])
    text = msg.get("text") or ""
    m = re.match(r"^/inform\s*(\{.*\})\s*$", text)
    if m:
        try:
            v = json.loads(m.group(1)).get("m3_pick")
            return str(v) if v else None
        except ValueError:
            return None
    return None


def pick_payload(value: Text) -> Text:
    return "/inform" + json.dumps({"m3_pick": value})


def button(title: Text, value: Text) -> Dict[Text, Text]:
    return {"title": title, "payload": pick_payload(value)}


# ------------------------------------------------------------------ data helpers
def programme_by_id(data, pid):
    return next((p for p in data["programmes"] if p["programmeId"] == pid), None) if pid else None


def level_label(level):
    return "Undergraduate" if level == "Bachelor" else level


def group_of(p):
    return level_label(p["level"]) + " - " + (p.get("category") or "Other")


def programme_label(p, lst):
    twins = [o for o in lst if o is not p and o["name"] == p["name"]]
    if not twins:
        return p["name"]
    campus = " / ".join(p.get("campus") or [])
    if any(" / ".join(o.get("campus") or []) != campus for o in twins):
        return "%s (%s)" % (p["name"], campus)
    return "%s (%s)" % (p["name"], p.get("category") or p["programmeId"])


def find_programmes(t: Text, data) -> List[Dict[Text, Any]]:
    """Programmes named in the (lower-case) text: a full name wins, otherwise the names with the most matching words."""
    for rx, full in ABBREV:
        t = rx.sub(full, t)
    progs = data["programmes"]
    exact = [p for p in progs if p["name"].lower() in t]
    if exact:
        longest = max(len(p["name"]) for p in exact)
        return [p for p in exact if len(p["name"]) == longest]
    words = [w for w in re.split(r"[^a-z]+", t) if len(w) >= 5 and w not in GENERIC]
    if not words:
        return []
    scored = [(sum(1 for w in words if w in p["name"].lower()), p) for p in progs]
    top = max(n for n, _ in scored)
    return [] if top == 0 else [p for n, p in scored if n == top]


def top_rule_min(qual, data):
    """Smallest number of A+ / A an "A+ and A only" rule of this qualification asks for (None when it has none)."""
    mins = [r["minValue"] for r in data["scholarships"]
            if r.get("qualification") == qual and "A+ and A only" in (r.get("metric") or "") and r.get("minValue") is not None]
    return min(mins) if mins else None


def grade_summary(qual, given):
    rule = QUALIFICATIONS.get(qual)
    if not rule or rule["type"] != "count":
        return {"ok": False, "error": "Grades can only be given for SPM, STPM, A-Level or UEC."}
    clean = {}
    for g, n in given.items():
        if g not in rule["grades"]:
            return {"ok": False, "error": "For %s the grades are %s, not %s." % (qual, ", ".join(rule["grades"]), g)}
        clean[g] = clean.get(g, 0) + int(n)
    total = sum(clean.values())
    counted = sum(clean.get(g, 0) for g in rule["countsAsA"])
    top = sum(clean.get(g, 0) for g in rule.get("topGrades", []))
    if total > rule["max"]:
        return {"ok": False, "error": "That is %d subjects in total, but %s allows at most %d." % (total, qual, rule["max"])}
    parts = ["%d %s" % (clean[g], g) for g in rule["grades"] if clean.get(g)]
    text = (", ".join(parts) if parts else "No A grades") + (
        " (%d counted as A%s)" % (counted, "" if counted == 1 else "s") if counted != total else "")
    return {"ok": True, "grades": {g: clean.get(g, 0) for g in rule["grades"]}, "counted": counted,
            "top": top if "topGrades" in rule else None, "text": text}


def entry_problem(p, qual):
    if not p or qual not in ENTRY_LEVEL:
        return None
    need = ENTRY_LEVEL[qual]
    if p["level"] == need:
        return None
    if p["level"] == "Postgraduate":
        return "A postgraduate programme needs a Bachelor's degree."
    if need == "Postgraduate":
        return "A Bachelor's degree leads to postgraduate study (Postgraduate Diploma, Master's or PhD), so please choose a postgraduate programme."
    if need == "Foundation":
        return "SPM cannot go straight into a degree. With SPM you can apply for a Foundation programme first."
    return "A %s holder is placed in a Bachelor programme, not a %s programme." % (qual, p["level"])


def to_number(text):
    try:
        return float(str(text).replace(",", ""))
    except ValueError:
        return None


def band_of(v):
    return BANDS[0] if v <= 50000 else (BANDS[1] if v <= 100000 else BANDS[2])


# ------------------------------------------------------------------ reading a message (same as Module 3's chat page)
GRADE_RE = re.compile(r"(?<![\d.,])(\d{1,2})\s*(a\+|a\*|a-|a1|a2|a)(?:'s|s)?(?![\w+*-])")


def parse(text: Text, awaiting, s, data) -> Dict[Text, Any]:
    t = text.lower()
    out: Dict[Text, Any] = {}
    ps = find_programmes(t, data)

    if re.search(r"international|foreign|overseas", t):
        out["type"] = "International"
    elif re.search(r"\blocal\b|malaysian|citizen", t):
        out["type"] = "Local"

    if re.search(r"\bspm\b", t):
        out["qual"] = "SPM"
    elif "stpm" in t:
        out["qual"] = "STPM"
    elif re.search(r"a-level|alevel|a level", t):
        out["qual"] = "A-Level"
    elif re.search(r"\buec\b", t):
        out["qual"] = "UEC"
    elif re.search(r"bachelor'?s degree|\b(a|my|first) degree\b|degree holder|postgrad|\bmaster'?s?\b|\bphd\b|doctorate", t):
        out["qual"] = "Bachelor's degree"
    elif re.search(r"cgpa|diploma|(finished|completed|graduated|have|got|done)\s+(my\s+)?foundation", t):
        out["qual"] = "Foundation/Diploma"
    qual = out.get("qual") or s.get("qual")

    # "Computer Science" is a degree, a Master's and a PhD: keep only the level this qualification can enter
    if len(ps) > 1 and qual in ENTRY_LEVEL:
        fitting = [p for p in ps if p["level"] == ENTRY_LEVEL[qual]]
        ps = fitting or ps
    elif len(ps) > 1 and not qual and not re.search(r"\bmaster|\bmsc\b|\bmba\b|\bphd\b|doctor|postgrad|foundation|diploma", t):
        # "Computer Science" with no qualification yet: the Bachelor's degree, when there is exactly one
        bachelors = [p for p in ps if p["level"] == "Bachelor"]
        ps = bachelors if len(bachelors) == 1 else ps
    if len(ps) == 1:
        out["programme"] = ps[0]["programmeId"]
    elif 1 < len(ps) < len(data["programmes"]):
        out["ambiguous"] = [p["programmeId"] for p in ps]

    # Result by grade, e.g. "5A+ 3A 1A-", "2 A* and 1 A", "4 A1 3 A2"
    hits = [(int(n), g.upper()) for n, g in GRADE_RE.findall(t)]
    if awaiting == "top" and len(hits) <= 1 and "qual" not in out:
        hits = []   # "7 A+" in answer to "how many are A+ or A?" is that answer
    detailed = any(g != "A" for _, g in hits)
    if not qual and detailed:   # a grade only one qualification has tells which one it is
        gs_ = {g for _, g in hits}
        if "A+" in gs_:
            qual = out["qual"] = "SPM"
        elif "A*" in gs_:
            qual = out["qual"] = "A-Level"
        elif "A1" in gs_ or "A2" in gs_:
            qual = out["qual"] = "UEC"
    if hits and qual != "Foundation/Diploma":
        if detailed and qual in QUALIFICATIONS and QUALIFICATIONS[qual].get("grades"):
            given: Dict[Text, int] = {}
            for n, g in hits:
                given[g] = given.get(g, 0) + n
            gs = grade_summary(qual, given)
            if gs["ok"]:
                out.update(result=gs["counted"], top=gs["top"], gradeText=gs["text"], grades=gs["grades"])
            else:
                out["gradeError"] = gs["error"]
        else:   # "8 As" without a breakdown: the number of As is known, the number of A+ / A is not
            out.update(result=sum(n for n, _ in hits), top=None, gradeText=None, grades=None)
    else:
        m = re.search(r"(\d{1,2})\s*straight", t)
        if m and qual != "Foundation/Diploma":
            out.update(result=int(m.group(1)), top=None, gradeText=None, grades=None)
    # Answer to "How many of your As are A+ or A?"
    if awaiting == "top" and "top" not in out:
        m = re.match(r"^\s*(\d{1,2})\s*$", t) or re.search(r"(\d{1,2})\s*(?:of them|are|a\+|a\b)", t)
        if m:
            out["top"] = int(m.group(1))
        elif re.search(r"\b(all|every)\b", t):
            out["top"] = s.get("result")
        elif re.search(r"\b(none|no)\b", t):
            out["top"] = 0
    m = re.search(r"cgpa[^\d]{0,12}(\d(?:\.\d{1,2})?)", t) or re.search(r"(\d(?:\.\d{1,2})?)\s*cgpa", t)
    if m:
        out["result"] = float(m.group(1))
    if "result" not in out and qual == "Foundation/Diploma":
        m = re.search(r"\b([0-4]\.\d{1,2})\b", t)
        if m:
            out["result"] = float(m.group(1))
    if "result" not in out and awaiting == "result":
        m = re.match(r"^\s*(\d+(?:\.\d+)?)\s*$", t)
        if m:
            out.update(result=float(m.group(1)), top=None, gradeText=None, grades=None)

    # Household income
    m = re.search(r"(?:rm|income|earn|salary)[^\d]{0,12}([\d,]+(?:\.\d+)?)\s*(k\b)?", t)
    if not m and awaiting == "income":
        m = re.match(r"^\s*(?:rm\s*)?([\d,]+(?:\.\d+)?)\s*(k\b)?\s*$", t)
    if m:
        v = to_number(m.group(1))
        if v is not None:
            v *= 1000 if m.group(2) else 1
            if v >= 1000:
                out["income"] = band_of(v)
    for b in BANDS:
        if b.lower() in t:
            out["income"] = b

    # UTAR graduate themselves (postgraduate alumni rebate), or a UTAR family link (Study Grant)
    family_words = re.search(r"sibling|brother|sister|mother|father|mom|dad|parent", t)
    if not family_words and "utar" in t and re.search(r"graduat|alumn", t):
        out["alumni"] = not re.search(r"\b(not|never|didn't|did not|haven't|have not)\b[^.,;]{0,25}(graduat|alumn|utar)", t)
    elif re.search(r"sibling|brother|sister|alumn|mother|father|mom|dad|parent", t) and "utar" in t:
        out["family"] = not re.search(r"\b(no|not|without|don't|dont|do not|none)\b[^.,;]{0,25}"
                                      r"(sibling|brother|sister|alumn|mother|father|mom|dad|parent)", t)
    if awaiting in ("family", "alumni"):
        if re.match(r"^\s*(yes|yeah|yep|y|ya|yup)\b", t):
            out[awaiting] = True
        elif re.match(r"^\s*(no|nope|n|nah)\b", t):
            out[awaiting] = False
    return out


# ------------------------------------------------------------------ what to ask next
def is_postgrad(s, data):
    p = programme_by_id(data, s.get("programme"))
    return bool((p and p["level"] == "Postgraduate") or s.get("qual") == "Bachelor's degree")


def needs_top(s, data):
    rule = QUALIFICATIONS.get(s.get("qual")) or {}
    mn = top_rule_min(s.get("qual"), data)
    return bool(rule.get("topGrades") and s.get("top") is None and s.get("result") is not None and mn is not None and s["result"] >= mn)


def next_missing(s, data):
    pg = is_postgrad(s, data)
    if s.get("programme") is None:
        return "programme"
    if s.get("qual") is None:
        return "qual"
    if not pg:
        if s.get("result") is None:
            return "result"
        if needs_top(s, data):
            return "top"
        if s.get("income") is None:
            return "income"
    if s.get("type") is None:
        return "type"
    if pg:
        return "alumni" if s.get("alumni") is None else None
    return "family" if s.get("family") is None else None


def check(s, data):
    """Stop details that do not fit together. Returns the message, or None."""
    p = programme_by_id(data, s.get("programme"))
    msg = entry_problem(p, s.get("qual")) if p and s.get("qual") else None
    if msg:
        s["programme"] = None
        s["faculty"] = None
        return msg
    rule = QUALIFICATIONS.get(s.get("qual"))
    if rule and rule["type"] == "none":
        s.update(result=None, top=None, gradeText=None, grades=None)
    if rule and s.get("result") is not None:
        r = s["result"]
        if r < 0 or r > rule["max"] or (rule["type"] == "count" and not float(r).is_integer()):
            s.update(result=None, top=None, gradeText=None, grades=None)
            return "That result does not fit %s (%s)." % (s["qual"], HINT.get(s["qual"], ""))
    if s.get("top") is not None and not (rule or {}).get("topGrades"):
        s.update(top=None, gradeText=None)
    if s.get("top") is not None and s.get("result") is not None and (s["top"] < 0 or s["top"] > s["result"]):
        s["top"] = None
        return "That is more than your %d As." % s["result"]
    return None


def question_for(key, s, data):
    """(text, buttons) for the detail the bot asks about next."""
    if key == "programme":
        need = ENTRY_LEVEL.get(s.get("qual"))
        lst = [p for p in data["programmes"] if not need or p["level"] == need]
        groups: List[Text] = []
        for p in lst:
            if group_of(p) not in groups:
                groups.append(group_of(p))
        if s.get("faculty") not in groups:
            s["faculty"] = None
        if not s.get("faculty") and len(groups) > 1:
            return ("Which programme would you like? Choose the faculty first, or type the programme name.",
                    [button("%s (%d)" % (g, sum(1 for p in lst if group_of(p) == g)), "faculty:" + g) for g in groups])
        in_fac = [p for p in lst if not s.get("faculty") or group_of(p) == s["faculty"]]
        btns = [button(programme_label(p, in_fac), "programme:" + p["programmeId"]) for p in in_fac]
        if len(groups) > 1:
            btns.append(button("« Other faculties", "faculty:"))
        return ("Which programme are you interested in?" + (" (%s)" % s["faculty"] if s.get("faculty") else ""), btns)
    if key == "qual":
        p = programme_by_id(data, s.get("programme"))
        quals = [q for q in QUALS if not p or ENTRY_LEVEL[q] == p["level"]]
        return ("What is your qualification?", [button(QUAL_LABEL.get(q, q), "qual:" + q) for q in quals])
    if key == "result":
        q = s["qual"]
        rule = QUALIFICATIONS[q]
        if rule["type"] == "cgpa":
            return ("What is your CGPA? (%s)" % HINT[q], [])
        only = "" if len(rule["countsAsA"]) == len(rule["grades"]) else "; only %s counts as an A" % ", ".join(rule["countsAsA"])
        return ("What were your %s grades? For example: %s (grades %s%s). You can also just type the number of As."
                % (q, GRADE_EXAMPLE[q], ", ".join(rule["grades"]), only), [])
    if key == "top":
        n, need = int(s["result"]), top_rule_min(s["qual"], data)
        btns = [button("All %d are A+ or A" % n, "top:%d" % n)]
        for k in range(n - 1, max(0, need - 1) - 1, -1):
            btns.append(button("%d%s are A+ or A" % (k, " or fewer" if k == need - 1 and k > 0 else ""), "top:%d" % k))
        return ("How many of your %d As are A+ or A (not A-)? UTAR's 100%% Top Achievers scholarship needs %d A+ or A." % (n, need), btns)
    if key == "income":
        return ("What is your household income per year? Choose a band or type an amount such as RM 45000.",
                [button(b, "income:" + b) for b in BANDS])
    if key == "type":
        return ("Are you a Malaysian (local) or an international student?",
                [button("Malaysian (local)", "type:Local"), button("International", "type:International")])
    if key == "alumni":
        cit = "International" if s.get("type") == "International" else "Malaysian"
        r = next((r for r in data["scholarships"] if r.get("qualification") == "UTAR alumni" and r.get("awardType") == "fixed_rm"
                  and r.get("citizenship") == cit), None)
        return ("Did you graduate from UTAR?" + (" (UTAR graduates get %s off: %s.)" % (m3.money(r["awardValue"], 0), r["name"]) if r else ""),
                [button("Yes", "alumni:yes"), button("No", "alumni:no")])
    return ("Is a sibling of yours at UTAR or a UTAR alumnus, or is a parent a UTAR alumnus? (This gives the %s of RM1,000.)"
            % ("Fee Rebate for Sibling / Parent Alumni" if s.get("type") == "International" else "Study Grant"),
            [button("Yes", "family:yes"), button("No", "family:no")])


def ask(dispatcher, s, data, key, before=""):
    s["awaiting"] = key
    text, btns = question_for(key, s, data)
    dispatcher.utter_message(text=(before + " " + text).strip(), buttons=btns or None)


# ------------------------------------------------------------------ the result
def request_body(s, data):
    body = {"programme": s["programme"], "studentType": s["type"], "qualification": s["qual"]}
    rule = QUALIFICATIONS.get(s["qual"]) or {}
    if rule.get("type") == "count":
        if s.get("grades"):
            body["grades"] = s["grades"]
        elif s.get("top") is not None and rule.get("topGrades"):   # "8 As, 7 of them A+ or A"
            body["grades"] = {"A": int(s["top"]), "A-": int(s["result"]) - int(s["top"])}
        else:
            body["result"] = int(s["result"])
    elif rule.get("type") == "cgpa":
        body["result"] = s["result"]
    if rule.get("type") != "none" and not is_postgrad(s, data):
        body["income"] = s["income"]
        body["familyLink"] = bool(s.get("family"))
    else:
        body["utarAlumni"] = bool(s.get("alumni"))
    return body


def short(name):
    return re.sub(r" \d+%$", "", name)   # "... Top Achievers (Undergraduate) 100%" -> the percent is shown after it


def show_result(dispatcher, s, data):
    body = request_body(s, data)
    reply = m3.estimate(body)
    again = [button("Try another programme", "again:programme"), button("Start again", "again:all")]
    if reply is None:
        dispatcher.utter_message(text="Sorry, I cannot reach the estimate service. Please check that Module 3's server (python app.py) is running.",
                                 buttons=again)
        return
    if not reply.get("ok"):
        dispatcher.utter_message(text="I could not work that out: " + " ".join(e["message"] for e in reply.get("errors", [])), buttons=again)
        return
    p = programme_by_id(data, s["programme"])
    cur = reply.get("currency") or "RM"
    num = lambda v: "%s %s" % (cur, "{:,.2f}".format(v))
    lines = ["**%s** (%s student)" % (reply["programme"]["name"], "Malaysian" if s["type"] == "Local" else "international")]
    if s.get("gradeText"):
        lines.append("Your %s grades: %s" % (s["qual"], s["gradeText"]))
    elif s.get("top") is not None:
        lines.append("Your %s result: %d As, %d of them A+ or A" % (s["qual"], s["result"], s["top"]))
    elif s.get("result") is not None:
        lines.append("Your %s result: %s" % (s["qual"], ("CGPA %.2f" % s["result"]) if s["qual"] == "Foundation/Diploma" else "%d As" % s["result"]))
    if reply.get("programmeFee") is None:
        lines.append("The %s fee of this programme is not in the data, so I cannot work out the cost." % ("international" if s["type"] == "International" else "local"))
        dispatcher.utter_message(text="\n".join(lines), buttons=again)
        return
    lines.append("- Programme fee: %s" % num(reply["programmeFee"]))
    best = reply.get("bestScholarship")
    if best:
        lines.append("- Best scholarship: %s (%s%%), worth %s" % (short(best["name"]), best["awardPercent"], num(reply["scholarshipValue"])))
    elif not is_postgrad(s, data):
        lines.append("- No scholarship rule in the data fits your results.")
    if reply.get("familyGrant"):
        lines.append("- %s: - %s" % (reply["familyGrant"]["name"], num(reply["familyGrant"]["value"])))
    if reply.get("alumniRebate"):
        lines.append("- %s: - %s" % (reply["alumniRebate"]["name"], num(reply["alumniRebate"]["value"])))
    lines.append("**Estimated total cost: %s**" % num(reply["totalCost"]))
    if reply.get("totalCostPerYear") is not None and reply.get("totalCostPerTrimester"):
        lines.append("That is about %s %s a year (%s year(s)), or about %s %s per long trimester." % (
            cur, "{:,.0f}".format(reply["totalCostPerYear"]), reply.get("durationYears"),
            cur, "{:,.0f}".format(reply["totalCostPerTrimester"]["long"])))
    ranked = reply.get("ranked") or []
    if len(ranked) > 1:
        lines.append("Other scholarships you qualify for: " + "; ".join(
            "%s (%s%%, score %.2f)" % (short(r["name"]), r["awardPercent"], r["score"]) for r in ranked[1:4]) + ".")
    others = reply.get("otherOptions") or []
    if others:
        lines.append("You may also get (not certain, not in the total): " + "; ".join(o["name"] for o in others[:4]) + ".")
    notes = reply.get("notes") or []
    lines.append(" ".join(notes) if notes else "This is an estimate.")
    lines.append("Ask \"what if I am international?\" (or another detail) to see the cost change.")
    dispatcher.utter_message(text="\n".join(lines), buttons=again)
    # The same estimate on Module 3's website, with the details filled in (a button, not opened by itself)
    from actions.module3 import open_page
    open_page(dispatcher, "estimate", "Open this estimate on the Module 3 website", auto=False,
              programme=s["programme"], type=s["type"] or "", qual=s["qual"] or "")


# ------------------------------------------------------------------ one step of the conversation
FIELDS = ["programme", "type", "qual", "result", "top", "gradeText", "grades", "income", "family", "alumni"]


def apply_pick(s, pick, data) -> Optional[Text]:
    """Put a button's value into the state. Returns "faculty" / "again" for buttons that only move around."""
    kind, _, value = pick.partition(":")
    if kind == "faculty":
        s["faculty"] = value or None
        return "faculty"
    if kind == "programme" and programme_by_id(data, value):
        s["programme"] = value
    elif kind == "qual" and value in QUALIFICATIONS:
        s["qual"] = value
    elif kind == "top" and value.isdigit():
        s["top"] = int(value)
        s["gradeText"] = None
    elif kind == "income" and value in BANDS:
        s["income"] = value
    elif kind == "type" and value in ("Local", "International"):
        s["type"] = value
    elif kind in ("family", "alumni"):
        s[kind] = value == "yes"
    return None


def step(dispatcher, s, data, text, pick=None, first=False):
    """Read one message (or button) into the state, then ask the next question or show the result. Returns the state
    to keep, or None when the estimate is over."""
    found: Dict[Text, Any] = {}
    if pick:
        kind, _, value = pick.partition(":")
        if kind == "start":   # "Estimate my cost for this programme" under a fee answer: programme[:student type]
            pid, _, stype = value.partition(":")
            s = fresh()
            s["programme"] = pid if programme_by_id(data, pid) else None
            s["type"] = stype if stype in ("Local", "International") else None
            first = True
            pick = None
        elif kind == "again":
            if value == "all":
                s = fresh()
            else:
                s.update(programme=None, faculty=None, done=False)
            ask(dispatcher, s, data, next_missing(s, data), "OK, let us start again." if value == "all" else "OK, another programme.")
            return s
        if pick and apply_pick(s, pick, data) == "faculty":
            s["done"] = False
            ask(dispatcher, s, data, "programme")
            return s
    else:
        found = parse(text, s.get("awaiting"), s, data)
        for k in FIELDS:
            if k in found:
                s[k] = found[k]
        if "top" in found and "gradeText" not in found:
            s["gradeText"] = None
    s["done"] = False
    if found.get("ambiguous"):
        progs = [programme_by_id(data, pid) for pid in found["ambiguous"]]
        s["awaiting"] = "programme"
        dispatcher.utter_message(text="More than one programme fits. Which one do you mean?",
                                 buttons=[button(programme_label(p, progs), "programme:" + p["programmeId"]) for p in progs[:20]])
        return s
    if found.get("gradeError"):
        ask(dispatcher, s, data, "result", found["gradeError"])
        return s
    problem = check(s, data)
    missing = next_missing(s, data)
    if problem:
        ask(dispatcher, s, data, missing, problem)
        return s
    if missing:
        known = []
        if first:
            p = programme_by_id(data, s.get("programme"))
            if p:
                known.append(p["name"])
            if s.get("qual"):
                known.append(s["qual"])
            if s.get("type"):
                known.append("Malaysian student" if s["type"] == "Local" else "international student")
        ask(dispatcher, s, data, missing, ("Sure, let us work out your total cost%s. I need a few details."
                                           % (" (" + ", ".join(known) + ")" if known else "")) if first else "")
        return s
    s["awaiting"] = None
    s["done"] = True
    show_result(dispatcher, s, data)
    return s


def changed_fields(found, s):
    return [k for k in FIELDS if k in found and found[k] != s.get(k)]


def intercept(action, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict):
    """Called first by every answer action. Returns events when the message belongs to the running estimate,
    or None to let the action answer as usual."""
    if getattr(action, "_no_intercept", False):
        return None
    pick = get_pick(tracker)
    s = load_state(tracker)
    if not pick and not s:
        return None
    data = m3.load_data()
    if not data:
        return None
    text = (tracker.latest_message or {}).get("text", "") or ""
    if pick:
        return save(step(dispatcher, s or fresh(), data, text, pick))
    if STOP_WORDS.search(text):
        dispatcher.utter_message(text="OK, I stopped the cost estimate. What else would you like to know?")
        return save(None)
    if RESTART.search(text):
        s = fresh()
        ask(dispatcher, s, data, "programme", "OK, let us start again.")
        return save(s)
    found = parse(text, s.get("awaiting"), s, data)
    changes = changed_fields(found, s)
    if s.get("done"):
        # after the result, "what if I am international?" changes a detail and works the cost out again
        if changes and WHAT_IF.search(text):
            return save(step(dispatcher, s, data, text))
        return None   # any other message is a new question
    useful = changes or found.get("ambiguous") or found.get("gradeError")
    intent = ((tracker.latest_message or {}).get("intent") or {}).get("name", "")
    answers_it = s.get("awaiting") in changes or (s.get("awaiting") == "programme" and found.get("ambiguous")) or \
        (s.get("awaiting") == "result" and found.get("gradeError"))
    # a question that does not answer what the bot asked: "how much is Nursing?", "I need financial help, I am B40"
    side_question = (QUESTION.search(text) or intent in OTHER_TOPICS) and not WHAT_IF.search(text) and not answers_it
    if useful and not side_question:
        return save(step(dispatcher, s, data, text))
    if side_question or intent in OTHER_TOPICS:
        # a question in the middle of the estimate: answer it, then go back to the estimate
        events: List[Dict[Text, Any]] = []
        if not isinstance(action, ActionM3Estimate):
            action._no_intercept = True
            try:
                events = action.run(dispatcher, tracker, domain) or []
            finally:
                action._no_intercept = False
        ask(dispatcher, s, data, s.get("awaiting") or next_missing(s, data) or "programme", "Back to your estimate:")
        return list(events) + save(s)
    ask(dispatcher, s, data, s.get("awaiting") or next_missing(s, data) or "programme", "Sorry, I did not get that.")
    return save(s)


def remembered(tracker: Tracker, data) -> Dict[Text, Any]:
    """A new estimate starts from what the conversation already knows: the programme of the last fee question
    ("How much is Computer Science?" ... "estimate my cost") and the student type, if they were given."""
    s = fresh()
    slot = tracker.get_slot("programme")
    if slot:
        p = programme_by_id(data, str(slot))
        if not p:
            found = find_programmes(str(slot).lower(), data)
            p = found[0] if len(found) == 1 else None
        if p:
            s["programme"] = p["programmeId"]
    st = m3.norm_student_type(tracker.get_slot("student_type") or "") if tracker.get_slot("student_type") else None
    if st in ("Local", "International"):
        s["type"] = st
    return s


class ActionM3Estimate(Action):
    """"Estimate my cost ..." starts the estimate in the chat. Answers and buttons of a running estimate also come here."""

    def name(self) -> Text:
        return "action_m3_estimate"

    def run(self, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Dict[Text, Any]]:
        msg = tracker.latest_message or {}
        intent = (msg.get("intent") or {}).get("name", "")
        s = load_state(tracker)
        running = s and not s.get("done")
        if get_pick(tracker) or running or (s and intent != "ask_estimate"):
            events = intercept(self, dispatcher, tracker, domain)
            if events is not None:
                return events
        if intent in ("affirm", "deny") and not running:
            dispatcher.utter_message(text="OK! Ask me about fees, scholarships, financial aid or your total cost, or about campus life.")
            return []
        if intent == "inform" and not running:   # a detail with no estimate running: answer it like any other message
            from actions.fallback import ActionSmartFallback
            return ActionSmartFallback().run(dispatcher, tracker, domain)
        data = m3.load_data()
        if not data:
            dispatcher.utter_message(text="Sorry, I cannot reach the fee data right now. Please check that Module 3's server (python app.py) is running.")
            return []
        return save(step(dispatcher, remembered(tracker, data), data, msg.get("text", "") or "", first=True))
