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
    """Short way a student would say it: no 'Bachelor of', no '(Honours)'.
    'Foundation in Arts' keeps its full name: "Arts" alone is not how students say it, and without it the model
    learns that "Foundation" is always a qualification (then "foundation in arts" starts the CGPA question)."""
    a = re.sub(r"\((Honours|Hons)\)", "", name, flags=re.I)
    a = re.sub(r"\bwith Honours\b", "", a, flags=re.I)
    a = re.sub(r"^(Bachelor|Master)( of| in)?\s+", "", a, flags=re.I)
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
# Every Foundation programme by its full name, in lower case too, the way students type it
for p in programmes:
    if p["level"] == "Foundation":
        for n in (p["name"], p["name"].lower()):
            if n not in sample and not re.search(r"[()\[\],]", n):
                sample.append(n)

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


FILL = {"P": P, "T": T, "Q": Q, "UQ": lambda: Q(UG_QUAL), "N": N, "I": I}


def fill(t):
    """Each placeholder gets its own random value, so "{P} and {P}" names two different programmes."""
    out = re.sub(r"\{(UQ|P|T|Q|N|I)\}", lambda m: FILL[m.group(1)](), t)
    if out.count("](programme)") > 1:   # the same programme twice in one question reads oddly: pick again
        names = re.findall(r"\[([^\]]+)\]\(programme\)", out)
        if len(set(names)) < len(names):
            return fill(t)
    return out


def many(templates, k):
    out = []
    for t in templates:
        for _ in range(k if "{" in t else 1):
            s = fill(t)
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
intents["out_of_scope"] = [
    "blah blah", "asdfgh", "purple monkey dishwasher", "banana phone", "lalala", "qwerty uiop", "what is the weather today",
    "tell me a joke", "who won the football match", "what is the capital of France", "can you sing a song", "order me a pizza",
    "how old is the moon", "random words here", "xyz abc", "i like turtles", "play some music", "what time is it",
    "zzz", "hmm ok banana", "do you like cats", "the quick brown fox", "lorem ipsum", "aaaa bbbb", "potato"]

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
    "how much is the fee", "tell me the tuition fees", "show me the fees",
    # fees of several programmes in one question (the action lists each of them)
    "give me {P} programme fee", "give me {P} and {P} programme fees", "give me {P}, {P} and {P} programme fee",
    "how much are {P} and {P}", "fees for {P} and {P}", "what are the fees of {P}, {P} and {P}",
    "compare the fees of {P} and {P}", "{P}, {P} and {P} fees", "show me the fees for {P} and {P}",
    "tell me the programme fees of {P} and {P}", "how much do {P} and {P} cost",
    "list the fees of {P}, {P} and {P}", "i want the fees of {P} and {P}"], 3)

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

