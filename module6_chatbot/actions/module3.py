"""Module 3 actions (fees, scholarships, financial aid and the cost estimate).
Owner: Module 3. Everything here reads the Module 3 service through actions/m3.py:
    GET  FLASK_URL/api/data               programmes and scholarship rules (MySQL)
    POST FLASK_URL/api/module3/estimate   the cost estimate
Module 3 is connected "deeply" (its own actions), the other modules use the shared contract in actions/modules.py.

The chatbot answers short questions itself. For the things Module 3's website does better, it sends the student
there (the chat page opens the link):
    "estimate my cost ..."           -> worked out in the chat (actions/estimate_chat.py), with a button to the same
                                        estimate on SITE_URL/estimate
    "show me ALL the fees"           -> SITE_URL/fees          opened when the student asks for the full list
    "list every scholarship ..."     -> SITE_URL/scholarships  opened when asked for the full list, else a button
The link is sent as a custom message {"data": {"open_url", "label", "auto"}} that web/chat.html understands."""
import re
import urllib.parse
from typing import Any, Dict, List, Text

from rasa_sdk import Action, FormValidationAction, Tracker
from rasa_sdk.events import SlotSet
from rasa_sdk.executor import CollectingDispatcher
from rasa_sdk.types import DomainDict

from actions import estimate_chat, m3, route

RESULT_MAX = {"SPM": 10, "STPM": 5, "A-Level": 4, "UEC": 10, "Foundation/Diploma": 4}
FORM_SLOTS = ["programme", "student_type", "qualification", "result", "income"]
ENTITY_FIELDS = ["programme", "student_type", "qualification", "result", "income"]


def latest_entity(tracker: Tracker, name: Text):
    values = [e.get("value") for e in tracker.latest_message.get("entities", []) if e.get("entity") == name]
    return values[-1] if values else None


# ------------------------------------------------------------------ links to Module 3's website
# "all the fees", "full list", "complete table" ... : the student wants the whole page, not a short answer
WANTS_FULL = re.compile(r"\b(all|full|complete|whole|entire|every|list|table|compare)\b", re.I)


def site_url(page: Text, **params) -> Text:
    """A Module 3 page, e.g. site_url("estimate", programme="P001") -> http://127.0.0.1:5000/estimate?skipintro&programme=P001.
    skipintro: the opening title screen is skipped, the student lands on the page straight away."""
    query = ["skipintro"] + ["%s=%s" % (k, urllib.parse.quote(str(v))) for k, v in params.items() if v]
    return "%s/%s?%s" % (m3.SITE_URL, page, "&".join(query))


def open_page(dispatcher: CollectingDispatcher, page: Text, label: Text, auto: bool = False, **params) -> None:
    """Send a link to a Module 3 page. auto=True: the chat page opens it at once; otherwise it shows a button."""
    dispatcher.utter_message(json_message={"data": {"open_url": site_url(page, **params), "label": label, "auto": bool(auto)}})


def said_student_type(tracker: Tracker):
    """'Local' / 'International' only from clear words ("international students", "Malaysian"),
    never from a programme name such as "International Business"."""
    said = re.search(r"\b(?:international|foreign|overseas|local)\s+students?\b|\bmalaysians?\b", tracker.latest_message.get("text", ""), re.I)
    return m3.norm_student_type(latest_entity(tracker, "student_type") or (said.group(0) if said else ""))


# Words around programme names in a fee question ("give me ... programme fees"), removed before matching a piece
FILLER = re.compile(r"\b(give|show|tell|list|me|us|please|pls|what|whats|how|much|are|is|was|the|programmes?|programs?|"
                    r"courses?|fees?|tuition|prices?|costs?|about|for|also|i|want|to|know|can|could|you|both|all|"
                    r"malaysian|local|international|foreign|students?)\b|what's", re.I)


