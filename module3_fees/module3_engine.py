"""Module 3: Tuition Fees & Scholarship Information - the calculation engine (Python copy of static/module3.js).

The server uses it for POST /api/module3/estimate, so the team's chatbot can get an estimate without
loading any page code. Both copies follow the same rules and give the same numbers (checked by test_module3.py).

Classes (as in the class diagram, Figure 4):
    DataRepository      loads the programme and scholarship data
    StudentProfile      holds the student's input and checks it
    ScholarshipMatcher  filters, scores and ranks the scholarship rules   (innovation)
    CostEstimator       works out the scholarship value and total cost     (innovation)

Use:
    from module3_engine import estimate
    reply = estimate(shared_data, {"programme": "P001", "studentType": "Local", "qualification": "STPM",
                                   "result": 2, "income": "Up to RM50,000", "familyLink": False})
    Grades can be given instead of a count, so A+ / A / A- are told apart:
    estimate(shared_data, {..., "qualification": "SPM", "grades": {"A+": 5, "A": 3, "A-": 1}})
"""
import math
import re

# ---- Settings (assumptions for the prototype) ----
# For "count", the student can give the number of subjects at each A grade ("grades"):
#   countsAsA  the grades counted as an "A" by the scholarship rules
#   topGrades  the grades allowed by a rule whose metric is "A_count (A+ and A only)"
# SPM: UTAR's 100% tier says "8As (A+ and A only)" and the 50% tier just "8As", so A- counts for the other tiers.
# STPM: only A is counted. A- (3.67 points) is not an A (confirmed).
# A-Level: A* and A both count. UEC: A1 and A2 are both A grades.
QUALIFICATIONS = {
    "SPM": {"type": "count", "max": 10, "grades": ["A+", "A", "A-"], "countsAsA": ["A+", "A", "A-"], "topGrades": ["A+", "A"]},
    "STPM": {"type": "count", "max": 5, "grades": ["A", "A-"], "countsAsA": ["A"]},
    "A-Level": {"type": "count", "max": 4, "grades": ["A*", "A"], "countsAsA": ["A*", "A"]},
    "UEC": {"type": "count", "max": 10, "grades": ["A1", "A2"], "countsAsA": ["A1", "A2"]},
    "Foundation/Diploma": {"type": "cgpa", "max": 4},
    # Postgraduate study: no UTAR rule depends on the degree grade, so no result is asked ("none")
    "Bachelor's degree": {"type": "none", "max": 0},
}
ENTRY_LEVEL = {"SPM": "Foundation", "STPM": "Bachelor", "A-Level": "Bachelor", "UEC": "Bachelor", "Foundation/Diploma": "Bachelor",
               "Bachelor's degree": "Postgraduate"}
BEST = {"SPM": 10, "STPM": 5, "A-Level": 4, "UEC": 10, "Foundation/Diploma": 4}
WEIGHTS = {"w1": 0.4, "w2": 0.6}
INCOME_BANDS = ["Up to RM50,000", "RM50,001 to RM100,000", "Above RM100,000"]
INCOME_LOWER = {"Up to RM50,000": 0, "RM50,001 to RM100,000": 50001, "Above RM100,000": 100001}
FEE_NOTE = "This is an estimate. UTAR says the total fee may vary by about 10%."
POSTGRAD_NOTE = ("Postgraduate study has no scholarship given automatically for results. Only the UTAR alumni rebate is "
                 "taken off; scholarships you apply for are listed as other options.")
EPSILON = 2.220446049250313e-16  # same as JavaScript Number.EPSILON


def round2(x):
    """Round half up to 2 decimals, exactly like Math.round((x + EPSILON) * 100) / 100 in module3.js."""
    return math.floor((x + EPSILON) * 100 + 0.5) / 100


def clean_number(x):
    """Whole numbers come back as int, so the JSON shows 26945.5 and 55100 the same way as JavaScript."""
    if isinstance(x, float) and x.is_integer():
        return int(x)
    return x


