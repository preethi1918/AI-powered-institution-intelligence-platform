# Production Deployment Guide (Render)

## Prerequisites
1. GitHub repository connected to Render (`preethi1918/AI-powered-institution-intelligence-platform`).
2. *(Optional)* A **Gemini API Key** from Google AI Studio for live AI responses (without it, the app still runs cleanly using deterministic server fallback).

Firebase Authentication and Firebase Storage are **not required** for deployment.

---

## Step 1: Deploy Express + React App on Render
This repository includes `render.yaml` configured for a single Node.js Web Service serving both `/api/*` endpoints and the built React SPA (`dist/`).

1. Go to [Render Dashboard](https://dashboard.render.com/) -> **New +** -> **Blueprint** (or **Web Service**).
2. Connect `https://github.com/preethi1918/AI-powered-institution-intelligence-platform` (`main` branch).
3. Render reads `render.yaml`:
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Under **Environment**, optionally set `GEMINI_API_KEY` (marked `sync: false` in `render.yaml` so you enter it securely in the Render dashboard). Update `APP_URL` / `CORS_ORIGIN` to match your deployed `.onrender.com` URL if different.
5. Click **Deploy** and wait until `/api/health` returns `200 OK`.

---

## Step 2: Post-Deployment Verification
Verify the live Render URL:
1. `GET https://<your-app>.onrender.com/api/health` -> confirms `status: "ok"`, `mode: "demo"`, and `services.geminiConfigured`.
2. Open `https://<your-app>.onrender.com/` -> displays the Demo Role Selection screen (`Administrator`, `Faculty`, `Student`).
3. Navigate to `https://<your-app>.onrender.com/students` or `#/students` and refresh the browser -> confirms SPA routing works after refresh.
4. Test Student/Faculty CRUD (browser `localStorage`), Approval workflow, Sample Document Inspector / Document Intelligence, Reports CSV/PDF export, and AI Assistant (Gemini or fallback).
