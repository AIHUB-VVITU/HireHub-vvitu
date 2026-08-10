# HireHub (VVITU) — Repository Analysis

> Complete project documentation for onboarding developers.  
> Generated from a full read-only analysis of the repository. No source code was modified.

---

## 1. Executive Summary

**HireHub** is a multi-role campus placement management platform built for **VVIT (Vasireddy Venkatadri Institute of Technology)**. It connects students, placement staff (CDC members / directors), and academic counselors around the full placement lifecycle: onboarding & verification, drive/job notifications, applications, meetings, documents, analytics, and exports.

| Aspect | Summary |
|--------|---------|
| **Product type** | Campus placement / career development portal |
| **Architecture** | SPA frontend + REST API backend + MongoDB |
| **Active roles** | Student, CDC Member, CDC Director, Counselor |
| **On-hold roles** | HOD, Parent, Alumni (code present; routes commented out) |
| **Frontend** | React 19 + Vite + MUI 7 |
| **Backend** | FastAPI (Python) + PyMongo |
| **Database** | MongoDB (unified DB) + GridFS for files |
| **Auth** | JWT + Google/Microsoft OAuth + role-based onboarding gates |
| **Deploy** | Docker Compose (nginx frontend + uvicorn backend) |
| **Approx. size** | ~193 JSX pages/components, ~44 JS modules, ~157 Python files |

**Bottom line:** This is a mature, feature-rich placement system with a clear modular backend and role-based frontend. Active production focus is on **Student / CDC / Director / Counselor**. HOD, Parent, and Alumni are substantially implemented but currently disabled at the routing layer.

---

## 2. Repository Overview

### Workspace layout

```
aihub-vvitu/                    # Workspace root
└── HireHub-vvitu/              # Actual git repository
    ├── backend/                # FastAPI API
    ├── frontend/               # React SPA
    ├── docker-compose.yml
    ├── deploy.sh
    ├── .env.example
    └── REPOSITORY_ANALYSIS.md  # This document
```

### What the product does

HireHub replaces ad-hoc placement workflows (spreadsheets, WhatsApp groups, email blasts) with a structured system where:

1. **Students** complete OAuth/onboarding, get counselor-approved, maintain profiles, browse eligible drives, apply, track rounds, join meetings, and access training content.
2. **CDC Members** create job notifications/drives, manage applicants, post updates, and schedule meetings (often with director approval).
3. **CDC Directors** oversee drives, approve job notifications & meetings, manage students/staff, view statistics and reports.
4. **Counselors** approve student login access and personal-data verification for their assigned branch/students.

### Design philosophy

- **Role-first UX:** Separate login/signup and navigation per role.
- **Gated onboarding:** Students and staff cannot freely access core features until status gates pass (passkeys, counselor approval, profile verification).
- **Unified MongoDB:** One database, many collections, shared JWT auth middleware.
- **College-specific rules:** VVIT email parsing, branch codes, passkeys, and OAuth-only policies are config-driven.

---

## 3. Folder Structure

