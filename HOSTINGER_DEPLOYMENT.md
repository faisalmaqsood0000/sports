# Hostinger Node.js Web App Deployment Guide — British Sports IPTV

This project uses a unified **React + TypeScript + Vite** frontend served by an **Express** Node.js backend, with separate development (`tsx server.ts`) and production (`node server.js`) startup entry points.

---

## 1. Recommended Hostinger Dashboard Settings (Prebuilt Deployment)

Upload `hostinger-prebuilt.zip` directly (extracted at the project root `./`) or deploy directly from Git (both `dist/` and `server.bundle.mjs` are tracked and NOT excluded by `.gitignore`) and configure your Hostinger Node.js Web App as follows:

| Setting | Value |
|---|---|
| **Framework preset** | `Express` |
| **Node.js version** | `24.x` (minimum `24.12.0`) |
| **Root directory** | `./` |
| **Package manager** | `npm` |
| **Entry file** | `server.js` |
| **Start command** | `npm start` |
| **Build command** | Leave blank for prebuilt deployment (or `npm run build` if Hostinger cleans `dist/`) |
| **Output directory** | Leave blank (Express serves `dist/` directly) |
| **Environment** | `Production` |

> **How production frontend resolution works:**
> - `dist/` is intentionally **not** excluded in `.gitignore` so both `dist/` (compiled frontend) and `server.bundle.mjs` (compiled backend) remain present at the project root in Git and ZIP deployments.
> - `server.bundle.mjs` resolves `dist/` relative to the application entry file first (`__dirname/dist`), then relative to `process.argv[1]`, and finally falls back to `process.cwd()/dist`.
> - Even with `hostinger-prebuilt.zip`, Hostinger installs production dependencies from `package.json` and `package-lock.json` (`npm ci --omit=dev`). Because `vite` is dynamically imported only in development mode, prebuilt startup runs immediately via `node server.js` without Vite or `tsx`.

---

## 2. Building From Source (If Hostinger Does Not Preserve Prebuilt Files)

If your Hostinger deployment pipeline strips prebuilt artifacts (`dist/` or `server.bundle.mjs`) or deploys source-only:

- **Install command:** `npm ci`
- **Build command:** `npm run build`
- **Start command:** `npm start` (or `npm run start:build` if your panel only exposes a Start command)
- **Entry file:** `server.js`
- **Output directory:** Leave blank (Express serves `dist/` directly)

As an extra safeguard, `server.js` checks for `dist/index.html` and `server.bundle.mjs` at startup. If either file is missing and build dependencies (`vite`, `esbuild`) are installed, `server.js` automatically runs `npm run build` before booting Express.

Running `npm run build` compiles:
1. Frontend static bundle into `dist/` (`dist/index.html`, `dist/assets/`, `dist/favicon.svg`, `dist/data/catalog/`, `dist/src/assets/images/`).
2. Backend Express server (including the Auto-Blogging & Keyword File Upload API) into `server.bundle.mjs` via `esbuild`.

---

## 3. Environment Variables

Configure environment variables in the Hostinger dashboard (never upload private `.env` files):

| Variable | Scope | Visibility | Required | Notes |
|---|---|---|---|---|
| `PORT` | Runtime | Server-side | Auto-injected by Hostinger | Express binds to `0.0.0.0` using `process.env.PORT` (local fallback `3000`). |
| `NODE_ENV` | Runtime | Server-side | Recommended (`production`) | `server.js` sets `process.env.NODE_ENV = 'production'` automatically. |
| `APP_URL` | Runtime | Server-side | Optional | Public deployment URL (works on custom domains, subdomains, or preview URLs). |
| `ADMIN_PASSCODE` | Runtime | **Private (Server-only)** | **Recommended** | Locks the `/admin` Auto-Blogging & Keyword Upload Panel and all write API routes. If unset on first run, `/admin` shows a one-time password setup screen. |
| `GEMINI_API_KEY` | Runtime | **Private (Server-only)** | Optional | Enables AI Auto-Blogging & Keyword File Topic Extraction inside `/admin`. Core website, Global Content Explorer, 9 languages, and pre-published British Sports blogs run without it. |

No `VITE_*` build-time secrets are required or used in the frontend.

---

## 4. Production Routes & API Endpoints

- `GET /` — Serves `dist/index.html` (HTTP 200)
- `GET /pricing`, `/channel-list`, `/devices`, `/iptv-guide`, `/blog`, `/blog/:slug`, `/faq`, `/contact`, `/admin` — SPA routes served via Express fallback (`dist/index.html`, HTTP 200)
- `GET /api/health` — Returns `{ "status": "ok", ... }` (HTTP 200)
- `GET /api/blogs` & `GET /api/blogs/:slug` — Public read-only published British Sports articles (HTTP 200)
- `GET /api/admin/status`, `POST /api/admin/setup`, `POST /api/admin/login`, `POST /api/admin/logout` — Server-verified Admin Panel authentication (signed Bearer session token)
- **Admin-Locked Endpoints (require `Authorization: Bearer <token>`, return HTTP 401 when unauthenticated):**
  - `GET /api/admin/dashboard` — Full blog, keyword queue, upload history & scheduler dashboard
  - `POST /api/blogs/upload-keywords` — Parses uploaded `.txt`/`.csv`/`.json` keyword files, extracts best British Sports topics, and optionally auto-publishes immediately
  - `POST /api/blogs/publish-topic` — Publishes a selected topic with verified Wikimedia Commons sports photography
  - `POST /api/blogs/auto-publish` — Batch auto-publishes 1–3 British Sports articles
  - `POST /api/blogs/scheduler` — Configures Auto-Pilot publishing interval & ON/OFF status
  - `DELETE /api/blogs/:id` & `DELETE /api/blogs/queue/:topicId` — Removes auto-generated posts or queued topics
- `ALL /api/*` (unknown API routes) — Returns JSON `404` (`{ "error": "API endpoint not found" }`) instead of HTML
- Static assets under `/assets/*`, `/data/catalog/*`, `/favicon.svg`, and `/src/assets/images/*` — Served directly from `dist/`
