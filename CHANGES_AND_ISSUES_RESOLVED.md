# Changes & 50 Issues Resolved — CodeOn Ventures Ltd. (`codeondigital.com`)

**Author / Maintainer:** Arinde Maurice (`arindemaurice16@gmail.com`)  
**Repository:** `https://github.com/arindemaurice/codeon`

All **50 issues** below were worked on, fixed, and verified by **Arinde Maurice**, transforming the legacy static HTML site into a production-ready, mobile-first full-stack web application (**React + Vite + TypeScript** in `frontend/` and **Python FastAPI + SQLAlchemy Async + PostgreSQL/SQLite** in `backend/`) while preserving CodeOn Ventures Ltd.'s glassmorphic visual identity, authentic photography, and verified organisational records.

---

## A. Legacy Site Audit & Static-Site Remediation (`#01`–`#12`)

| # | Category | Issue Identified | Resolution Implemented by Arinde Maurice | Status |
|---|---|---|---|---|
| **01** | Head & Theme Parity | `index.html` lacked `<meta name="color-scheme">`, theme-color metadata, FOUC-prevention script, and dual light/dark logo variants present on inner pages. | Standardized unified React `index.html` + `initTheme()` + dual `logo-dark.png` / `logo-light.png` swap across all 16+ routes. | **Resolved** |
| **02** | Contact Channels | Contact page offered only `mailto:` links with no interactive enquiry form, arm routing, spam protection, or WhatsApp link. | Built tabbed 5-path enquiry form (`Clients`, `Schools`, `Partners`, `Events`, `General`) persisted to PostgreSQL/SQLite via `POST /api/lead` with honeypot + WhatsApp `+256 777 435942`. | **Resolved** |
| **03** | Placeholder Stats | Legacy homepage showed vague placeholder text instead of verified organisational reach metrics. | Replaced with verified company-reported counters (`27` Schools, `6` Universities, `4,500+` Pupils, `700+` Students) plus methodology and `last_updated` badge. | **Resolved** |
| **04** | Registration Badge | URSB entity details (`CODEON VENTURES LTD · Reg. No. 80043215742576`) were missing from inner pages and contained invalid `</br>` markup. | Unified registration & URSB verification notice inside the shared `Footer` component across every route and on `/about`. | **Resolved** |
| **05** | Events Structure | Events rendered as unformatted text without card layout, categories, or Upcoming/Past separation. | Built structured `EventsPage` cards with `Upcoming`/`Past` sections, category/location/date metadata, and an on-site registration modal. | **Resolved** |
| **06** | Broken & Duplicate Images | Broken `outreach_threekids.jpg` / `outreach_talking2.jpg` 404s and duplicate classroom/agency photos across pages. | Rescued and deduplicated all 29 unique photo sets (`.webp` + `.jpg` fallbacks), replaced broken paths, and enforced `check-assets.mjs`. | **Resolved** |
| **07** | Duplicated Nav Shells | Legacy pages maintained 6 separate copied HTML navigation bars prone to drift. | Consolidated into a single shared React `Layout` + `Header` + `Footer` shell rendered consistently across every route. | **Resolved** |
| **08** | Contact Location Info | Map/location details lacked accessible text address fallback for low-bandwidth visitors. | Added clear Kampala hub location cards and direct contact links on `/contact`. | **Resolved** |
| **09** | Email Link Resilience | Obfuscated email links risked breaking when client scripts failed. | Used standard semantic `<a href="mailto:...">` links (`info@`, `school@`, `chapter@codeondigital.com`) alongside database-backed lead submission. | **Resolved** |
| **10** | SEO & Social Metadata | Missing per-page titles, canonical links, Open Graph/Twitter cards, JSON-LD schema, `robots.txt`, and `sitemap.xml`. | Added `useSeo()` hook for dynamic per-route metadata, Organization JSON-LD in `index.html`, `robots.txt`, and updated 16-route `sitemap.xml`. | **Resolved** |
| **11** | Heavy Image Payloads | Large unoptimized JPEGs slowed down mobile 3G/4G loads in Kampala. | Served `.webp` primary sources with `.jpg` fallbacks, `loading="lazy"`, and `decoding="async"` via `<Img>`. | **Resolved** |
| **12** | Accessibility & Motion | Missing skip links, dialog focus/Escape handling, and `prefers-reduced-motion` safeguards. | Added skip-to-main link, accessible keyboard dialogs (`Escape`/arrows in Lightbox & Command Palette), and `prefers-reduced-motion` support on counters & backgrounds. | **Resolved** |

---

## B. Full-Stack Migration & Dynamic Admin CMS (`#13`–`#24`)

