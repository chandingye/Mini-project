"""Writes data/nlu_module4.yml: training sentences for every facility, hostel, club, event, contact and FAQ that
Module 4 knows, read from Module 4's own data (GET /api/student-life), plus the short keywords students type.
Module 4 must be running (npm start). Run from the project folder, after tools/gen_nlu.py:
    python tools/gen_nlu_module4.py                       (Module 4 at http://127.0.0.1:3000)
    python tools/gen_nlu_module4.py http://host:3000      (somewhere else)
Then retrain:  rasa train
English only. Sentences already in data/nlu.yml are skipped, so the two files never disagree."""
import json
import random
import re
import sys
import urllib.request

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3000").rstrip("/")
random.seed(11)
with urllib.request.urlopen(BASE + "/api/student-life", timeout=20) as r:
    D = json.loads(r.read().decode("utf-8"))

existing = set()
for line in open("data/nlu.yml", encoding="utf-8"):
    m = re.match(r"\s+- (.*)$", line)
    if m:
        existing.add(re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", m.group(1)).strip().lower())


def clean(s):
    """Text safe for Rasa's training format: no [ ] (entity syntax), single spaces."""
    s = re.sub(r"^\[[^\]]*\]\s*", "", str(s))          # "[Kampar] question" -> "question"
    s = s.replace("[", "(").replace("]", ")").replace("–", "-").replace("—", "-")
    return re.sub(r"\s+", " ", s).strip()


def short(name):
    """The name without the part in brackets and without a ' - October 2026 ...' tail."""
    return clean(re.split(r"\s+[-–—]\s+", re.sub(r"\([^)]*\)", " ", name))[0])


def pick(templates, k):
    return random.sample(templates, min(k, len(templates)))


facilities, life = [], []
FAC_T = ["where is the {}", "is the {} open now", "tell me about the {}", "{} opening hours", "{}", "how do i get to the {}",
         "what time does the {} close", "where can i find the {}", "is the {} open today", "{} location"]
for f in D["facilities"]:
    for t in pick(FAC_T, 4):
        facilities.append(t.format(clean(f["name"])))
    if short(f["name"]) != clean(f["name"]):
        facilities.append("where is the " + short(f["name"]))

# Short names students use (the same list Module 4 matches, lib/name-match.js)
for a in ["library", "main library", "gym", "gymnasium", "sports complex", "running track", "cafeteria", "canteen",
          "food court", "student pavilion", "heritage hall", "dewan", "learning complex", "lecture complex",
          "engineering workshop", "admin block", "bird sanctuary", "utar gallery", "bronze sculptures", "ka block",
          "kb block", "mary kuok library", "sungai long library", "multipurpose hall", "locker", "lockers", "shuttle bus",
          "campus bus", "bus", "buggy", "buggy service", "mawang cafe", "mini market", "push cart", "uncle mwt",
          "estore", "ecdc", "parcel collection", "student activity centre", "bamboo pavilion", "animal farm",
          "aquaculture", "greenhouse", "agriculture park", "institute of chinese studies", "fict", "fegt", "fbf",
          "fsc", "fas", "healthy minds", "counselling centre", "wellbeing centre"]:
    facilities.append(random.choice(["where is the {}", "{}", "is the {} open", "tell me about the {}"]).format(a))
for k in ["parking", "car park", "wifi", "wi-fi", "atm", "printing", "photocopy", "clinic", "toilet", "prayer room",
          "surau", "study room", "discussion room", "computer lab", "lab", "lecture hall", "badminton court",
          "basketball court", "swimming pool", "field", "hall", "campus map", "facilities", "campus facilities",
          "Kampar campus", "Sungai Long campus", "where can i eat", "where can i study", "food on campus",
          "is there a 24 hour study area", "where can i print", "where is the nearest atm", "where can i park"]:
    facilities.append(k)

HOST_T = ["tell me about {}", "{}", "rooms at {}", "is {} near campus", "how far is {} from campus", "{} room types",
          "contact for {}", "does {} have wifi"]
for h in D["accommodation"]:
    for t in pick(HOST_T, 3):
        facilities.append(t.format(clean(h["property"])))
for k in ["hostel", "hostels", "accommodation", "where to stay", "student housing", "rooms near campus", "condo near campus",
          "single room", "twin sharing room", "master room", "hostel near Kampar", "hostel near Sungai Long",
          "where can i stay near Sungai Long", "accommodation with wifi", "cheap room near campus", "room for rent"]:
    facilities.append(k)

CON_T = ["how do i contact the {}", "{} phone number", "{} email", "{}", "where is the {} office", "{} contact"]
for c in D["contacts"]:
    for t in pick(CON_T, 3):
        facilities.append(t.format(short(c["name"]) if len(short(c["name"]).split()) >= 2 else clean(c["name"])))
for k in ["security", "campus security", "emergency", "emergency number", "police", "ambulance", "hospital",
          "first aid", "who do i call in an emergency", "DSA", "DSA office", "student affairs", "international student office",
          "visa", "student pass", "insurance", "lost and found", "report a broken aircond", "maintenance"]:
    facilities.append(k)

CLUB_T = ["tell me about the {}", "how do i join the {}", "{}", "is there a {}", "what does the {} do", "{} contact"]
for c in D["clubs"]:
    for t in pick(CLUB_T, 2):
        life.append(t.format(clean(c["name"])))
for k in ["clubs", "societies", "student clubs", "club", "society", "what clubs are there", "list of clubs",
          "sports clubs", "dance club", "music club", "volunteering", "volunteer club", "cultural society", "chinese society",
          "computer society", "badminton club", "football club", "drama club", "photography club", "debate club",
          "clubs at Sungai Long", "clubs at Kampar", "how do i start a club", "club recruitment"]:
    life.append(k)

EV_T = ["when is the {}", "{}", "tell me about the {}", "where is the {} held"]
for e in D["events"]:
    for t in pick(EV_T, 2):
        life.append(t.format(clean(e["name"])))
for k in ["events", "upcoming events", "campus events", "what is happening on campus", "orientation", "orientation week",
          "workshops", "talks this week", "competitions", "festival"]:
    life.append(k)

for q in D["faqs"]:
    life.append(clean(q["question"]))
    life.append(clean(q["question"]).lower().rstrip("?"))

out, seen = [], set()
yml = ['version: "3.1"', "", "# Generated by tools/gen_nlu_module4.py from Module 4's data. Do not edit by hand.", "nlu:"]
for intent, ex in (("ask_facilities", facilities), ("ask_student_life", life)):
    yml += ["- intent: " + intent, "  examples: |"]
    for e in ex:
        key = e.strip().lower()
        if not key or key in seen or key in existing:
            continue
        seen.add(key)
        yml.append("    - " + e.strip())
open("data/nlu_module4.yml", "w", encoding="utf-8").write("\n".join(yml) + "\n")
print("nlu_module4.yml written:", len(seen), "examples")
