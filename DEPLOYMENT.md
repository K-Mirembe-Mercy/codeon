# Deployment Guide — CodeOn Ventures Ltd. (`codeondigital.com`)

Zero-dollar production stack: **Neon PostgreSQL** + **Render (FastAPI)** + **Cloudflare Pages (React/Vite)** + **UptimeRobot**.

---

## 1. Neon PostgreSQL (Database)
1. Create a free project at **neon.tech** (region closest to Europe/London or Frankfurt for Uganda latency).
2. Copy the **Pooled connection string** (`postgres://...` or `postgresql://...`).
   - The backend automatically converts `postgres://` / `postgresql://` into `postgresql+asyncpg://` and enables SSL cleanly.

---

## 2. Render Web Service (`/backend`)
1. Connect your GitHub repository on **render.com** → **New Web Service** (or use `backend/render.yaml` Blueprint).
2. Exact build & start settings:
   - **Root Directory:** `backend`
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT --proxy-headers --forwarded-allow-ips "*"`
   - **Health Check Path:** `/api/health`
3. Required **Environment Variables**:
   - `PYTHON_VERSION`: `3.11.11`
   - `ENVIRONMENT`: `production`
   - `DATABASE_URL`: *(paste your Neon connection string)*
   - `JWT_SECRET`: *(generate a 48+ char random string)*
   - `ADMIN_EMAIL`: `admin@codeondigital.com` *(or your official admin email)*
   - `ADMIN_INITIAL_PASSWORD`: *(strong initial password; change it inside `/admin` after signing in)*
   - `ALLOWED_ORIGINS`: `https://codeondigital.com,https://www.codeondigital.com`
   - `ALLOWED_ORIGIN_REGEX`: `https://([a-z0-9-]+\.)*pages\.dev`
   - `LLM_API_KEY`: *(optional — Gemini `AIza...` or OpenAI-compatible key; if omitted, the grounded 162-FAQ + `codeon.md` engine answers for free)*
4. After deploy finishes, verify `https://<your-render-service>.onrender.com/api/health` returns `{"status":"ok",...}`.

---

## 3. Cloudflare Pages (`/frontend`)
1. Open **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
2. Exact build settings:
   - **Root directory:** `frontend`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Required **Environment Variable** (Production & Preview):
   - `VITE_API_URL`: `https://<your-render-service>.onrender.com` *(no trailing slash)*
4. **Custom Domain:**
   - Under **Custom domains**, add `codeondigital.com` and `www.codeondigital.com` (CNAME / DNS managed by Cloudflare).
   - Security headers, caching (`/images/*`, `/assets/*`), and SPA routing are already configured via `frontend/public/_headers` and `frontend/public/_redirects`.

---

## 4. UptimeRobot (Keep Render Warm)
1. Create a free HTTP(s) monitor at **uptimerobot.com**.
2. **URL:** `https://<your-render-service>.onrender.com/api/health`
3. **Monitoring Interval:** `14 minutes` (or `5 minutes`).
   - Even if Render sleeps between deploys, the frontend bundles verified seed data and renders at `0ms` while hydrating live CMS updates in the background.
