"""Team modules connected to the main chatbot through one shared contract (see MODULE_API.md).

Every module listed in actions/modules.json gets an action named  action_<key>_answer  (module4 ->
action_module4_answer). When Rasa picks one of the module's intents, that action sends the student's message to
the module's URL and shows the module's reply:

    POST <url>    {"question": "where is the library", "intent": "ask_facilities",
                   "entities": [{"entity": "...", "value": "..."}], "sender_id": "web-abc123"}
    200 reply     {"reply": "The library is ...", "buttons": [{"title": "Opening hours", "payload": "library opening hours"}]}

"buttons" is optional.

A module that already has its own chat API can be used as it is with  "format": "chat_api"  in modules.json
(Module 4 does this):
    POST <url>    {"message": "where is the library", "sessionId": "module6-web-abc123"}
    200 reply     [{"text": "..."}, {"custom": {"type": "facility_cards", "cards": [...]}}]
The texts are shown, and the cards (routes, facilities, clubs, events, contacts ...) are turned into short text
with clickable links.

Any other answer (module not running, error, empty reply) makes the bot say that the module
is not connected yet, so one teammate's server being down never breaks the rest of the chatbot.

Adding a module: add it to modules.json, add its intents and training sentences (domain.yml, data/nlu.yml),
a rule "intent -> action_<key>_answer" (data/rules.yml), the action name in domain.yml, then  rasa train.
No Python needs to be written here."""
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Optional, Text

from rasa_sdk import Action, Tracker
from rasa_sdk.executor import CollectingDispatcher
from rasa_sdk.types import DomainDict

CONFIG_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "modules.json")
TIMEOUT = float(os.environ.get("MODULE_TIMEOUT", "6"))   # seconds to wait for a module


def load_modules() -> Dict[Text, Dict[Text, Any]]:
    """The modules in modules.json (keys starting with "_" are comments)."""
    try:
        with open(CONFIG_FILE, encoding="utf-8") as f:
            raw = json.load(f)
    except (OSError, ValueError):
        return {}
    return {k: v for k, v in raw.items() if not k.startswith("_") and isinstance(v, dict)}


def module_url(key: Text, cfg: Dict[Text, Any]) -> Text:
    """MODULE4_URL (environment) wins over the url in modules.json."""
    return os.environ.get(key.upper() + "_URL") or cfg.get("url") or ""


MAX_ITEMS = 3


def _line(*parts: Any) -> Text:
    return " - ".join(str(p) for p in parts if p not in (None, "", False))


def card_text(c: Dict[Text, Any]) -> List[Text]:
    """One card of a chat_api module (Module 4) as plain text lines."""
    t, out = c.get("type"), []
    if t == "directions_card":
        out.append("Route: %s -> %s" % (c.get("from", "?"), c.get("to", "?")))
        out += ["%d. %s" % (i, s) for i, s in enumerate((c.get("steps") or [])[:6], 1)]
        if c.get("map_url"):
            out.append("Google Maps: " + c["map_url"])
    elif t == "facility_cards":
        for f in (c.get("cards") or [])[:MAX_ITEMS]:
            out.append("- " + _line(f.get("name"), f.get("location"), f.get("hours") and "Hours: " + f["hours"],
                                    f.get("state") and f["state"] != "UNKNOWN" and "Status: " + f["state"]))
            if f.get("directions_url"):
                out.append("  Directions: " + f["directions_url"])
    elif t == "faculty_cards":
        for f in (c.get("items") or [])[:MAX_ITEMS]:
            out.append("- " + _line(f.get("name"), f.get("campus"), f.get("building"), f.get("location")))
            if f.get("directions_url"):
                out.append("  Directions: " + f["directions_url"])
    elif t == "contact_card":
        out.append(_line(c.get("department"), c.get("location")))
        out.append(_line(c.get("phone") and "Phone: %s" % c["phone"], c.get("email") and "Email: " + c["email"]))
        if c.get("website"):
            out.append("Website: " + c["website"])
    elif t == "club_cards":
        out += ["- " + _line(k.get("name"), k.get("category"), k.get("contact_email")) for k in (c.get("clubs") or [])[:MAX_ITEMS]]
    elif t == "event_cards":
        out += ["- " + _line(e.get("title"), e.get("start_time"), e.get("venue")) for e in (c.get("events") or [])[:MAX_ITEMS]]
    elif t == "accommodation_cards":
        for a in (c.get("items") or [])[:MAX_ITEMS]:
            km = a.get("distance_km")
            out.append("- " + _line(a.get("name"), a.get("room_type"), a.get("area"), km not in (None, "") and "%s km from campus" % km, a.get("contact")))
    elif t == "faq_cards":
        out += ["Q: %s\nA: %s" % (f.get("question", ""), f.get("answer", "")) for f in (c.get("cards") or [])[:2]]
    elif t == "module_link":
        out.append(_line(c.get("label"), c.get("url")))
    return [x for x in out if x and x.strip() not in ("", "-")]


