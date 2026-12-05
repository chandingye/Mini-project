UTAR Fee & Scholarship chatbot - Rasa Open Source 3.6 (Team Mooncell Processor)
==============================================================================
English only. Module 3 (fees, scholarships, financial aid, cost estimate) is finished.
Module 4 (campus facilities, student life) is a placeholder for the teammate - see "Module 4" below.

Folder
  config.yml        NLU pipeline (DIET) and policies
  domain.yml        intents, entities, slots, replies, the estimate form
  data/nlu.yml      training sentences (made by tools/gen_nlu.py from static/data.js, so the programme names are real)
  data/rules.yml    how the conversation goes
  data/stories.yml  a few example conversations
  actions/          actions.py (Module 3 and the form), m3.py (data + calls to Flask)
  credentials.yml   channels: rest and socketio (WebSocket)
  endpoints.yml     where the actions server is
  flask_rasa_proxy.py  optional: /api/rasa-chat route to paste into app.py
  tests/chat_test.py   15 checks against the running bot

Run it (4 PowerShell windows; the Rasa ones need:  rasa-env\Scripts\activate , in this folder)
  1. The website:      python app.py                       (in the prototype1 folder, with MySQL started)
  2. Actions server:   rasa run actions
  3. The bot:          rasa run --enable-api --cors "*" --port 5006
  4. Test:             python tests/chat_test.py     or     rasa shell
First time, or after changing data/ , domain.yml or config.yml:   rasa train

If app.py is not running, or MySQL is off, the actions read the data from the file given in
  set MODULE3_DATA_FILE=C:\path\to\prototype1\static\data.js      (PowerShell:  $env:MODULE3_DATA_FILE = "...")
Estimates always need app.py running (POST /api/module3/estimate).

Windows note (Rasa 3.6 bug with paths): if "rasa shell" / "rasa run" fails with
  OSError: [WinError 123] ... local_model_storage.py line 125 ... tar.extractall(f"\\\\?\\{temporary_directory}")
open  rasa-env\Lib\site-packages\rasa\engine\storage\local_model_storage.py  and change that line to
  tar.extractall(temporary_directory)

What it can do (all answers come from the team's MySQL data)
  "How much is Computer Science?"                       programme fee, local and international
  "Which scholarships can I get with STPM?"             rules that apply to a qualification
  "Tell me about the study grant"                       financial aid rules
  "Estimate my cost for Accounting"                     asks programme, local/international, qualification,
                                                        result (As or CGPA) and household income, then ranks the
                                                        scholarships (0.4 x match + 0.6 x award) and gives the total
  Questions can be asked in the middle of the form; "never mind" stops it.

Module 4 (teammate)
  intents ask_facilities and ask_student_life already exist, with a few training sentences each, and call
  action_module4_answer. That action POSTs to MODULE4_URL (default http://127.0.0.1:5000/api/module4/answer):
      request   {"question": "where is the library", "intent": "ask_facilities"}
      reply     {"reply": "The library is ..."}          (HTTP 200)
  Until that route exists the bot says Module 4 is not connected yet. To add more sentences, edit the two
  intents in tools/gen_nlu.py (or data/nlu.yml), then rasa train.

Web page / WebSocket
  rest:      POST http://localhost:5006/webhooks/rest/webhook   {"sender": "id", "message": "hi"}
  socketio:  Socket.IO on http://localhost:5006 (events user_uttered / bot_uttered), switched on in credentials.yml.
  Through Flask: paste flask_rasa_proxy.py into app.py, then the page calls /api/rasa-chat.

Limits
  Rasa picks the closest intent it was trained on, so unusual wording can be misread; unknown input gets
  the "I did not understand" reply. The fee and scholarship numbers are never made up: they come from the data.
