Module 3 prototype 4 - how to run
================================

1. Start MySQL (for XAMPP: open the XAMPP Control Panel and start MySQL).
2. Import the data: open phpMyAdmin, go to "Import", and choose module3_mysql.sql
   (or run:  mysql -u root -p < module3_mysql.sql).
   This creates the database "admission_chatbot" with the tables programmes and scholarships.
3. Install the packages (once):   pip install -r requirements.txt
4. If your MySQL user or password is not root with an empty password, change DB_CONFIG at
   the top of app.py (or set the environment variables DB_USER and DB_PASSWORD).
5. Start the server:              python app.py
6. Open http://127.0.0.1:5000 in the browser.

If the database cannot be reached, the page falls back to static/data.js (a copy of the same data),
and the footer tells you which source was used.

Pages (Prototype 3 and 4)
-------------------
http://127.0.0.1:5000/         Student page with five tabs:
                               Chat (a chatbot for fees, scholarships and financial aid; it can also
                               work out your total cost from what you tell it),
                               Estimate cost (scholarship ranking, Study Grant, total cost),
                               Tuition fees (filter by level, faculty / category, campus, local or
                               international; 136 programmes: Foundation, undergraduate grouped
                               by faculty, postgraduate grouped by type of study),
                               Scholarships (all rules, filter by qualification),
                               Financial aid (Study Grant, needs-based aid, and a small question box)
http://127.0.0.1:5000/admin    Admin page: add, edit and delete programmes and scholarship rules;
                               download all data as module3_data.json; load a JSON file into MySQL

AI chatbot (Claude)
-------------------
Questions typed in the Chat tab are answered by Claude, using the programmes and scholarships
in MySQL (read fresh on every question, so changes made on /admin show up straight away).
1. Get an API key at https://platform.claude.com  (Settings > API keys).
2. Before starting the server, set it in the same terminal:
      PowerShell:  $env:ANTHROPIC_API_KEY = "sk-ant-..."
      cmd:         set ANTHROPIC_API_KEY=sk-ant-...
3. python app.py
Without a key (or without internet) the Chat tab falls back to the built-in rule-based assistant.
The buttons under the chat still use the built-in step-by-step cost estimate.
Model: claude-opus-5-5 (change with the CHAT_MODEL environment variable).

Other URLs: /api/chat (POST, AI answers), /api/data (JSON), /api/export (JSON download), /api/import (POST a file).
The admin page has no login because it is only meant to run on the local computer.

Using Module 3 from another interface (for the team)
----------------------------------------------------
The calculations are kept apart from the page, in two copies that give the same answers:
   static/module3.js   for a web page (JavaScript)
   module3_engine.py   for the server (Python), behind POST /api/module3/estimate
Both follow the class diagram: DataRepository, StudentProfile, ScholarshipMatcher, CostEstimator.

Option A - from the server (any language):
   POST http://127.0.0.1:5000/api/module3/estimate
   Content-Type: application/json
   { "programme": "P001", "studentType": "Local", "qualification": "STPM",
     "result": 2, "income": 45000, "familyLink": false }

Option B - in a web page:
   <script src="module3.js"></script>
   fetch("/api/data").then(r => r.json()).then(data => {
     var m3 = Module3.create(data);
     var reply = m3.estimate({ programme: "P001", studentType: "Local", qualification: "STPM",
                               result: 2, income: "Up to RM50,000" });
   });

Input fields
   programme      programme ID ("P001") or the exact programme name: Foundation, Bachelor or Postgraduate
   studentType    "Local" or "International"
   qualification  "SPM", "STPM", "A-Level", "UEC", "Foundation/Diploma", or "Bachelor's degree" (postgraduate)
   result         number of As (whole number), or CGPA 0.00 to 4.00 for Foundation/Diploma.
                  Not needed for "Bachelor's degree" (neither is income).
   utarAlumni     true if the student graduated from UTAR (postgraduate only): RM500 off for Malaysians,
                  RM2,000 for international students. The reply then has "alumniRebate".
   grades         instead of result, the number of subjects at each A grade (better, see below):
                    SPM { "A+": 5, "A": 3, "A-": 1 }   STPM { "A": 2, "A-": 1 }
                    A-Level { "A*": 1, "A": 2 }        UEC { "A1": 4, "A2": 3 }
                  Counted as an A: SPM A+, A, A-; STPM A only; A-Level A*, A; UEC A1, A2.
                  UTAR's SPM 100% Top Achievers tier needs 8 A+ or A (A- does not count), the 50%
                  tier needs 8 As of any kind. With only "result" this cannot be checked, so the
                  100% tier is listed in otherOptions instead. The reply's profile then shows
                  "grades" and "gradeText" (e.g. "5 A+, 2 A, 1 A-").
                  STPM A- is not counted as an A.
   income        yearly household income in RM (a number), or a band: "Up to RM50,000",
                  "RM50,001 to RM100,000", "Above RM100,000"
   familyLink     true if a sibling studies at UTAR or a sibling / parent is a UTAR alumnus (optional)

Reply when the input is fine (HTTP 200):
   { "ok": true, "programme": {...}, "currency": "RM", "programmeFee": 58500, "fixedFees": 1209,
     "ranked": [ { "rank": 1, "ruleId": "S012", "name": "...", "awardPercent": 50, "match": 1, "score": 0.7 }, ... ],
     "bestScholarship": {...}, "scholarshipValue": 28645.5, "familyGrant": null,
     "totalCost": 29854.5, "otherOptions": [ { "name": "...", "howToGet": "..." } ], "notes": [ "..." ] }
Reply when something is wrong (HTTP 400):
   { "ok": false, "errors": [ { "field": "result", "message": "The number of As must be a whole number." } ] }
   field is one of programme, studentType, qualification, result, income, entry.

Tests: python test_module3.py runs the black-box cases T1-T8, the grade cases G1-G9 and the
postgraduate cases P1-P6 (expected values worked out by hand).
