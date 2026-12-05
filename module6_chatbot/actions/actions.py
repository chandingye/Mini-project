"""Custom actions of the UTAR Fee & Scholarship chatbot.
Module 3 (this file): fees, scholarships, financial aid and the cost estimate, all read from the team's data
and from POST /api/module3/estimate of the Flask server.
Module 4 (teammate): action_module4_answer forwards the question to Module 4's POST /api/chat (MODULE4_CHAT_URL, port 3000)."""
import re
from typing import Any, Dict, List, Text

from rasa_sdk import Action, FormValidationAction, Tracker
from rasa_sdk.events import SlotSet
from rasa_sdk.executor import CollectingDispatcher
from rasa_sdk.types import DomainDict

from actions import m3

RESULT_MAX = {"SPM": 10, "STPM": 5, "A-Level": 4, "UEC": 10, "Foundation/Diploma": 4}
FORM_SLOTS = ["programme", "student_type", "qualification", "result", "income"]
ENTITY_FIELDS = ["programme", "student_type", "qualification", "result", "income"]


def latest_entity(tracker: Tracker, name: Text):
    values = [e.get("value") for e in tracker.latest_message.get("entities", []) if e.get("entity") == name]
    return values[-1] if values else None


def no_data(dispatcher: CollectingDispatcher):
    dispatcher.utter_message(text="Sorry, I cannot reach the fee data right now. Please check that the Flask server (python app.py) is running and try again.")
    return []


# ------------------------------------------------------------------ fees
class ActionProgrammeFee(Action):
    def name(self) -> Text:
        return "action_programme_fee"

    def run(self, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Dict[Text, Any]]:
        data = m3.load_data()
        if not data:
            return no_data(dispatcher)
        text = latest_entity(tracker, "programme") or tracker.get_slot("programme")
        qual = m3.norm_qualification(tracker.get_slot("qualification") or "")
        if not text:
            dispatcher.utter_message(response="utter_ask_programme")
            return [SlotSet("pending_intent", "fee")]
        p, others = m3.find_programmes(text, qual, data, tracker.latest_message.get("text", ""))
        if not p:
            dispatcher.utter_message(text="I could not find a programme called \"%s\". Try the name as UTAR writes it, for example Computer Science, Accounting or Civil Engineering." % text)
            return [SlotSet("pending_intent", "fee"), SlotSet("programme", None)]
        stype = m3.norm_student_type(latest_entity(tracker, "student_type") or "")
        lines = ["**%s** (%s)" % (p["name"], p["level"])]
        local = p.get("totalFeeLocalRm")
        intl = p.get("totalFeeIntl")
        if stype != "International":
            lines.append("- Malaysian students: %s" % (m3.fmt_fee(local) if local is not None else "not available"))
        if stype != "Local":
            lines.append("- International students: %s%s" % ((m3.fmt_fee(intl, p.get("intlCurrency") or "RM") + m3.sst_tag(p)) if intl is not None else "not available", ""))
        lines.append("- Duration: %s year(s) | Campus: %s | Intakes: %s" % (p.get("durationYears"), " / ".join(p.get("campus") or []), ", ".join(p.get("intakes") or [])))
        lines.append("UTAR says the total fee may vary by about 10%.")
        if others:
            lines.append("I also found: " + "; ".join(o["name"] for o in others) + ". Tell me if you meant one of these.")
        lines.append("Say \"estimate my cost\" and I will work out what you pay after scholarship.")
        dispatcher.utter_message(text="\n".join(lines))
        in_form = (tracker.active_loop or {}).get("name") == "estimate_form"
        return [SlotSet("pending_intent", "none")] + ([] if in_form else [SlotSet("programme", p["programmeId"])])


# ------------------------------------------------------------------ scholarships
class ActionListScholarships(Action):
    def name(self) -> Text:
        return "action_list_scholarships"

    def run(self, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Dict[Text, Any]]:
        data = m3.load_data()
        if not data:
            return no_data(dispatcher)
        rules = data["scholarships"]
        qual = m3.norm_qualification(latest_entity(tracker, "qualification") or "")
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
        lines.append("Tell me \"estimate my cost\" and I will rank them for your results and work out your total.")
        dispatcher.utter_message(text="\n".join(lines))
        return []


class ActionFinancialAid(Action):
    def name(self) -> Text:
        return "action_financial_aid"

    def run(self, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Dict[Text, Any]]:
        data = m3.load_data()
        if not data:
            return no_data(dispatcher)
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
        return []


# ------------------------------------------------------------------ Module 4 (teammate)
class ActionModule4Answer(Action):
    def name(self) -> Text:
        return "action_module4_answer"

    def run(self, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Dict[Text, Any]]:
        question = tracker.latest_message.get("text", "")
        intent = tracker.latest_message.get("intent", {}).get("name", "")
        reply = m3.module4_answer(question, intent, tracker.sender_id)
        if reply:
            dispatcher.utter_message(text=reply)
        else:
            dispatcher.utter_message(text="That is a question about campus facilities and student life (Module 4), but Module 4 is not running right now (it should be on http://127.0.0.1:3000). I can still help with fees, scholarships and financial aid.")
        return []


# ------------------------------------------------------------------ the estimate form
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
    otherwise keep what the student said before."""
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
