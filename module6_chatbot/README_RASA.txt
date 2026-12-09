Mooncell main chatbot - Rasa Open Source 3.6 (Team Mooncell Processor)
======================================================================
The team's ONE chatbot. Rasa understands the student's question, decides which module owns it, and passes it on.
Each module keeps its own server and data; the chatbot only connects them.

    web/chat.html  (the main chatbot page)                the student types here
            |  Socket.IO / REST, port 5006
    Rasa (this folder)                                       understands the question (intents)
            |  custom actions, port 5055
    +-------+----------------------+------------------------+
    Module 3 (fees & scholarships)   Module 4 (facilities)       more modules ... (add more)
    its Flask app, port 5000         Node.js, POST /api/chat,     their own servers
                                     port 3000 (+ its Rasa NLU
                                     on port 5005)

Modules
  Module 3  fees, scholarships, financial aid, cost estimate     DONE   actions/module3.py + actions/m3.py
            (connected deeply: it has its own actions, runs the cost estimate as a conversation, and calls Module 3's
             Flask API. Module 3's website no longer has its own chat page: /chat on port 5000 opens this chatbot.)
  Module 4  campus facilities, student life (Chan Ding Ye)       DONE   actions/modules.py + actions/modules.json
            (Module 4 already had its own chat API, so modules.json uses  "format": "chat_api"  and the chatbot
             forwards the question to http://127.0.0.1:3000/api/chat; its cards become text with links;
             each answer also links to the matching tab of Module 4's Student Life page, and "show me all
             the clubs" / "list all hostels" opens it at once: modules.json "site")
  Other teammates join the same way as Module 4. The contract and the steps are in MODULE_API.md.

Folder
  config.yml          NLU pipeline (DIET) and policies
  domain.yml          intents, entities, slots (m3_state = the running cost estimate), replies
  data/nlu.yml        training sentences (made by tools/gen_nlu.py from Module 3's data.js: every programme and scholarship)
  data/nlu_module4.yml  training sentences for every facility, hostel, club, event, contact and FAQ in Module 4
                      (made by tools/gen_nlu_module4.py from Module 4's /api/student-life)
  data/rules.yml      which action answers which intent
  data/stories.yml    a few example conversations
  actions/module3.py  Module 3 actions: fees (with per year / per trimester), scholarships, financial aid
  actions/estimate_chat.py  the cost estimate in the chat: asks programme (faculty first), qualification, grades
                      ("5A+ 3A 1A-"), A+ / A count, income, local / international, family link or UTAR alumni,
                      with buttons; every answer action checks it first, so answers stay with the running estimate
  actions/m3.py       Module 3 service client (reads /api/data, calls /api/module3/estimate)
  actions/modules.py  the shared contract: one action_<module>_answer per module in modules.json
  actions/modules.json  the teammates' modules: label, title, url, intents
  actions/route.py    second opinion on where a question belongs (Module 3 words vs. names Module 4 recognises,
                      via Module 4's /api/match); every answer action checks it and hands the question over if needed
  actions/fallback.py action_smart_fallback: when Rasa is unsure or calls it off-topic, Module 3 or Module 4 still
                      answers if either recognises the words; action_small_talk: greetings / thanks / bye / help / stop
  web/chat.html       the main chatbot page (open it in a browser)
  web/mp-widget.js    the MP Chatbot button for the module pages (bottom-right corner, follows the page topic).
                      Served on port 8006 (python -m http.server 8006 in web/); a module page adds one line:
                      <script src="http://localhost:8006/mp-widget.js" defer></script>   (Module 3: data-skip="/chat")
  tools/module_server_template.py  a ready-to-run module server for teammates (standard library only)
  tools/gen_nlu.py    makes data/nlu.yml
  tools/gen_nlu_module4.py  makes data/nlu_module4.yml (Module 4 must be running)
  credentials.yml     channels: rest and socketio (WebSocket)
  endpoints.yml       where the actions server is
  flask_rasa_proxy.py optional: /api/rasa-chat route for a Flask app (one address, no CORS)
  tests/chat_test.py  23 checks against the running bot (Module 3 and Module 4 questions)
  tests/coverage_test.py  asks about EVERY programme, scholarship, facility, hostel, club, event, contact and FAQ
                      (about 750 questions built from both modules' data) and lists anything not answered
  MODULE_API.md       for teammates: how to connect a module

Run it (PowerShell windows; the Rasa ones need  rasa-env\Scripts\activate  in this folder)
  1. Module 3:         python app.py                       (in ..\module3_fees, with MySQL started)
  2. Module 4:         in ..\module4_campus\rasa_assistant:  rasa run --enable-api --model models --port 5005
                       in ..\module4_campus:                  npm start          (see module4_campus\README.md)
  3. Actions server:   rasa run actions
  4. The bot:          rasa run --enable-api --cors "*" --port 5006
  5. Chat:             open web/chat.html in the browser
  6. Test:             python tests/chat_test.py     or     rasa shell
First time, or after changing data/ , domain.yml or config.yml:   rasa train
After adding programmes / scholarships (Module 3) or facilities / hostels / clubs / FAQs (Module 4), refresh the
training sentences first (Module 3 and Module 4 running), then train and check:
     python tools/gen_nlu.py ..\module3_fees\static\data.js
     python tools/gen_nlu_module4.py
     rasa train
     python tests/coverage_test.py
After changing actions/*.py:   restart  rasa run actions .  A changed URL in modules.json needs no restart.

Module 3 without MySQL: the actions read the data from the file given in
  $env:MODULE3_DATA_FILE = "C:\path\to\prototype1\static\data.js"     (set before  rasa run actions)
Estimates always need Module 3's app.py running (POST /api/module3/estimate).

Windows notes (Rasa 3.6)
  - If "rasa shell" / "rasa run" fails with
      OSError: [WinError 123] ... local_model_storage.py line 125 ... tar.extractall(f"\\\\?\\{temporary_directory}")
    open  rasa-env\Lib\site-packages\rasa\engine\storage\local_model_storage.py  and change that line to
      tar.extractall(temporary_directory)
  - Keep  session_persistence: false  in credentials.yml. With true, Rasa 3.6 and python-socketio 5.10+ lose every
    Socket.IO answer (Rasa calls enter_room() without await), and web pages wait forever.

What it can do now
  The chatbot answers short questions itself, and sends the student to Module 3's website for the full pages:
  "How much is Computer Science?"                 Module 3: fee in the chat (total, per year, per trimester), plus
                                                  a button that starts the cost estimate for it
  "How much are Accounting and Nursing?"          Module 3: the fee of each programme named
  "Show me all the programme fees"                opens Module 3's fee table              (SITE/fees)
  "Which scholarships can I get with STPM?"       Module 3: the rules in the chat, plus a button to the full list
  "List all scholarships for STPM"                opens Module 3's scholarship list, STPM  (SITE/scholarships?qual=STPM)
  "Tell me about the study grant"                 Module 3: financial aid rules, plus a button to the aid page
  "Estimate my cost for Accounting, I am international"
                                                  the cost estimate in the chat: asks the qualification, grades,
                                                  income and family link with buttons, then shows the fee, best
                                                  scholarship, grants and total (Module 3's engine works it out);
                                                  "what if I am local?" works it out again; "stop" ends it
  "I need financial help, my family is B40"       Module 3: the needs-based aid you apply for
  "Where is the library?" / "Is the library open now?" / "I want to join a sports club"
  "How do I get from Library to Faculty of Science?"
                                                  Module 4: answered by its server (location, hours, route with a
                                                  Google Maps link, clubs, events, contacts); if it is not running,
                                                  the bot says Module 4 is not answering and Module 3 still works
  Nonsense or other topics ("blah blah", "tell me a joke") get the "I did not understand" reply (intent out_of_scope).
  SITE is Module 3's website, default http://127.0.0.1:5000 (MODULE3_SITE_URL to change it).
  Pages are opened by web/chat.html in a new tab; if the browser blocks it, the button under the answer opens it.
  Starting everything at once: double-click start_all.bat.

Web page / WebSocket
  rest:      POST http://localhost:5006/webhooks/rest/webhook   {"sender": "id", "message": "hi"}
  socketio:  Socket.IO on http://localhost:5006 (events user_uttered / bot_uttered), switched on in credentials.yml.
  The chat page is web/chat.html only. The modules' own websites do not talk to Rasa: Rasa calls the modules.

Training is repeatable: config.yml fixes random_seed, so the same data gives the same model on every computer.

Limits
  Rasa picks the closest intent it was trained on, so unusual wording can be misread; unknown input gets
  the "I did not understand" reply. Module 3's fee and scholarship numbers are never made up: they come from its data.
