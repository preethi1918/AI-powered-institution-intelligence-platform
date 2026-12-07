# 🎓 AI-Powered Institutional Intelligence Platform

### 🚀 Transforming Institutional Data into Intelligent Decisions

An AI-powered institutional management and intelligence platform designed for Indian Higher Education Institutions (HEIs). It centralizes student records, faculty information, academic activities, sample institutional documents, accreditation evidence, and analytics into one intelligent ecosystem.

The platform combines **Artificial Intelligence, Document Intelligence, Data Analytics, and Institutional Management** to simplify academic administration, assist human reviewers, and support data-driven decision-making.

> **Demonstration Environment Notice:** This edition runs **without Firebase Authentication or Firebase Storage**. Access uses a password-free **Demo Role-Selection Screen** (`Administrator`, `Faculty`, `Student`, and additional institutional views) which is for demonstration only and does **not** enforce real authentication/security. Data changes are persisted only in your browser's `localStorage` (not shared across users or devices and may be cleared anytime), and cloud file uploads are disabled in favor of pre-loaded sample documents.

---

## 🌟 Key Highlights

- 🎭 **Demo Role-Selection Screen** – Password-free role preview (`Administrator`, `Faculty`, `Student`, `Principal`, `IQAC Coordinator`, `HOD`, `Super Admin`) with zero login barrier.
- 🤖 **AI Institutional Assistant** – Ask natural-language questions backed by server-side Gemini AI with automatic deterministic fallback when `GEMINI_API_KEY` is unavailable.
- 📊 **Smart Analytics Dashboard** – Monitor live institutional KPIs, department statistics, and verification trends built directly from active records.
- 👨‍🎓 **Student Management** – Full CRUD for student profiles, register numbers, CGPA, semester, and batch details stored in browser `localStorage`.
- 👩‍🏫 **Faculty & Department Management** – Manage faculty profiles, publications/patents, departments, HOD assignments, and departmental analytics.
- 🏆 **Activities & Achievements** – Track certifications, internships, hackathons, workshops, projects, publications, awards, sports, and cultural activities.
- 📄 **AI Document Intelligence (Sample & Local Text)** – Inspect pre-loaded sample certificates or analyze pasted text to extract fields, detect duplicates, and flag missing details for human reviewers.
- 🔍 **Multi-Stage Verification Workflow** – Sequential review (`Faculty Review` → `Coordinator Approval` → `HOD Approval` → `Admin Verification`), rejection reasons, resubmission, and audit history.
- 🗂️ **Sample Document Repository** – Inspect pre-loaded sample institutional documents and metadata (cloud uploads are disabled in demo mode).
- 🏛️ **Accreditation & Compliance Center** – Criteria-based internal readiness mapping for NAAC, NBA, NIRF, AISHE, AICTE, UGC, and NEP 2020.
- 📈 **Report Generation** – Downloadable client-side **PDF** and **CSV** institutional, department, faculty, student, and accreditation reports.

---

## 🏗️ System Architecture

The platform connects the React frontend, Express backend, browser-local demo persistence, sample document repository, and optional server-side Google Gemini AI.

```mermaid
flowchart TB
    U["👥 Demo User (Administrator / Faculty / Student)"]

    subgraph FRONTEND["🎨 Frontend Layer (React 19 + Vite)"]
        A["Demo Role Selector & Navigation"]
        B["Institutional Dashboard"]
        C["Student, Faculty & Dept CRUD"]
        D["Analytics & PDF/CSV Reports"]
        E["AI Assistant & Sample Doc Inspector"]
    end

    subgraph LOCAL["💾 Browser-Local Demo Data"]
        L[("Browser localStorage + Seed Data")]
        M["Pre-Loaded Sample Documents (Cloud Upload Disabled)"]
    end

    subgraph BACKEND["⚙️ Backend Layer (Express 4)"]
        F["REST API Server (/api/*)"]
        G["Demo Role Context & RBAC Preview"]
        I["Document Intelligence Analyzer"]
        J["Approval Stage Validator"]
    end

    subgraph AI["🤖 Server-Side AI (with Fallback)"]
        N["Google Gemini API / Local Fallback Engine"]
    end

    U --> A
    A --> B
    A --> C
    A --> D
    A --> E
    B --> L
    C --> L
    D --> L
    E --> M
    E --> F
    F --> G
    F --> I
    F --> J
    F --> N
```

---

## 🔄 Institutional Workflow

