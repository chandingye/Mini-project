@echo off
REM Opens every window needed for the demo. Edit the paths below if your folders are different.
set ROOT=%~dp0
set RASA_ENV=C:\Users\Ho Guan Ting\rasa-env

start "Module 3 Flask" cmd /k "cd /d %ROOT%module3_fees && python app.py"
REM start "Module 4" cmd /k "cd /d %ROOT%module4_campus && python app.py"
start "Rasa actions" cmd /k "cd /d %ROOT%module6_chatbot && call %RASA_ENV%\Scripts\activate.bat && set FLASK_URL=http://127.0.0.1:5000&& set MODULE4_URL=http://127.0.0.1:5001/api/module4/answer&& rasa run actions"
start "Rasa chatbot" cmd /k "cd /d %ROOT%module6_chatbot && call %RASA_ENV%\Scripts\activate.bat && rasa run --enable-api --cors * --port 5006"
echo Make sure XAMPP MySQL is running. Then open http://127.0.0.1:5000/chat
