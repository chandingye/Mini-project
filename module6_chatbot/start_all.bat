@echo off
setlocal EnableDelayedExpansion
rem Starts everything the main chatbot needs, each in its own window, then opens the chat page.
rem   MySQL (XAMPP, if it is not running yet)  ->  Module 3 (Flask, port 5000)
rem   Module 4 (Rasa NLU port 5005, Node.js website port 3000)
rem   Main chatbot: web files (port 8006)  ->  Rasa actions (port 5055)  ->  Rasa (port 5006)  ->  web\chat.html
rem Close a window (or press Ctrl+C in it) to stop that part.
rem
rem It finds the folders by itself, so it works on any team member's computer. To force a path, set it first:
rem   set RASA_VENV=C:\path\to\rasa-env\Scripts      (the Python 3.10 environment with rasa==3.6.21)
rem   set MODULE3_PYTHON=C:\path\to\python.exe        (a Python with Flask and PyMySQL for Module 3)
rem   set XAMPP_DIR=C:\xampp
rem See SETUP.md in the Mini-project folder for the first-time installation.

set "ROOT=%~dp0"
set "MODULE3=%ROOT%..\module3_fees"
set "MODULE4=%ROOT%..\module4_campus"
set "PROBLEM="

echo Finding what this computer has ...

rem ---------- Rasa environment (Python 3.10 with rasa 3.6.21) ----------
set "VENV="
if defined RASA_VENV if exist "%RASA_VENV%\activate.bat" set "VENV=%RASA_VENV%"
for %%D in ("%USERPROFILE%\rasa-env\Scripts" "%ROOT%..\rasa-env\Scripts" "%ROOT%rasa-env\Scripts" "%MODULE4%\rasa_assistant\.venv\Scripts" "%ROOT%.venv\Scripts") do (
  if not defined VENV if exist "%%~D\activate.bat" if exist "%%~D\rasa.exe" set "VENV=%%~fD"
)
if defined VENV (
  echo  OK  Rasa environment: !VENV!
) else (
  echo  NO  No Rasa environment found. Make one as in SETUP.md step 4, or set RASA_VENV.
  set "PROBLEM=1"
)

rem ---------- Python with Flask and PyMySQL for Module 3 ----------
set "PY="
if defined MODULE3_PYTHON if exist "%MODULE3_PYTHON%" set "PY=%MODULE3_PYTHON%"
if not defined PY (
  for /f "delims=" %%P in ('where python 2^>nul') do (
    if not defined PY (
      echo %%P | find /I "WindowsApps" >nul
      if errorlevel 1 (
        "%%P" -c "import flask, pymysql" >nul 2>&1
        if not errorlevel 1 set "PY=%%P"
      )
    )
  )
)
if not defined PY (
  for /d %%D in ("%LOCALAPPDATA%\Programs\Python\Python3*") do (
    if not defined PY if exist "%%~D\python.exe" (
      "%%~D\python.exe" -c "import flask, pymysql" >nul 2>&1
      if not errorlevel 1 set "PY=%%~D\python.exe"
    )
  )
)
if not defined PY if defined VENV if exist "%VENV%\python.exe" (
  "%VENV%\python.exe" -c "import flask, pymysql" >nul 2>&1
  if not errorlevel 1 set "PY=%VENV%\python.exe"
)
if defined PY (
  echo  OK  Python for Module 3: !PY!
) else (
  echo  NO  No Python with Flask found. Run:  pip install -r module3_fees\requirements.txt
  set "PROBLEM=1"
)

rem ---------- Node.js for Module 4 ----------
where npm >nul 2>&1
if errorlevel 1 (
  echo  NO  Node.js / npm not found. Install Node.js 20 or later.
  set "PROBLEM=1"
) else (
  echo  OK  Node.js
)
if not exist "%MODULE4%\node_modules" (
  echo  NO  Module 4 packages missing. Run  npm install  in module4_campus.
  set "PROBLEM=1"
)
if not exist "%MODULE4%\.env" (
  echo  NO  module4_campus\.env missing. Copy .env.example to .env and fill in the MySQL password.
  set "PROBLEM=1"
)

rem ---------- Trained Rasa models ----------
if not exist "%ROOT%models\*.tar.gz" (
  echo  NO  No MP Chatbot model in module6_chatbot\models. Run  rasa train  there, see SETUP.md step 5.
  set "PROBLEM=1"
)
if not exist "%MODULE4%\rasa_assistant\models\*.tar.gz" (
  echo  NO  No Module 4 model in module4_campus\rasa_assistant\models. Run  rasa train nlu  there.
  set "PROBLEM=1"
)

rem ---------- XAMPP ----------
set "XAMPP="
for %%X in ("%XAMPP_DIR%" "C:\xampp" "D:\xampp") do (
  if not defined XAMPP if exist "%%~X\mysql_start.bat" set "XAMPP=%%~X"
)

if defined PROBLEM (
  echo.
  echo Fix the lines marked  NO  above, then run this file again.
  pause
  exit /b 1
)

echo.
echo Starting the MP Chatbot ...

tasklist /FI "IMAGENAME eq mysqld.exe" | find /I "mysqld.exe" >nul
if errorlevel 1 (
  if defined XAMPP (
    echo  - MySQL
    start "MySQL" /MIN cmd /c ""%XAMPP%\mysql_start.bat""
  ) else (
    echo  NO  MySQL is not running: start it in the XAMPP Control Panel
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
endlocal