```
HireHub-vvitu/
├── .env.example                 # Env template (Mongo, JWT, OAuth, frontend URL)
├── .gitignore
├── deploy.sh                    # Full Docker rebuild/deploy script
├── docker-compose.yml           # backend :9020, frontend :9080
├── test.txt
│
├── backend/
│   ├── main.py                  # FastAPI app entry; router registration
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── auth/                    # LEGACY (older auth copies; not primary)
│   ├── cdc/                     # LEGACY CDC config/db stubs
│   ├── core/                    # LEGACY core config/db
│   ├── modules/                 # ★ Primary domain modules
│   │   ├── student/             # Student auth, drives, apps, profile, docs…
│   │   ├── cdc/                 # CDC auth, jobs, queries, meetings, profile
│   │   ├── cdc_director/        # Director auth + dashboard APIs
│   │   ├── counselor/           # Counselor auth, approvals, students…
│   │   ├── hod/                 # [ON-HOLD] HOD APIs
│   │   ├── parent/              # [ON-HOLD] Parent APIs
│   │   ├── alumni/              # [ON-HOLD] Alumni APIs
│   │   ├── exports/             # Role-based data export catalog/download
│   │   └── reports.py           # Report generation endpoints
│   ├── shared/                  # ★ Shared infra
│   │   ├── core/                # config, database, onboarding_contract
│   │   ├── middleware/          # JWT + role guards
│   │   ├── routes/              # OAuth routes
│   │   └── utils/               # Shared helpers (ICS, calendar, profile)
│   ├── schemas/                 # Some top-level Pydantic schemas
│   ├── scripts/                 # Seed, migrate, index, verify utilities
│   ├── tests/                   # Pytest (limited coverage)
│   ├── tools/                   # Ad-hoc debug/token scripts
│   └── utils/                   # Duplicate/legacy utils
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── eslint.config.js
    ├── Dockerfile               # Multi-stage: Node build → nginx
    ├── nginx.conf               # SPA + /api proxy + security headers
    ├── public/                  # Static assets, templates, wheel BG
    └── src/
        ├── main.jsx             # React bootstrap
        ├── App.jsx              # Router + providers
        ├── index.css
        ├── assets/
        ├── components/          # Reusable UI by domain
        ├── context/             # Auth, Theme, UIPreferences
        ├── pages/               # Route-level screens by role
        ├── services/            # API client wrappers
        ├── theme/               # MUI theme tokens
        ├── utils/               # Validators, JWT, eligibility, exports
        └── examples/            # Example/demo snippets
```

---

## 4. Technology Stack

| Layer | Technology | Why it's used |
|-------|------------|---------------|
| **Frontend framework** | React 19 | Component UI for multi-role SPA |
| **Build tool** | Vite (rolldown-vite 7) | Fast HMR / production bundling |
| **Routing** | react-router-dom 7 | Nested role-based route trees |
| **UI library** | MUI 7 (+ icons, lab, date pickers) | Consistent dense admin/student UI |
| **Styling** | Emotion + MUI themes + CSS modules (landing) | Theming (light/dark) and one-off landing styles |
| **Fonts** | @fontsource/inter, roboto | Bundled web fonts for MUI |
| **Server state** | TanStack React Query 5 | Caching, refetch control for API data |
| **Client state** | React Context (Auth, Theme, UI prefs) | Auth session & theme; Zustand is listed but unused |
| **Forms** | react-hook-form + zod + @hookform/resolvers | Validated forms |
| **HTTP** | native `fetch` via `apiClient` / `api.js`; axios also in deps | Token injection & error handling |
| **Charts** | Recharts | Analytics / statistics |
| **Exports** | exceljs, jspdf, jspdf-autotable | Excel/PDF reports in browser |
| **Uploads** | react-dropzone | Document/resume uploads |
| **Toasts** | react-hot-toast | Transient UX feedback |
| **Diagrams** | mermaid (dependency) | Possibly for training/docs content |
| **Backend framework** | FastAPI | Typed REST API, OpenAPI docs |
| **ASGI server** | Uvicorn | Production/dev server |
| **Validation** | Pydantic v2 + pydantic-settings | Request/response + env config |
| **Database** | MongoDB via PyMongo | Flexible documents for profiles/drives |
| **File storage** | GridFS | Resumes, photos, documents |
| **Auth** | python-jose (JWT), passlib/bcrypt | Password hashing + bearer tokens |
| **OAuth** | Google + Microsoft (httpx) | College/SSO-friendly login |
| **Rate limiting** | slowapi | Abuse protection (wired at app level) |
| **Logging** | loguru | Backend logging |
| **JSON perf** | orjson, ujson | Faster serialization options |
| **Data scripts** | pandas | Seed/migration/analysis scripts |
| **Testing** | pytest | Backend tests (sparse) |
| **Package managers** | npm (frontend), pip (backend) | Standard for each stack |
| **Containers** | Docker + Compose | Deployable demo/prod stack |
| **Reverse proxy** | nginx (frontend image) | SPA hosting + `/api` proxy |

### Environment variables (from `.env.example` + `shared/core/config.py`)