def programmes_in_text(text: Text, qual, data) -> List[Dict[Text, Any]]:
    """Every programme named in a message such as "computer science, information systems and foundation in arts fees".
    The message is cut at commas, semicolons, '&' and 'and'. Each piece is first tried together with the next one,
    so a name that itself contains 'and' ("Banking and Finance") stays one programme; then on its own."""
    text = route.HONOURS.sub(" ", text or "")
    pieces = [p for p in re.split(r"\s*(?:[,;&+]|\band\b)\s*", text, flags=re.I) if p.strip()]
    found, seen, i = [], set(), 0
    while i < len(pieces):
        hit = None
        for span in (2, 1):   # the piece joined with the next one, then the piece alone
            if i + span > len(pieces):
                continue   # the last piece has no next piece to join
            part = " and ".join(pieces[i:i + span])
            cleaned = re.sub(r"\s+", " ", FILLER.sub(" ", part)).strip()
            if cleaned:
                p, _ = m3.find_programmes(cleaned, qual, data, part)
                if p:
                    hit = (p, span)
                    break
        if hit:
            if hit[0]["programmeId"] not in seen:
                seen.add(hit[0]["programmeId"])
                found.append(hit[0])
            i += hit[1]
        else:
            i += 1
    return found


def fee_lines(p: Dict[Text, Any], stype) -> List[Text]:
    """The fee of one programme: local and / or international, duration, campus, intakes."""
    lines = ["**%s** (%s)" % (p["name"], p["level"])]
    local, intl = p.get("totalFeeLocalRm"), p.get("totalFeeIntl")
    if stype != "International":
        lines.append("- Malaysian students: %s" % (m3.fmt_fee(local) if local is not None else "not available"))
    if stype != "Local":
        lines.append("- International students: %s" % ((m3.fmt_fee(intl, p.get("intlCurrency") or "RM") + m3.sst_tag(p)) if intl is not None else "not available"))
    lines.append("- Duration: %s year(s) | Campus: %s | Intakes: %s" % (p.get("durationYears"), " / ".join(p.get("campus") or []), ", ".join(p.get("intakes") or [])))
    # per year and per long trimester (UTAR has two long trimesters and one short one a year)
    years = p.get("durationYears")
    amount = local if stype != "International" else intl
    if amount is not None and years:
        cur = "RM" if stype != "International" else (p.get("intlCurrency") or "RM")
        lines.append("- About %s %s a year, or %s %s per long trimester%s" % (
            cur, "{:,.0f}".format(amount / years), cur, "{:,.0f}".format(amount / years * 2 / 5),
            "" if stype in ("Local", "International") else " (Malaysian fee)"))
    return lines


def no_data(dispatcher: CollectingDispatcher):
    dispatcher.utter_message(text="Sorry, I cannot reach the fee data right now. Please check that the Flask server (python app.py) is running and try again.")
    return []


