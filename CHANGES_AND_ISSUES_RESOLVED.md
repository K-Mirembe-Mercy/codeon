# Changes & Issues Resolved — CodeOn Ventures Ltd. (`codeondigital.com`)

**Author / Maintainer:** Arinde Maurice (`arindemaurice16@gmail.com`)  
**Repository:** `https://github.com/arindemaurice/codeon`

This branch replaces the legacy static HTML site with a database-backed, mobile-first full-stack web application (**React + Vite + TypeScript** in `frontend/` and **Python FastAPI + SQLAlchemy Async + PostgreSQL/SQLite** in `backend/`), while preserving CodeOn's glassmorphic design language, authentic photography, and verified organisational records.

---

## Summary of Issues Worked On & Resolved by Arinde Maurice

| # | Issue / Requirement | Resolution Implemented | Status |
|---|---|---|---|
| **01** | **Static site limitation** — Legacy HTML/JSON files required editing code for every content update | Built a complete FastAPI + SQLAlchemy + JWT CMS backend (`backend/`) and `/admin` dashboard (`frontend/src/pages/AdminPage.tsx`) so non-technical authors can upload photos/PDFs, edit counters, publish articles, manage partners/events/projects/team, and read enquiries directly from the website. | **Resolved & Verified** |
| **02** | **Squeezed & imbalanced page layout** — Fixed `2420×1512` canvas scaling cramped typography and balance | Replaced fixed-canvas scaling with a fluid, mobile-first glassmorphic layout (`frontend/src/styles/app.css`) with expanded readable typography (`16px–18px` body, `Space Grotesk` headings), balanced 2-column hero, and generous section spacing. | **Resolved & Verified** |
| **03** | **Default theme & Dark-mode motion background** | Enforced **Light theme** (`data-theme="light"`) as the default (`frontend/src/lib/theme.ts`, `frontend/index.html`) and added a continuous looping, GPU-accelerated dark-mode motion background using the custom blue glass-corridor artwork (`frontend/public/assets/home/motion-bg.jpg` + `MotionBackground.tsx`), respecting `prefers-reduced-motion`. | **Resolved & Verified** |
| **04** | **Header clutter ("Quick Access" text & account avatar)** | Removed `"Quick Access"` text and removed the account avatar icon from the header (`frontend/src/components/Header.tsx`). Implemented a clean 3-dash hamburger button with automatic hover/tap dropdown navigation, plus a discreet `Admin` link in the footer (`Footer.tsx`). | **Resolved & Verified** |
| **05** | **Brand, Logo, Photo & Data Integrity** | Kept `logo*.png` undistorted, rescued and deduplicated all 29 real photo sets (`.webp` + `.jpg` fallbacks), enforced exact viewport-triggered animated counters (**`27`** Schools, **`6`** Universities, **`4,500+`** Pupils, **`700+`** Students), and kept all **7** Past Partnerships with **`AWS SBG - Victoria University`** stored and rendered as **one single combined entry**. | **Resolved & Verified** |
| **06** | **CodeOn Assistant Chatbox + 162 FAQs** | Upgraded `ChatWidget.tsx` and `backend/chat.py` with the `codeon-assistant-chatbox.html` UX: slang normalization, Levenshtein edit-distance typo tolerance, 5 quick-reply chips, a searchable **162-FAQ** browser (`assistant-faq.json`, 56 topics), live CMS fact injection, and optional `LLM_API_KEY` (Gemini/OpenAI) support with zero-cost grounded fallback. | **Resolved & Verified** |
| **07** | **Cold-start resilience & Security** | Bundled verified fallback data (`frontend/src/data/fallbackData.ts`) for `0ms` initial rendering while hydrating live updates from `GET /api/bootstrap`. Added `>2s` *"Waking up server…"* notices on forms/login, honeypot spam protection, per-IP rate limiting, bcrypt password hashing, JWT auth, and production `_headers` CSP. | **Resolved & Verified** |
| **08** | **Legacy clutter & broken asset cleanup** | Removed obsolete `/Old/`, `/website/`, `/server/`, `/functions/`, `/media/`, and duplicate root `.jpg`/`.html` files; added `frontend/scripts/check-assets.mjs` to ensure every referenced image/font exists on disk. | **Resolved & Verified** |
| **09** | **Reproducible Dev & Hosting Setup** | Added `backend/requirements.lock.txt`, `.python-version`, `.nvmrc`, `setup-dev.ps1`, `setup-dev.sh`, `backend/render.yaml`, `DEPLOYMENT.md`, and `BACKEND_GUIDE.md`. | **Resolved & Verified** |

---

## Verification Evidence (Completed Before Push)
- **TypeScript & Production Bundle:** `tsc --noEmit` and `vite build` passed with zero errors (`frontend/dist/` built cleanly).
- **Asset Integrity:** `node frontend/scripts/check-assets.mjs` verified all `36` `/images/*` and `/assets/*` references exist in `frontend/public/`.
- **FAQ Integrity:** Verified all `56` topics and `162` questions in `assistant-faq.json` map to valid topic IDs.
- **Automated Backend Integration Suite:** Passed against running `uvicorn` (`GET /api/health`, `/api/impact` = `27/6/4500/700`, `/api/partners` = `7` with `AWS SBG - Victoria University` as one entry, `/api/bootstrap`, `/api/search-index`, `/api/lead` + honeypot, `/api/chat` slang/typo + guardrails, `/api/auth/login`, `/api/admin/*` CRUD + binary upload/serve/delete).
- **Live Full-Stack HTTP & CORS Check:** Verified `200 OK` across 10 frontend routes (including `/admin`), static media assets, CORS headers, and `/api/admin/summary`.

---

## Next Steps for Reviewers & Hosting
- **How to work with the Backend & Admin CMS over the website:** See [BACKEND_GUIDE.md](BACKEND_GUIDE.md).
- **How to deploy to Neon + Render + Cloudflare Pages + UptimeRobot:** See [DEPLOYMENT.md](DEPLOYMENT.md).
- **One-command local environment setup:** Run `.\setup-dev.ps1` (Windows) or `./setup-dev.sh` (macOS/Linux).
