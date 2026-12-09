"""Second opinion on where a question belongs, used by every answer action.

Rasa's intent is usually right, but a name it has never seen (a club, a hostel, a long programme title) can land in
the wrong place. Before answering, each action checks the words of the question itself:
  - Module 3 evidence: a programme named in full, a scholarship or grant named, or clear fee / scholarship / aid words
  - Module 4 evidence: Module 4 recognises a facility, hostel, club, event, contact or FAQ in the question
    (GET <module 4>/api/match?q=...)
and hands the question to the right module when the two disagree. action_smart_fallback uses the same checks when
Rasa is not sure at all, so a question about anything in either module still gets an answer.
"""
import json
import re
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Optional, Text, Tuple

from actions import m3

FEE_WORDS = re.compile(r"\b(fees?|tuition|costs?|price|how much|intakes?|duration)\b", re.I)
SCH_WORDS = re.compile(r"\bscholarships?\b", re.I)
AID_WORDS = re.compile(r"\b(financial aid|study grant|grants?|loans?|ptptn|rebates?|bursar(?:y|ies)|afford|"
                       r"financial (?:help|support|assistance)|sibling discount)\b", re.I)
EST_WORDS = re.compile(r"\b(estimate|calculate|work out)\b.*\b(cost|fees?|pay)\b|\bcost estimat|\bestimate my\b", re.I)
HONOURS = re.compile(r"\(\s*hon(?:ou)?rs\s*\)|\bwith\s+hon(?:ou)?rs\b|\bhon(?:ou)?rs\b", re.I)
QUESTION_WORDS = {"what", "whats", "how", "much", "does", "tell", "me", "about", "give", "show", "please", "fee", "fees",
                  "tuition", "cost", "costs", "price", "of", "the", "is", "are", "for", "a", "an", "can", "you", "i",
                  "want", "know", "intake", "intakes", "duration", "pay", "programme", "program", "course"}
SCH_GENERIC = {"utar", "scholarship", "scholarships", "for", "the", "of", "and", "fund", "a", "an"}
# "thanks, and ...", "hello, ...", "ok so ..." in front of a real question (removed before asking a module)
LEAD_IN = re.compile(r"^\W*(?:(?:hi|hello|hey|thanks?(?: you)?|thank you|ok(?:ay)?|cool|great|nice|alright|so|and|also|then|"
                     r"(?:a )?quick question|(?:may|can) i ask|i have a question|question)\b[\s,.:!?-]*)+", re.I)
FALLBACK_REPLY = re.compile(r"^(I’m not completely sure|I'm not completely sure|I could not find|I cannot verify|"
                            r"Price and fee information belongs to Module 3)", re.I)


# Short forms of the two campuses: "sg long", "sgl", "SL campus", "sungailong" -> "Sungai Long"
SUNGAI_LONG = re.compile(r"\b(?:bandar\s+)?(?:sungai|sg\.?|sgai)\s*long\b|\bsungailong\b|\bsgl\b|\bSL(?=\s+campus\b)", re.I)
KAMPAR = re.compile(r"\bkampar\b|\bkpr\b", re.I)


def campus_norm(text: Text) -> Text:
    """The question with the campus short forms written out, so every module understands it."""
    return SUNGAI_LONG.sub("Sungai Long", str(text or ""))


def campus_of(text: Text) -> Optional[Text]:
    """"Sungai Long", "Kampar", "both" or None, from the words of the question."""
    sl, kp = bool(SUNGAI_LONG.search(text or "")), bool(KAMPAR.search(text or ""))
    if sl and kp or re.search(r"\b(both|all)\s+campus(es)?\b", text or "", re.I):
        return "both"
    return "Sungai Long" if sl else "Kampar" if kp else None


def words(text: Text) -> List[Text]:
    return [w for w in re.findall(r"[a-z0-9]+", str(text).lower().replace("&", " and "))]


# ------------------------------------------------------------------ Module 3 evidence
def question_words(text: Text) -> set:
    return set(w for w in m3.tokens(HONOURS.sub(" ", text)) if w not in QUESTION_WORDS)


def programme_words(p: Dict[Text, Any]) -> set:
    return set(m3.tokens(HONOURS.sub(" ", p["name"])))


def best_programme(text: Text, data) -> Tuple[Optional[Dict[Text, Any]], float, int]:
    """The programme whose name best fits the question: (programme, cover, words in common).
    cover 1.0 means every word of the programme's name is in the question ("with Honours" etc. ignored).
    Words of the question that the name lacks count against it, so "Business Administration (Corporate
    Management)" picks the Corporate Management programme, not the plain one."""
    if not data:
        return None, 0.0, 0
    q = question_words(text)
    if not q:
        return None, 0.0, 0
    best, best_key = None, None
    for p in data["programmes"]:
        t = programme_words(p)
        if not t:
            continue
        inter = len(q & t)
        if not inter:
            continue
        key = (inter - 0.5 * len(t - q) - 0.5 * len(q - t), inter / len(t), p["level"] == "Bachelor")
        if best_key is None or key > best_key:
            best, best_key = p, key
    if not best:
        return None, 0.0, 0
    return best, len(q & programme_words(best)) / len(programme_words(best)), len(q & programme_words(best))


def matching_programmes(text: Text, data, exclude=None) -> List[Dict[Text, Any]]:
    """Other programmes whose names contain every word of the question (e.g. all the "Philosophy" programmes)."""
    q = question_words(text)
    if not q or not data:
        return []
    out = [p for p in data["programmes"] if q <= programme_words(p) and p is not exclude]
    return sorted(out, key=lambda p: (len(programme_words(p) - q), p["name"]))