# ------------------------------------------------------------------ fees
class ActionProgrammeFee(Action):
    def name(self) -> Text:
        return "action_programme_fee"

    def run(self, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Dict[Text, Any]]:
        held = estimate_chat.intercept(self, dispatcher, tracker, domain)   # an answer to the running estimate
        if held is not None:
            return held
        moved = route.reroute(self, "fee", dispatcher, tracker, domain)
        if moved is not None:
            return moved
        data = m3.load_data()
        if not data:
            return no_data(dispatcher)
        qual = m3.norm_qualification(tracker.get_slot("qualification") or "")
        message = tracker.latest_message.get("text", "")
        stype = said_student_type(tracker)
        # Several programmes in one question: answer each of them (the NLU entities are not reliable for lists)
        several = programmes_in_text(message, qual, data)
        if len(several) >= 2:
            lines = ["Here are the fees of the %d programmes you asked about:" % len(several)]
            for p in several:
                lines.append("")
                lines.extend(fee_lines(p, stype))
            lines.append("")
            lines.append("UTAR says the total fee may vary by about 10%. Say \"estimate my cost\" and I will work out what you pay after scholarship.")
            dispatcher.utter_message(text="\n".join(lines))
            open_page(dispatcher, "fees", "Open the full fee table")
            return [SlotSet("pending_intent", "none")]
        text = latest_entity(tracker, "programme") or tracker.get_slot("programme")
        if several and not latest_entity(tracker, "programme"):
            text = several[0]["programmeId"]   # one programme named in the text that the NLU missed
        clear = route.strong_programme(message, data)
        guess, cover, common = route.best_programme(message, data)
        if not clear and guess and cover >= 0.6 and common >= 2:
            clear = guess                 # most of a programme's name is in the question
        if clear:
            text = clear["programmeId"]   # the programme named in the question wins over a partial entity
        elif not text and guess:
            text = guess["programmeId"]   # e.g. "how much is philosophy": the closest programme, others listed below
        # "show me all the fees" / "full fee list" without a programme: open Module 3's fee page
        if not several and not clear and not latest_entity(tracker, "programme") and WANTS_FULL.search(message):
            dispatcher.utter_message(text="UTAR has %d programmes with published fees. I am opening the full fee table on the Module 3 website, "
                                          "where you can pick the level, faculty and campus." % len(data["programmes"]))
            open_page(dispatcher, "fees", "Open the full fee table", auto=True)
            return [SlotSet("pending_intent", "none")]
        if not text:
            dispatcher.utter_message(response="utter_ask_programme")
            open_page(dispatcher, "fees", "Or browse every programme's fee")
            return [SlotSet("pending_intent", "fee")]
        p, others = m3.find_programmes(text, qual, data, tracker.latest_message.get("text", ""))
        if not p:
            dispatcher.utter_message(text="I could not find a programme called \"%s\". Try the name as UTAR writes it, for example Computer Science, Accounting or Civil Engineering." % text)
            return [SlotSet("pending_intent", "fee"), SlotSet("programme", None)]
        lines = fee_lines(p, stype)
        lines.append("UTAR says the total fee may vary by about 10%.")
        alike = [o for o in route.matching_programmes(message, data, exclude=p) if o["programmeId"] != p["programmeId"]]
        if alike:
            names_seen, others = {p["name"]}, []
            for o in alike:                    # every programme that has all the words asked, at any level
                if o["name"] not in names_seen:
                    names_seen.add(o["name"])
                    others.append(o)
            others = others[:4]
            lines.append("I also found: " + "; ".join(o["name"] for o in others) + ". Tell me if you meant one of these.")
        lines.append("I can also work out what you would pay after scholarships here in the chat.")
        start = "start:" + p["programmeId"] + (":" + stype if stype else "")
        dispatcher.utter_message(text="\n".join(lines), buttons=[estimate_chat.button("Estimate my cost for this programme", start)])
        in_form = (tracker.active_loop or {}).get("name") == "estimate_form"
        return [SlotSet("pending_intent", "none")] + ([] if in_form else [SlotSet("programme", p["programmeId"])])


# ------------------------------------------------------------------ scholarships
AWARD = {"percent_tuition": "%s%% of tuition fees", "fixed_rm": "RM%s", "percent_rebate": "%s%% fee rebate"}


def scholarship_details(dispatcher: CollectingDispatcher, tracker: Tracker, data) -> bool:
    """A question naming one scholarship or grant ("tell me about the UTAR Sports Scholarship") gets that rule's
    details: the award, who it is for, what is needed and how to get it. Returns True when it answered."""
    named = route.named_scholarships(tracker.latest_message.get("text", ""), data)
    if not named:
        return False
    first = named[0]
    award = AWARD.get(first.get("awardType"), "%s")
    lines = ["**%s**" % first["name"]]
    if first.get("awardValue") is not None and first.get("awardType") in AWARD:
        lines.append("- Award: " + award % first["awardValue"])
    lines.append("- For: %s%s" % (first.get("appliesTo") or "UTAR students",
                                  "" if first.get("citizenship") in (None, "", "unspecified") else " (%s students)" % first["citizenship"]))
    for r in named[:4]:
        need = r.get("metric") or ""
        if r.get("minValue") is not None:
            need = "%s, at least %s" % (need, r["minValue"])
        if r.get("incomeCapRm"):
            need += "; household income up to RM%s" % r["incomeCapRm"]
        if need or r.get("qualification"):
            lines.append("- Needs (%s): %s" % (r.get("qualification") or "any qualification", need or "see conditions"))
    if first.get("conditions"):
        lines.append("- Conditions: " + first["conditions"])
    lines.append("- How to get it: " + (first.get("application") or "see the UTAR website"))
    src = (first.get("source") or {}).get("url")
    if src:
        lines.append("- Official page: " + src)
    lines.append("Say \"estimate my cost\" and I will check this rule against your results.")
    dispatcher.utter_message(text="\n".join(lines))
    return True