| Variable | Purpose |
|----------|---------|
| `MONGO_URL` | MongoDB connection string |
| `DB_NAME` | Database name (default `hirehub_db` / `hirehub_unified_db`) |
| `SECRET_KEY` | JWT signing secret |
| `ALGORITHM` | JWT algorithm (HS256) |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token lifetime |
| `API_PUBLIC_URL` | Public backend URL (OAuth callbacks) |
| `FRONTEND_APP_URL` | Frontend origin (CORS / redirects) |
| `VITE_API_URL` | Frontend API base (`/api` in Docker) |
| `GOOGLE_CLIENT_ID` / `SECRET` | Google OAuth |
| `MICROSOFT_TENANT_ID` / `CLIENT_ID` / `SECRET` | Microsoft OAuth |
| `DEBUG` | Enables seed-on-startup |
| `CDC_ONBOARDING_PASSKEY` | CDC passkey gate |
| `COUNSELOR_BRANCH_PASSKEYS_JSON` | Per-branch counselor passkeys |
| `VVIT_*_MAP_JSON` | Email → college/branch/student-type maps |
| `SMTP_*` | Optional email (configured but not core path) |
| `EDUCATION_LOOKUP_*` / `DATA_GOV_*` | School/college lookup providers |
| `ALLOWED_ORIGINS` | CORS allowlist (many localhost Vite ports) |

---

## 5. Architecture Overview

### High-level system

```mermaid
flowchart TB
  subgraph Client
    SPA[React SPA - Vite/MUI]
  end

  subgraph Edge
    NGINX[nginx :9080]
  end

  subgraph API
    FastAPI[FastAPI - Uvicorn :9020/8000]
    AuthMW[JWT Role Middleware]
    Modules[Student / CDC / Director / Counselor Modules]
  end

  subgraph Data
    Mongo[(MongoDB)]
    GridFS[(GridFS Files)]
  end

  subgraph External
    Google[Google OAuth]
    MS[Microsoft OAuth]
  end

  SPA -->|HTTP /api| NGINX
  NGINX -->|proxy| FastAPI
  SPA -->|OAuth start| FastAPI
  FastAPI --> AuthMW --> Modules
  Modules --> Mongo
  Modules --> GridFS
  FastAPI --> Google
  FastAPI --> MS
```

### Backend module architecture

```mermaid
flowchart LR
  main[main.py] --> shared[shared/core + middleware]
  main --> student[modules/student]
  main --> cdc[modules/cdc]
  main --> director[modules/cdc_director]
  main --> counselor[modules/counselor]
  main --> exports[modules/exports + reports]
  main --> oauth[shared/routes/oauth]
  student --> shared
  cdc --> shared
  director --> shared
  counselor --> shared
```

### Frontend provider & route hierarchy

```mermaid
flowchart TD
  mainjsx[main.jsx] --> App
  App --> EB[ErrorBoundary]
  EB --> QC[QueryClientProvider]
  QC --> BR[BrowserRouter]
  BR --> Theme[ThemeContextProvider]
  Theme --> UI[UIPreferencesProvider]
  UI --> Auth[AuthProvider]
  Auth --> Routes

  Routes --> Public[/, select-role, OAuth callback, landing]
  Routes --> Student[/student/* + ProtectedRoute]
  Routes --> CDC[/cdc/* + ProtectedRoute]
  Routes --> Dir[/director/* + ProtectedRoute]
  Routes --> Coun[/counselor/* + ProtectedRoute]
```

### Data flow (typical authenticated request)

```
User action in Page/Component
        ↓
React Query hook OR direct service call
        ↓
services/*Service.js → apiClient.fetchClient()
        ↓
Authorization: Bearer <sessionStorage.access_token>
        ↓
GET/POST …/api/...  (Vite: VITE_API_URL; Docker: nginx /api → backend)
        ↓
FastAPI router → Depends(require_student|cdc|counselor|…)
        ↓
PyMongo query / GridFS read-write
        ↓
JSON response → service → component state / React Query cache → UI update
```

### Auth & session flow

```mermaid
sequenceDiagram
  participant U as User
  participant FE as React SPA
  participant API as FastAPI
  participant IdP as Google/Microsoft
  participant DB as MongoDB

  alt Password login
    U->>FE: email/password + role
    FE->>API: POST role-specific /auth/login
    API->>DB: verify user + bcrypt
    API-->>FE: access_token + user
    FE->>FE: sessionStorage token + user_info
  else OAuth
    U->>FE: Choose OAuth provider
    FE->>API: /auth/oauth/{provider}/start
    API->>IdP: redirect authorize
    IdP-->>API: callback with code
    API->>DB: upsert/link user by email/role
    API-->>FE: redirect + token handshake
  end

  FE->>API: subsequent calls with Bearer JWT
  API->>API: decode JWT + role guard
```