def _post(url: Text, body: Dict[Text, Any], timeout: float) -> Any:
    req = urllib.request.Request(url, data=json.dumps(body).encode("utf-8"), headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            if r.status != 200:
                return None
            return json.loads(r.read().decode("utf-8"))
    except (urllib.error.URLError, OSError, ValueError):
        return None


# Which page of a module's website goes with an answer (modules.json "site" + one of these #tabs)
TAB_FOR_CARD = {"club_cards": "clubs", "event_cards": "clubs", "accommodation_cards": "housing",
                "facility_cards": "facilities", "faculty_cards": "facilities", "faq_cards": "faq", "contact_card": "faq"}
TAB_FOR_WORDS = [("clubs", r"\b(clubs?|societ(?:y|ies)|events?|activit(?:y|ies))\b"),
                 ("housing", r"\b(hostels?|accommodations?|rooms?|condos?|stay|rent(?:al)?)\b"),
                 ("intl", r"\b(international|visa|student pass|foreign)\b"),
                 ("faq", r"\b(safety|security|emergency|contact|phone|email|faq)\b"),
                 ("facilities", r"\b(facilit(?:y|ies)|library|gym|labs?|hall|cafeteria|canteen|sports? complex|block)\b")]
TAB_LABEL = {"clubs": "See all clubs & events", "housing": "See all hostels", "facilities": "See all facilities",
             "faq": "See contacts & safety FAQ", "intl": "See international student support"}
# "show me all the clubs", "list every hostel", "browse the facilities": open the page at once
WANTS_ALL = re.compile(r"\b(show|list|see|browse|view)\b.*\b(all|every|whole|full)\b|\b(all|every)\s+(the\s+)?(clubs?|hostels?|facilit|events?|societ)|\bbrowse\b", re.I)
# A question about a whole kind of thing rather than one place: "show me the facilities in sg long",
# "what clubs are there", "list hostels near Kampar", "any events this month", "facilities in Sungai Long"
WANTS_LIST = re.compile(r"\b(show|list|see|view|what|which|any|find|give)\b.*\b(facilities|clubs|societies|hostels|accommodations?|"
                        r"condos|events|activities|places to stay)\b|\b(facilities|clubs|hostels|accommodations?|events)\s+(in|at|near|of|around)\b", re.I)


def site_link(cfg: Dict[Text, Any], text: Text, card_types: List[Text]) -> Optional[Dict[Text, Any]]:
    """A link to the page of the module's website that goes with this answer (modules.json "site"), or None.
    Routes get no link: they already come with a Google Maps link."""
    site = os.environ.get(str(cfg.get("site_env") or ""), "") or cfg.get("site")
    if not site or "directions_card" in card_types:
        return None
    tab = next((TAB_FOR_CARD[t] for t in card_types if t in TAB_FOR_CARD), None)
    if not tab:
        tab = next((t for t, words in TAB_FOR_WORDS if re.search(words, text or "", re.I)), None)
    if not tab:
        return None
    from actions import route
    campus = route.campus_of(text or "")
    url = site.split("#")[0]
    if campus:   # the page opens on that campus (student-life.html reads ?campus=)
        url += ("&" if "?" in url else "?") + "campus=" + urllib.parse.quote(campus)
    where = {"both": " for both campuses", None: ""}.get(campus, " for %s campus" % campus)
    return {"open_url": url + "#" + tab, "label": TAB_LABEL[tab] + where + " on the %s website" % (cfg.get("label") or "module"),
            "auto": bool(WANTS_ALL.search(text or "") or WANTS_LIST.search(text or ""))}


def ask_chat_api(url: Text, cfg: Dict[Text, Any], tracker: Tracker, text: Optional[Text] = None) -> Optional[Dict[Text, Any]]:
    """A module with its own chat API (format "chat_api", e.g. Module 4's POST /api/chat).
    text: send this instead of the student's message (e.g. without a leading "thanks,")."""
    from actions import route
    msg = dict(tracker.latest_message or {})
    if text is not None:
        msg["text"] = text
    msg["text"] = route.campus_norm(msg.get("text", ""))   # "sg long" -> "Sungai Long"
    js = _post(url, {"message": msg.get("text", ""), "sessionId": "module6-" + str(tracker.sender_id)},
               float(cfg.get("timeout") or TIMEOUT))
    if not isinstance(js, list):
        return None
    lines: List[Text] = []
    types: List[Text] = []
    for item in js:
        if isinstance(item, dict):
            if item.get("text"):
                lines.append(str(item["text"]))
            if isinstance(item.get("custom"), dict):
                lines += card_text(item["custom"])
                types.append(str(item["custom"].get("type")))
    if not lines:
        return None
    return {"reply": "\n".join(lines), "buttons": [], "link": site_link(cfg, msg.get("text", ""), types)}


def ask_module(key: Text, cfg: Dict[Text, Any], tracker: Tracker, text: Optional[Text] = None) -> Optional[Dict[Text, Any]]:
    """Send the latest message (or `text`) to the module. Returns {"reply": str, "buttons": [...]}, or None if it cannot answer."""
    url = module_url(key, cfg)
    if not url:
        return None
    if cfg.get("format") == "chat_api":
        return ask_chat_api(url, cfg, tracker, text)
    msg = dict(tracker.latest_message or {})
    if text is not None:
        msg["text"] = text
    body = {
        "question": msg.get("text", ""),
        "intent": (msg.get("intent") or {}).get("name", ""),
        "entities": [{"entity": e.get("entity"), "value": e.get("value")} for e in msg.get("entities", [])],
        "sender_id": tracker.sender_id,
    }
    js = _post(url, body, float(cfg.get("timeout") or TIMEOUT))
    if not isinstance(js, dict) or not str(js.get("reply") or "").strip():
        return None
    buttons = [b for b in (js.get("buttons") or []) if isinstance(b, dict) and b.get("title") and b.get("payload")]
    return {"reply": str(js["reply"]), "buttons": buttons}


class _ModuleAnswer:
    """Shared behaviour of the module actions (a mix-in, so Rasa does not register it on its own)."""
    module_key: Text = ""

    def name(self) -> Text:
        return "action_%s_answer" % self.module_key

    def run(self, dispatcher: CollectingDispatcher, tracker: Tracker, domain: DomainDict) -> List[Dict[Text, Any]]:
        from actions import estimate_chat, route
        held = estimate_chat.intercept(self, dispatcher, tracker, domain)   # an answer to the running estimate
        if held is not None:
            return held
        if self.module_key == "module4":
            moved = route.reroute(self, "module4", dispatcher, tracker, domain)   # a clear Module 3 question
            if moved is not None:
                return moved
        cfg = load_modules().get(self.module_key, {})   # read each time, so a changed URL needs no restart
        said = (tracker.latest_message or {}).get("text", "") or ""
        question = route.LEAD_IN.sub("", said).strip()
        answer = ask_module(self.module_key, cfg, tracker, question if question and question != said else None)
        if answer and route.is_fallback_reply(answer["reply"]) and not getattr(self, "_no_reroute", False):
            # the module could not answer (or says fees belong to Module 3): try Module 3 with the same words
            topic = route.module3_topic((tracker.latest_message or {}).get("text", ""))
            if topic:
                other = route.handler(topic)
                other._no_reroute = True
                return other.run(dispatcher, tracker, domain)
        if answer:
            dispatcher.utter_message(text=answer["reply"], buttons=answer["buttons"] or None)
            if answer.get("link"):   # the chat page shows it as a button, or opens it at once when "auto" is true
                dispatcher.utter_message(json_message={"data": answer["link"]})
        else:
            label = cfg.get("label") or self.module_key
            title = cfg.get("title") or "that topic"
            dispatcher.utter_message(text="That is a question about %s (%s), but %s is not answering right now "
                                          "(is its server running?). I can still help with fees, scholarships and financial aid."
                                          % (title, label, label))
        return []


# One action class per module in modules.json, e.g. ActionModule4Answer -> "action_module4_answer"
for _key in load_modules():
    _cls_name = "Action" + "".join(part.capitalize() for part in _key.split("_")) + "Answer"
    globals()[_cls_name] = type(_cls_name, (_ModuleAnswer, Action), {"module_key": _key, "__module__": __name__})
