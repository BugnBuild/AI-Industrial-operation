@echo off
echo Starting PlantMind AI Backend...
start "PlantMind Backend" cmd /k "cd /d %~dp0backend && pip install -r requirements.txt && uvicorn main:app --reload --port 8000"
timeout /t 3
echo Starting PlantMind AI Frontend...
start "PlantMind Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"
echo.
echo PlantMind AI is starting...
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
