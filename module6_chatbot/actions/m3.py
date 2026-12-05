"""Helpers for the chatbot: reads the Module 3 data and calls the Module 3 estimate of the Flask server.
Settings (environment variables, all optional):
  FLASK_URL          where app.py runs                      default http://127.0.0.1:5000
  MODULE3_DATA_FILE  path of static/data.js, used only when /api/data cannot be reached
  MODULE4_URL        endpoint of Module 4 (see README_RASA.txt)  default FLASK_URL + /api/module4/answer
"""
import json
import os
import re
import time
import urllib.error
import urllib.request

FLASK_URL = os.environ.get("FLASK_URL", "http://127.0.0.1:5000").rstrip("/")
DATA_FILE = os.environ.get("MODULE3_DATA_FILE", "")
_cache = {"time": 0, "data": None}


def _post_json(url, body, timeout=8):
    req = urllib.request.Request(url, data=json.dumps(body).encode("utf-8"), headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:   # 400 from the estimate carries the reasons as JSON
        try:
            return e.code, json.loads(e.read().decode("utf-8"))
        except Exception:
            return e.code, None


def load_data():
    """{'programmes': [...], 'scholarships': [...]} read fresh every 60 seconds, so admin changes show up."""
    if _cache["data"] is not None and time.time() - _cache["time"] < 60:
        return _cache["data"]
    data = None
    try:
        with urllib.request.urlopen(FLASK_URL + "/api/data", timeout=8) as r:
            data = json.loads(r.read().decode("utf-8")).get("module3")
    except Exception:
        data = None
    if not data and DATA_FILE and os.path.exists(DATA_FILE):
        text = open(DATA_FILE, encoding="utf-8").read()
        data = json.loads(text[text.index("{"):text.rindex("}") + 1])["module3"]
    if data:
        _cache["data"], _cache["time"] = data, time.time()
    return data


def estimate(body):
    """Module 3 estimate. Returns the JSON reply (ok true/false), or None when the server cannot be reached."""
    try:
        return _post_json(FLASK_URL + "/api/module3/estimate", body)[1]
    except Exception:
        return None


def module4_answer(question, intent):
    """Teammate's Module 4. Returns the reply text, or None when it is not connected yet."""
    url = os.environ.get("MODULE4_URL", FLASK_URL + "/api/module4/answer")
    try:
        status, js = _post_json(url, {"question": question, "intent": intent})
        if status == 200 and isinstance(js, dict) and js.get("reply"):
            return str(js["reply"])
    except Exception:
        pass
    return None


# ---------------------------------------------------------------- text helpers
def money(n, dp=2):
    return "RM {:,.{dp}f}".format(float(n), dp=dp)


def fmt_fee(n, currency="RM"):
    return currency + " {:,.0f}".format(float(n)) if float(n).is_integer() else currency + " {:,.2f}".format(float(n))


WORD_NUMBERS = {"zero": 0, "one": 1, "two": 2, "three": 3, "four": 4, "five": 5, "six": 6, "seven": 7, "eight": 8, "nine": 9, "ten": 10}


def parse_number(text):
    """First number in the text (digits or a word like 'two'), or None."""
    t = str(text).lower()
    m = re.search(r"\d+(?:\.\d+)?", t)
    if m:
        return float(m.group())
    for w, v in WORD_NUMBERS.items():
        if re.search(r"\b" + w + r"\b", t):
            return float(v)
    return None


def norm_student_type(text):
    t = str(text).lower()
    if re.search(r"intern|foreign|overseas|abroad|non[- ]?malaysian", t):
        return "International"
    if re.search(r"local|malaysian|domestic|citizen|warganegara", t):
        return "Local"
    return None


def norm_qualification(text):
    t = re.sub(r"[^a-z0-9/' ]", " ", str(text).lower())
    if re.search(r"\bspm\b|o[- ]?level", t):
        return "SPM"
    if re.search(r"\bstpm\b", t):
        return "STPM"
    if re.search(r"a[- ]?levels?\b|\balevel", t):
        return "A-Level"
    if re.search(r"\buec\b", t):
        return "UEC"
    if re.search(r"bachelor|degree|undergrad.*complet|postgrad", t):
        return "Bachelor's degree"
    if re.search(r"foundation|diploma|cgpa|matric", t):
        return "Foundation/Diploma"
    return None


def norm_income(text):
    """A band name from words or a number: '45000', 'RM 60,000', '45k', 'below 50k', 'above 100k'."""
    t = str(text).lower().replace(",", "")
    nums = []
    for m in re.finditer(r"(\d+(?:\.\d+)?)\s*(k)?", t):
        v = float(m.group(1)) * (1000 if m.group(2) else 1)
        nums.append(v)
    if re.search(r"up to|below|under|less than|not more", t) and nums:
        return "Up to RM50,000" if nums[0] <= 50000 else ("RM50,001 to RM100,000" if nums[0] <= 100000 else "Above RM100,000")
    if re.search(r"above|over|more than", t) and nums and nums[0] >= 100000:
        return "Above RM100,000"
    if re.search(r"between|to", t) and len(nums) >= 2 and nums[0] >= 50000:
        return "RM50,001 to RM100,000" if nums[0] < 100000 else "Above RM100,000"
    if nums:
        n = nums[0]
        return "Up to RM50,000" if n <= 50000 else ("RM50,001 to RM100,000" if n <= 100000 else "Above RM100,000")
    return None


STOP = {"bachelor", "of", "in", "honours", "hons", "with", "the", "a", "an", "degree", "programme", "program", "course",
        "for", "and", "to", "study", "studying", "mode", "fee", "fees", "tuition", "cost", "much", "is", "i", "want"}
EXTRA = {"cs": "computer science", "se": "software engineering", "bba": "business administration", "it": "information technology"}
LEVEL_ORDER = {
    "SPM": ["Foundation", "Bachelor", "Postgraduate"],
    "Bachelor's degree": ["Postgraduate", "Bachelor", "Foundation"],
    None: ["Bachelor", "Foundation", "Postgraduate"],
}


def tokens(text):
    t = re.sub(r"[^a-z0-9 ]", " ", str(text).lower())
    out = []
    for w in t.split():
        w = EXTRA.get(w, w)
        out.extend(w.split())
    return [w for w in out if w not in STOP]


def find_programmes(text, qualification=None, data=None, hint=""):
    """Programmes that match what the student typed, best first. Accepts a programme ID too.
    Returns (best, others): best is the programme dict or None; others are other close matches."""
    data = data or load_data()
    if not data or not str(text or "").strip():
        return None, []
    raw = str(text).strip()
    for p in data["programmes"]:
        if p["programmeId"].lower() == raw.lower() or p["name"].lower() == raw.lower():
            return p, []
    q = set(tokens(raw))
    if not q:
        return None, []
    order = LEVEL_ORDER.get(qualification, LEVEL_ORDER[None])
    h = str(hint or "").lower()
    if re.search(r"\bmaster|\bmsc\b|\bmba\b|\bphd\b|doctor|postgrad", h):
        order = LEVEL_ORDER["Bachelor's degree"]
    elif re.search(r"foundation", h):
        order = LEVEL_ORDER["SPM"]
    scored = []
    for p in data["programmes"]:
        t = set(tokens(p["name"]))
        if not t:
            continue
        cover = len(q & t) / len(q)
        if cover < 0.99:
            continue
        extra = len(t - q)
        level_rank = order.index(p["level"]) if p["level"] in order else 9
        scored.append((level_rank, extra, p["name"], p))
    scored.sort(key=lambda s: (s[0], s[1], s[2]))
    if not scored:
        return None, []
    best = scored[0][3]
    # other close matches of the same level only (a Bachelor search should not be buried under PhD titles)
    return best, [s[3] for s in scored[1:4] if s[3]["level"] == best["level"]]


def sst_tag(p):
    note = p.get("feeNote") or ""
    if re.search(r"INCLUDES 6% SST", note, re.I):
        return " (includes 6% SST)"
    if re.search(r"EXCLUDES 6% SST", note, re.I):
        return " (excludes 6% SST)"
    return ""