| # | Category | Issue Identified | Resolution Implemented by Arinde Maurice | Status |
|---|---|---|---|---|
| **13** | Static Site Limitation | Legacy HTML + static JSON files (`events.json`, `impact.json`) required code edits for every content change. | Built a Python **FastAPI** + SQLAlchemy async backend (`backend/`) serving live database-backed CMS content across the website. | **Resolved** |
| **14** | Neon PostgreSQL Compatibility | Standard Neon `postgres://` / `postgresql://` URLs with `sslmode`/`channel_binding` query params fail under `asyncpg` + PgBouncer. | Implemented `normalize_database_url()` in `backend/database.py` to convert URLs to `postgresql+asyncpg://`, strip unsupported libpq params, enable SSL, and disable statement caching. | **Resolved** |
| **15** | Local Zero-Config Fallback | Developers needed a database server running just to test locally. | Configured automatic SQLite fallback (`sqlite+aiosqlite:///./local_dev.db`) when `DATABASE_URL` is unset. | **Resolved** |
| **16** | Startup Database Seeder | Empty databases on first boot would serve blank pages. | Built idempotent `seed.py` startup seeder creating tables and populating verified impact metrics, 7 partners, projects, events, articles, team, 29 gallery photos, Charter doc, and initial admin account. | **Resolved** |
| **17** | Admin Authentication | No authentication existed for managing site data. | Implemented bcrypt password hashing (`backend/auth.py`), JWT bearer tokens (`POST /api/auth/login`, `GET /api/auth/me`), and `POST /api/admin/password`. | **Resolved** |
| **18** | Ephemeral Filesystem Risk | Files uploaded to local disk on Render free tier are wiped on every redeploy. | Stored uploaded PNG/JPG/WEBP/GIF/AVIF images and PDFs inside `MediaAsset` (`LargeBinary` in PostgreSQL/SQLite), served via `/api/media/{id}/{filename}`. | **Resolved** |
| **19** | Missing CMS Console | Non-technical staff had no UI to upload photos, publish news, or edit counters. | Built the 12-tab glassmorphic `/admin` CMS (`AdminPage.tsx`) for Overview, Impact, Partners, Work, Events, Articles, Team, Gallery, Documents, Media Library, Enquiries, and Site Settings. | **Resolved** |
| **20** | Upload Field Feedback | CMS image/PDF fields gave no visual confirmation of attached files or easy way to clear them. | Added inline image thumbnail previews and a one-click clear button inside `UploadField` in `AdminPage.tsx`. | **Resolved** |
| **21** | Expired Admin JWT (`401`) | Expired admin sessions stayed on the dashboard showing cryptic errors instead of prompting sign-in. | Added `handleApiError` detecting `ApiError` `status === 401` across all admin actions to clear stale tokens and return cleanly to the login card. | **Resolved** |
| **22** | Enquiries Filtering & Empty State | Filtered tabs in the Admin Enquiries inbox rendered blank space when empty. | Added explicit empty-state messaging (`No enquiries under "…" yet`) and read/unread toggles. | **Resolved** |
| **23** | Editable Site Copy & Banner | Hero headlines, emails, WhatsApp link, URSB note, and announcements were hardcoded in HTML. | Added `SiteSetting` key/value storage (`GET /api/settings`, `PUT /api/admin/settings`) editable live from `/admin`. | **Resolved** |
| **24** | Downloadable Charter PDFs | No mechanism existed to upload and serve *The CodeOn Charter* or annual reports. | Added `Document` model, `/api/documents`, `/admin` Documents tab, and dynamic download/request cards on `/impact`. | **Resolved** |

---

## C. Layout, Typography, Navigation & Theme Architecture (`#25`–`#33`)

