# AI-Powered Institutional Intelligence Platform (AI-IIP)

> Demonstration platform for institutional management, activity verification, document intelligence, analytics, and accreditation readiness tailored for Indian Higher Education Institutions (HEIs).

> **Demonstration Notice:** This edition runs **without Firebase Authentication or Firebase Storage**. Access is provided via a password-free **Demo Role-Selection Screen** (not real security/authentication), and changes are stored only in your browser's `localStorage` (not shared across users/devices and may be cleared).

---

## Overview

The **AI-Powered Institutional Intelligence Platform (AI-IIP)** showcases institutional data workflows, student & faculty CRUD, activity submissions, sample document verification, multi-stage approvals, AI insights (Gemini with deterministic fallback), and accreditation evidence tracking (NAAC, NBA, NIRF, AISHE, AICTE, UGC, NEP 2020) in a responsive enterprise web application.

---

## Implemented Modules & Capabilities

1. **Demo Role Selection & View Navigation (`DemoRoleSelector.tsx`, `DemoRoleBar.tsx`, `RoleViewGuard.tsx`)**
   - Password-free demo entry supporting **Administrator**, **Faculty**, and **Student** primary roles plus Principal, IQAC Coordinator, HOD, and Super Admin personas
   - Top quick-switcher bar and full role-selection screen
2. **Institutional Dashboard (`ExecutiveDashboard.tsx`)**
   - Live institutional KPIs computed from `dataService.ts` / browser `localStorage` records (no hardcoded multipliers)
   - Department activity & evidence statistics, verification breakdown charts, recent activities, and role-tailored views
3. **Student, Faculty & Department Management (`StudentManagement.tsx`, `FacultyManagement.tsx`, `DepartmentManagement.tsx`, `ProgramManagement.tsx`)**
   - Full CRUD operations persisted in browser `localStorage` with duplicate register number checks, profile drawers, search, filters, and pagination
4. **Student Activities, Achievements & Events (`ActivityManagement.tsx`, `AchievementManagement.tsx`, `EventsManagement.tsx`)**
   - Supports Certifications, Internships, Hackathons, Workshops, Projects, Publications, Competitions, Awards, Sports, Cultural, Extension, and Research
   - Optional link to sample repository documents (cloud upload disabled in demo) and institutional Events Calendar
5. **Sample Document Repository & Metadata Inspector (`EvidenceRepository.tsx`)**
   - Browse pre-loaded sample documents, SHA-256 checksums, OCR text extracts, and verification statuses
   - Cloud uploads (`Firebase Storage`) are **disabled and clearly labeled**
6. **Document Intelligence (`DocumentIntelligenceView.tsx`, `server/services/documentIntelligence.ts`)**
   - Analyzes pre-loaded sample documents or local certificate text via `/api/documents/analyze`
   - Human-in-the-loop safeguard: **AI assists human reviewers and never automatically grants official approval**
7. **Multi-Stage Verification & Approval Workflow (`VerificationWorkspace.tsx`, `approvalWorkflow.ts`)**
   - Sequential pipeline: `Faculty Review` -> `Coordinator Approval` -> `HOD Approval` (where required) -> `Admin Verification`
   - Mandatory rejection reasons, resubmission support, stage-role preview validation, and audit logs
8. **Gemini Institutional AI Assistant (`AIAssistantModal.tsx`, `AIInsightsCenter.tsx`, `server/services/aiAssistant.ts`)**
   - Natural language institutional queries with role-scoped context sanitization
   - Uses `GEMINI_API_KEY` exclusively on the Express backend with graceful fallback responses when no key is configured
9. **Analytics, Accreditation & Reports (`AnalyticsDashboard.tsx`, `AccreditationCenter.tsx`, `ReportsView.tsx`, `reportExportService.ts`)**
   - Interactive Recharts visualizations built from live demo dataset
   - Criteria-based evidence mapping for NAAC, NBA, NIRF, AISHE, AICTE, UGC, and NEP 2020 (internal readiness tracking only)
   - Client-side **PDF** (`jspdf` + `jspdf-autotable`) and **CSV** report exports

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Recharts, Lucide React
- **Backend:** Express 4 (`server.ts`), `@google/genai` (server-side Gemini with fallback), optional `firebase-admin`
- **Demo Persistence:** Browser `localStorage` via `src/services/dataService.ts` + sample institutional seed data
- **PDF Reporting:** `jspdf`, `jspdf-autotable`

---

## Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure optional environment variables (never commit .env)
cp .env.example .env

# 3. Run development server (Express + Vite HMR on http://localhost:3000)
npm run dev
```

### Verification Commands

```bash
npm test         # Run automated unit & API integration tests
npm run lint     # TypeScript type-checking (tsc --noEmit)
npm run build    # Production Vite frontend + esbuild Express server bundle
npm start        # Run production bundle (dist/server.cjs)
```

---

## Environment & Deployment Documentation

- **Environment Setup:** See [`docs/ENVIRONMENT_SETUP.md`](./docs/ENVIRONMENT_SETUP.md) and [`.env.example`](./.env.example).
- **Render Deployment Guide:** See [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) and [`render.yaml`](./render.yaml).
- **Security & Demo Boundaries:** See [`docs/SECURITY_AUDIT.md`](./docs/SECURITY_AUDIT.md).
- **Testing Report:** See [`docs/TESTING_REPORT.md`](./docs/TESTING_REPORT.md).
