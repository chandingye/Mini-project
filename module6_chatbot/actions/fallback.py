"""Safety net so that a question about either module always gets an answer.

action_smart_fallback   runs when Rasa is not sure (nlu_fallback), thinks the message is off-topic (out_of_scope),
                        or has no next action (core fallback). It checks the words of the message: Module 3 words
                        (a programme, scholarship, fee, aid) go to the Module 3 action; anything else is asked of
                        Module 4, which knows every facility, hostel, club, event, contact and FAQ by name and can
                        search its records. Only when neither module recognises anything does the bot say it did
                        not understand.
action_small_talk       answers greetings, thanks, goodbye, "who are you", "help" and "stop". A long message that
                        Rasa mistook for one of these (e.g. a hostel name read as "goodbye") is answered as a
                        question instead.
"""
import re
from typing import Any, Dict, List, Text

from rasa_sdk import Action, Tracker
from rasa_sdk.executor import CollectingDispatcher
from rasa_sdk.types import DomainDict

from actions import estimate_chat, route
from actions.modules import ask_module, load_modules

SMALL_TALK = {"greet": "utter_greet", "goodbye": "utter_goodbye", "thanks": "utter_thanks",
              "bot_challenge": "utter_iamabot", "ask_help": "utter_help", "stop": "utter_cancelled"}
# Typical short small-talk messages; anything longer that also names something is treated as a question
SHORT_TALK = re.compile(r"^\W*(hi|hello|hey|yo|good (morning|afternoon|evening)|greetings|bye|goodbye|see you|"
                        r"thanks?( you)?( so much| a lot)?|cheers|ok( bye)?|cancel|stop|never ?mind|forget it|reset|"
                        r"start over|help|who are you|what are you|are you a bot)\W*$", re.I)


# "thanks, and ...", "hello, ...", "ok so ..." in front of a real question
LEAD_IN = route.LEAD_IN
QUALIFICATION = re.compile(r"\b(spm|stpm|a[- ]?levels?|uec|foundation|diploma|o[- ]?levels?)\b", re.I)


def answer_anything(dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict, allow_search: bool = True):
    """Answer from Module 3 or Module 4 if either recognises the message. Returns events, or None if neither did."""
    text = (tracker.latest_message or {}).get("text", "") or ""
    if not text.strip() or text.startswith("/"):
        return None
    question = LEAD_IN.sub("", text).strip() or text
    topic = route.module3_topic(question)
    if not topic and QUALIFICATION.search(question) and len(question.split()) <= 5:
        topic = "scholarship"   # a short follow-up such as "and for SPM?" after a scholarship answer
    if topic:
        other = route.handler(topic)
        other._no_reroute = True
        return other.run(dispatcher, tracker, domain)
    cfg = load_modules().get("module4", {})
    answer = ask_module("module4", cfg, tracker, question) if cfg else None
    usable = answer and (not route.is_fallback_reply(answer["reply"]) or answer["reply"].startswith("Price and fee information"))
    if usable:   # (Module 4's "prices are in Module 3" comes with a link to Module 3, which is still an answer)
        if not allow_search and answer["reply"].startswith("I could not match that exactly"):
            return None   # a loose word search is not good enough for a message Rasa judged off-topic
        dispatcher.utter_message(text=answer["reply"], buttons=answer["buttons"] or None)
        if answer.get("link"):
            dispatcher.utter_message(json_message={"data": answer["link"]})
        return []
    return None


class ActionSmartFallback(Action):
    def name(self) -> Text:
        return "action_smart_fallback"

    def run(self, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Dict[Text, Any]]:
        held = estimate_chat.intercept(self, dispatcher, tracker, domain)   # an answer to the running estimate
        if held is not None:
            return held
        intent = ((tracker.latest_message or {}).get("intent") or {}).get("name", "")
        events = answer_anything(dispatcher, tracker, domain, allow_search=intent != "out_of_scope")
        if events is not None:
            return events
        dispatcher.utter_message(response="utter_default")
        return []


class ActionSmallTalk(Action):
    def name(self) -> Text:
        return "action_small_talk"

    def run(self, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Dict[Text, Any]]:
        held = estimate_chat.intercept(self, dispatcher, tracker, domain)   # an answer to the running estimate
        if held is not None:
            return held
        msg = tracker.latest_message or {}
        intent = (msg.get("intent") or {}).get("name", "")
        text = msg.get("text", "") or ""
        if not SHORT_TALK.search(text) and len(text.split()) >= 2:
            events = answer_anything(dispatcher, tracker, domain, allow_search=False)
            if events is not None:
                return events
        dispatcher.utter_message(response=SMALL_TALK.get(intent, "utter_default"))
        return []
