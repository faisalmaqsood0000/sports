# Hostinger Node.js Web App Deployment Guide — British Sports IPTV

This project uses a unified **React + TypeScript + Vite** frontend served by an **Express** Node.js backend, with separate development (`tsx server.ts`) and production (`node server.js`) startup entry points.

---

## 1. Recommended Hostinger Dashboard Settings (Prebuilt Deployment)

Upload `hostinger-prebuilt.zip` directly (extracted at the project root `./`) and configure your Hostinger Node.js Web App as follows:

| Setting | Value |
|---|---|
| **Framework preset** | `Express` |
| **Node.js version** | `24.x` (minimum `24.12.0`) |
| **Root directory** | `./` |
| **Package manager** | `npm` |
| **Entry file** | `server.js` |
| **Start command** | `npm start` |
| **Build command** | Leave blank for prebuilt deployment |
| **Output directory** | Leave blank for prebuilt deployment |
| **Environment** | `Production` |

> **Note:** Even with `hostinger-prebuilt.zip`, Hostinger installs production dependencies from `package.json` and `package-lock.json` (`npm ci --omit=dev` or `npm install --omit=dev`). Because `vite` is dynamically imported only in development mode, production starts cleanly with Node.js + Express (`node server.js`) and never runs Vite or `tsx`.

---

## 2. Building From Source (If Deploying From Git or Hostinger Requires a Build Step)

If your Hostinger plan requires a build command instead of blank prebuilt fields:

- **Install command:** `npm ci`
- **Build command:** `npm run build`
- **Start command:** `npm start`
- **Entry file:** `server.js`
- **Output directory:** `dist` (optional; Express serves `dist/` directly)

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
| `GEMINI_API_KEY` | Runtime | **Private (Server-only)** | Optional | Enables AI Auto-Blogging & Keyword File Topic Extraction. Core website, Global Content Explorer, 6 languages, and pre-published British Sports blogs run without it. |

No `VITE_*` build-time secrets are required or used in the frontend.

---

## 4. Production Routes & API Endpoints

- `GET /` — Serves `dist/index.html` (HTTP 200)
- `GET /pricing`, `/channel-list`, `/devices`, `/iptv-guide`, `/blog`, `/blog/:slug`, `/faq`, `/contact` — SPA routes served via Express fallback (`dist/index.html`, HTTP 200)
- `GET /api/health` — Returns `{ "status": "ok", ... }` (HTTP 200)
- `GET /api/blogs` — Returns published British Sports blogs, keyword topic queue, upload history, and Auto-Pilot scheduler state (HTTP 200)
- `GET /api/blogs/:slug` — Returns an individual blog post by slug (HTTP 200 / 404)
- `POST /api/blogs/upload-keywords` — Parses uploaded `.txt`/`.csv`/`.json` keyword files, extracts top British Sports topics via Gemini, and optionally auto-publishes immediately
- `POST /api/blogs/publish-topic` — Publishes a selected topic with verified Wikimedia Commons sports photography
- `POST /api/blogs/auto-publish` — Batch auto-publishes 1–3 British Sports articles
- `POST /api/blogs/scheduler` — Configures Auto-Pilot publishing interval & ON/OFF status
- `DELETE /api/blogs/:id` & `DELETE /api/blogs/queue/:topicId` — Removes auto-generated posts or queued topics
- `ALL /api/*` (unknown API routes) — Returns JSON `404` (`{ "error": "API endpoint not found" }`) instead of HTML
- Static assets under `/assets/*`, `/data/catalog/*`, `/favicon.svg`, and `/src/assets/images/*` — Served directly from `dist/`
