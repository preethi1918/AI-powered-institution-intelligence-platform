# Production Deployment Guide (Render + Firebase)

## Prerequisites
1. GitHub repository connected to Render (`preethi1918/AI-powered-institution-intelligence-platform`).
2. A Firebase project with:
   - **Authentication** enabled (Email/Password provider)
   - **Cloud Firestore** database provisioned
   - **Firebase Storage** bucket provisioned
3. A **Gemini API Key** from Google AI Studio.

---

## Step 1: Deploy Firebase Security Rules & Indexes
Authenticate with the Firebase CLI and deploy the repository rules (`firestore.rules`, `firestore.indexes.json`, `storage.rules`):

```bash
firebase login --reauth
firebase use <your-firebase-project-id>
firebase deploy --only firestore:rules,firestore:indexes,storage
```

---

## Step 2: Deploy Express + React App on Render
This repository includes `render.yaml` configured for a single Node.js Web Service serving both `/api/*` endpoints and the built React SPA (`dist/`).

1. Go to [Render Dashboard](https://dashboard.render.com/) -> **New +** -> **Blueprint** (or **Web Service**).
2. Connect `https://github.com/preethi1918/AI-powered-institution-intelligence-platform` (`main` branch).
3. Render reads `render.yaml`:
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`
4. Add all secret/config environment variables listed in `docs/ENVIRONMENT_SETUP.md` under **Environment**.
5. Trigger deploy and wait until `/api/health` returns `200 OK`.

---

## Step 3: Post-Deployment Verification
Verify the live Render URL:
1. `GET https://<your-app>.onrender.com/api/health` -> confirms `status: "ok"` and `geminiConfigured: true`, `firebaseAdminConfigured: true`, `firebaseClientConfigured: true`.
2. Open `https://<your-app>.onrender.com/#/students` and refresh -> confirms SPA routing works after browser refresh.
3. Sign up / Sign in via Firebase Auth and create a Student/Activity record -> confirm Firestore persistence and Storage upload.
4. Test AI Institutional Assistant and Document Intelligence OCR against live Gemini API.