### Student onboarding state machine

| Status | Meaning | Typical next step |
|--------|---------|-------------------|
| `pending_login_approval` | Signed up; needs counselor | Select counselor → wait / pending page |
| `login_approved` | Counselor approved login | Complete profile |
| `pending_profile_verification` | Profile submitted | Wait for personal-data approval |
| `verified` / `active` / `isOnboardingComplete` | Fully gated open | Access drives & applications |

CDC staff use passkey confirmation (`pending_passkey_confirmation` → `active`). Counselors use draft/verified/active with branch passkeys.

---

## 6. Features Implemented

### Active (wired in `main.py` + frontend routes)

| # | Feature | Primary roles |
|---|---------|---------------|
| 1 | Multi-role authentication (password) | All active roles |
| 2 | Google / Microsoft OAuth | Student, CDC, Counselor (policy-driven) |
| 3 | Role selection & landing marketing page | Public |
| 4 | Student onboarding + counselor selection | Student |
| 5 | Counselor login approvals | Counselor |
| 6 | Counselor personal-data verification | Counselor / Student |
| 7 | CDC / Director passkey onboarding | CDC Member, Director |
| 8 | Student profile (education, skills, projects, experience, certs, photo) | Student |
| 9 | Document / resume library (GridFS) | Student (+ staff download) |
| 10 | Placement drives / job notifications CRUD | CDC, Director |
| 11 | Drive eligibility filtering | Student / System |
| 12 | Apply / withdraw applications | Student |
| 13 | Applicant management & round/status updates | CDC / Director |
| 14 | Drive updates feed | CDC → Students |
| 15 | Student ↔ CDC query chat per drive | Student, CDC |
| 16 | Meetings workflow (create → director approve → publish) | CDC, Director, Students |
| 17 | Notifications (per-role) | Student, CDC, Counselor, Director |
| 18 | Calendar events + ICS export | Student (+ counselor APIs exist) |
| 19 | Training & Learning module (shared UI) | Student, CDC, Counselor |
| 20 | Director dashboard, stats, manage students/staff | Director |
| 21 | Director pending job/meeting approvals | Director |
| 22 | Analytics endpoints (personal/branch/companies…) | Student APIs; some UI on-hold |
| 23 | Role-based exports & reports | Director (+ shared modules) |
| 24 | Education institution lookup | Student profile |
| 25 | Support contacts / hierarchy | Student API |
| 26 | Light/dark theme + UI density preferences | All |
| 27 | Docker deployment with nginx reverse proxy | Ops |
| 28 | Dev seed scripts (users, drives, apps, contacts) | Dev |

### Implemented but ON-HOLD (code exists; routes commented)

| Feature area | Status |
|--------------|--------|
| HOD portal (students, apps, analytics, calendar) | Backend + frontend present; App routes commented |
| Parent portal (child profile, apps, calendar) | Same |
| Alumni portal (posts, reactions, comments, analytics) | Same |
| Public Alumni Talks page | Still reachable at `/alumni-talks` |
| Some CDC analytics/dashboard/report nav items | Commented in `CdcRoutes` |
| Student calendar/analytics/document pages | Components exist; not all in `StudentRoutes` |

---

## 7. Detailed Feature Explanations

### 7.1 Authentication & Authorization

- **What:** Role-specific signup/login, JWT bearer auth, OAuth for Google/Microsoft, ProtectedRoute gates.
- **Why:** Different stakeholders need different capabilities; college prefers SSO and controlled staff onboarding.
- **How:**  
  - Frontend `authService` picks endpoint by role.  
  - Tokens + `user_info` live in `sessionStorage`.  
  - Backend `shared/middleware/auth.py` exposes `require_student`, `require_cdc_member`, `require_cdc_director`, `require_counselor`, `require_onboarding_complete`, etc.
- **Files:**  
  - FE: `context/AuthContext.jsx`, `services/authService.js`, `components/common/ProtectedRoute.jsx`, `pages/auth/*`, role login/signup pages  
  - BE: `modules/*/routes/auth*.py`, `shared/routes/oauth.py`, `shared/middleware/auth.py`
