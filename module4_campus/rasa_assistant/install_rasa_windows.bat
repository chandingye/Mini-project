@echo off
cd /d "%~dp0"
py -3.10 -m venv .venv
call .venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r requirements.txt
rasa train nlu
echo.
echo Rasa setup and initial training finished. Run start_rasa_windows.bat to start the NLU server.
pause
