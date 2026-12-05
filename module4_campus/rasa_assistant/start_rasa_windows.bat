@echo off
cd /d "%~dp0"
call .venv\Scripts\activate.bat
rasa run --enable-api --model models --port 5005
pause
