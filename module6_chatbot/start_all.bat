@echo off
rem Starts everything the main chatbot needs, each in its own window, then opens the chat page.
rem   MySQL (XAMPP, if it is not running yet)  ->  Module 3 (Flask, port 5000)
rem   Module 4 (Rasa NLU port 5005, Node.js website port 3000)
rem   Main chatbot: web files (port 8006)  ->  Rasa actions (port 5055)  ->  Rasa (port 5006)  ->  web\chat.html
rem Close a window (or press Ctrl+C in it) to stop that part.
rem The folders are found from this file's place in Mini-project; change VENV / PY / XAMPP if yours differ.

set "ROOT=%~dp0"
set "MODULE3=%ROOT%..\module3_fees"
set "MODULE4=%ROOT%..\module4_campus"
set "VENV=C:\Users\Ho Guan Ting\rasa-env\Scripts"
set "PY=C:\Users\Ho Guan Ting\AppData\Local\Programs\Python\Python315\python.exe"
set "XAMPP=C:\xampp"

echo Starting the MP Chatbot ...

tasklist /FI "IMAGENAME eq mysqld.exe" | find /I "mysqld.exe" >nul
if errorlevel 1 (
  if exist "%XAMPP%\mysql_start.bat" (
    echo  - MySQL
    start "MySQL" /MIN cmd /c ""%XAMPP%\mysql_start.bat""
  ) else (
    echo  ! MySQL is not running: start it in the XAMPP Control Panel
  )
)

echo  - Module 3 (Flask, port 5000)
start "Module 3 - Flask" cmd /k "cd /d "%MODULE3%" && "%PY%" app.py"

echo  - Module 4 Rasa NLU (port 5005)
start "Module 4 - Rasa NLU" cmd /k "cd /d "%MODULE4%\rasa_assistant" && "%VENV%\activate.bat" && rasa run --enable-api --model models --port 5005"

echo  - Module 4 website (Node.js, port 3000)
start "Module 4 - Node" cmd /k "cd /d "%MODULE4%" && npm start"

echo  - Module 6 web files (port 8006): the chat widget on the module pages
start "Module 6 - web 8006" /MIN cmd /k "cd /d "%ROOT%web" && "%PY%" -m http.server 8006"

echo  - Rasa actions (port 5055)
start "Rasa actions" cmd /k "cd /d "%ROOT%" && "%VENV%\activate.bat" && rasa run actions"

echo  - Rasa main chatbot (port 5006), this takes about a minute to load
start "Rasa main chatbot" cmd /k "cd /d "%ROOT%" && "%VENV%\activate.bat" && rasa run --enable-api --cors * --port 5006"

rem Give Rasa time to load the models (about 1 to 2 minutes), then open the chat page.
rem The page also keeps retrying by itself, so it turns Online as soon as the chatbot is ready.
echo Waiting 90 seconds for the chatbot to load ...
timeout /t 90 /nobreak >nul
start "" "%ROOT%web\chat.html"
echo Done. If the page still says Offline, wait: it connects by itself when the chatbot is ready.
