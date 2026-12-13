# Backend & CMS Guide — Working With the API Over the Website

This guide explains how the **FastAPI** backend (`backend/`) powers the website (`frontend/`), how CodeOn staff manage all website content from `/admin`, and how developers can test or extend the API.

---

## 1. Managing the Website From `/admin` (No Code Required)

1. Open **`https://codeondigital.com/admin`** (or **`http://localhost:3000/admin`** locally — also linked as **Admin** in the website footer).
2. Sign in with your admin email and password (`ADMIN_EMAIL` / `ADMIN_INITIAL_PASSWORD`; local default: `admin@codeondigital.com` / `ChangeMe-CodeOn-2026!`).
3. Every tab updates the live PostgreSQL/SQLite database and refreshes the public site immediately:
   - **Overview:** Live record counts + unread enquiries badge.
   - **Impact:** Update `Schools`, `Universities`, `Pupils`, `Students`, `last_updated`, and the methodology note (`PUT /api/admin/impact`).
   - **Partners:** Add, edit, hide/show, or delete past partnerships (`AWS SBG - Victoria University` is kept as one entry). The public homepage and `/partners` page dynamically display the active total.
   - **Work / Projects:** Create/edit/delete case studies with status badges (`Live | Completed | In Progress | Prototype | Concept`), Challenge, Role, Solution, Technologies, Outcome, and cover photo upload.
   - **Events:** Publish `Upcoming` or `Past` hackathons/workshops with optional external registration URL (or built-in registration modal routed to Enquiries).
   - **Articles:** Write `Insights` or `Newsroom` articles in Markdown with cover image uploads.
   - **Team:** Manage founder and leadership profiles + portrait uploads.
   - **Gallery & Documents:** Upload classroom/team/event photos to albums and attach downloadable PDFs such as *The CodeOn Charter*.
   - **Media Library:** Upload PNG/JPG/WEBP/GIF/AVIF images or PDFs directly into database storage (`POST /api/admin/upload`, served at `/api/media/{id}/{filename}` so uploads survive Render redeploys).
   - **Enquiries:** Review submissions from `/contact` and event registrations, filter by path (`Clients`, `Schools`, `Partners`, `Events`, `General`), mark read/unread, or delete.
   - **Settings & Account:** Edit hero headline/subheadline, contact emails, WhatsApp link, URSB note, top announcement banner, and change your admin password (`POST /api/admin/password`).

---

## 2. How the Frontend Talks to the Backend

- The React app reads `VITE_API_URL` (defaults to `http://localhost:8000` in dev; set to your Render URL in Cloudflare Pages).
- On first paint (`0ms`), the frontend renders bundled verified seed data from `frontend/src/data/fallbackData.ts` so visitors never see a blank screen during Render free-tier cold starts.
- In the background, `SiteDataProvider` calls **`GET ${VITE_API_URL}/api/bootstrap`** and hydrates all live CMS updates into React state + `localStorage` cache.
- Form submissions (`POST /api/lead`), AI Assistant queries (`POST /api/chat`), Command Palette search (`GET /api/search-index`), and CMS actions (`Authorization: Bearer <jwt>`) communicate directly with FastAPI.

---

## 3. Database Modes (Local SQLite vs Neon PostgreSQL)

- **Local Development (Zero Setup):** Leave `DATABASE_URL` empty in `backend/.env`. The backend automatically uses `sqlite+aiosqlite:///./local_dev.db`, creates all tables, and seeds verified CodeOn data + the initial admin user on startup (`seed.py`).
- **Production (Neon PostgreSQL):** Set `DATABASE_URL` to your Neon pooled connection string (`postgres://...` or `postgresql://...`). `backend/database.py` automatically normalizes it to `postgresql+asyncpg://...`, configures `ssl=require`, and disables prepared-statement caching for PgBouncer compatibility.

---

## 4. AI Chat Assistant (`POST /api/chat`)

- **With `LLM_API_KEY` set:** Supports **Gemini** (`AIza...` keys auto-detected) or any **OpenAI-compatible** endpoint (`LLM_BASE_URL`, `LLM_MODEL`), grounded strictly in `backend/knowledge/codeon.md` and live CMS facts.
- **Without `LLM_API_KEY` ($0 mode):** Automatically runs the **56-topic / 162-FAQ** matcher (`backend/knowledge/assistant-faq.json`) with slang normalization and Levenshtein typo correction, falling back to keyword retrieval over `codeon.md` and live CMS counts.

---

## 5. REST API Reference

Interactive Swagger docs are available at **`/api/docs`** when the backend is running.

### Public Endpoints
| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/health` | Health check (used by UptimeRobot every 14 mins) |
| `GET` | `/api/bootstrap` | Single-call payload (settings, impact, partners + total, projects, events, articles, team, gallery, documents) |
| `GET` | `/api/impact`, `/api/partners`, `/api/projects`, `/api/events`, `/api/articles`, `/api/team`, `/api/gallery`, `/api/documents`, `/api/settings` | Individual resource endpoints |
| `GET` | `/api/search-index` | Live searchable index for the `Ctrl+K` Command Palette |
| `POST` | `/api/lead` | Saves contact/event enquiry (rate-limited, honeypot-protected) |
| `POST` | `/api/chat` | CodeOn Assistant chat response + suggested navigation links |
| `GET` | `/api/media/{id}/{filename}` | Serves uploaded images & PDFs stored in PostgreSQL/SQLite |

### Auth & Protected Admin Endpoints (`Authorization: Bearer <token>`)
| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/auth/login` | Returns JWT access token |
| `GET` | `/api/auth/me` | Validates current admin session |
| `GET` | `/api/admin/summary` | Dashboard counts & unread enquiry total |
| `PUT` | `/api/admin/impact` | Update impact counters & methodology |
| `GET` / `PUT` | `/api/admin/settings` | Read/update site copy & announcement banner |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/admin/{partners,projects,events,articles,team,gallery,documents}` | Full CRUD for all CMS collections |
| `GET` / `PUT` / `DELETE` | `/api/admin/leads` | Manage contact/event enquiries |
| `POST` / `GET` / `DELETE` | `/api/admin/upload`, `/api/admin/media` | Upload, list, and delete binary assets |
| `POST` | `/api/admin/password` | Change admin password |
