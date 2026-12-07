# Environment Setup Guide

Copy `.env.example` to `.env` for local development. **Never commit `.env` or any credentials to Git.**

```bash
cp .env.example .env
```

## 1. Server & Application Variables

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | Yes | `development` locally, `production` on Render |
| `PORT` | Yes | Express server port (`3000` locally; injected automatically by Render) |
| `APP_URL` | Yes | Public URL of the app (e.g., `https://your-app.onrender.com`) |
| `CORS_ORIGIN` | Recommended | Comma-separated allowed origins for API requests |
| `VITE_ENABLE_DEMO_MODE` | Optional | Set `false` in production when Firebase Auth is active |

## 2. Gemini AI Variables (Server-Side Only)

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes (for live Gemini) | Google Gemini API key. Never prefix with `VITE_`. |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-2.5-flash` |

## 3. Firebase Client SDK Variables

Create a Web App in Firebase Console -> Project Settings -> Your apps and copy these values:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

> Note: Vite bakes `VITE_*` variables into the frontend bundle at build time, so on Render make sure all `VITE_FIREBASE_*` variables are configured **before** triggering the build.

## 4. Firebase Admin SDK Variables (Server-Side Only)

Generate a Service Account key in Firebase Console -> Project Settings -> Service accounts -> Generate new private key:

- `FIREBASE_PROJECT_ID`
- `FIREBASE_CLIENT_EMAIL`
- `FIREBASE_PRIVATE_KEY` (keep `\n` newlines escaped or paste multiline in Render)

Alternatively, supply the full JSON as a single variable:
- `FIREBASE_SERVICE_ACCOUNT_JSON`
