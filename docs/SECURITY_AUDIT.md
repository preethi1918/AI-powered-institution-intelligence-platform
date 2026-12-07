# Security & Demo Boundaries Audit — AI-Powered Institutional Intelligence Platform

## 1. Secrets & Environment Hygiene
- `GEMINI_API_KEY` and any optional Firebase Admin credentials are strictly server-side in `server/config/env.ts` and are never prefixed with `VITE_` or exposed in the client bundle.
- `.gitignore` excludes `.env*` while keeping `.env.example` committed with placeholder values only.
- `/api/health` exposes only boolean configuration readiness flags (`geminiConfigured`, `serverFirestoreConfigured`), never secret values.

## 2. Demonstration Role Selection Boundary
- Firebase Authentication has been removed; access uses a password-free **Demo Role-Selection Screen** (`src/components/auth/DemoRoleSelector.tsx`).
- Demo role selection (`X-Demo-*` headers parsed by `server/middleware/auth.ts`) is **for demonstration and workflow preview only** and is explicitly labeled as **not** providing real authentication or authorization security.
- Institutional changes in demo mode persist only in browser `localStorage` (`src/services/dataService.ts`), are not shared across users or devices, and may be lost if browser storage is cleared.

## 3. Cloud Storage & Firestore Lockdown
- Firebase Storage client SDK, `storageService.ts`, and `storage.rules` have been removed; cloud file upload UI is disabled and labeled (`Cloud Upload Disabled (Demo)`).
- `firestore.rules` is locked down (`allow read, write: if false;`) so direct client reads/writes are never permitted without authentication.

## 4. AI Governance & Data Minimization
- `server/services/aiAssistant.ts` (`sanitizeContextForRole`) strips confidential PII and scopes data to `departmentId` for `hod`/`faculty` demo callers before sending context to Gemini or fallback handlers.
- `server/services/documentIntelligence.ts` inspects pre-loaded sample documents or local text snippets to assist human reviewers and never grants official verification or approval automatically.

## 5. HTTP Hardening & Rate Limiting
- `server/middleware/security.ts` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, HSTS in production, CORS origin allowlisting, request IDs, and API rate limiting (`120 req/min` per IP/route).
