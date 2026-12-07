# Security Audit Checklist — AI-Powered Institutional Intelligence Platform

## 1. Secrets & Environment Hygiene
- All private credentials (`GEMINI_API_KEY`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_SERVICE_ACCOUNT_JSON`) are strictly server-side in `server/config/env.ts` and are never prefixed with `VITE_` or exposed in the client bundle.
- `.gitignore` excludes `.env*` while keeping `.env.example` committed with placeholder values only.
- `/api/health` exposes only boolean configuration readiness flags (`geminiConfigured`, `firebaseAdminConfigured`, `firebaseClientConfigured`), never secret values.

## 2. Authentication & Server-Side RBAC
- `server/middleware/auth.ts` verifies Firebase ID tokens via `firebase-admin/auth` (`verifyIdToken`) when configured and reads the authoritative role from Firestore `users/{uid}` instead of trusting client claims.
- `requireRoles(...)` enforces role authorization on `/api/ai/analyze`.
- `/api/approvals/authorize` enforces stage-specific role permissions (`Faculty Review`, `Coordinator Approval`, `HOD Approval`, `Admin Verification`).
- Self-registration (`src/services/authService.ts` and `firestore.rules`) restricts user-created profiles to `student` or `faculty` roles and blocks self-escalation on updates.

## 3. Firestore & Storage Security Rules
- `firestore.rules` defines access controls for all collections (`users`, `students`, `faculty`, `departments`, `activities`, `documents`, `verificationRequests`, `approvals`, `events`, `accreditationEvidence`, `notifications`, `auditLogs`, `programs`, `achievements`, `complianceItems`, `criteriaMetrics`, `reports`).
- `approvals` and `auditLogs` are append-only (`allow update, delete: if false`).
- `storage.rules` restricts uploads to authenticated users matching `request.auth.uid == userId`, validates MIME types (`application/pdf`, `image/*`, Word documents), and enforces a 25 MB size ceiling.

## 4. AI Governance & Data Minimization
- `server/services/aiAssistant.ts` (`sanitizeContextForRole`) strips confidential PII and scopes data to `departmentId` for `hod`/`faculty` callers before sending context to Gemini.
- `server/services/documentIntelligence.ts` strictly assists human reviewers and never grants official verification or approval automatically.

## 5. HTTP Hardening & Rate Limiting
- `server/middleware/security.ts` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, HSTS in production, CORS origin allowlisting, request IDs, and API rate limiting (`120 req/min` per IP/route).