```mermaid
flowchart TD
    A["👨‍🎓 Student Submits Activity"]
    B["📎 Link Sample Document (Cloud Upload Disabled)"]
    C["🤖 AI Document Analysis (Assists Reviewers)"]
    D["👩‍🏫 Faculty Review"]
    E["🏢 Coordinator / HOD Approval"]
    F["🔐 Admin Verification"]
    G["✅ Verified Institutional Record"]
    H["📊 Analytics & Accreditation Reports"]

    A --> B --> C --> D --> E --> F --> G --> H
    F -->|Rejected| R["❌ Rejection with Reason"]
    R -->|Resubmission| A
```

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS v4 |
| Backend | Node.js, Express.js (`server.ts`) |
| Demo Persistence | Browser `localStorage` (`src/services/dataService.ts`) + Sample Institutional Seed |
| Demo Access | Password-free Demo Role Selector (`DemoRoleSelector.tsx`) — no Firebase Auth |
| Document Repository | Pre-loaded Sample Document Inspector — Firebase Storage uploads disabled |
| Artificial Intelligence | Server-side Google Gemini API (`@google/genai`) + Graceful Fallback Engine |
| Data Visualization | Recharts |
| Report Generation | `jsPDF`, `jsPDF-AutoTable`, RFC-4180 CSV |
| Testing | Node/TSX automated tests (`tsx --test`), TypeScript checks (`tsc --noEmit`) |
| Deployment | Render (`render.yaml`) |
| Version Control | Git, GitHub |

---

## 📦 Core Modules

### 1. 📊 Institutional Dashboard (`ExecutiveDashboard.tsx`)
- Live institutional KPIs, department analytics, verification breakdowns, pending approvals, and role-focused student view.

### 2. 👨‍🎓 Student Management (`StudentManagement.tsx`)
- Add, edit, and delete student records with duplicate register number checks, profile drawer, department/programme filters, search, and pagination.

### 3. 👩‍🏫 Faculty & Department Management (`FacultyManagement.tsx`, `DepartmentManagement.tsx`, `ProgramManagement.tsx`)
- Faculty profiles, designations, publications/patents tracking, department CRUD, HOD assignment, and departmental performance charts.

### 4. 🏆 Student Activities, Achievements & Events (`ActivityManagement.tsx`, `AchievementManagement.tsx`, `EventsManagement.tsx`)
- Log certifications, internships, hackathons, workshops, projects, publications, competitions, awards, sports, and cultural activities, plus institutional events calendar.

### 5. 🤖 AI Document Intelligence (`DocumentIntelligenceView.tsx`)
- Analyze pre-loaded sample documents or local certificate text via `/api/documents/analyze` to extract fields, detect duplicates, and flag anomalies. **AI assists reviewers and never grants official approval automatically.**

### 6. 🔍 Verification & Approval Workflow (`VerificationWorkspace.tsx`)
- Multi-stage verification (`Faculty Review` → `Coordinator Approval` → `HOD Approval` → `Admin Verification`), mandatory rejection reasons, resubmissions, and audit history.

### 7. 🧠 AI Institutional Assistant (`AIAssistantModal.tsx`, `AIInsightsCenter.tsx`)
- Natural-language queries, department comparisons, student participation summaries, and accreditation readiness insights with role-scoped PII sanitization and graceful fallback when `GEMINI_API_KEY` is omitted.

### 8. 📈 Analytics, Accreditation & Reports (`AnalyticsDashboard.tsx`, `AccreditationCenter.tsx`, `ReportsView.tsx`)
- Recharts analytics, criteria-based evidence mapping for NAAC, NBA, NIRF, AISHE, AICTE, UGC, and NEP 2020 (internal readiness tracking only), and PDF/CSV exports.

---

## 📁 Project Structure