- **API:** `/auth/login|signup`, `/api/cdc/auth/*`, `/api/director/auth/*`, `/api/counselor/auth/*`, `/auth/oauth/{provider}/start|callback`
- **Notes:** Dual API clients (`apiClient.js` uses `sessionStorage`; legacy `api.js` still references `localStorage.token`) — prefer `apiClient`/`fetchClient`.

### 7.2 Student Onboarding & Counselor Approvals

- **What:** Multi-step student activation: OAuth/signup → choose counselor → login approval → profile completion → personal data verification.
- **Why:** Prevents fake/unverified students from applying to companies; counselors own academic accountability.
- **How:** Status constants in `onboarding_contract.py`; counselor APIs list pending login/personal-data and approve/reject with mandatory reasons; frontend redirects via `ProtectedRoute` / `PublicRoute`.
- **Files:** `StudentOnboarding.jsx`, `PendingApprovalPage.jsx`, `counselor/Approvals.jsx`, `modules/counselor/routes/approvals.py`, `modules/student/routes/profile_routes.py`
- **API:** `/api/counselor/approvals/login`, `/personal_data`, `/api/student/profile/onboarding/select_counselor`, `/submit_for_verification`

### 7.3 Student Profile & Documents

- **What:** Rich profile (CGPA, branch, education timeline, skills, projects, experience, achievements, certifications, photo) plus document upload/download.
- **Why:** Eligibility, resume packaging, and counselor verification depend on accurate profile data.
- **How:** Profile CRUD under `/api/student/profile`; documents stored in Mongo metadata + GridFS binaries.
- **Files:** `pages/students/profile/*`, `components/profile/*`, `components/documents/*`, `documentService.js`, `document_routes.py`, `profile_routes.py`
- **API:** `/api/student/profile/me`, project/experience endpoints, `/api/student/documents*`

### 7.4 Placement Drives / Job Notifications

- **What:** CDC creates company drive notifications (eligibility, rounds, deadlines, JD); directors may approve; students browse/filter eligible drives.
- **Why:** Core placement product surface.
- **How:** CDC notification routes create/update/send drives; student drive routes list/filter/apply; eligibility checked client-side (`eligibilityChecker.js`) and server-side.
- **Files:** `CreateJobNotification.jsx`, `ViewJobNotifications.jsx`, `ActiveDrives.jsx`, `DriveDetail.jsx`, `components/drives/**`, `modules/cdc/routes/notifications.py`, `modules/student/routes/drive_routes.py`
- **API:** `/api/.../notifications` (CDC), `/api/student/drives`, `/apply`, `/updates`, `/eligible-students`

### 7.5 Applications Lifecycle

- **What:** Apply to drive, track status/rounds, upload application resume, withdraw, receive feedback.
- **Why:** Students and CDC need a shared source of truth for funnel progress.
- **How:** Applications collection linked to user + drive; status updates by staff; history for resumes.
- **Files:** `MyApplications.jsx`, `ApplicationDetail.jsx`, `components/applications/*`, `application_routes.py`, `applicationService.js`
- **API:** `/api/student/applications/me`, `/withdraw`, `/status`, `/feedback`, `/resume`, round-results endpoints

### 7.6 Drive Queries (Student ↔ Coordinator Chat)

- **What:** Per-drive Q&A threads between students and CDC coordinators.
- **Why:** Reduces email noise; keeps drive-context conversation.
- **Files:** `QueryChatDialog.jsx`, `CoordinatorQueryDialog.jsx`, `modules/cdc/routes/queries.py`, `queryService.js`
- **API:** `/queries/student/send`, `/history/{drive_id}`, `/queries/coordinator/*`

### 7.7 Meetings Workflow

- **What:** CDC proposes meeting (Zoom/Teams/etc. + eligibility); director approves/rejects; students see meeting info; read markers tracked.
- **Why:** Pre-placement briefings and company sessions need controlled publication.
- **Files:** `MeetingInfo.jsx` (role variants), `modules/cdc/routes/meetings.py`, `meetingService.js`
- **API:** `/api/meetings*`

### 7.8 Notifications

