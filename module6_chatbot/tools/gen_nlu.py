"""Writes data/nlu.yml from the programmes in static/data.js, so the training sentences use the real programme names.
Run from the project folder:   python tools/gen_nlu.py "<path to static/data.js>"
English only."""
import json, random, re, sys

path = sys.argv[1] if len(sys.argv) > 1 else "../static/data.js"
text = open(path, encoding="utf-8").read()
data = json.loads(text[text.index("{"):text.rindex("}") + 1])["module3"]
programmes = data["programmes"]
random.seed(7)


def alias(name):
    """Short way a student would say it: no 'Bachelor of', no '(Honours)'."""
    a = re.sub(r"\((Honours|Hons)\)", "", name, flags=re.I)
    a = re.sub(r"\bwith Honours\b", "", a, flags=re.I)
    a = re.sub(r"^(Bachelor|Master|Foundation)( of| in)?\s+", "", a, flags=re.I)
    return re.sub(r"\s+", " ", a).strip(" -")


names = []
for p in programmes:
    for n in (p["name"], alias(p["name"])):
        if n and n not in names:
            names.append(n)
for extra in ["CS", "computer science", "accounting", "software engineering", "business administration"]:
    if extra not in names:
        names.append(extra)

# programme names that are safe to write inside [..](programme) (no brackets or commas)
safe = [alias(p["name"]) for p in programmes if not re.search(r"[()\[\],]", alias(p["name"])) and len(alias(p["name"])) > 2]
safe = sorted(set(safe))
sample = random.sample(safe, min(45, len(safe)))
for must in ["Computer Science", "Accounting", "Software Engineering"]:
    if must in safe and must not in sample:
        sample.append(must)
sample += ["CS"]

LOCAL = ["local", "Malaysian", "domestic"]
INTL = ["international", "foreign", "overseas"]
STYPE = LOCAL + INTL
QUAL = ["SPM", "STPM", "A-Level", "A Levels", "UEC", "Diploma", "Foundation", "Bachelor's degree"]
UG_QUAL = ["STPM", "A-Level", "A Levels", "UEC", "Diploma", "Foundation"]
INCOME = ["45000", "RM 60,000", "30000", "RM120,000", "Up to RM50,000", "Above RM100,000", "RM50,001 to RM100,000", "80000", "20000"]


def P():
    return "[" + random.choice(sample) + "](programme)"


def T():
    return "[" + random.choice(STYPE) + "](student_type)"


def Q(pool=QUAL):
    return "[" + random.choice(pool) + "](qualification)"


def N():
    return "[" + random.choice(["2", "3", "4", "1", "5", "two", "three"]) + "](result)"


def I():
    return "[" + random.choice(INCOME) + "](income)"


def many(templates, k):
    out = []
    for t in templates:
        for _ in range(k if "{" in t else 1):
            s = (t.replace("{P}", P()).replace("{T}", T()).replace("{Q}", Q()).replace("{UQ}", Q(UG_QUAL))
                  .replace("{N}", N()).replace("{I}", I()))
            if s not in out:
                out.append(s)
    return out


intents = {}
intents["greet"] = ["hi", "hello", "hey", "good morning", "good afternoon", "good evening", "hey there", "hello there", "hi bot", "yo", "greetings"]
intents["goodbye"] = ["bye", "goodbye", "see you", "see you later", "that is all", "thanks bye", "have a nice day", "talk to you later", "ok bye"]
intents["affirm"] = ["yes", "yep", "yeah", "sure", "of course", "ok", "okay", "correct", "that is right", "yes please", "sounds good", "go ahead"]
intents["deny"] = ["no", "nope", "no thanks", "not really", "never", "i don't think so", "no i don't", "not now"]
intents["thanks"] = ["thanks", "thank you", "thank you so much", "thanks a lot", "many thanks", "cheers", "much appreciated", "great thanks"]
intents["bot_challenge"] = ["are you a bot", "are you a human", "am i talking to a robot", "am i talking to a real person", "is this a bot", "who are you", "what are you"]
intents["ask_help"] = ["what can you do", "help", "how can you help me", "what can i ask you", "what do you know", "what questions can you answer", "show me what you can do", "i need help", "how do i use this chatbot"]
intents["stop"] = ["never mind", "cancel", "stop", "forget it", "cancel that", "stop this", "start over", "i changed my mind", "let's start again", "reset"]

intents["ask_fee"] = many([
    "how much is {P}", "what is the fee for {P}", "tuition fee of {P}", "how much does {P} cost",
    "fees for {P} for {T} students", "what is the {P} fee for {T} students", "tell me the price of {P}",
    "how expensive is {P}", "what is the total fee of {P}", "{P} fee", "how much for {P} as a {T} student",
    "what is the tuition for {P}", "can you tell me the fees of {P}", "i want to know the fee of {P}",
    "how much do {T} students pay for {P}", "what does {P} cost in total", "fee for {P}", "{P} tuition fees",
    "how much is the tuition fee", "what are the fees", "i want to know the tuition fees",
    "what is the fee for {T} students", "how much is a degree at UTAR", "what are the programme fees",
    "how much is the fee", "tell me the tuition fees", "show me the fees"], 3)

