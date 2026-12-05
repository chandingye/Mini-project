# Mooncell Processor - UTAR Admission Chatbot (UCCA2513 Mini Project)

| Folder | Module | Owner |
|---|---|---|
| `module3_fees/` | Module 3 - Tuition Fees & Scholarship Information (Flask + MySQL + web UI) | Ho Guan Ting |
| `module4_campus/` | Module 4 - Campus Facilities & Student Life (Node.js + Express + MySQL + Rasa NLU) | Chan Ding Ye |
| `module6_chatbot/` | Module 6 - Main chatbot (Rasa) that links Module 3 and Module 4 | Ho Guan Ting & Chan Ding Ye |

Each person edits only their own folder, so there are no merge conflicts.

## Ports
| Service | Port |
|---|---|
| Module 3 Flask | 5000 |
| Module 4 Node.js server | 3000 |
| Module 4 Rasa NLU | 5005 |
| Rasa action server | 5055 |
| Rasa chatbot (REST + WebSocket) | 5006 |
| MySQL (XAMPP) | 3306 |

## How to run everything on one computer
1. XAMPP: start **MySQL**. Import `module3_fees/module3_mysql.sql` once (phpMyAdmin > Import).
2. Window 1 - Module 3:
       cd module3_fees
       python app.py
3. Window 2 - Module 4: see `module4_campus/README.md` (port 5001).
4. Window 3 - Rasa actions (needs the Rasa Python 3.10 environment):
       rasa-env\Scripts\activate
       cd module6_chatbot
       $env:FLASK_URL="http://127.0.0.1:5000"
       $env:MODULE4_URL="http://127.0.0.1:5001/api/module4/answer"
       rasa run actions
5. Window 4 - Rasa chatbot:
       rasa-env\Scripts\activate
       cd module6_chatbot
       rasa train          (first time only, or after editing data/ or domain.yml)
       rasa run --enable-api --cors "*" --port 5006
6. Open http://127.0.0.1:5000/chat

Module 3 works on its own (without Rasa). Rasa is only needed for the main chatbot (Module 6).
To make the website chat use Rasa, see `module6_chatbot/website_integration/`.

## Git basics
    git pull                         (get the latest from the team)
    git add .
    git commit -m "what you changed"
    git push
