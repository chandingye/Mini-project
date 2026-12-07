# Setting up the Mooncell Processor system on a new computer

This guide installs the whole system on a Windows computer so every feature works, including both Rasa servers:
Module 3 (Tuition Fees & Scholarship Information), Module 4 (Campus Facilities & Student Life) and the MP Chatbot (Module 6).
It takes about 30 to 45 minutes the first time; after that, one double-click starts everything.

## 0. Install these programs (once)

| Program | Version | Used by |
| --- | --- | --- |
| Git | any | getting the code |
| XAMPP | any recent | MySQL for Module 3 and Module 4 |
| Node.js | 20 or later | Module 4 website |
| Python | **3.10, 64-bit** | both Rasa servers (Rasa 3.6 only runs on Python 3.7 to 3.10) |
| Python | 3.10 or newer | Module 3 (can be the same 3.10 install) |

When installing Python, tick "Add python.exe to PATH".

## 1. Get the code

```
git clone <repository URL>
cd Mini-project
```

If you already have it: `git pull`.

## 2. Databases

1. Open the XAMPP Control Panel and start **MySQL**.
2. Open http://localhost/phpmyadmin, choose **Import**, and import these two files one after the other:
   - `module3_fees\module3_mysql.sql` (creates `admission_chatbot`)
   - `module4_campus\database\install_all.sql` (creates `campus_life_module`)

The modules expect user `root` with an empty password. If yours is different, see step 3.

## 3. Module 3 and Module 4 packages

```
cd module3_fees
pip install -r requirements.txt
cd ..\module4_campus
copy .env.example .env
npm install
cd ..
```

Then open `module4_campus\.env` and set:

- `DB_PASSWORD=` your MySQL password (leave empty for XAMPP's default)
- `ADMIN_API_KEY=` any long private text (used to update facility status)

For Module 3, a MySQL password other than empty is set with `$env:DB_PASSWORD = "..."` before `python app.py`.

## 4. Rasa environment (Python 3.10)

Both Rasa servers share one environment, kept in your user folder:

```
py -3.10 -m venv %USERPROFILE%\rasa-env
%USERPROFILE%\rasa-env\Scripts\activate
python -m pip install --upgrade pip
pip install rasa==3.6.21
```

**Windows fix (needed once):** open `%USERPROFILE%\rasa-env\Lib\site-packages\rasa\engine\storage\local_model_storage.py`,
find the line

```
tar.extractall(f"\\\\?\\{temporary_directory}")
```

and change it to

```
tar.extractall(temporary_directory)
```

Without this, Rasa fails with `OSError: [WinError 123]` when it loads a model.

## 5. Rasa models

Trained models are not stored in Git, so each computer needs them once. Choose one:

**A. Copy them (fastest).** Ask a teammate for the `.tar.gz` files and put them in the same folders:

- `module6_chatbot\models\`
- `module4_campus\rasa_assistant\models\`

**B. Train them yourself** (with `rasa-env` activated as in step 4):

```
cd module4_campus\rasa_assistant
rasa train nlu
cd ..\..\module6_chatbot
rasa train
cd ..
```

The MP Chatbot model takes several minutes. Training is repeatable (fixed random seed), so the result matches everyone else's.

## 6. Start everything

Double-click **`start_all.bat`** in the `Mini-project` folder.

It checks this computer first and finds the Rasa environment, Python, Node.js, XAMPP and the models by itself.
If something is missing it lists it (lines marked `NO`) and stops, so fix those and run it again.
When everything is found, it opens six windows:

| Window | Port | What it is |
| --- | --- | --- |
| Module 3 - Flask | 5000 | Tuition Fees & Scholarship Information website and API |
| Module 4 - Rasa NLU | 5005 | Module 4's language model |
| Module 4 - Node | 3000 | Campus Facilities & Student Life website and API |
| Module 6 - web 8006 | 8006 | MP Chatbot page and the chat widget |
| Rasa actions | 5055 | connects the MP Chatbot to both modules |
| Rasa main chatbot | 5006 | the MP Chatbot itself |

After about 90 seconds the MP Chatbot page opens. It shows **Online** once Rasa has loaded.
To stop the system, close the six windows.

If your folders are somewhere unusual, set the path before running the file, for example
`set RASA_VENV=D:\envs\rasa-env\Scripts` or `set MODULE3_PYTHON=C:\Python310\python.exe`.

## 7. Check that it works

| Check | How | Expected |
| --- | --- | --- |
| MP Chatbot | Ask "How much is Computer Science?" and "Is the library open now?" | A fee answer from Module 3 and a facility card from Module 4 |
| Module 3 | http://127.0.0.1:5000 | Tuition Fees & Scholarship Information home page |
| Module 4 | http://localhost:3000/student-life.html | Campus Facilities & Student Life page |
| Widget | On a Module 3 or Module 4 page, click the round button at the bottom right | The MP Chatbot opens in a small window |
| Automatic test | In `module6_chatbot`, with `rasa-env` activated: `python tests/chat_test.py` | 15 of 15 passed |
| Full coverage test (optional) | `python tests/coverage_test.py` | about 672 of 673 questions answered |

## 8. Common problems

| Problem | Fix |
| --- | --- |
| Chat page stays Offline | Wait up to 2 minutes; Rasa is still loading. Check the "Rasa main chatbot" window for errors. |
| `OSError: [WinError 123]` in a Rasa window | Apply the Windows fix in step 4. |
| Module 3 or Module 4 says it cannot reach the database | Start MySQL in XAMPP; check the password in step 3. |
| `Address already in use` | That part is already running in another window; close the old one. |
| Module 3 Chat tab gives simple answers only | It is using the rule-based assistant. For Claude answers, set `$env:ANTHROPIC_API_KEY` before `python app.py` (optional). |
| Widget missing or old after an update | In Chrome, press F12, then right-click the reload button and choose "Empty cache and hard reload". |
