# CodeOn Ventures Ltd. (`codeondigital.com`)

**Build. Solve. Belong.** — Kampala, Uganda.

Full-stack web application and CMS for **CodeOn Ventures Ltd.**, built with **React + Vite + TypeScript** (`frontend/`) and **Python FastAPI + SQLAlchemy Async + PostgreSQL/SQLite** (`backend/`)..

## Key Documentation
- **[Resolved Issues (#19–#23)](https://github.com/K-Mirembe-Mercy/codeon/issues?q=is%3Aissue+is%3Aclosed)** — All 50 resolved issues worked on by **Arinde Maurice** (`@arindemaurice`), tracked in the GitHub Issues tab.
- **[BACKEND_GUIDE.md](BACKEND_GUIDE.md)** — How to work with the FastAPI backend, `/admin` CMS portal, uploads, AI chat, and API endpoints over the website.
- **[DEPLOYMENT.md](DEPLOYMENT.md)** — Step-by-step hosting guide for **Neon PostgreSQL**, **Render**, **Cloudflare Pages**, and **UptimeRobot**.

## Directory Structure

```text
codeon-main/
├── backend/                  # Python FastAPI + SQLAlchemy (Neon PostgreSQL / local SQLite fallback)
│   ├── knowledge/            # codeon.md + assistant-faq.json (56 topics, 162 FAQs)
│   ├── auth.py               # bcrypt password hashing & JWT bearer auth
│   ├── chat.py               # Grounded CodeOn Assistant (LLM optional + slang/typo FAQ matcher)
│   ├── config.py             # Environment configuration
│   ├── database.py           # Async engine & Neon URL normalizer
│   ├── main.py               # 42 REST endpoints (/api/*, /api/auth/*, /api/admin/*)
│   ├── models.py             # SQLAlchemy ORM models
│   ├── schemas.py            # Pydantic v2 schemas
│   ├── seed.py               # Startup idempotent seeder (27/6/4500/700, 7 partners, team, events...)
│   ├── requirements.txt      # Direct Python dependencies
│   ├── requirements.lock.txt # Exact pinned freeze of tested environment
│   ├── .python-version       # Python 3.11.11
│   ├── render.yaml           # Render Web Service blueprint
│   ├── Dockerfile
│   └── .env.example
├── frontend/                 # React + Vite + TypeScript (Cloudflare Pages)
│   ├── public/               # Deduplicated .webp/.jpg photos, logos, motion-bg.jpg, _headers, _redirects, CNAME, robots.txt, sitemap.xml
│   ├── scripts/              # Asset integrity checker (check-assets.mjs)
│   ├── src/
│   │   ├── components/       # Header, Footer, MotionBackground, CommandPalette, ChatWidget, ImpactCounters, Lightbox, Layout
│   │   ├── data/             # fallbackData.ts (0ms cold-start resilience) + assistant-faq.json
│   │   ├── lib/              # api.ts, assistantMatcher.ts, siteData.tsx, theme.ts, seo.ts, markdown.tsx, types.ts
│   │   ├── pages/            # 16+ routes including /admin CMS portal
│   │   └── styles/           # Preserved legacy glass CSS + expanded app.css
│   ├── .node-version         # Node 24.24.0 (Render default)
│   ├── .nvmrc                # Node 24.24.0
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
├── setup-dev.ps1             # One-command Windows environment setup
├── setup-dev.sh              # One-command macOS/Linux environment setup
├── BACKEND_GUIDE.md
├── DEPLOYMENT.md
└── .gitignore
```

## Quick Local Setup (Environment Included)

Run the bootstrap script for your OS:
- **Windows (PowerShell):** `.\setup-dev.ps1`
- **macOS / Linux:** `chmod +x setup-dev.sh && ./setup-dev.sh`

Or set up manually:

### 1. Backend (`http://localhost:8000`)
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate   |   macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
- When `DATABASE_URL` is unset, the backend automatically uses `sqlite+aiosqlite:///./local_dev.db` and seeds all verified CodeOn data + the initial admin user (`admin@codeondigital.com` / `ChangeMe-CodeOn-2026!`, configurable via `backend/.env`).

### 2. Frontend (`http://localhost:3000`)
```bash
cd frontend
npm install
npm run dev
```
- **User View:** `http://localhost:3000`
- **Admin View (CMS):** `http://localhost:3000/admin`
- **API Swagger Docs:** `http://localhost:8000/api/docs`

## Production Hosting

See [DEPLOYMENT.md](DEPLOYMENT.md) for exact **Neon**, **Render**, **Cloudflare Pages**, and **UptimeRobot** configuration.