| # | Category | Issue Identified | Resolution Implemented by Arinde Maurice | Status |
|---|---|---|---|---|
| **25** | Squeezed & Imbalanced Layout | Fixed `2420×1512` canvas scaling made text cramped and imbalanced across laptops and tablets. | Replaced fixed-stage scaling with fluid responsive containers (`max-width: 1320px`), expanded readable body copy (`16px–18px`), balanced 2-column hero, and generous spacing (`app.css`). | **Resolved** |
| **26** | Light Theme Default | Needed guaranteed light-theme default without dark flash on initial load. | Enforced `data-theme="light"` in `index.html`, `theme.ts`, and `MotionBackground.tsx`, switching to dark mode only on explicit user toggle. | **Resolved** |
| **27** | Dark-Mode Motion Background | Dark theme used a static backdrop without visual motion. | Built `MotionBackground.tsx` + CSS keyframes using the custom blue glass-corridor artwork (`motion-bg.jpg`) with continuous looped drift, light beams, sweep, and ambient glow. | **Resolved** |
| **28** | `"Quick Access"` Label Clutter | Header displayed redundant `"QUICK ACCESS"` text beside the menu toggle. | Removed `"Quick Access"` text cleanly from `Header.tsx`, leaving a minimalist 3-dash hamburger button. | **Resolved** |
| **29** | Header Account Avatar | Header included an unrelated account avatar link (`#avatar`). | Removed the account avatar from the header while adding a discreet `Admin` link inside `Footer.tsx`. | **Resolved** |
| **30** | Automatic 3-Dash Dropdown | Menu required extra clicks and lacked clear route grouping on desktop. | Built automatic hover-open (desktop fine pointer) and tap-toggle (mobile) 4-column mega-menu dropdown (`Company`, `What we do`, `Community`, `Read & connect`). | **Resolved** |
| **31** | SPA Routing Support | Direct navigation to `/admin`, `/work`, or `/about` on static hosts returned 404. | Added `frontend/public/_redirects` (`/* /index.html 200`) for Cloudflare Pages SPA routing and React Router `<Routes>`. | **Resolved** |
| **32** | Modal Z-Index Layering | Floating chat launcher (`z-index: 99999`) could sit above Command Palette (`z-index: 1000`) or Lightbox/Event modals. | Raised `.cmd-backdrop` (`100010`) and `.lightbox-backdrop, .modal-backdrop` (`100020`) above the chat widget. | **Resolved** |
| **33** | Mobile Chat Breakpoint Drift | Legacy `chat-widget.css` (`max-width: 560px`) clashed with `app.css` (`max-width: 520px`) between `521px` and `560px`. | Aligned overrides at `@media (max-width: 560px)` with explicit `top: auto; left: auto;` reset and full-screen sheet on `<= 460px`. | **Resolved** |

---

## D. CodeOn Assistant Chatbox & Search (`#34`–`#41`)

| # | Category | Issue Identified | Resolution Implemented by Arinde Maurice | Status |
|---|---|---|---|---|
| **34** | Crushed Chat Response Area | Legacy `.codeon-chip { width: 100%; min-height: 48px }` stacked 5 chips vertically (~285px), crushing replies to ~60px. | Overrode `.codeon-quick-bar` and `.codeon-panel .codeon-chip` into compact single-row horizontal pills (`min-height: 30px`), expanding the messages area (`min-height: 240px`). | **Resolved** |
| **35** | Low-Contrast Chat Bubbles | Translucent glass surfaces behind chat messages made bot responses hard to read. | Switched `.codeon-panel` and `.codeon-msg-assistant` to crisp solid surfaces (`#ffffff` / `#f4f6fa` light; `#0b1222` / `#16233a` dark) at `14.5px` (`line-height: 1.6`). | **Resolved** |
| **36** | Limited Chat Knowledge | Original static guide lacked a browsable FAQ library for common visitor questions. | Built `assistant-faq.json` with **56 topics and 162 questions** plus a searchable **FAQs (162)** drawer inside `ChatWidget.tsx`. | **Resolved** |
| **37** | Slang & Typo Failures | Informal messages (`"hw many partnrs do u hv?"`, `"lapops to skuls"`) missed exact keyword matches. | Ported slang normalization and Levenshtein edit-distance typo correction into both `frontend/src/lib/assistantMatcher.ts` and `backend/chat.py`. | **Resolved** |
| **38** | Stale Bot Counters/Events | Static chat replies wouldn't reflect edits made in `/admin`. | Injected live database `impact`, `partners`, and `Upcoming` events into `chat.py` and `assistantMatcher.ts`. | **Resolved** |
| **39** | Prompt/Homework Guardrails | General prompts could trick the assistant into writing essays or leaking system prompts. | Added `OFF_TOPIC` guardrail filter refusing homework/essays/jailbreaks and keeping answers grounded in `codeon.md`. | **Resolved** |
| **40** | Chat Event Listener Churn | `ChatWidget.tsx` re-registered `window.addEventListener('codeon:guide')` on every keystroke/render. | Stabilized via `sendRef` and empty `[]` dependency array so the listener attaches once on mount. | **Resolved** |
| **41** | Command Palette Icon Fallbacks | `/api/search-index` returned `'book-open'` and `'sun-moon'` icon keys missing from `Icon.tsx`. | Added `'book-open'` and `'sun-moon'` aliases in `Icon.tsx` so all search items render accurate icons. | **Resolved** |

---

## E. Data Integrity, Security, Resilience & DevOps (`#42`–`#50`)