# Extra Module 4 sentences, taken from Module 4's own Rasa training data (module4_campus/rasa_assistant/data/nlu.yml)
intents["ask_facilities"] += ['Where is the Faculty of ICT?', 'Which block is the Faculty of Science in?', 'Show me the campus library', 'Where can I find the engineering faculty?', 'Find a computer laboratory on campus', 'Where is room B105?', 'Where is the DSA office?', 'What facilities are in Student Pavilion I?', 'Find a place with student computers and Wi-Fi', 'Show me the lecture rooms in Block B', 'Is the library open now?', 'Is the gym open today?', 'Is the study area busy right now?', 'Has the gym been closed for maintenance?', 'Can you check whether the library is open?', 'Is the badminton court available now?', 'What is the latest status of the FICT building?', 'Is the gymnasium under maintenance?', 'What accommodation options are near Kampar campus?', 'Show me single room options', 'Are there twin-sharing rooms near campus?', 'What amenities are available in this accommodation?', 'Which rooms have Wi-Fi?', 'Where is this student housing located?', 'Show me studio room information', 'Do you have triple-sharing room listings?', 'How far is the accommodation from campus?', 'Can I see accommodation contact details?', 'Who should I contact about a broken air conditioner?', 'Give me the DSA contact details', 'How can I report a maintenance issue?', 'Who handles accommodation questions?', 'Can I get the student affairs email?', 'I need to contact the sports unit', 'Who can help with a campus facility problem?', 'Where is the department office?', 'How do I contact the club and societies unit?', 'Please direct my question to the right department', 'How can I contact campus security?', 'Where can I find safety information?', 'Who should I contact about campus security?', 'Where is the security office?', 'What is the campus safety procedure?', 'How do I report a security issue?', 'Is there a campus security hotline?', 'Tell me about campus safety services', 'Where can I get safety assistance?', 'How can I reach the security guard?', 'I have an emergency on campus', 'I need urgent security help', 'There is a medical emergency', 'Please show me the campus emergency number', 'Call campus security information', 'Someone needs immediate help', 'There is a fire on campus', 'I need the emergency contact now', 'How do I reach campus security urgently?', 'Please help, this is urgent', 'What are the hostel rules?', 'Does UTAR provide student accommodation?', 'Can visitors enter the campus?', 'Where can I find the accommodation FAQ?', 'What are the library rules?', 'Are there rules for using campus facilities?', 'How do I access the campus after hours?', 'Can I bring a visitor to campus?', 'Where can I read the student support FAQ?', 'What should I know before using the gym?', 'List all faculties at Kampar', 'Which faculties are available at UTAR?', 'Show me the faculty directory', 'What academic faculties are at Sungai Long?', 'Give me the list of UTAR Kampar faculties', 'Show all academic faculties', 'Which academic departments are listed at Kampar?', 'List the faculties at Sungai Long campus', 'What schools and faculties does UTAR have?', 'I want to see all faculty names', 'How do I get from Main Gate to Faculty of Information and Communication Technology (FICT)?', 'What is the way to the library from Block N?', 'Navigate from Faculty of Medicine and Health Science to the Main Gate.', 'I am at Engineering Workshop. How do I reach Faculty of Information and Communication Technology (FICT)?', 'Navigate from Block B / Learning Complex I to Engineering Workshop on the UTAR campus.', 'I am at the Faculty of Science and I want to go to the Sports Complex.', 'How do I go from Student Pavilion to the Library?', 'What is the walking route between Faculty of Engineering and Green Technology (FEGT) and Engineering Workshop?', 'I am at Sports Complex. How do I reach Faculty of Science (FSc)?', 'Could you navigate between FICT and the Faculty of Accountancy and Management?', 'What is the walking route between Library and Faculty of Science (FSc)?', 'Show me how to go from Faculty of Accountancy and Management to Faculty of Arts and Social Science.', 'Give me directions: Gym Room C108 / Gymnasium → Room C113 / Student Pavilion I.', 'Give me directions: KA Block → Heritage Hall.', 'Guide me to the Faculty of Science', 'Please guide me between the Library and Faculty of Creative Industries.', 'I am at Faculty of Information and Communication Technology; take me to Faculty of Science.', 'How do I get from the library to the cafeteria?', 'Please show walking directions from Engineering Workshop to Room B105 / Learning Complex I.', 'Starting at Faculty of Accountancy and Management (FAM), take me to Room B105 / Learning Complex I.', 'How can I get to room C113?', 'Give me a walking route to room B105', 'Take me from the Main Gate to Faculty of Accountancy and Management.', 'Give me directions: Engineering Workshop → Faculty of Information and Communication Technology (FICT).', 'How can I reach the gym from the administration block?']

intents["ask_student_life"] += ['I am interested in computer science clubs', 'Which clubs are related to engineering?', 'Can you find a cultural society?', 'I want to join a sports club', 'Are there any computer societies?', 'Show me clubs for business students', 'I enjoy baking; is there a related club?', 'Find a society for Chinese culture', 'What student clubs are available at Kampar?', 'Recommend a club based on technology interests', 'Are there any language societies?', 'I want to join a student society', 'What events are coming up on campus?', 'Show me upcoming student activities', 'Are there any workshops this week?', 'List the next campus events', 'What is happening at UTAR Kampar?', 'Are there any events organised by student clubs?', 'Show the event dates and locations', 'Find upcoming university activities', 'What events can students register for?', 'Are there any orientation activities?', 'Tell me about the next campus workshop', 'Show me future events in Kampar']

