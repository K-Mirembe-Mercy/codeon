# Windows PowerShell bootstrap for CodeOn Ventures full-stack local dev
$ErrorActionPreference = 'Stop'

Write-Host '==> Setting up Python FastAPI backend...' -ForegroundColor Cyan
if (-not (Test-Path 'backend\.venv\Scripts\python.exe')) {
  python -m venv backend\.venv
}
backend\.venv\Scripts\python.exe -m pip install --upgrade pip
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
if (-not (Test-Path 'backend\.env')) {
  Copy-Item 'backend\.env.example' 'backend\.env'
  Write-Host 'Created backend\.env from .env.example (SQLite local fallback active when DATABASE_URL is empty).'
}

Write-Host '==> Setting up React + Vite + TypeScript frontend...' -ForegroundColor Cyan
Push-Location frontend
npm.cmd install
if (-not (Test-Path '.env.local')) {
  Copy-Item '.env.example' '.env.local'
  Write-Host 'Created frontend\.env.local pointing to http://localhost:8000.'
}
Pop-Location

Write-Host ''
Write-Host 'Setup complete! Run these in two terminals:' -ForegroundColor Green
Write-Host '  1) Backend : cd backend; .\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000'
Write-Host '  2) Frontend: cd frontend; npm.cmd run dev'
Write-Host '  User View  : http://localhost:3000'
Write-Host '  Admin View : http://localhost:3000/admin'