def norm_type(v):
    t = str(v if v is not None else "").strip().lower()
    if t in ("local", "malaysian"):
        return "Local"
    if t in ("international", "foreign"):
        return "International"
    return None


def norm_qual(v):
    t = str(v if v is not None else "").strip().lower()
    if not t:
        return None
    for key in QUALIFICATIONS:
        if key.lower() == t:
            return key
    if t in ("alevel", "a level"):
        return "A-Level"
    if t in ("foundation", "diploma", "cgpa"):
        return "Foundation/Diploma"
    if re.fullmatch(r"(bachelor'?s?( degree)?|degree|undergraduate degree|first degree)", t):
        return "Bachelor's degree"
    return None


def income_band(v):
    """A band name, or a yearly household income in RM that is turned into a band."""
    if v is None or v == "":
        return None
    if v in INCOME_BANDS:
        return v
    text = re.sub(r"^rm", "", re.sub(r"[,\s]", "", str(v)), flags=re.I)
    try:
        n = float(text)
    except ValueError:
        return None
    if math.isnan(n) or n < 0:
        return None
    return INCOME_BANDS[0] if n <= 50000 else (INCOME_BANDS[1] if n <= 100000 else INCOME_BANDS[2])


def to_number(v):
    if isinstance(v, bool):
        return float("nan")
    try:
        return float(v)
    except (TypeError, ValueError):
        return float("nan")


def grade_summary(qual, grades):
    """Grades by subject count, e.g. SPM {"A+": 5, "A": 3, "A-": 1}. Same result as gradeSummary in module3.js:
    {ok, error, grades, counted, top, total, text}; counted = As the rules count, top = number of A+ / A
    (None when the qualification has no "A+ and A only" rule)."""
    rule = QUALIFICATIONS.get(qual)
    if not rule or rule["type"] != "count":
        return {"ok": False, "error": "Grades can only be given for SPM, STPM, A-Level or UEC."}
    if not isinstance(grades, dict):
        return {"ok": False, "error": "Grades must be given as { grade: number of subjects }."}
    clean = {}
    for key, v in grades.items():
        g = str(key).strip().upper()
        if g not in rule["grades"]:
            return {"ok": False, "error": "For " + qual + " the grades are " + ", ".join(rule["grades"]) + ", not " + str(key) + "."}
        n = 0 if (v is None or str(v).strip() == "") else to_number(v)
        if math.isnan(n) or n < 0 or not float(n).is_integer():
            return {"ok": False, "error": "The number of " + g + " grades must be a whole number from 0."}
        clean[g] = clean.get(g, 0) + int(n)
    total = counted = top = 0
    for g in rule["grades"]:
        n = clean.get(g, 0)
        clean[g] = n
        total += n
        if g in rule["countsAsA"]:
            counted += n
        if g in rule.get("topGrades", []):
            top += n
    if total > rule["max"]:
        return {"ok": False, "error": "That is " + str(total) + " subjects in total, but " + qual + " allows at most " + str(rule["max"]) + "."}
    parts = [str(clean[g]) + " " + g for g in rule["grades"] if clean[g] > 0]
    text = (", ".join(parts) if parts else "No A grades") + (
        " (" + str(counted) + " counted as A" + ("" if counted == 1 else "s") + ")" if counted != total else "")
    ordered = {g: clean[g] for g in rule["grades"]}
    return {"ok": True, "grades": ordered, "counted": counted, "top": top if "topGrades" in rule else None,
            "total": total, "text": text}


def is_top_grade_rule(r):
    return "A+ and A only" in (r.get("metric") or "")


def rule_value(r, profile):
    """The result a rule is checked against: the number of A+ / A for an "A+ and A only" rule
    (None when unknown), otherwise the student's result."""
    return profile.top_result if is_top_grade_rule(r) else profile.result


def top_grade_how(r):
    return "If at least " + str(r["minValue"]) + " of your As are A+ or A (give your grades to check)"


