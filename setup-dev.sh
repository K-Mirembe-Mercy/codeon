#!/usr/bin/env bash
set -euo pipefail

echo "==> Setting up Python FastAPI backend..."
if [ ! -d "backend/.venv" ]; then
  python3 -m venv backend/.venv
fi
backend/.venv/bin/python -m pip install --upgrade pip
backend/.venv/bin/python -m pip install -r backend/requirements.txt
if [ ! -f "backend/.env" ]; then
  cp backend/.env.example backend/.env
  echo "Created backend/.env from .env.example (SQLite local fallback active when DATABASE_URL is empty)."
fi

echo "==> Setting up React + Vite + TypeScript frontend..."
(
  cd frontend
  npm install
  if [ ! -f ".env.local" ]; then
    cp .env.example .env.local
    echo "Created frontend/.env.local pointing to http://localhost:8000."
  fi
)

echo ""
echo "Setup complete! Run these in two terminals:"
echo "  1) Backend : cd backend && .venv/bin/python -m uvicorn main:app --reload --port 8000"
echo "  2) Frontend: cd frontend && npm run dev"
echo "  User View  : http://localhost:3000"
echo "  Admin View : http://localhost:3000/admin"