class ActionListScholarships(Action):
    def name(self) -> Text:
        return "action_list_scholarships"

    def run(self, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Dict[Text, Any]]:
        held = estimate_chat.intercept(self, dispatcher, tracker, domain)   # an answer to the running estimate
        if held is not None:
            return held
        moved = route.reroute(self, "scholarship", dispatcher, tracker, domain)
        if moved is not None:
            return moved
        data = m3.load_data()
        if not data:
            return no_data(dispatcher)
        if scholarship_details(dispatcher, tracker, data):
            return []
        rules = data["scholarships"]
        qual = m3.norm_qualification(latest_entity(tracker, "qualification") or tracker.latest_message.get("text", "") or "")
        if qual and qual != "Bachelor's degree":
            wanted = {qual, "Any"}
            if qual == "Foundation/Diploma":
                wanted.add("Foundation")
            picked = [r for r in rules if r.get("qualification") in wanted]
            head = "Scholarships and aid that apply to %s:" % qual
        else:
            picked = [r for r in rules if r.get("autoAwarded")] or rules
            head = "UTAR has %d scholarship and aid rules in our data. These are given automatically on admission:" % len(rules)
        lines = [head]
        for r in picked[:8]:
            award = {"percent_tuition": "%s%% of tuition" % r.get("awardValue"), "fixed_rm": "RM%s" % r.get("awardValue"),
                     "percent_rebate": "%s%% rebate" % r.get("awardValue")}.get(r.get("awardType"), "amount varies")
            lines.append("- %s: %s%s" % (r["name"], award, "" if r.get("autoAwarded") else " (apply)"))
        if len(picked) > 8:
            lines.append("...and %d more. Say your qualification, for example \"scholarships for STPM\", to narrow it down." % (len(picked) - 8))
        lines.append("Say \"estimate my cost\" and I will rank them for your results and work out your total.")
        full = bool(WANTS_FULL.search(tracker.latest_message.get("text", "")))
        if full:
            lines.append("I am opening the full scholarship list on the Module 3 website%s." % (" (filtered to %s)" % qual if qual and qual != "Bachelor's degree" else ""))
        dispatcher.utter_message(text="\n".join(lines))
        open_page(dispatcher, "scholarships", "See every scholarship rule", auto=full,
                  qual=qual if qual and qual != "Bachelor's degree" else "")
        return []


class ActionFinancialAid(Action):
    def name(self) -> Text:
        return "action_financial_aid"

    def run(self, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Dict[Text, Any]]:
        held = estimate_chat.intercept(self, dispatcher, tracker, domain)   # an answer to the running estimate
        if held is not None:
            return held
        moved = route.reroute(self, "aid", dispatcher, tracker, domain)
        if moved is not None:
            return moved
        data = m3.load_data()
        if not data:
            return no_data(dispatcher)
        if scholarship_details(dispatcher, tracker, data):
            return []
        text = tracker.latest_message.get("text", "")
        # needs-based help ("I cannot afford it", "B40", "low income"): the aid UTAR gives by application
        if re.search(r"\b(needs?|afford|poor|b40|low income|hardship|care|orphan|single[- ]parent|bursary)\b", text, re.I) and \
                not re.search(r"\bfees?\b", text, re.I):
            needy = [r for r in data["scholarships"] if r.get("awardType") == "varies" and not r.get("autoAwarded")
                     and not re.search(r"details are not published|external sponsor", (r.get("conditions") or "") + (r.get("metric") or ""))]
            if needy:
                lines = ["Needs-based help and other aid you apply for:"]
                for r in needy[:8]:
                    lines.append("- **%s**: %s. %s" % (r["name"], r.get("metric") or "see conditions", r.get("application") or ""))
                lines.append("UTAR's Department of Student Financial Aid (dsfa.utar.edu.my) handles these applications.")
                dispatcher.utter_message(text="\n".join(lines))
                open_page(dispatcher, "aid", "See all financial aid", auto=False)
                return []
        aid = [r for r in data["scholarships"] if r.get("qualification") in ("family_link", "UTAR alumni")
               or any(k in r["name"].lower() for k in ("grant", "needs", "financial aid", "rebate"))]
        if not aid:
            dispatcher.utter_message(text="UTAR's Department of Student Financial Aid handles needs-based help. Please check dsfa.utar.edu.my for the current options.")
            return []
        lines = ["Financial aid in our data:"]
        for r in aid[:6]:
            lines.append("- %s. How to get it: %s" % (r["name"], r.get("application") or "see the UTAR website"))
        lines.append("For needs-based aid, contact UTAR's Department of Student Financial Aid (dsfa.utar.edu.my).")
        dispatcher.utter_message(text="\n".join(lines))
        open_page(dispatcher, "aid", "See all financial aid", auto=bool(WANTS_FULL.search(tracker.latest_message.get("text", ""))))
        return []