- **What:** In-app notification lists, unread counts, mark-read, broadcast (student API), director approval notifications.
- **Files:** `components/notifications/*`, role notification routes, `notificationService.js`
- **API:** `/api/student/notifications`, CDC/director/counselor notification routes

### 7.9 Calendar & ICS

- **What:** Event listing by range, mark important, export ICS.
- **Files:** `components/calendar/*`, `calendar_routes.py`, `icsExport.js`, `shared/utils/ics_generator.py`
- **Note:** Student calendar page exists historically; current `StudentRoutes` emphasizes drives/apps/profile/meetings/training.

### 7.10 Training & Learning

- **What:** Shared module UI for schedules/resources/coding practice style content (tabs, tables, links, PDFs).
- **Why:** Placement readiness beyond applications.
- **Files:** `components/training-learning/TrainingLearningModule.jsx`, role wrapper pages
- **Observation:** Heavy frontend module; may mix static/local content with APIs — verify live data sources when extending.

### 7.11 Director Oversight

- **What:** Dashboard stats, recent activity, manage students/staff, pending approvals, statistics, reports, alumni talks view.
- **Files:** `pages/cdc_director/*`, `modules/cdc_director/routes/*`, `directorDashboardService.js`
- **API:** `/api/director/dashboard/*`, director auth/onboarding

### 7.12 Counselor Operations

- **What:** Approvals inbox, assigned students, applications view, profile, shared meeting/training pages.
- **Files:** `pages/counselor/*`, `modules/counselor/routes/*`, `counselorService.js`, `counselorApprovalsService.js`
- **API:** `/api/counselor/*`

### 7.13 Exports & Reports

- **What:** Catalog of exportable datasets; download endpoints; frontend Excel/PDF helpers.
- **Files:** `modules/exports/routes.py`, `modules/reports.py`, `exportsService.js`, `officialWorkbookExports.js`, `utils/exportReports.js`, `pages/Reports.jsx`

### 7.14 Education Lookup

- **What:** Autocomplete/lookup for schools/colleges during profile education entry.
- **Files:** `education_lookup_routes.py`, `educationLookupService.js`
- **Config:** `EDUCATION_LOOKUP_*`, optional data.gov.in keys

### 7.15 Theming & UX Chrome

- **What:** Light/dark themes, density preferences, global decorative wheel background, sidebar role menus, navbar notification badges.
- **Files:** `theme/*`, `ThemeContext.jsx`, `UIPreferencesContext.jsx`, `MainLayout.jsx`, `Sidebar.jsx`, `Navbar.jsx`, `GlobalWheelBackground.jsx`

### 7.16 On-hold: HOD / Parent / Alumni

- Full page trees and backend modules exist (`pages/hod`, `pages/parent`, `pages/alumni`, matching `modules/*`).
- `App.jsx` and `main.py` keep them commented with `[ON-HOLD]` markers.
- Re-enabling requires uncommenting routers + auth routes and validating against current onboarding contract.

---

## 8. Application Workflow

### Startup (development)

```
1. MongoDB available at MONGO_URL
2. uvicorn main:app --reload  (or python main.py)
   → load settings from .env
   → connect Mongo / GridFS
   → if DEBUG: seed test users, drives, profiles, applications, contacts
   → register routers + CORS
3. npm run dev (Vite :5173)
   → React StrictMode → App providers → routes
4. User opens http://localhost:5173
```

### Startup (Docker)

```
cp .env.example .env  # configure MONGO_URL, secrets, OAuth
./deploy.sh
  → docker compose build/up
  → backend :9020 → container :8000
  → frontend :9080 → nginx :80
  → nginx proxies /api/* → backend
```

### End-to-end student journey

```
Landing (/) → Select Role → Student Login/OAuth
        ↓
Onboarding status check (ProtectedRoute)
        ↓
Select Counselor → Pending Approval
        ↓
Counselor approves login → Profile completion
        ↓
Submit for verification → Counselor personal-data approval
        ↓
Browse Eligible Drives → Open Drive Detail → Apply
        ↓
Track Application Status / Round Results
        ↓
Receive Drive Updates / Notifications / Meetings
        ↓
Optional: Training & Learning, Documents, Queries to CDC
```

