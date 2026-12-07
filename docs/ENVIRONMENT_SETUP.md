# Environment Setup Guide

Copy `.env.example` to `.env` for local development. **Never commit `.env` or any credentials to Git.**

```bash
cp .env.example .env
```

> Firebase Authentication and Firebase Storage are **not required** and have been removed from the frontend. The application starts immediately with a demo role-selection screen and browser-local storage (`localStorage`).

## 1. Server & Application Variables

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | Yes | `development` locally, `production` on Render |
| `PORT` | Yes | Express server port (`3000` locally; injected automatically by Render) |
| `APP_URL` | Recommended | Public URL of the app (e.g., `https://your-app.onrender.com`) |
| `CORS_ORIGIN` | Optional | Comma-separated allowed origins for API requests |

## 2. Gemini AI Variables (Server-Side Only)

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Optional (for live Gemini) | Google Gemini API key. Never prefix with `VITE_`. If omitted, the server returns deterministic fallback institutional responses. |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-2.5-flash` |

## 3. Optional Server-Side Firestore Variables (Not Required for Demo Mode)

If you later configure server-only Firestore via Firebase Admin SDK (`server/lib/firebaseAdmin.ts`), provide a Service Account key on the server only:

- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY`
- or `FIREBASE_SERVICE_ACCOUNT_JSON`

Direct browser access to Firestore is disabled (`allow read, write: if false;` in `firestore.rules`).
