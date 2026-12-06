# Mooncell Processor - UTAR Admission Chatbot (UCCA2513 Mini Project)

| Folder | Module | Owner |
|---|---|---|
| `module3_fees/` | Module 3 - Tuition Fees & Scholarship Information (Flask + MySQL + web UI) | Ho Guan Ting |
| `module4_campus/` | Module 4 - Campus Facilities & Student Life (Node.js + Express + MySQL + Rasa NLU) | Chan Ding Ye |
| `module6_chatbot/` | Module 6 - Main chatbot "MP Chatbot" (Rasa + `web/chat.html`) that links Module 3 and Module 4 | Ho Guan Ting & Chan Ding Ye |

Each person edits only their own folder, so there are no merge conflicts.

## Ports

| Service | Port |
|---|---|
| Module 3 Flask | 5000 |
| Module 4 Node.js server | 3000 |
| Module 4 Rasa NLU | 5005 |
| Module 6 Rasa action server | 5055 |
| Module 6 Rasa chatbot (REST + WebSocket) | 5006 |
| Module 6 web files (chat widget `mp-widget.js`) | 8006 |
| MySQL (XAMPP) | 3306 |

## Databases (MySQL)

| Module | Database | Import file |
|---|---|---|
| Module 3 | `admission_chatbot` | `module3_fees/module3_mysql.sql` |
| Module 4 | `campus_life_module` | see `module4_campus/README.md` |

Import each file once in phpMyAdmin (`http://localhost/phpmyadmin` > Import).

## How to run everything on one computer

Start XAMPP **MySQL** first. Open each window in PowerShell from the `Mini-project` folder.
If PowerShell blocks scripts, run this first in that window:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

**Window 1 - Module 3 (port 5000)**

```powershell
cd module3_fees
python app.py
```

**Window 2 - Module 4 Rasa NLU (port 5005)**

```powershell
cd module4_campus\rasa_assistant
.venv\Scripts\Activate.ps1
rasa run --enable-api --model models --port 5005
```

**Window 3 - Module 4 Node.js (port 3000)**

```powershell
cd module4_campus
npm install
npm start
```

First-time setup for Module 4 (`.env`, virtual environment, `rasa train nlu`): see `module4_campus/README.md`.

**Window 4 - Module 6 Rasa action server (port 5055)**

```powershell
& "C:\Users\Ho Guan Ting\rasa-env\Scripts\Activate.ps1"
cd module6_chatbot
$env:FLASK_URL="http://127.0.0.1:5000"
rasa run actions
```

**Window 5 - Module 6 web files (port 8006)**: the MP Chatbot button in the bottom-right corner of the module pages

```powershell
cd module6_chatbot\web
python -m http.server 8006
```

**Window 6 - Module 6 Rasa chatbot (port 5006)**

```powershell
& "C:\Users\Ho Guan Ting\rasa-env\Scripts\Activate.ps1"
cd module6_chatbot
rasa train
rasa run --enable-api --cors "*" --port 5006
```

`rasa train` is only needed the first time, or after editing `data/` or `domain.yml`.

**Open**

- Main chatbot (Module 6): open `module6_chatbot/web/chat.html` in the browser (double-click it)
- Module 3 website: http://127.0.0.1:5000
- Module 4 website: http://localhost:3000 (Student Life page: http://localhost:3000/student-life.html)

Module 3 and Module 4 each work on their own. The Module 6 main chatbot answers fee questions from Module 3 and forwards campus facilities / student life questions to Module 4 (`http://127.0.0.1:3000/api/chat`), so Module 4 must be running for those answers.
Each module's own website keeps its own chat; the main chatbot has its own page (`web/chat.html`). How a module connects: `module6_chatbot/MODULE_API.md` and `module6_chatbot/README_RASA.txt`.

`start_all.bat` opens all the windows (Module 3, Module 4, Module 6) and then the chat page in one click (edit the paths inside `module6_chatbot/start_all.bat` if your folders are different).

## Git basics

```powershell
git pull                         # get the latest from the team (do this first)
git add .
git commit -m "what you changed"
git push
```