### CDC drive publication journey

```
CDC Login → Passkey Onboarding (if needed)
        ↓
Create Job Notification
        ↓
(Director approval if required) → Send / Activate
        ↓
Students see drive → Applications arrive
        ↓
CDC updates applicant statuses / posts drive updates
        ↓
Optional meetings scheduled → Director approval → Student Meeting Info
```

---

## 9. Code Quality Review

| Dimension | Observation |
|-----------|-------------|
| **Organization** | Strong module-by-role backend; frontend pages mirror roles. Some legacy folders (`backend/auth`, `backend/core`, `backend/cdc`, duplicate `utils`) remain. |
| **Maintainability** | Large route files (e.g. CDC `notifications.py`) concentrate many concerns. Frontend has `.OLD.jsx` / `.prev.jsx` leftovers. |
| **Scalability** | Sync PyMongo is fine for college-scale traffic; horizontal scaling needs sticky sessions only for OAuth state (mostly stateless JWT). Mongo indexes scripts exist (`scripts/create_indexes.py`) — ensure they are applied in prod. |
| **Readability** | Generally clear naming. Mixed comment quality; some emoji-heavy ops scripts. |
| **Reusability** | Good shared layout, drive tabs, profile sections, `fetchClient`. Training module reused across roles. |
| **Performance** | React Query staleTime 5m helps. Some lists may over-fetch; GridFS for large files is appropriate. Seed-on-startup in DEBUG can slow cold starts. |
| **Best practices** | Role middleware, onboarding contract centralization, Dockerized deploy, nginx security headers, CORS allowlist. |
| **Technical debt** | Unused Zustand dependency; dual fetch clients; on-hold code still shipped; legacy backend trees; password defaults/passkeys in config defaults; sparse automated tests. |
| **Security notes** | Change `SECRET_KEY` and passkeys for production; avoid committing real secrets; sessionStorage XSS surface — keep CSP (nginx already sets one); rate limiter present but usage per-route should be verified. |

---

## 10. Strengths

1. **Clear multi-stakeholder product model** aligned with real campus placement operations.
2. **Unified backend** with shared auth, DB, and onboarding contract — better than separate micro-apps.
3. **Thoughtful student gating** (counselor approval → profile verification) reduces bad data before company outreach.
4. **Rich drive UX** (eligibility tabs, eligible students, updates, queries, apply flow).
5. **Modern frontend stack** (React 19, MUI 7, React Query) with theming and role-aware navigation.
6. **Operational packaging** (Docker Compose, deploy script, nginx SPA + API proxy).
7. **College-specific configurability** (VVIT email maps, branch passkeys) without hardcoding everywhere.
8. **OAuth readiness** for Google/Microsoft institutional accounts.

---

## 11. Weaknesses

1. **On-hold roles still inflate codebase** — increases cognitive load for new developers.
2. **Legacy duplicate directories** on backend (`auth/`, `core/`, `cdc/`, `utils/` vs `shared/`).
3. **Inconsistent API client patterns** (`apiClient` vs `api.js`; sessionStorage vs localStorage).
4. **Very large monolithic route modules** (especially CDC notifications) hard to test and review.
5. **Limited automated test coverage** relative to feature surface.
6. **Dead/unused dependencies** (Zustand unused; possibly axios underused).
7. **Student feature surface in routes is narrower than components available** (calendar/analytics/docs pages partially orphaned).
8. **Default secrets/passkeys in config** are dangerous if DEBUG/prod boundaries blur.
9. **nginx `/api` stripping** requires careful path construction (`VITE_API_URL=/api` + backend paths) — easy to misconfigure locally vs Docker.

---

## 12. Suggested Improvements

### Short term

- Document a single **local runbook** (Mongo, `.env`, OAuth redirect URIs, ports).
- Delete or archive legacy backend folders and `*.OLD.jsx` / `*.prev.jsx` after confirmation.
- Standardize on **one HTTP client** (`apiClient` / `fetchClient`).
- Remove unused packages (Zustand, unused axios if confirmed).
- Add smoke tests for auth + apply + approvals happy paths.
- Ensure Mongo indexes from `scripts/create_indexes.py` run in deploy.

### Medium term