def strong_programme(text: Text, data) -> Optional[Dict[Text, Any]]:
    """A programme the question clearly names: its whole name, or most of it together with fee words."""
    p, cover, inter = best_programme(text, data)
    if not p:
        return None
    n = len(programme_words(p))
    qn = len(question_words(text)) or 1
    if cover == 1.0 and (n >= 2 or FEE_WORDS.search(text)):
        return p
    if inter >= 2 and inter / qn == 1.0 and cover >= 0.6:   # every word asked is in this name
        return p
    if cover >= 0.75 and inter >= 2 and FEE_WORDS.search(text):
        return p
    return None


def named_scholarships(text: Text, data) -> List[Dict[Text, Any]]:
    """Scholarship / aid rules the question names (all rules sharing the best name, e.g. one per qualification)."""
    if not data:
        return []
    q = set(words(text)) - SCH_GENERIC
    scored = []
    single_ok = bool(SCH_WORDS.search(text))   # "UTAR Care Scholarships": one distinctive word is enough with "scholarship"
    for r in data["scholarships"]:
        t = set(words(r["name"])) - SCH_GENERIC
        if not t or (len(t) < 2 and not single_ok):
            continue
        inter = len(q & t)
        cover = inter / len(t)
        if cover >= 0.8:
            scored.append((cover, inter, -len(t - q), r))
    if not scored:
        return []
    scored.sort(key=lambda s: (s[0], s[1], s[2]), reverse=True)
    top = scored[0]
    return [s[3] for s in scored if s[3]["name"] == top[3]["name"]]


def module3_topic(text: Text, data=None) -> Optional[Text]:
    """'estimate' / 'scholarship' / 'aid' / 'fee' when the words clearly belong to Module 3, else None."""
    data = data if data is not None else m3.load_data()
    if EST_WORDS.search(text):
        return "estimate"
    named = named_scholarships(text, data)
    if named:
        return "aid" if re.search(r"grant|rebate|bursary|assist", named[0]["name"], re.I) else "scholarship"
    if SCH_WORDS.search(text):
        return "scholarship"
    if AID_WORDS.search(text):
        return "aid"
    if strong_programme(text, data):
        return "fee"
    if FEE_WORDS.search(text) and best_programme(text, data)[2] >= 1:
        return "fee"
    return None


# ------------------------------------------------------------------ Module 4 evidence
def module4_match(text: Text) -> Optional[Dict[Text, Any]]:
    """What Module 4 recognises in the question: {"kind": "facility"|"accommodation"|"club"|"event"|"contact"|"faq", ...}."""
    from actions.modules import load_modules, module_url
    cfg = load_modules().get("module4", {})
    url = module_url("module4", cfg)
    if not url or not text.strip():
        return None
    base = url.split("/api/")[0]
    try:
        with urllib.request.urlopen(base + "/api/match?q=" + urllib.parse.quote(campus_norm(text)), timeout=3) as r:
            js = json.loads(r.read().decode("utf-8"))
    except Exception:
        return None
    return js if isinstance(js, dict) and js.get("kind") else None


# ------------------------------------------------------------------ handing a question to another action
def handler(topic: Text):
    """The action object that answers a topic."""
    from actions import estimate_chat, module3, modules
    return {
        "fee": module3.ActionProgrammeFee,
        "scholarship": module3.ActionListScholarships,
        "aid": module3.ActionFinancialAid,
        "estimate": estimate_chat.ActionM3Estimate,   # the cost estimate runs in the chat
        "module4": getattr(modules, "ActionModule4Answer", None),
    }[topic]()


def better_topic(text: Text, current: Text) -> Optional[Text]:
    """The topic that should answer instead of `current`, or None to keep it.
    Module 4 wins when it recognises something by name and Module 3 has no clear claim on the question."""
    data = m3.load_data()
    m3_topic = module3_topic(text, data)
    m3_clear = m3_topic in ("estimate", "scholarship", "aid") or strong_programme(text, data) is not None
    if current != "module4":
        if not m3_clear and module4_match(text):
            return "module4"
        if m3_topic and m3_topic != current:
            return m3_topic
        return None
    # current is Module 4: only a clear Module 3 question that Module 4 does not recognise moves. A programme name
    # alone is not enough ("I am interested in computer science clubs" is a club question): it needs fee words.
    if m3_topic in ("estimate", "scholarship", "aid") or (m3_topic == "fee" and FEE_WORDS.search(text)):
        if not module4_match(text):
            return m3_topic
    return None


def is_fallback_reply(text: Text) -> bool:
    return bool(FALLBACK_REPLY.search(str(text or "").strip()))


def reroute(action, current: Text, dispatcher, tracker, domain):
    """Called at the start of an answer action. Returns the events of the better action when the question belongs
    elsewhere, or None to let the action answer. Button payloads, the answer to "which programme?" and questions
    already handed over are left alone."""
    if getattr(action, "_no_reroute", False):
        return None
    text = (tracker.latest_message or {}).get("text", "") or ""
    if not text.strip() or text.startswith("/") or tracker.get_slot("pending_intent") == "fee":
        return None
    target = better_topic(text, current)
    if not target or target == current:
        return None
    other = handler(target)
    if other is None:
        return None
    other._no_reroute = True
    return other.run(dispatcher, tracker, domain)