# ------------------------------------------------------------------ (old) cost estimate: Module 3's estimator page
# No longer used by the rules: the estimate now runs in the chat (actions/estimate_chat.py).
class ActionOpenEstimate(Action):
    """'Estimate my cost (for Accounting, I am international, I took STPM ...)': open Module 3's cost estimator with
    what the student already said filled in. The estimator asks for the results, ranks the scholarships and shows
    the total, so the chat does not ask the same questions again."""

    def name(self) -> Text:
        return "action_open_estimate"

    def run(self, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Dict[Text, Any]]:
        moved = route.reroute(self, "estimate", dispatcher, tracker, domain)
        if moved is not None:
            return moved
        data = m3.load_data()
        message = tracker.latest_message.get("text", "")
        qual = m3.norm_qualification(latest_entity(tracker, "qualification") or "")
        if qual == "Foundation/Diploma" and re.search(r"\bfoundation\s+(in|of)\b", message, re.I):
            qual = None   # "Foundation" from a programme name, not the student's qualification
        stype = said_student_type(tracker)
        p = None
        if data:
            named = programmes_in_text(message, qual, data)
            if named:
                p = named[0]
            elif latest_entity(tracker, "programme"):
                p, _ = m3.find_programmes(latest_entity(tracker, "programme"), qual, data, message)
            elif tracker.get_slot("programme"):   # the programme of the last fee question
                p, _ = m3.find_programmes(tracker.get_slot("programme"), qual, data, message)
        bits = []
        if p:
            bits.append("**%s**" % p["name"])
        if stype:
            bits.append("%s student" % ("Malaysian" if stype == "Local" else "international"))
        if qual:
            bits.append(qual)
        dispatcher.utter_message(text=(
            "Sure! I am opening the cost estimator on the Module 3 website%s. Enter your results there: it checks every "
            "scholarship rule, ranks the ones you qualify for, and works out what you pay in total." %
            (" with " + ", ".join(bits) + " filled in" if bits else "")))
        open_page(dispatcher, "estimate", "Open the cost estimator", auto=True,
                  programme=p["programmeId"] if p else "", type=stype or "", qual=qual or "")
        return [SlotSet("pending_intent", "none")]


# ------------------------------------------------------------------ the estimate form (kept for reference; the rules
# now send "estimate my cost" to action_open_estimate instead)
class ActionAskResult(Action):
    def name(self) -> Text:
        return "action_ask_result"

    def run(self, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Dict[Text, Any]]:
        q = tracker.get_slot("qualification")
        if q == "Foundation/Diploma":
            dispatcher.utter_message(text="What is your CGPA? (0.00 to 4.00)")
        else:
            dispatcher.utter_message(text="How many As did you get in %s? (a whole number, 0 to %s)" % (q, RESULT_MAX.get(q, 10)))
        return []


