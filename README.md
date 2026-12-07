# AI-Powered Institutional Intelligence Platform (AI-IIP)

> Production-ready institutional management, activity verification, document intelligence, analytics, and accreditation readiness platform tailored for Indian Higher Education Institutions (HEIs).

---

## Overview

The **AI-Powered Institutional Intelligence Platform (AI-IIP)** unifies institutional data, student & faculty records, activity submissions, document verification, multi-stage approvals, AI insights, and accreditation evidence tracking (NAAC, NBA, NIRF, AISHE, AICTE, UGC, NEP 2020) into a single enterprise web application.

---

## Implemented Modules & Capabilities

1. **Institutional Dashboard (`ExecutiveDashboard.tsx`)**
   - Live institutional KPIs computed from Firestore/application records (no hardcoded multipliers)
   - Department activity & evidence statistics, verification breakdown charts, recent activities, and role-tailored student view
2. **Authentication & RBAC (`LoginPage.tsx`, `ProtectedRoute.tsx`, `src/config/rbac.ts`, `server/middleware/auth.ts`)**
   - Firebase Authentication (Email/Password login, Student/Faculty registration, Password reset, persistent sessions)
   - Role-based access control across `super_admin`, `principal`, `admin`, `registrar`, `iqac_coordinator`, `hod`, `faculty`, `accreditation_officer`, and `student`
   - Server-side Firebase ID token verification & role authorization middleware
3. **Student Management (`StudentManagement.tsx`)**
   - Add, edit, and delete student records with duplicate register number checks, rich profile drawer, department/programme/status filters, and pagination
4. **Faculty & Department Management (`FacultyManagement.tsx`, `DepartmentManagement.tsx`, `ProgramManagement.tsx`)**
   - Department CRUD + HOD assignment + live department analytics chart
   - Faculty profiles, designations, publications/patents tracking, and coordinated activities
5. **Student Activities, Achievements & Events (`ActivityManagement.tsx`, `AchievementManagement.tsx`, `EventsManagement.tsx`)**
   - Supports Certifications, Internships, Hackathons, Workshops, Projects, Publications, Competitions, Awards, Sports, Cultural, Extension, and Research
   - Direct supporting document attachment, rejection resubmission, and institutional Events Calendar
6. **Document Storage & Centralized Repository (`EvidenceRepository.tsx`, `storageService.ts`)**
   - Firebase Storage uploads with progress tracking, 25 MB validation, SHA-256 hashing, and unified repository search across documents, students, faculty, and events
7. **OCR & AI Document Intelligence (`DocumentIntelligenceView.tsx`, `server/services/documentIntelligence.ts`)**
   - PDF/image OCR text extraction, certificate metadata extraction, duplicate detection, missing-field detection, and anomaly flags
   - Human-in-the-loop safeguard: **AI assists authorized human reviewers and never automatically grants official approval**
8. **Multi-Stage Verification & Approval Workflow (`VerificationWorkspace.tsx`, `approvalWorkflow.ts`)**
   - Sequential pipeline: `Faculty Review` → `Coordinator Approval` → `HOD Approval` (where required) → `Admin Verification`
   - Mandatory rejection reasons, resubmission support, stage-role authorization, and immutable approval history
9. **Gemini Institutional AI Assistant (`AIAssistantModal.tsx`, `AIInsightsCenter.tsx`, `server/services/aiAssistant.ts`)**
   - Natural language institutional queries, student participation analysis, department comparisons, executive summaries, and accreditation insights
   - Role-based context sanitization prevents confidential PII exposure to unauthorized roles
10. **Analytics, Accreditation & Reports (`AnalyticsDashboard.tsx`, `AccreditationCenter.tsx`, `ReportsView.tsx`, `reportExportService.ts`)**
    - Recharts visualizations built from live data
    - Criteria-based evidence mapping for NAAC, NBA, NIRF, AISHE, AICTE, UGC, and NEP 2020 (internal readiness tracking only)
    - Real **PDF** (`jspdf` + `jspdf-autotable`) and **CSV** report exports

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Recharts, Lucide React
- **Backend:** Express 4 (`server.ts`), `@google/genai` (Gemini), `firebase-admin`
- **Cloud Services:** Firebase Authentication, Cloud Firestore, Firebase Storage
- **PDF Reporting:** `jspdf`, `jspdf-autotable`

---

## Firestore Collections & Security Rules

Rules are defined in [`firestore.rules`](./firestore.rules) and [`storage.rules`](./storage.rules) for:
- `users`, `students`, `faculty`, `departments`, `activities`, `documents`, `verificationRequests`, `approvals`, `events`, `accreditationEvidence`, `notifications`, `auditLogs`, plus `programs`, `achievements`, `complianceItems`, `criteriaMetrics`, `reports`, `institution`.

---

## Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (never commit .env)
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
- **Render + Firebase Deployment Guide:** See [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) and [`render.yaml`](./render.yaml).
- **Security Audit:** See [`docs/SECURITY_AUDIT.md`](./docs/SECURITY_AUDIT.md).
- **Testing Report:** See [`docs/TESTING_REPORT.md`](./docs/TESTING_REPORT.md).