| # | Category | Issue Identified | Resolution Implemented by Arinde Maurice | Status |
|---|---|---|---|---|
| **42** | Animated Counters & Live Code Card | Home counters needed `IntersectionObserver` + `1.5s` ease-out + `tabular-nums`, and the runnable code card hardcoded `27` / `6`. | Implemented `ImpactCounters.tsx` (zero decimals, `prefers-reduced-motion` instant display) and wired `HomePage.tsx` code-card output dynamically to `data.impact`. | **Resolved** |
| **43** | Partnership Count Accuracy | `AWS SBG - Victoria University` risked being split into two separate entries, inflating the count above 7. | Seeded and enforced `AWS SBG - Victoria University` as ONE combined record (`total == 7`) across `seed.py`, `fallbackData.ts`, `HomePage`, and `PartnersPage`. | **Resolved** |
| **44** | Render Cold-Start Blank Screen | Render free-tier instances sleep after 15 minutes of inactivity, delaying initial page loads. | Bundled verified seed data (`fallbackData.ts`) + `localStorage` cache for `0ms` first render, background `/api/bootstrap` hydration, and `>2s` *"Connecting/Waking up server…"* notices. | **Resolved** |
| **45** | Contact & Login Abuse | Public `POST /api/lead`, `/api/chat`, and `/api/auth/login` lacked rate limiting and bot traps. | Added invisible honeypot (`website` field silently drops bots) plus per-IP sliding-window rate limits in `backend/main.py`. | **Resolved** |
| **46** | Header Injection in File Downloads | Unsanitized uploaded `filename` was placed directly inside `Content-Disposition`. | Sanitized filenames (`re.sub(r"[^A-Za-z0-9._-]+", "-", ...)`) in `media_file()` (`backend/main.py`). | **Resolved** |
| **47** | Restrictive CSP `connect-src` | Production `_headers` CSP lacked wildcard subdomains for `*.codeondigital.com` and `*.pages.dev`. | Updated `connect-src` in `frontend/public/_headers` to cover `'self'`, `*.onrender.com`, `codeondigital.com`, `*.codeondigital.com`, and `*.pages.dev`. | **Resolved** |
| **48** | Legacy Repository Bloat | Repo contained duplicate `/Old/`, `/website/`, `/server/`, `/functions/`, `/media/`, and duplicate root `.jpg`/`.html` files. | Removed all legacy duplicates cleanly while archiving a pre-cleanup backup outside git. | **Resolved** |
| **49** | Missing Asset Verification | No automated check prevented broken `/images/*` or `/assets/*` references before deploy. | Added `frontend/scripts/check-assets.mjs` validating all 36 asset references and JPG fallbacks exist in `frontend/public/`. | **Resolved** |
| **50** | Reproducible Environment & Docs | Reviewers lacked pinned runtime/package locks and clear hosting + backend guides. | Added `requirements.lock.txt`, `.python-version`, `.nvmrc`, `setup-dev.ps1`, `setup-dev.sh`, `render.yaml`, `DEPLOYMENT.md`, `BACKEND_GUIDE.md`, and `README.md`. | **Resolved** |

---

## Verification Evidence
- **TypeScript & Production Bundle:** `tsc --noEmit` and `vite build` passed with zero errors (`frontend/dist/`).
- **Asset Integrity:** `node frontend/scripts/check-assets.mjs` verified all `36` `/images/*` and `/assets/*` references exist in `frontend/public/`.
- **FAQ Integrity:** Verified all `56` topics and `162` questions in `assistant-faq.json` map to valid topic IDs.
- **Automated Backend Integration Suite:** Passed against running `uvicorn` (`GET /api/health`, `/api/impact` = `27/6/4500/700`, `/api/partners` = `7` with `AWS SBG - Victoria University` as one entry, `/api/bootstrap`, `/api/search-index`, `/api/lead` + honeypot, `/api/chat` slang/typo + guardrails, `/api/auth/login`, `/api/admin/*` CRUD + binary upload/serve/delete).
- **Live Full-Stack HTTP & CORS Check:** Verified `200 OK` across 10 frontend routes (including `/admin`), static media assets, CORS headers, and `/api/admin/summary`.

## Further Guides
- **Working with the Backend & `/admin` CMS:** [BACKEND_GUIDE.md](BACKEND_GUIDE.md)
- **Production Hosting (Neon + Render + Cloudflare Pages + UptimeRobot):** [DEPLOYMENT.md](DEPLOYMENT.md)
- **One-Command Local Setup:** Run `.\setup-dev.ps1` (Windows) or `./setup-dev.sh` (macOS/Linux).