# ---- every programme and every scholarship / grant by name, so no name in Module 3's data is new to the model
def plain(name):
    return re.sub(r"\s+", " ", name.replace("[", "(").replace("]", ")")).strip()


for p in programmes:
    full, short = plain(p["name"]), plain(alias(p["name"]))
    intents["ask_fee"].append(random.choice(["how much is {}", "fee for {}", "{} fees", "tuition fee of {}", "what does {} cost"]).format(full))
    if short != full and not re.search(r"[()]", short):
        intents["ask_fee"].append("[" + short + "](programme) " + random.choice(["fees", "tuition fee", "intake", "duration"]))
    elif short != full:
        intents["ask_fee"].append(random.choice(["how much is {}", "fee of {}", "{} tuition"]).format(short))
AID_NAME = re.compile(r"grant|rebate|bursary|assist|muhibbah", re.I)
for name in sorted(set(r["name"] for r in data["scholarships"])):
    target = "ask_financial_aid" if AID_NAME.search(name) else "ask_scholarships"
    for t in random.sample(["tell me about the {}", "what is the {}", "{}", "how do i get the {}", "who can apply for the {}"], 2):
        intents[target].append(t.format(plain(name)))
intents["ask_fee"] += ["intake", "intakes", "when is the intake", "when are the intakes", "programme duration",
                       "how long is the course", "which programmes are there", "list of programmes", "what courses are offered",
                       "foundation fees", "diploma fees", "master fees", "postgraduate fees", "phd fees",
                       "international student fees", "fees for international students", "how much is a master degree",
                       "cheapest programme", "most expensive programme", "does the fee include SST"]
intents["ask_financial_aid"] += ["fee rebate", "sibling discount", "alumni grant", "ptptn", "study loan", "bursary",
                                 "fee waiver", "can i pay in instalments", "help for poor students", "emergency bursary"]
intents["ask_scholarships"] += ["STPM scholarship", "SPM scholarship", "UEC scholarship", "A-Level scholarship",
                                "sports scholarship", "merit scholarship", "scholarship requirements", "scholarship for foundation",
                                "scholarship for international students", "full scholarship", "100 percent scholarship"]

inform = many([
    "{Q}", "i took {Q}", "i did {Q}", "my qualification is {Q}", "{T}", "i am {T}", "i'm a {T} student", "{T} student",
    "{N}", "{N} As", "i got {N} As", "{N} A's", "my CGPA is {N}", "{I}", "my family income is {I}", "household income is {I}",
    "about {I}", "{P}", "i want {P}", "i am interested in {P}", "{P} please", "it is {P}", "the programme is {P}",
    "3.5", "3.75", "2.9", "4.0", "3.2 CGPA", "less than 50k", "below 50000", "above 100k", "between 50k and 100k",
    "my income is 45k", "we earn about 70000 a year"], 4)
intents["inform"] = inform

yml = ["version: \"3.1\"", "", "nlu:"]
seen = set()   # one sentence, one intent: a sentence listed under two intents would confuse the model
for name, ex in intents.items():
    yml.append("- intent: " + name)
    yml.append("  examples: |")
    for e in ex:
        key = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", e).strip().lower()
        if key in seen:
            continue
        seen.add(key)
        yml.append("    - " + e)
yml.append("- lookup: programme")
yml.append("  examples: |")
for n in names:
    if not re.search(r"[\[\]]", n):
        yml.append("    - " + n)
open("data/nlu.yml", "w", encoding="utf-8").write("\n".join(yml) + "\n")
print("nlu.yml written:", sum(len(v) for v in intents.values()), "examples,", len(names), "programme names")
