# Production Deployment Guide (Vercel)

## Architecture Overview
The repository is configured for **Vercel** (single-project deployment with zero Firebase Authentication or Firebase Storage requirements):
- **Static Frontend (Vercel CDN):** `npm run build:client` (`vite build`) outputs React + Tailwind + Recharts assets into `dist/`, served directly from Vercel's global CDN.
- **Backend API (Vercel Node.js Functions):** [`api/[...route].ts`](../api/%5B...route%5D.ts) and [`api/index.ts`](../api/index.ts) expose the Express app factory from [`server/app.ts`](../server/app.ts) for all `/api/*` endpoints (`/api/health`, `/api/session/demo`, `/api/ai/analyze`, `/api/documents/analyze`, `/api/approvals/authorize`).
- **SPA Routing:** [`vercel.json`](../vercel.json) rewrites non-API routes (`/((?!api(?:/|$)).*)`) to `/index.html`, ensuring direct navigation and browser refresh on `/students`, `/dashboard`, `/activities`, etc. work cleanly without intercepting `/api/*`.
- **Local Development:** `npm run dev` still runs `server.ts`, mounting `createApiApp()` alongside Vite HMR middleware.

---

## Vercel Dashboard Deployment Steps
1. Open [Vercel Dashboard](https://vercel.com/new) and import `preethi1918/AI-powered-institution-intelligence-platform` (`main` branch).
2. Vercel detects [`vercel.json`](../vercel.json):
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build:client`
   - **Output Directory:** `dist`
3. Under **Environment Variables**, configure only:
   - `NODE_ENV` = `production`
   - `GEMINI_API_KEY` = *(optional)* your Google AI Studio API key (if omitted, `/api/ai/analyze` automatically returns structured fallback responses)
   *(Do not add any `VITE_FIREBASE_*` or `FIREBASE_*` variables.)*
4. Click **Deploy**.

---

## Post-Deployment Verification
Once deployed to `https://<your-project>.vercel.app`:
1. `GET https://<your-project>.vercel.app/api/health` -> expects `200 OK` with `status: "ok"`, `mode: "demo"`, and `platform: "vercel"`.
2. `GET https://<your-project>.vercel.app/api/session/demo` -> expects `200 OK` with demo actor info.
3. `POST https://<your-project>.vercel.app/api/ai/analyze` -> returns Gemini response (or `source: "fallback"` if `GEMINI_API_KEY` is unset).
4. Open `/dashboard`, `/students`, and `/activities` and refresh the browser (`F5`) -> confirms SPA routing works directly on refresh.

*(Note: [`render.yaml`](../render.yaml) remains available as an optional alternative blueprint for Node.js container hosting.)*
