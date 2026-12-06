# Repository Audit & Architecture Baseline

**Audit Date:** 2026-12-06  
**Repository:** `preethi1918/AI-powered-institution-intelligence-platform`

## 1. Existing Stack Verified
- **Frontend:** React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, Recharts 3, Lucide Icons, Motion.
- **Backend:** Express 4 (`server.ts`) running Vite middleware in dev and serving `dist/` in production, `@google/genai` SDK (`gemini-2.5-flash`).
- **Installed Cloud SDK:** `firebase` v12 (`package.json`), though not yet initialized in source files.
- **Baseline Checks:** `npm run lint` (`tsc --noEmit`) and `npm run build` (`vite build && esbuild server.ts`) both pass cleanly.

## 2. Key Architectural & Functional Gaps Identified
1. **UI Theme & Prop Mismatches:**
   - `App.tsx`, `Navbar`, `Sidebar`, `LandingPage`, `LoginPage`, `EvidenceRepository`, `VerificationWorkspace`, `ReportsView`, `AnalyticsDashboard`, `AccreditationCenter`, `ComplianceCenter`, and `System` views use a light slate theme, whereas `ExecutiveDashboard`, `StudentManagement`, `FacultyManagement`, `DepartmentManagement`, `ProgramManagement`, `ActivityManagement`, and `AchievementManagement` use dark `#131826` cards.
   - `ExecutiveDashboard` expects `openAIAssistant`, `openAddActivityModal`, and `openUploadEvidenceModal` props that `App.tsx` does not currently pass.
2. **Hardcoded / Scaled Metrics:**
   - `ExecutiveDashboard` scales counts (`students.length * 280`, `faculty.length * 35`, `activities.length * 32`, `verifiedEvidenceCount * 42`).
   - `AnalyticsDashboard` uses static arrays for category distribution and 6-month trend lines.
   - `AccreditationCenter` displays hardcoded summary badges in `frameworksList`.
3. **Persistence & Security:**
   - State is currently stored only in React state + `localStorage` (`ai_iip_app_state_v1`).
   - Missing Firebase client/admin initialization, Firestore collections (`users`, `students`, `faculty`, `departments`, `activities`, `documents`, `verificationRequests`, `approvals`, `events`, `accreditationEvidence`, `notifications`, `auditLogs`), `firestore.rules`, and `storage.rules`.
   - `UserRole` lacks `student` and `admin` roles; authentication is currently a demo switcher without Firebase Auth or server-side token verification.
4. **Workflow & Intelligence Gaps:**
   - Missing Department Create/Edit/Delete and HOD assignment UI.
   - Missing OCR & AI Document Intelligence (text extraction, structured certificate parsing, duplicate & missing-field detection, human-in-the-loop verification).
   - Missing multi-stage approval workflow (Faculty → Coordinator → HOD → Admin) with rejection reasons and resubmission.
   - `ReportsView` currently exports plain text blobs even for `.pdf` downloads instead of real PDF and CSV generation.
   - `server.ts` hardcodes port `3000` instead of `process.env.PORT`, lacks security headers, CORS/rate limiting, and Firebase ID token verification.

## 3. Security & Architecture Foundation (Commit 01)
- Added centralized server environment loader (`server/config/env.ts`) and expanded `.env.example`.
- Added security headers, CORS policy, request IDs, rate limiting, and safe error handling (`server/middleware/security.ts`).
- Defined the complete RBAC permission matrix and data visibility scopes (`src/config/rbac.ts`) covering `super_admin`, `principal`, `admin`, `registrar`, `iqac_coordinator`, `hod`, `faculty`, `accreditation_officer`, and `student`.
- Expanded `src/types.ts` for all 12 core institutional collections and multi-stage workflows.
