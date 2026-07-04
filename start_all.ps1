# Start script for CookToDo app
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "         LAUNCHING COOKTODO APP          " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

Write-Host "[1/2] Starting FastAPI Backend server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host '--- CookToDo Backend Server ---' -ForegroundColor Yellow; cd backend; .venv\Scripts\python -m uvicorn main:app --reload"

Write-Host "[2/2] Starting React Frontend server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host '--- CookToDo Frontend Server ---' -ForegroundColor Cyan; cd frontend; npm run dev"

Write-Host "-----------------------------------------" -ForegroundColor Gray
Write-Host "Success! Both servers are starting up." -ForegroundColor Green
Write-Host "  - Backend API: http://127.0.0.1:8000" -ForegroundColor Gray
Write-Host "  - Frontend App: http://localhost:5173" -ForegroundColor Gray
Write-Host "=========================================" -ForegroundColor Gray