def is_alumni_rule(r):
    """UTAR alumni rebate given automatically (postgraduate: RM500 Malaysian, RM2,000 international)."""
    return (r.get("qualification") == "UTAR alumni" and r.get("awardType") == "fixed_rm" and r.get("awardValue") is not None
            and r.get("autoAwarded") is not False)


def how_to_get(r):
    """How a student gets an option that is not in the total."""
    if is_top_grade_rule(r):
        return top_grade_how(r)
    if is_alumni_rule(r):
        return "If you graduated from UTAR (" + (r.get("application") or "deducted automatically") + ")"
    return r.get("application") or "Application needed"


# ---- DataRepository ----
class DataRepository:
    def __init__(self, shared):
        m = (shared or {}).get("module3", shared or {})
        self.programmes = m.get("programmes", [])
        self.scholarships = m.get("scholarships", [])

    def load_programmes(self):
        return self.programmes

    def load_scholarships(self):
        return self.scholarships

    def find_programme(self, key):
        """By ID ("P001") or by the exact programme name (any case)."""
        if isinstance(key, dict):
            return key
        k = str(key if key is not None else "").strip().lower()
        if not k:
            return None
        for p in self.programmes:
            if p["programmeId"].lower() == k or p["name"].lower() == k:
                return p
        return None


def entry_problem(programme, qual):
    """Can this qualification enter the level of this programme? Returns the message, or None when it can."""
    if not programme or qual not in ENTRY_LEVEL:
        return None
    need = ENTRY_LEVEL[qual]
    if programme["level"] == need:
        return None
    if programme["level"] == "Postgraduate":
        return "A postgraduate programme needs a Bachelor's degree. Please choose \"Bachelor's degree\" as the qualification."
    if need == "Postgraduate":
        return ("A Bachelor's degree leads to postgraduate study (Postgraduate Diploma, Master's or PhD). "
                "Please choose a postgraduate programme.")
    if need == "Foundation":
        return "SPM cannot go straight into a degree. With SPM you can apply for a Foundation programme first."
    return ("A " + qual + " holder is placed in a Bachelor programme, not a " + programme["level"] +
            " programme. Please choose a Bachelor programme.")


# ---- StudentProfile ----
class StudentProfile:
    def __init__(self, data):
        data = data or {}
        self.programme_key = data.get("programme")
        self.student_type = norm_type(data.get("studentType"))
        self.qualification = norm_qual(data.get("qualification"))
        r = data.get("result")
        self.result = None if (r is None or str(r).strip() == "") else to_number(r)
        # Optional grade breakdown, e.g. {"A+": 5, "A": 3, "A-": 1}. When given it sets the result.
        self.grades = data.get("grades")
        self.top_result = None   # number of A+ / A, known only from a grade breakdown
        self.grade_text = None
        self.income_band = income_band(data.get("income"))
        self.family_link = data.get("familyLink") is True
        self.alumni = data.get("utarAlumni") is True   # graduated from UTAR (postgraduate alumni rebates)
        self.programme = None

    def validate(self, repo):
        errors = []

        def add(field, message):
            errors.append({"field": field, "message": message})

        p = repo.find_programme(self.programme_key)
        if self.programme_key is None or self.programme_key == "":
            add("programme", "Please choose a programme.")
        elif not p:
            add("programme", "Programme " + str(self.programme_key) + " is not in the data.")
        self.programme = p

        if not self.student_type:
            add("studentType", "Student type must be Local or International.")

        rule = QUALIFICATIONS.get(self.qualification)
        if not rule:
            add("qualification", "Please choose a qualification: SPM, STPM, A-Level, UEC, Foundation/Diploma or Bachelor's degree.")
        elif rule["type"] == "none":
            self.result, self.grades = None, None   # nothing to check
        elif self.grades is not None:
            g = grade_summary(self.qualification, self.grades)
            if not g["ok"]:
                add("result", g["error"])
            else:
                self.grades, self.result, self.top_result, self.grade_text = g["grades"], g["counted"], g["top"], g["text"]
        elif self.result is None:
            add("result", "Please enter your result.")
        elif math.isnan(self.result) or self.result < 0 or self.result > rule["max"]:
            add("result", "The value must be between 0 and " + str(rule["max"]) + ".")
        elif rule["type"] == "count" and not float(self.result).is_integer():
            add("result", "The number of As must be a whole number.")

        # Income only matters for rules with an income limit; no postgraduate rule has one
        if not self.income_band and not (rule and rule["type"] == "none"):
            add("income", "Please choose a household income band.")

        entry = entry_problem(p, self.qualification)
        if entry:
            add("entry", entry)
        return {"ok": not errors, "errors": errors}