```text
AI-powered-institution-intelligence-platform/
│
├── 📂 src/
│   ├── 📂 components/
│   │   ├── 📂 auth/           (DemoRoleSelector.tsx, RoleViewGuard.tsx)
│   │   ├── 📂 dashboard/
│   │   ├── 📂 students/
│   │   ├── 📂 faculty/
│   │   ├── 📂 departments/
│   │   ├── 📂 activities/
│   │   ├── 📂 achievements/
│   │   ├── 📂 evidence/       (EvidenceRepository.tsx, DocumentIntelligenceView.tsx)
│   │   ├── 📂 verification/
│   │   ├── 📂 analytics/
│   │   ├── 📂 accreditation/
│   │   └── 📂 reports/
│   │
│   ├── 📂 services/           (dataService.ts, aiService.ts, documentIntelligenceService.ts, ...)
│   ├── 📂 context/            (AppContext.tsx, ToastContext.tsx)
│   ├── 📂 config/             (rbac.ts)
│   └── App.tsx
│
├── 📂 api/                    (index.ts, [...route].ts - Vercel Functions)
├── 📂 server/
│   ├── 📂 config/             (env.ts)
│   ├── 📂 middleware/         (auth.ts, security.ts)
│   └── 📂 services/           (aiAssistant.ts, documentIntelligence.ts)
│
├── 📂 tests/                  (dataService.test.ts, rbac.test.ts, serverApi.test.ts, statsAndReports.test.ts)
├── 📂 docs/                   (DEPLOYMENT.md, ENVIRONMENT_SETUP.md, SECURITY_AUDIT.md, TESTING_REPORT.md)
│
├── 📄 server.ts
├── 📄 vercel.json             (Vercel Vite CDN + /api/* Functions + SPA rewrites)
├── 📄 render.yaml
├── 📄 package.json
├── 📄 vite.config.ts
├── 📄 .env.example
└── 📄 README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

- Node.js (v20+)
- npm
- Git
- *(Optional)* Google AI Studio `GEMINI_API_KEY` for live Gemini AI responses (not required; deterministic analytical fallback runs automatically when absent)

### 1. Clone and install

```bash
git clone https://github.com/preethi1918/AI-powered-institution-intelligence-platform.git
cd AI-powered-institution-intelligence-platform
npm install
```

### 2. Configure optional environment variables

```bash
cp .env.example .env
```

See [`docs/ENVIRONMENT_SETUP.md`](./docs/ENVIRONMENT_SETUP.md) for optional `GEMINI_API_KEY` configuration. Never commit `.env` or expose private API keys.

### 3. Run and verify locally

```bash
npm run dev      # Start Express + Vite development server
npm test         # Run automated unit & API tests
npm run lint     # TypeScript validation (tsc --noEmit)
npm run build    # Production Vite + Express build (dist/)
npm start        # Start production bundle (dist/server.cjs)
```

---

## ☁️ Deployment (Vercel)

The application is configured for **Vercel** deployment via [`vercel.json`](./vercel.json), [`api/[...route].ts`](./api/%5B...route%5D.ts), and [`server/app.ts`](./server/app.ts) without Firebase Authentication or Firebase Storage requirements:

- 🌐 **Static Frontend:** Vite build (`npm run build:client` → `dist/`) served directly by Vercel's CDN
- ⚙️ **Backend API:** Express app factory deployed as Vercel Node.js Functions (`api/[...route].ts` & `api/index.ts`)
- 🔀 **SPA Routing:** Direct navigation and refresh on `/dashboard`, `/students`, `/activities`, etc. rewrite cleanly to `/index.html` while keeping `/api/*` untouched
- 💾 **Demo Storage:** Browser `localStorage` + pre-loaded sample documents
- 🤖 **AI Services (Optional):** Server-side `GEMINI_API_KEY` (with automatic fallback engine when omitted)

Refer to [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md), [`docs/ENVIRONMENT_SETUP.md`](./docs/ENVIRONMENT_SETUP.md), [`docs/SECURITY_AUDIT.md`](./docs/SECURITY_AUDIT.md), and [`docs/TESTING_REPORT.md`](./docs/TESTING_REPORT.md).

A live Vercel URL will be added after deploying in the Vercel Dashboard.

---

## 🧪 Testing & Quality Assurance

| Validation | Verified Result |
|---|---|
| Automated Tests (`npm test`) | ✅ 10/10 Passed |
| TypeScript Validation (`npx tsc --noEmit`) | ✅ Passed (0 errors) |
| Production Build (`npm run build`) | ✅ Passed (`dist/index.html` + `dist/server.cjs`) |
| `GET /api/health` (`dist/server.cjs`) | ✅ `200 OK` (`mode: 'demo'`) |
| `GET /api/session/demo` & `POST /api/ai/analyze` | ✅ `200 OK` (`source: 'fallback'` when unconfigured) |
| SPA Route Refresh (`GET /students`) | ✅ `200 OK` |
| API 404 Handling (`GET /api/unknown`) | ✅ `404 JSON` |

---

## 📌 Development Milestones

Built on top of the 15 structured implementation commits on `main`, updated to run cleanly without Firebase Authentication or Firebase Storage for frictionless demonstration and Render deployment.

---

## 👩‍💻 Developed By

**Preethi R**

Artificial Intelligence and Data Science

GitHub: [@preethi1918](https://github.com/preethi1918)

Project: [AI-Powered Institutional Intelligence Platform](https://github.com/preethi1918/AI-powered-institution-intelligence-platform)

---

⭐ If you find this project interesting, consider giving the repository a star!