class ActionAskIncome(Action):
    def name(self) -> Text:
        return "action_ask_income"

    def run(self, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Dict[Text, Any]]:
        dispatcher.utter_message(
            text="What is your yearly household income? You can type an amount such as 45000, or choose a band.",
            buttons=[{"title": b, "payload": '/inform{"income": "%s"}' % b}
                     for b in ("Up to RM50,000", "RM50,001 to RM100,000", "Above RM100,000")])
        return []


def asked(tracker: Tracker, slot: Text) -> bool:
    """True when this slot is the one the form is asking for now. A value for another slot (for example the
    number in '45000' read as a result) is dropped quietly instead of showing an error."""
    return tracker.get_slot("requested_slot") == slot and not str(tracker.latest_message.get("intent", {}).get("name", "")).startswith("ask_")


def previous(tracker: Tracker, slot: Text) -> Any:
    """Value the slot had before the latest user message (so a stray guess cannot erase a good answer)."""
    seen_user = False
    for e in reversed(tracker.events):
        if e.get("event") == "user":
            seen_user = True
        elif seen_user and e.get("event") == "slot" and e.get("name") == slot:
            return e.get("value")
    return None


def keep(tracker: Tracker, slot: Text) -> Dict[Text, Any]:
    """Result for an unusable value: when the form was asking for this slot, clear it so it is asked again;
    otherwise keep what the student said before (e.g. '45000' wrongly read as the number of As keeps the earlier 2)."""
    return {slot: None if asked(tracker, slot) else previous(tracker, slot)}