# ---- ScholarshipMatcher (innovation) ----
def is_mk_fmhs(p):
    return "MK FMHS" in (p.get("category") or "")


def is_mbbs(p):
    return "M.B.B.S" in p["name"]


def applies_to_programme(r, p):
    """Does a rule's appliesTo cover this programme?"""
    a = r.get("appliesTo") or ""
    level = p["level"]
    if a == "Foundation":
        return level == "Foundation"
    if a == "Undergraduate (except MK FMHS)":
        return level == "Bachelor" and not is_mk_fmhs(p)
    if a == "Undergraduate (MK FMHS, except M.B.B.S.)":
        return level == "Bachelor" and is_mk_fmhs(p) and not is_mbbs(p)
    if a == "Undergraduate (M.B.B.S. only)":
        return is_mbbs(p)
    if a == "Postgraduate":
        return level == "Postgraduate"
    ok = (("Foundation" in a and level == "Foundation") or ("Undergraduate" in a and level == "Bachelor") or
          ("Postgraduate" in a and level == "Postgraduate"))
    if ok and "except Health Sciences" in a and is_mk_fmhs(p):
        return False
    if ok and "(Nursing)" in a:
        return "Nursing" in p["name"]
    return ok


def fits_student_type(r, student_type):
    if not student_type or r.get("citizenship") == "unspecified":
        return True
    return r.get("citizenship") == ("Malaysian" if student_type == "Local" else "International")


class ScholarshipMatcher:
    def __init__(self, scholarships, weights=None):
        weights = weights or WEIGHTS
        self.scholarships = scholarships
        self.w1 = weights["w1"]
        self.w2 = weights["w2"]

    def filter_eligible(self, programme, profile):
        """Step 1: keep percentage scholarships given automatically that fit the programme and the result."""
        q = profile.qualification
        out = []
        for r in self.scholarships:
            if r.get("qualification") != q or r.get("awardType") != "percent_tuition" or r.get("awardValue") is None:
                continue
            if r.get("autoAwarded") is False or not applies_to_programme(r, programme) or not fits_student_type(r, profile.student_type):
                continue
            # "A+ and A only" is checked against the number of A+ / A; without grades it is listed as an option instead
            value = rule_value(r, profile)
            if value is None:
                continue
            if r.get("minValue") is not None and value < r["minValue"]:
                continue
            if r.get("maxValue") is not None and value > r["maxValue"]:
                continue
            if r.get("incomeCapRm") is not None and INCOME_LOWER[profile.income_band] > r["incomeCapRm"]:
                continue
            out.append(r)
        return out

    def score(self, rule, profile):
        """Step 2: w1 x match + w2 x (award / 100)."""
        best = BEST[profile.qualification]
        minimum = 0 if rule.get("minValue") is None else rule["minValue"]
        match = 1 - (rule_value(rule, profile) - minimum) / (best - minimum) if best > minimum else 1
        match = max(0, min(1, match))
        return {"rule": rule, "match": match, "score": self.w1 * match + self.w2 * (rule["awardValue"] / 100)}

    def rank(self, scored):
        """Step 3: highest score first, a tie goes to the larger award (stable, like Array.sort)."""
        return sorted(scored, key=lambda m: (-m["score"], -m["rule"]["awardValue"]))

    def match(self, programme, profile):
        return self.rank([self.score(r, profile) for r in self.filter_eligible(programme, profile)])

    def other_options(self, programme, profile):
        """Scholarships the student may also apply for (not guaranteed, so not in the total)."""
        seen, out = set(), []
        q, result = profile.qualification, profile.result
        for r in self.scholarships:
            if r.get("qualification") == "family_link" or not applies_to_programme(r, programme) or not fits_student_type(r, profile.student_type):
                continue
            for_this = (r.get("qualification") == q and (r.get("minValue") is None or result >= r["minValue"]) and
                        (r.get("maxValue") is None or result <= r["maxValue"]))
            apply_only = r.get("autoAwarded") is False and (r.get("qualification") == "Any" or for_this)
            # An "A+ and A only" rule is listed only when the grades were not given, so it could not be checked
            grade_only = (r.get("autoAwarded") is not False and for_this and is_top_grade_rule(r)
                          and rule_value(r, profile) is None)
            # A UTAR alumni rebate is shown as an option to a student who did not say they graduated from UTAR
            alumni_only = is_alumni_rule(r) and not profile.alumni
            if not (apply_only or grade_only or alumni_only) or "details are not published" in (r.get("conditions") or ""):
                continue
            key = re.sub(r" \d+%$", "", r["name"])
            if key in seen:
                continue
            seen.add(key)
            out.append(r)
        return out