intents["ask_scholarships"] = many([
    "what scholarships are available", "which scholarships can i get with {Q}", "list all scholarships",
    "scholarships for {Q} students", "do you have any scholarship for {P}", "tell me about the Top Achievers scholarship",
    "how do i apply for a scholarship", "is there any scholarship for {T} students", "show me the scholarships",
    "what scholarships does UTAR offer", "are there scholarships for {Q} holders", "what is the Top Achievers scholarship",
    "which scholarship gives 100 percent", "what scholarships are there", "tell me about scholarships",
    "scholarship information", "what are the scholarship requirements", "do you offer scholarships",
    "scholarships for {UQ}", "which scholarships do not need an application", "what scholarships can i apply for"], 3)

intents["ask_estimate"] = many([
    "estimate my total cost", "how much will i pay in total", "i want to study {P}, how much will i pay",
    "i got {N} As in {UQ}, how much will {P} cost me", "i am a {T} student with {N} As in {UQ}",
    "calculate my fees after scholarship", "work out my cost for {P}", "can you estimate the cost for {P}",
    "my family income is {I}, what will i pay for {P}", "what scholarship can i get with {N} As in {UQ}",
    "i scored {N} As in {UQ} what scholarship do i get", "estimate the cost of {P} for a {T} student",
    "how much will {P} cost me after my scholarship", "i have {N} As in {UQ} and want to study {P}",
    "i want to join {P}", "i am interested in {P}", "i would like to apply for {P}", "can i get a scholarship for {P}",
    "what is my net cost", "calculate my total cost", "estimate my fees", "i want a cost estimate",
    "help me work out how much i need to pay", "how much will i need to pay after scholarship",
    "i am {T} and got {N} As in {UQ}", "i want to study {P} as a {T} student",
    "what will i pay for {P} with {N} As in {UQ}", "which scholarship will i get and how much will i pay",
    "i have a CGPA of 3.7 in my diploma, how much will {P} cost", "i got 3.8 CGPA in {UQ}, what scholarship can i get"], 3)

intents["ask_financial_aid"] = [
    "is there any financial aid", "tell me about the study grant", "i need financial help", "can i get help paying my fees",
    "do you have needs-based aid", "what is the study grant", "how do i apply for financial aid", "my family cannot afford the fees",
    "are there loans for students", "what financial support does UTAR give", "do you offer fee rebates", "financial assistance",
    "i need help with my tuition fees", "what is the sibling alumni grant", "fee rebate for international students",
    "how can i pay less for my studies", "what about PTPTN", "is there any financial aid for poor students", "tell me about financial aid"]

intents["ask_facilities"] = [
    "where is the library", "does UTAR have a hostel", "what sports facilities are there", "is there a gym",
    "where can i eat on campus", "do you have a swimming pool", "tell me about campus facilities", "is there parking on campus",
    "what is the wifi like", "are there labs for engineering students", "is there a clinic on campus", "how do i get to the campus",
    "what facilities does the Kampar campus have", "what facilities are at Sungai Long", "do you have accommodation for students",
    "is there a canteen", "where do students stay", "is there a bus to the campus", "what is the campus like"]

intents["ask_student_life"] = [
    "what clubs can i join", "are there student societies", "how is student life at UTAR", "what events are there for students",
    "tell me about orientation", "is there a student union", "what activities can students join", "are there sports clubs",
    "what is it like to study at UTAR", "do students have cultural activities", "can i join volunteer activities",
    "how do i make friends at university", "what happens during orientation week", "are there student exchange programmes",
    "what societies are at Sungai Long", "what is campus life like"]

inform = many([
    "{Q}", "i took {Q}", "i did {Q}", "my qualification is {Q}", "{T}", "i am {T}", "i'm a {T} student", "{T} student",
    "{N}", "{N} As", "i got {N} As", "{N} A's", "my CGPA is {N}", "{I}", "my family income is {I}", "household income is {I}",
    "about {I}", "{P}", "i want {P}", "i am interested in {P}", "{P} please", "it is {P}", "the programme is {P}",
    "3.5", "3.75", "2.9", "4.0", "3.2 CGPA", "less than 50k", "below 50000", "above 100k", "between 50k and 100k",
    "my income is 45k", "we earn about 70000 a year"], 4)
intents["inform"] = inform

yml = ["version: \"3.1\"", "", "nlu:"]
for name, ex in intents.items():
    yml.append("- intent: " + name)
    yml.append("  examples: |")
    for e in ex:
        yml.append("    - " + e)
yml.append("- lookup: programme")
yml.append("  examples: |")
for n in names:
    if not re.search(r"[\[\]]", n):
        yml.append("    - " + n)
open("data/nlu.yml", "w", encoding="utf-8").write("\n".join(yml) + "\n")
print("nlu.yml written:", sum(len(v) for v in intents.values()), "examples,", len(names), "programme names")