class ValidateEstimateForm(FormValidationAction):
    def name(self) -> Text:
        return "validate_estimate_form"

    async def required_slots(self, domain_slots: List[Text], dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Text]:
        # A Bachelor's degree (postgraduate study) has no result and no income to ask
        if m3.norm_qualification(tracker.get_slot("qualification") or "") == "Bachelor's degree":
            return ["programme", "student_type", "qualification"]
        return list(domain_slots)

    def validate_programme(self, slot_value: Any, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> Dict[Text, Any]:
        data = m3.load_data()
        if not data:
            dispatcher.utter_message(text="I cannot reach the fee data right now.")
            return keep(tracker, "programme")
        qual = m3.norm_qualification(tracker.get_slot("qualification") or "")
        p, others = m3.find_programmes(slot_value, qual, data, tracker.latest_message.get("text", ""))
        if not p:
            if asked(tracker, "programme"):
                dispatcher.utter_message(text="I could not find \"%s\" in the programme list. Try the name as UTAR writes it, for example Computer Science." % slot_value)
            return keep(tracker, "programme")
        msg = "OK, %s." % p["name"]
        if others:
            msg += " (I also found %s. Say so if you meant another one.)" % "; ".join(o["name"] for o in others[:2])
        dispatcher.utter_message(text=msg)
        return {"programme": p["programmeId"], "pending_intent": "none"}

    def validate_student_type(self, slot_value: Any, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> Dict[Text, Any]:
        s = m3.norm_student_type(slot_value)
        if not s:
            if asked(tracker, "student_type"):
                dispatcher.utter_message(text="Please tell me if you are a Malaysian (local) or an international student.")
            return keep(tracker, "student_type")
        return {"student_type": s}

    def validate_qualification(self, slot_value: Any, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> Dict[Text, Any]:
        q = m3.norm_qualification(slot_value)
        # "Foundation" inside a programme name ("foundation in arts") is not the student's qualification
        if q == "Foundation/Diploma" and not asked(tracker, "qualification") and \
                re.search(r"\bfoundation\s+(in|of)\b", tracker.latest_message.get("text", ""), re.I):
            return keep(tracker, "qualification")
        if not q:
            if asked(tracker, "qualification"):
                dispatcher.utter_message(text="I know SPM, STPM, A-Level, UEC, Foundation / Diploma, and Bachelor's degree. Which one do you have?")
            return keep(tracker, "qualification")
        return {"qualification": q}

    def validate_result(self, slot_value: Any, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> Dict[Text, Any]:
        q = m3.norm_qualification(tracker.get_slot("qualification") or "")
        n = m3.parse_number(slot_value)
        say = dispatcher.utter_message if asked(tracker, "result") else (lambda **kw: None)
        if n is None or q not in RESULT_MAX:
            say(text="Please give me a number.")
            return keep(tracker, "result")
        if n < 0 or n > RESULT_MAX[q]:
            say(text="That should be between 0 and %s for %s." % (RESULT_MAX[q], q))
            return keep(tracker, "result")
        if q != "Foundation/Diploma" and not float(n).is_integer():
            say(text="The number of As must be a whole number.")
            return keep(tracker, "result")
        return {"result": str(int(n)) if float(n).is_integer() else str(n)}

    def validate_income(self, slot_value: Any, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> Dict[Text, Any]:
        text = str(slot_value)
        band = m3.norm_income(text)
        if band and not asked(tracker, "income"):
            # not being asked for income: only accept something that clearly is money, not a bare '2' (the result)
            n = m3.parse_number(text.replace(",", ""))
            clear = re.search(r"rm|k\b|band|up to|above|below|between", text.lower()) or (n is not None and n >= 1000)
            if not clear:
                return keep(tracker, "income")
        if not band:
            if asked(tracker, "income"):
                dispatcher.utter_message(text="Please give a yearly amount such as 45000, or pick one of the bands.")
            return keep(tracker, "income")
        return {"income": band}


class ActionEstimateCost(Action):
    def name(self) -> Text:
        return "action_estimate_cost"

    def run(self, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Dict[Text, Any]]:
        qual = tracker.get_slot("qualification")
        body = {"programme": tracker.get_slot("programme"), "studentType": tracker.get_slot("student_type"), "qualification": qual}
        if qual != "Bachelor's degree":
            res = m3.parse_number(tracker.get_slot("result") or "")
            body["result"] = res
            body["income"] = tracker.get_slot("income")
        reply = m3.estimate(body)
        reset = [SlotSet(s, None) for s in FORM_SLOTS]
        if reply is None:
            dispatcher.utter_message(text="Sorry, I cannot reach the estimate service. Please check that the Flask server (python app.py) is running.")
            return reset
        if not reply.get("ok"):
            msgs = " ".join(e["message"] for e in reply.get("errors", []))
            dispatcher.utter_message(text="I could not work that out: %s Say \"estimate my cost\" to try again." % msgs)
            return reset
        cur = reply.get("currency") or "RM"
        lines = ["Estimate for **%s** (%s student, %s):" % (reply["programme"]["name"], body["studentType"], qual)]
        if reply.get("programmeFee") is None:
            dispatcher.utter_message(text="\n".join(lines + ["The fee for this student type is not in the data, so I cannot work out the cost."]))
            return reset
        lines.append("- Programme fee: %s %s (this includes fixed fees of %s)" % (cur, "{:,.2f}".format(reply["programmeFee"]), m3.money(reply["fixedFees"])))
        best = reply.get("bestScholarship")
        if best:
            lines.append("- Best scholarship: %s, taking %s off the tuition" % (best["name"], m3.money(reply["scholarshipValue"])))
        else:
            lines.append("- No scholarship is given automatically for these results.")
        if reply.get("familyGrant"):
            lines.append("- %s: %s off" % (reply["familyGrant"]["name"], m3.money(reply["familyGrant"]["value"])))
        if reply.get("alumniRebate"):
            lines.append("- %s: %s off" % (reply["alumniRebate"]["name"], m3.money(reply["alumniRebate"]["value"])))
        lines.append("- **Your estimated total: %s %s**" % (cur, "{:,.2f}".format(reply["totalCost"])))
        ranked = reply.get("ranked") or []
        if ranked:
            lines.append("Scholarship ranking (score = %.1f x academic match + %.1f x award size):" % (reply["weights"]["w1"], reply["weights"]["w2"]))
            for r in ranked[:3]:
                lines.append("  %d. %s (match %.2f, score %.2f)" % (r["rank"], r["name"], r["match"], r["score"]))
        others = reply.get("otherOptions") or []
        if others:
            lines.append("Other options you can apply for: " + "; ".join(o["name"] for o in others[:3]) + ".")
        lines.append(reply["notes"][0] if reply.get("notes") else "This is an estimate.")
        dispatcher.utter_message(text="\n".join(lines))
        return reset