# ---- CostEstimator (innovation) ----
class CostEstimator:
    def __init__(self, scholarships):
        self.scholarships = scholarships

    def scholarship_value(self, fee, fixed_fees, percent):
        """Scholarship value = percent x (programme fee - fixed fees)."""
        return round2((percent / 100) * (fee - (fixed_fees or 0)))

    def total_cost(self, fee, value, grant):
        """Total cost = programme fee - scholarship value - family grant (never below zero)."""
        return round2(max(0, fee - value - (grant or 0)))

    def family_grant_rule(self, programme, student_type):
        want = "Malaysian" if student_type == "Local" else "International"
        for r in self.scholarships:
            if (r.get("qualification") == "family_link" and r.get("awardType") == "fixed_rm" and r.get("awardValue") is not None
                    and applies_to_programme(r, programme) and r.get("citizenship") == want):
                return r
        return None

    def alumni_rule(self, programme, student_type):
        """UTAR alumni rebate for this programme and student type (postgraduate), or None."""
        want = "Malaysian" if student_type == "Local" else "International"
        for r in self.scholarships:
            if is_alumni_rule(r) and applies_to_programme(r, programme) and r.get("citizenship") == want:
                return r
        return None

    def estimate(self, programme, profile, ranked):
        st = profile.student_type
        fee = programme.get("totalFeeLocalRm") if st == "Local" else programme.get("totalFeeIntl")
        best = ranked[0] if ranked else None
        value = self.scholarship_value(fee, programme.get("fixedFeesRm"), best["rule"]["awardValue"]) if (best and fee is not None) else 0
        grant_rule = self.family_grant_rule(programme, st)
        grant = grant_rule["awardValue"] if (profile.family_link and grant_rule) else 0
        alumni_rule = self.alumni_rule(programme, st)
        alumni_rebate = alumni_rule["awardValue"] if (profile.alumni and alumni_rule) else 0
        return {
            "fee": fee,
            "currency": "RM" if st == "Local" else (programme.get("intlCurrency") or "RM"),
            "best": best,
            "value": value,
            "grant_rule": grant_rule,
            "grant": grant,
            "alumni_rule": alumni_rule,
            "alumni_rebate": alumni_rebate,
            # Fixed RM amounts (family grant, alumni rebate) come off the total after the scholarship
            "total": self.total_cost(fee, value, grant + alumni_rebate) if fee is not None else None,
        }


# ---- Cost per year and per trimester (estimate; same as perPeriod in module3.js) ----
# UTAR has 3 trimesters a year: two long ones (up to 20 credit hours) and one short one (up to 10),
# so a long trimester is about 2/5 of a year's fees and a short trimester about 1/5.
TRIMESTER_NOTE = ("Per year and per trimester amounts are averages (total / years). UTAR has two long trimesters "
                  "and one short trimester a year and charges by credit hour, so each bill can differ.")