- Split CDC `notifications.py` into create/list/applicants/updates sub-routers/services.
- Extract shared “drive domain” service layer used by student + CDC + director.
- Revisit which student nav items (calendar, analytics, documents) should be first-class again.
- Formalize onboarding status transitions with a small state-machine helper + tests.
- Add structured logging/audit for approvals and status changes.

### Longer term / product

- Decide fate of HOD/Parent/Alumni: ship or move to a `archive/` branch to reduce noise.
- Consider async Mongo (Motor) if concurrency grows.
- Add role-based OpenAPI tags grouping + Postman/Insomnia collection for QA.
- Email/SMS notification channel for critical approvals (SMTP stubs exist).
- Harden production: no seed on start, secrets from vault, stricter CORS, CSP without unsafe-eval if possible.

---

## 13. Overall Assessment

| Criterion | Rating (qualitative) | Comment |
|-----------|----------------------|---------|
| **Project maturity** | High for a campus product | Multiple roles, onboarding, drives, approvals, Docker deploy |
| **Code quality** | Moderate–Good | Solid structure with accumulated debt and large files |
| **Architecture quality** | Good | Clear FE/BE split and role modules; some legacy overlap |
| **Scalability** | Adequate for institution scale | Mongo + JWT fine; optimize indexes & large route handlers next |
| **Maintainability** | Moderate | Onboarding a new dev is doable with this doc; prune on-hold/legacy soon |
| **Engineering practices** | Mixed | Good modularization & security headers; weak test/CI evidence in-repo |

### Verdict

HireHub is a **serious, production-oriented campus placement platform**, not a toy demo. The active Student–CDC–Director–Counselor loop is coherent and thoughtfully gated. The codebase shows iterative evolution (unified backend rewrite, onboarding contracts, Dockerization) and still carries the scars of that evolution (legacy folders, on-hold portals, dual clients).

For a new developer joining today:

1. Run Mongo + backend + frontend with `.env` from `.env.example`.
2. Trace one role path end-to-end (student apply **or** counselor approval).
3. Treat `shared/` and `modules/{role}` as the source of truth; ignore legacy `backend/auth|core|cdc` unless debugging history.
4. Use `App.jsx` + role `*Routes.jsx` as the map of what is actually live vs on-hold.

---

## Appendix A — Key Entry Points

| Concern | Path |
|---------|------|
| Backend entry | `backend/main.py` |
| Settings | `backend/shared/core/config.py` |
| DB collections | `backend/shared/core/database.py` |
| Auth guards | `backend/shared/middleware/auth.py` |
| OAuth | `backend/shared/routes/oauth.py` |
| Frontend entry | `frontend/src/main.jsx` → `App.jsx` |
| Auth state | `frontend/src/context/AuthContext.jsx` |
| HTTP client | `frontend/src/services/apiClient.js` |
| Deploy | `deploy.sh`, `docker-compose.yml` |

## Appendix B — MongoDB Collections (primary)

`users`, `profiles`, `drives`, `applications`, `documents`, `notifications`, `calendar_events`, `support_contacts`, `announcements`, `placement_contacts`, `drive_updates`, `meetings`, `meeting_reads`, `mock_tests`, `test_attempts`, `success_stories`, `interview_prep`, `templates`, `cdc_members`, `job_notifications`, `placement_stats`, `company_visits`, `drive_queries`, `alumni_posts`, `audit_logs`, `system_settings` (+ GridFS buckets).

## Appendix C — Active Frontend Route Map

| Prefix | Guard | Notable paths |
|--------|-------|---------------|
| `/` | Public | Landing |
| `/select-role` | Public | Role picker |
| `/auth/oauth/callback` | Public | OAuth return |
| `/pending-approval` | Semi-public | Student wait state |
| `/student/*` | `student` | drives, profile, applications, meeting-info, training-learning, onboarding |
| `/cdc/*` | `cdc_member` / `cdc_director` | jobs, create-job, meeting-info, training-learning, profile, onboarding |
| `/director/*` | `cdc_director` | drives, approvals, manage-*, statistics, reports, profile |
| `/counselor/*` | `counselor` | approvals, students, applications, profile, onboarding, meeting-info, training-learning |
| `/alumni-talks` | Public | Alumni talks (also used by director) |

---

*End of repository analysis.*