def per_period(amount, years):
    if amount is None or not years:
        return None
    per_year = amount / years
    return {"perYear": round2(per_year), "longTrimester": round2(per_year * 2 / 5), "shortTrimester": round2(per_year / 5)}


# ---- The module: plain input in, plain JSON out (same shape as Module3.estimate in module3.js) ----
def estimate(shared, data, weights=None):
    repo = DataRepository(shared)
    matcher = ScholarshipMatcher(repo.load_scholarships(), weights)
    estimator = CostEstimator(repo.load_scholarships())
    profile = StudentProfile(data)
    check = profile.validate(repo)
    if not check["ok"]:
        return {"ok": False, "errors": check["errors"]}
    p = profile.programme
    ranked = matcher.match(p, profile)
    e = estimator.estimate(p, profile, ranked)
    others = matcher.other_options(p, profile)
    notes = [FEE_NOTE, TRIMESTER_NOTE]
    fee_period = per_period(e["fee"], p.get("durationYears"))
    total_period = per_period(e["total"], p.get("durationYears"))
    if profile.student_type == "International" and p.get("feeNote"):
        notes.append(p["feeNote"].split("; Fixed fees")[0] + ".")
    if e["fee"] is None:
        notes.insert(0, "The " + profile.student_type.lower() + " fee of this programme is not in the data, so the cost cannot be worked out.")
    if p["level"] == "Postgraduate":
        notes.append(POSTGRAD_NOTE)
    best = e["best"]
    return {
        "ok": True,
        "programme": {"programmeId": p["programmeId"], "name": p["name"], "level": p["level"], "category": p.get("category") or None},
        "profile": {"studentType": profile.student_type, "qualification": profile.qualification,
                    "result": clean_number(profile.result),
                    "grades": profile.grades if profile.grade_text is not None else None, "gradeText": profile.grade_text,
                    "incomeBand": profile.income_band, "familyLink": profile.family_link, "utarAlumni": profile.alumni},
        "currency": e["currency"],
        "programmeFee": clean_number(e["fee"]) if e["fee"] is not None else None,
        "fixedFees": clean_number(p.get("fixedFeesRm")),
        "ranked": [{"rank": i + 1, "ruleId": m["rule"]["ruleId"], "name": m["rule"]["name"],
                    "awardPercent": clean_number(m["rule"]["awardValue"]),
                    "match": clean_number(round2(m["match"])), "score": clean_number(round2(m["score"]))}
                   for i, m in enumerate(ranked)],
        "bestScholarship": ({"ruleId": best["rule"]["ruleId"], "name": best["rule"]["name"],
                             "awardPercent": clean_number(best["rule"]["awardValue"])} if best else None),
        "scholarshipValue": clean_number(e["value"]),
        "familyGrant": ({"ruleId": e["grant_rule"]["ruleId"], "name": e["grant_rule"]["name"],
                         "value": clean_number(e["grant"])} if e["grant"] > 0 else None),
        "alumniRebate": ({"ruleId": e["alumni_rule"]["ruleId"], "name": e["alumni_rule"]["name"],
                          "value": clean_number(e["alumni_rebate"])} if e["alumni_rebate"] > 0 else None),
        "totalCost": clean_number(e["total"]) if e["total"] is not None else None,
        "durationYears": clean_number(p.get("durationYears")),
        "feePerYear": clean_number(fee_period["perYear"]) if fee_period else None,
        "totalCostPerYear": clean_number(total_period["perYear"]) if total_period else None,
        "totalCostPerTrimester": ({"long": clean_number(total_period["longTrimester"]),
                                   "short": clean_number(total_period["shortTrimester"])} if total_period else None),
        "otherOptions": [{"ruleId": r["ruleId"], "name": re.sub(r" \d+%$", "", r["name"]), "howToGet": how_to_get(r)}
                         for r in others],
        "weights": {"w1": matcher.w1, "w2": matcher.w2},
        "notes": notes,
    }
