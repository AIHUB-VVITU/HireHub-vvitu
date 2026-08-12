# HireHub Repository Audit & Change Requirements

## Audit Information

| Field | Value |
|-------|-------|
| **Audit date** | 2026-08-10 |
| **Repository / project** | HireHub-vvitu (workspace: `aihub-vvitu`) |
| **Audit type** | Read-only repository audit — no application code modified |
| **Primary sources** | Live code in `backend/`, `frontend/src/`, `docker-compose.yml`, `deploy.sh`, `.env.example`, existing `REPOSITORY_ANALYSIS.md` |
| **Overall structure** | Monorepo: `backend/` (FastAPI) + `frontend/` (React/Vite) + Docker Compose |
| **Frontend** | React 19, Vite, MUI 7, React Router 7, TanStack Query, Emotion |
| **Backend** | FastAPI, Uvicorn, Pydantic v2, PyMongo, python-jose, passlib/bcrypt, slowapi |
| **Database** | MongoDB (Atlas or local) + GridFS for files |
| **Deployment** | Docker Compose (`backend:9020`, `frontend:9080`), nginx SPA proxy, `deploy.sh` |
| **Related doc** | `REPOSITORY_ANALYSIS.md` (onboarding overview; this audit is issue/change focused) |

---

## 1. Executive Summary

HireHub is a multi-role campus placement platform for VVIT. The **live product surface** today is:

**Student · CDS/CDC Member · CDS/CDC Director · Counselor**

Substantial code exists for **HOD, Parent, and Alumni**, but those roles are explicitly marked **`[ON-HOLD]`** in both `frontend/src/App.jsx` and `backend/main.py` (routes commented out). Role selection UI only offers the four live roles.

The core placement loop (onboarding → counselor approval → profile verification → drives → applications → CDC applicant management → director approvals → meetings) is largely implemented end-to-end. Alongside that, the repository shows clear signs of iterative evolution: dual HTTP clients, dual Mongo collections (`drives` vs legacy `job_notifications`), orphaned student pages, incomplete director staff management, unauthenticated report generation, and default `DEBUG=True` seeding.

**This document inventories what exists, what is broken or incomplete (with file evidence), what needs confirmation from you, and a prioritized change roadmap. No application functionality was modified during this audit.**

---

## 2. Current System Architecture

```mermaid
flowchart TB
  subgraph FE[Frontend - React SPA]
    App[App.jsx providers + routes]
    Roles[Student / CDC / Director / Counselor pages]
    SVC[services/* + apiClient]
    App --> Roles --> SVC
  end

  subgraph Edge[Docker nginx]
    NGX["/api/ → strip prefix → backend:8000/"]
  end

  subgraph BE[Backend - FastAPI]
    Main[main.py]
    Shared[shared/core + middleware + oauth]
    Mods[modules: student, cdc, cdc_director, counselor, exports, reports]
    Main --> Shared
    Main --> Mods
  end

  subgraph DB[MongoDB]
    Coll[users profiles drives applications ...]
    Legacy[job_notifications - legacy reads]
    GFS[GridFS]
  end

  SVC -->|VITE_API_URL| NGX --> Main
  Mods --> Coll
  Mods --> Legacy
  Mods --> GFS
```

### Live backend mounts (`backend/main.py`)

| Area | Mounted |
|------|---------|
| Student | auth, applications, calendar, notifications, analytics, documents, education-lookup, drives, profile, support |
| CDC | auth, dashboard, notifications, queries, meetings, profile |
| Director | auth, dashboard |
| Counselor | auth, dashboard, students, analytics, calendar, approvals, notifications |
| Shared | exports, reports, oauth |
| **ON-HOLD** | HOD, Parent, Alumni, student admin |

### Frontend providers (`App.jsx`)

`ErrorBoundary` → `QueryClientProvider` → `BrowserRouter` → `ThemeContextProvider` → `UIPreferencesProvider` → `AuthProvider` → Routes

Auth session: JWT + `user_info` in **`sessionStorage`** (`AuthContext.jsx`).

---

## 3. Current Feature Inventory

| # | Feature/Module | Current Status | Relevant Files | Roles | Notes |
| - | -------------- | -------------- | -------------- | ----- | ----- |
| 1 | Role selection / landing | **Complete (live roles)** | `pages/auth/SelectRolePage.jsx`, `pages/students/landing/HomePage.jsx` | Public | Shows Student, CDS Member, CDS Director, Counselor only |
| 2 | Password auth (per role) | **Complete** | `authService.js`, `modules/*/routes/auth*.py` | Live roles | Role-specific endpoints |
| 3 | Google/Microsoft OAuth | **Complete / config-dependent** | `shared/routes/oauth.py`, `OAuthProviderButtons.jsx` | Policy-driven | Needs env credentials |
| 4 | Student onboarding + counselor select | **Complete** | `StudentOnboarding.jsx`, `profile_routes.py`, `onboarding_contract.py` | Student | Gated by status |
| 5 | Counselor login approvals | **Complete** | `Approvals.jsx`, `counselor/routes/approvals.py` | Counselor | |
| 6 | Personal-data verification | **Complete** | Same as above + profile submit | Counselor/Student | |
| 7 | CDC/Director passkey onboarding | **Complete** | `CDCOnboarding.jsx`, CDC/Director auth routes | CDC, Director | Passkeys in config/env |
| 8 | Student profile CRUD | **Complete** | `ProfileView.jsx`, `components/profile/*`, `profile_routes.py` | Student | |
| 9 | Documents / resume (GridFS) | **Partial** | `DocumentLibrary.jsx` (orphaned), document APIs used from profile/apply | Student | Page not in `StudentRoutes`; APIs exist |
| 10 | Placement drives / job notifications | **Complete (active path)** | `CreateJobNotification.jsx`, `ViewJobNotifications.jsx`, `cdc/routes/notifications.py`, `drive_routes.py` | CDC, Director, Student | Writes to `drives`; legacy `job_notifications` still read in places |
| 11 | Eligibility + apply | **Complete** | `eligibilityChecker.js`, apply endpoint with `require_onboarding_complete` | Student | |
| 12 | Applications track/withdraw | **Complete** | `MyApplications.jsx`, `ApplicationDetail.jsx`, `application_routes.py` | Student | |
| 13 | Applicant / round management | **Complete** | CDC job detail pages, notifications routes | CDC, Director | |
| 14 | Drive updates feed | **Complete** | drive updates endpoints + UI tabs | CDC → Student | |
| 15 | Drive query chat | **Complete** | `QueryChatDialog.jsx`, `cdc/routes/queries.py` | Student, CDC | Queries may fallback to legacy collection |
| 16 | Meetings workflow | **Complete** | `MeetingInfo.jsx` variants, `cdc/routes/meetings.py` | CDC, Director, Student, Counselor | |
| 17 | Notifications | **Partial** | `components/notifications/*`, role notification routes | Live roles | Student NotificationCenter page not routed |
| 18 | Calendar | **Partial** | calendar routes + components; student calendar page not in routes | Student API live; FE orphan | Counselor calendar route commented in FE |
| 19 | Training & Learning | **Partial (client-only)** | `TrainingLearningModule.jsx` | Student, CDC, Counselor | Hardcoded + `localStorage`; no API |
| 20 | Director dashboard / stats | **Partial UX** | `DashboardHome.jsx`, director dashboard APIs | Director | Routes exist; many nav items commented in Sidebar |
| 21 | Director pending drive approvals | **Complete** | `PendingApprovals.jsx` | Director | In Sidebar |
| 22 | Director manage students | **Partial UX** | `ManageStudents.jsx` | Director | Route live; not in current Sidebar |
| 23 | Director manage staff | **Incomplete** | `ManageStaff.jsx` | Director | List API; add/edit/delete mocked |
| 24 | Reports / exports | **Broken / insecure** | `Reports.jsx`, `api.js`, `modules/reports.py`, `modules/exports/` | Director (+ others by design) | FE uses wrong token store; BE generate unauthenticated + mock data |
| 25 | Analytics | **Partial** | Student/CDC/Counselor analytics pages & APIs | Mixed | Many analytics UIs on-hold or orphaned |
| 26 | Education lookup | **Complete** | `education_lookup_routes.py` | Student profile | Unauthenticated endpoint |
| 27 | Support contacts | **Partial** | `support_routes.py`, `SupportDirectory.jsx` (orphaned) | Student API | FE page unused |
| 28 | Alumni Talks (public) | **Present** | `AlumniTalksPublic.jsx`, `/alumni-talks` | Public / Director | Alumni portal ON-HOLD |
| 29 | HOD portal | **ON-HOLD** | `pages/hod/*`, `modules/hod/*` | HOD | Code present; routers commented |
| 30 | Parent portal | **ON-HOLD** | `pages/parent/*`, `modules/parent/*` | Parent | Parent applications file half-commented |
| 31 | Alumni portal | **ON-HOLD** | `pages/alumni/*`, `modules/alumni/*` | Alumni | |
| 32 | Docker deploy | **Present** | `docker-compose.yml`, `deploy.sh`, Dockerfiles, `nginx.conf` | Ops | Path coupling with `VITE_API_URL` is fragile |
| 33 | Dev seed scripts | **Present / risky if DEBUG** | `scripts/seed/*`, `main.py` startup | Dev | Default `DEBUG=True` |

**Status legend:** Complete = wired FE+BE for live roles · Partial = incomplete workflow or orphaned UI · Incomplete = stubs/mocks · ON-HOLD = intentionally disabled · Broken = evidence of non-working path.

---

## 4. Role-wise Current Functionality

### 4.1 Student (LIVE)

| Capability | Status | Evidence |
|------------|--------|----------|
| Login/signup/OAuth | Live | `/student/login`, `/student/signup`, OAuth |
| Onboarding + pending approval | Live | `StudentOnboarding`, `PendingApprovalPage`, `ProtectedRoute` gates |
| Browse/apply drives | Live | `StudentRoutes` → drives, `drive_routes.py` |
| Applications | Live | applications routes + pages |
| Profile | Live | `ProfileView` |
| Meeting info | Live | `MeetingInfo` |
| Training & Learning | Live UI, local data | Hardcoded module |
| Calendar / Documents library / Analytics / Notification center / Dashboard home | **Implemented files but not routed** | Present under `pages/students/*` but absent from `StudentRoutes.jsx` |

### 4.2 Parent (ON-HOLD)

| Capability | Status | Evidence |
|------------|--------|----------|
| Auth + dashboards + child profile + calendar + analytics | Code exists | `pages/parent/*`, `modules/parent/*` |
| App routes / API mounts | **Disabled** | Commented in `App.jsx`, `main.py` |
| Applications backend | **Broken if re-enabled** | `modules/parent/routes/applications.py` partially commented (router/imports commented; live handler remains) |
| Role picker | Not shown | `SelectRolePage` omits Parent |

### 4.3 Counselor (LIVE)

| Capability | Status | Evidence |
|------------|--------|----------|
| Auth + passkey onboarding | Live | `/counselor/*`, auth routes |
| Approvals (login + personal data) | Live | Primary workflow; dashboard redirects to approvals |
| Students / applications views | Live | `CounselorRoutes` |
| Profile, meeting-info, training | Live | Routes present |
| Calendar / Analytics | Code present, **routes commented** | `CounselorRoutes.jsx` |

### 4.4 HOD (ON-HOLD)

| Capability | Status | Evidence |
|------------|--------|----------|
| Full page set + backend modules | Code exists | `pages/hod/*`, `modules/hod/*` |
| App/API | Disabled | `[ON-HOLD]` comments |
| Sidebar nav map | Still defined | `HOD_NAVIGATION_ITEMS` in `Sidebar.jsx` |

### 4.5 CDC Member (LIVE; UI label “CDS Member”)

| Capability | Status | Evidence |
|------------|--------|----------|
| Auth + onboarding | Live | `/cdc/*` + `/cds/*` aliases |
| Jobs create/list/detail, applicants | Live | `CdcRoutes`, notifications routes writing `drives` |
| Meetings, training, profile | Live | |
| Dashboard / Analytics / Reports (CDC) | **ON-HOLD in FE routes** | Commented in `CdcRoutes.jsx` |

### 4.6 Additional roles discovered

| Role | Status |
|------|--------|
| **`cdc_director` (CDS Director)** | LIVE — oversight, approvals, manage students/staff (partial), stats/reports (partial/broken) |
| **`alumni`** | ON-HOLD portal; public `/alumni-talks` still live |
| **`admin`** | Student admin router commented “REMOVED”; `admin_auth` still in middleware file |

---

## 5. Issues & Problems Found

| ID | Category | Issue | Evidence/File | Severity | Impact |
| -- | -------- | ----- | ------------- | -------- | ------ |
| ISS-001 | AuthZ / Security | Report generate/meta/branches endpoints have **no auth**; comment admits temporary removal | `backend/modules/reports.py` L39–40, L233–248 | **P0** | Anyone who can reach API can generate/read report payloads (incl. mocked + some DB-backed reports) |
| ISS-002 | Security | Default `DEBUG=True` when `.env` omits `DEBUG` → seed/cleanup on startup | `shared/core/config.py` `DEBUG: bool = True`; `main.py` L244–261 | **P0** | Unintended seeding/overwrite behavior outside intentional local-only use |
| ISS-003 | Security | Default JWT `SECRET_KEY`, CDC passkey, counselor passkeys baked into config defaults | `shared/core/config.py` | **P0** | Token forgery / unauthorized onboarding if env not set |
| ISS-004 | Functional | Dual API clients: auth uses `sessionStorage.access_token`; `api.js` reads `localStorage.token` | `AuthContext.jsx`; `services/api.js` L34; used by `Reports.jsx`, `metaService.js` | **P0** | Reports/meta calls fail auth for logged-in users (and historically motivated ISS-001) |
| ISS-005 | Functional | Sidebar badge query calls `driveService` / `cdcService` **without importing them** | `Sidebar.jsx` L419, L432 vs imports L40–47 | **P0** | `ReferenceError` when badge query runs for student/CDC (every 30s when enabled) |
| ISS-006 | Deploy | nginx strips `/api/` while FE default `VITE_API_URL=/api` and endpoints often already include `/api/...` → `/api/api/...` coupling | `frontend/nginx.conf` L23–24; `.env.example`; service endpoints | **P0** (Potential if misconfigured) | Production API 404s if build arg differs from this fragile convention |
| ISS-007 | AuthZ | `student_auth` does **not** require `role == "student"`; only gates pending students | `modules/student/routes/auth_middleware.py` L11–37 | **P1** | Any valid JWT role can call most student APIs |
| ISS-008 | AuthZ | Document download accepts JWT via query `token=` and allows CDC broad access | `document_routes.py` (download handler) | **P1** | Token leakage via logs/Referer; ownership model weak |
| ISS-009 | AuthZ | Eligible-students endpoint uses `get_current_user` only | `drive_routes.py` eligible-students | **P1** | Student PII list exposed to any authenticated role |
| ISS-010 | Data | Dual collections: CDC writes `drives`; reports/queries still read `job_notifications` | `database.py`; `cdc/routes/notifications.py`; `queries.py`; `reports.py` | **P1** | Inconsistent/outdated report & query data |
| ISS-011 | Functional | Director Manage Staff add/edit/delete/toggle are mock toasts, not API | `ManageStaff.jsx` L165–188, L173, L450 | **P1** | Staff management appears to work but does not persist |
| ISS-012 | Functional | Training & Learning is hardcoded + `localStorage` only | `TrainingLearningModule.jsx` | **P1** | Not shared across devices/users; not institutional source of truth |
| ISS-013 | Functional | Student features exist but not in `StudentRoutes` / Sidebar (dashboard, calendar, documents, analytics, notification center) | `StudentRoutes.jsx` vs files under `pages/students/` | **P1** | Dead product surface / confusion; APIs unused by primary nav |
| ISS-014 | UX / Functional | Director routes for dashboard/manage/stats/reports exist but Sidebar only shows drives + approvals + meetings + profile | `DirectorRoutes.jsx` vs `CDC_DIRECTOR_NAVIGATION_ITEMS` | **P1** | Features only via deep URL |
| ISS-015 | Ops | Seed-on-DEBUG can upsert/overwrite demo users and one-time delete `DRIVE00*` | `seed_test_users.py`, `remove_static_drives_once`, `main.py` | **P1** | Data mutation if DEBUG left on against shared Atlas |
| ISS-016 | AuthZ | Meetings `/approved` & unread-count use `get_current_user` only | `cdc/routes/meetings.py` | **P2** | Any authenticated user can list approved meetings |
| ISS-017 | AuthZ | Education lookup unauthenticated | `education_lookup_routes.py` | **P2** | Abuse / SSRF surface depending on provider config |
| ISS-018 | Ops | `/health` always returns `"database": "connected"` without ping | `main.py` L385–390 | **P2** | Misleading monitoring |
| ISS-019 | Code | `PublicRoute` defined in `App.jsx` but never used | `App.jsx` L77–118 | **P2** | Authenticated users can revisit login pages; dead redirect logic |
| ISS-020 | Code | `ProtectedRoute.redirectPaths` / `authRedirects.js` disagree on on-hold roles | `ProtectedRoute.jsx` L58–63; `utils/authRedirects.js` | **P2** | Stale JWT for hod/parent/alumni → confusing redirects |
| ISS-021 | UX | Naming: UI says **CDS**, code/roles/API say **`cdc_*`**, aliases `/cds/*` | `SelectRolePage.jsx`, `App.jsx`, middleware | **P2** | Developer/user terminology confusion |
| ISS-022 | Code | Unused deps: Zustand, axios (no imports in `src`) | `package.json` vs codebase | **P3** | Dependency noise |
| ISS-023 | Code | Legacy backend shims still imported (`auth.*`, `utils.*`) | Student routes imports | **P3** | Maintainability |
| ISS-024 | Code | `*.OLD.jsx` / `*.prev.jsx` / unused App imports / orphan pages | Multiple paths under `pages/` | **P3** | Dead code bloat |
| ISS-025 | Testing | Only one meaningful test file | `tests/test_require_onboarding_gate.py` | **P2** | Regressions easy |
| ISS-026 | UX | Demo credentials autofilled on login pages (`password123`) | Role login pages | **P2** | OK for demo; risky if shipped as “production UX” |
| ISS-027 | Functional | Resume preview / document version download “coming soon” | `ResumeUploadDialog.jsx`, `DocumentVersionHistory.jsx` | **P3** | Incomplete polish |
| ISS-028 | Functional | Reports include hardcoded mock CDC member names | `reports.py` L252–265 | **P1** | Fake analytics presented as reports |
| ISS-029 | Parent | Parent applications module half-dead | `modules/parent/routes/applications.py` | **P2** | Blocks clean re-enable of Parent |
| ISS-030 | Network (env) | Atlas reachable via HTTPS UI but outbound `27017` may be blocked on corporate laptops | Observed in prior session diagnostics | **P0** (environment) | Blocks local backend against Atlas on restricted networks — not an app logic bug |

---

## 6. Incomplete Features

| Feature | What exists | What’s missing |
|---------|-------------|----------------|
| Director Manage Staff | Staff list from API | Persist create/update/delete/status |
| Training & Learning | Rich UI | Backend model, CRUD APIs, role permissions, shared data |
| Student Documents library page | Full page + APIs | Route + nav wiring (or deliberate retirement) |
| Student Calendar / Analytics / Notifications center / Dashboard home | Pages + many APIs | Route + nav decision |
| CDC Dashboard / Analytics / Reports | Pages | Uncomment/wire vs remove |
| Counselor Calendar / Analytics | Pages + APIs | FE routes commented |
| Reports module | UI + endpoints | Auth, real data (not mock), FE token client fix |
| Document version history | UI | Real versions + download |
| Resume preview | UI affordance | Actual preview |
| HOD / Parent / Alumni | Large codebases | Product decision + re-enable plan + fix broken parent applications |
| Onboarding gate | Applied to apply/withdraw/resume | Not consistently applied to other student mutations |

---

## 7. Missing Features / Requirements

Based **only** on repository signals (routes, comments, sidebar maps, schemas, ON-HOLD markers)—not invented industry wishlist items:

### Already Implemented (live)

Multi-role auth, OAuth scaffolding, student onboarding/approvals, drives/applications, CDC job lifecycle, director drive/meeting approvals, counselor approvals, meetings, notifications (partial), profile/documents APIs, exports scaffolding, Docker packaging.

### Partially Implemented

Student secondary modules (calendar/docs/analytics/notifications UI), director manage/stats/reports nav, training module, reports engine, dual drive collections migration leftovers.

### Missing (signaled by product structure but not live)

| Item | Why it appears required |
|------|-------------------------|
| Final decision on HOD/Parent/Alumni | Full modules + sidebar maps exist but disabled |
| Authoritative Training & Learning backend | Module marketed in every live role nav |
| Consistent reports for director | Route + page + BE module exist but insecure/mock/broken client |
| Single source of truth for drives | Migration script exists; dual reads remain |
| Production-safe config defaults | Secrets/DEBUG defaults unsafe |

### Needs Improvement

Auth dependency consistency (`require_student` vs `student_auth` vs `get_current_user`), HTTP client unification, nginx/`VITE_API_URL` contract documentation, test coverage, dead-code cleanup, CDS vs CDC naming alignment.

---

## 8. UI/UX Findings

| ID | Finding | Type | Evidence |
|----|---------|------|----------|
| UX-01 | Role picker uses “CDS”; code uses “CDC” | Confirmed inconsistency | `SelectRolePage.jsx` |
| UX-02 | Director secondary features hidden from Sidebar | Confirmed | Sidebar vs `DirectorRoutes` |
| UX-03 | Student secondary pages orphaned | Confirmed | `StudentRoutes.jsx` |
| UX-04 | Manage Staff shows success for non-persistent actions | Confirmed issue | `ManageStaff.jsx` |
| UX-05 | Training content looks institutional but is local-only | Confirmed | `TrainingLearningModule.jsx` |
| UX-06 | Login demo autofill credentials | Confirmed (demo UX) | Login pages |
| UX-07 | “Coming soon” resume preview / version download | Confirmed incomplete | Dialog components |
| UX-08 | Sidebar oversized drawer height `calc(180vh)` | Potential polish | `Sidebar.jsx` |
| UX-09 | Authenticated users can open login pages (`PublicRoute` unused) | Confirmed | `App.jsx` |
| UX-10 | CDC NotFound may link to on-hold `/cdc/dashboard` | Potential | `cdc_member/NotFound.jsx` |
| UX-11 | On-hold role nav arrays still in Sidebar | Confirmed debt | `Sidebar.jsx` |
| UX-12 | Duplicate `pages/student` vs `pages/students` | Confirmed confusion | Folder structure |

---

## 9. Backend/API Findings

| ID | Finding | Type | Evidence |
|----|---------|------|----------|
| BE-01 | Unauthenticated reports generate/meta/branches | **Confirmed Issue** | `reports.py` |
| BE-02 | Mock data inside report generate for `cdc_member_summary` | **Confirmed Issue** | `reports.py` L252–265 |
| BE-03 | `student_auth` role not enforced | **Confirmed Issue** | `auth_middleware.py` |
| BE-04 | Onboarding-complete gate only on apply/withdraw/resume-update | **Confirmed** | grep usages |
| BE-05 | Dual `drives` / `job_notifications` reads | **Confirmed Issue** | notifications write drives; reports/queries legacy |
| BE-06 | Parent applications file not import-safe | **Confirmed** | partially commented module |
| BE-07 | Misleading `/health` DB status | **Confirmed** | `main.py` |
| BE-08 | Education lookup public | **Confirmed** | no Depends auth |
| BE-09 | Document download query-token pattern | **Confirmed** | document routes |
| BE-10 | Almost no automated API tests | **Confirmed** | `tests/` |
| BE-11 | Legacy package shims still in graph | **Potential cleanup** | `auth/`, `utils/` |
| BE-12 | Rate limiting sparsely applied | **Potential improvement** | slowapi present; limited route use |

---

## 10. Database/Data Findings

| ID | Finding | Type | Evidence |
|----|---------|------|----------|
| DB-01 | Unified Mongo collections defined in `shared/core/database.py` | Fact | users, profiles, drives, applications, meetings, etc. |
| DB-02 | Legacy `job_notifications` still referenced | **Confirmed Issue** | reports, queries |
| DB-03 | GridFS used for documents/photos | Fact | `database.py` `fs = GridFS(db)` |
| DB-04 | Index scripts exist; not verified as applied in deploy | **Requires confirmation** | `scripts/create_indexes.py` |
| DB-05 | DEBUG seed can mutate shared Atlas | **Confirmed risk** | startup seeds |
| DB-06 | No formal migrations framework; script-based | **Observation** | `scripts/` |
| DB-07 | Empty Atlas cluster until first successful app write | Expected | Data Explorer shows admin/local only until connect works |
| DB-08 | Naming: `.env` may use `hirehub_unified_db` while examples use `hirehub_db` | **Potential inconsistency** | config defaults vs `.env.example` |

---

## 11. Authentication & Authorization Findings

| ID | Finding | Type | Evidence |
|----|---------|------|----------|
| AA-01 | FE `ProtectedRoute` enforces role + onboarding redirects | Confirmed good | `ProtectedRoute.jsx` |
| AA-02 | BE role guards exist (`require_cdc_*`, `require_counselor`, etc.) | Confirmed good | `shared/middleware/auth.py` |
| AA-03 | Gap: many student routes use weak `student_auth` | **Confirmed Issue** | ISS-007 |
| AA-04 | Gap: reports unauthenticated | **Confirmed Issue** | ISS-001 |
| AA-05 | FE-only role checks insufficient if BE weak | **Confirmed pattern** | Reports + student_auth |
| AA-06 | On-hold roles still in `authRedirects` / Sidebar | **Confirmed debt** | |
| AA-07 | OAuth role set includes on-hold roles | **Observation** | `oauth.py` `SUPPORTED_ROLES` |
| AA-08 | Session in `sessionStorage` (clears with tab) vs legacy `localStorage.token` | **Confirmed inconsistency** | ISS-004 |
| AA-09 | Passkey defaults in source | **Confirmed Issue** | config defaults |

**Do not interpret this as an exploit guide.** These are static-code authorization gaps.

---

## 12. Code Quality & Technical Debt

| Area | Finding |
|------|---------|
| Duplication | Dual API clients; dual student folders; drives vs job_notifications; MeetingInfo variants |
| Dead code | ON-HOLD portals, OLD/prev files, unused App imports, unused PublicRoute, unused Zustand/axios |
| Large modules | CDC `notifications.py`, large page components (CreateJobNotification, ApplicationDetail, ProfileView) |
| Naming | CDS vs CDC; `/cds` aliases |
| Separation of concerns | Route handlers contain heavy business logic; limited service layer |
| Hardcoding | Report mock names; training batches; demo passwords; config passkeys |
| Comments | Explicit `[ON-HOLD]`, “temporarily removed mandatory auth”, “mock implementation” |
| Tests | Essentially one unit file |
| Docs | `REPOSITORY_ANALYSIS.md` exists; no root README for runbook (beyond deploy.sh / .env.example) |

---

## 13. Overall Changes Required

| ID | Change | Reason | Priority | Dependencies | Main Area |
| -- | ------ | ------ | -------- | ------------ | --------- |
| CHG-01 | Restore auth on reports endpoints; remove temporary public access | Security P0 | **P0** | CHG-02 (so FE stops 401) | Backend / Security |
| CHG-02 | Unify HTTP client on `apiClient`/`sessionStorage`; retire or fix `api.js` | Fixes Reports auth + consistency | **P0** | — | Frontend |
| CHG-03 | Fix Sidebar imports for `driveService` / `cdcService` | Stops badge ReferenceError | **P0** | — | Frontend |
| CHG-04 | Set explicit `DEBUG=false` in non-local envs; stop unsafe default seeding against shared DB | Prevent data mutation | **P0** | Ops confirmation | Config / Backend |
| CHG-05 | Rotate/override secrets & passkeys; remove insecure defaults for production | Security | **P0** | — | Config / Security |
| CHG-06 | Document & fix nginx ↔ `VITE_API_URL` path contract | Deploy reliability | **P0** | Deploy testing | Deployment |
| CHG-07 | Enforce `require_student` (or equivalent) on student APIs | AuthZ gap | **P1** | — | Backend |
| CHG-08 | Finish drives SSOT: stop reading `job_notifications` (or migrate remaining) | Data integrity | **P1** | CHG-01 reports rewrite | Database / Backend |
| CHG-09 | Implement real Manage Staff APIs + wire FE (or remove UI) | Incomplete feature | **P1** | Product confirmation | Director |
| CHG-10 | Decide fate of orphan student pages: re-enable in routes/nav **or** archive | Product clarity | **P1** | User confirmation | Student / UX |
| CHG-11 | Decide director Sidebar: restore hidden items **or** remove dead routes | Discoverability | **P1** | User confirmation | Director / UX |
| CHG-12 | Training & Learning: backend + persistence **or** label as local demo | Honesty of feature | **P1** | User confirmation | Cross-role |
| CHG-13 | Rewrite reports to real Mongo aggregates; remove mock members | Trustworthy analytics | **P1** | CHG-01, CHG-02, CHG-08 | Reports |
| CHG-14 | Harden document download (no query token; ownership checks) | Security | **P1** | — | Backend |
| CHG-15 | Restrict eligible-students to appropriate roles | Privacy | **P1** | — | Backend |
| CHG-16 | Align CDS naming (UI vs role vs routes) | Clarity | **P2** | Brand decision | UX / Docs |
| CHG-17 | Wire or remove PublicRoute; align authRedirects with live roles | Auth UX | **P2** | — | Frontend |
| CHG-18 | Fix `/health` real DB ping | Ops | **P2** | — | Backend |
| CHG-19 | Parent applications module repair **if** Parent re-enabled | Unblock Parent | **P2** | Parent decision | Parent |
| CHG-20 | Archive/delete OLD/prev/unused deps/legacy shims | Maintainability | **P3** | After live-path confidence | Cleanup |
| CHG-21 | Expand automated tests for auth + apply + approvals | Quality | **P2** | After P0 fixes | Testing |
| CHG-22 | HOD/Parent/Alumni: ship plan or archive branch | Scope control | **P2** | User confirmation | Product |
| CHG-23 | Network strategy for Atlas on corporate laptops | Dev productivity | **P0** env | User/IT | Ops |

---

## 14. Recommended Implementation Order

> Recommendation only. **Do not implement until you confirm.**

1. **Environment & safety** — CHG-04, CHG-05, CHG-23 (can you even connect to Mongo from this machine?)
2. **P0 runtime breakages** — CHG-03 (Sidebar), CHG-02 (API client), CHG-01 (reports auth)
3. **Deploy contract** — CHG-06 (nginx / VITE_API_URL) verified in Docker
4. **AuthZ hardening** — CHG-07, CHG-14, CHG-15
5. **Data SSOT** — CHG-08 then CHG-13 (real reports)
6. **Product decisions** — confirm CHG-10, CHG-11, CHG-12, CHG-22 with you
7. **Complete or cut incomplete features** — CHG-09 Manage Staff; Training backend if approved
8. **Consistency & cleanup** — CHG-16, CHG-17, CHG-18, CHG-20, CHG-21
9. **On-hold roles** — only after explicit go-ahead (CHG-19, CHG-22)

Dependency sketch:

```
CHG-04/05 (safe env)
    ↓
CHG-02 (FE client) ──→ CHG-01 (reports auth) ──→ CHG-13 (real reports)
    ↓                         ↑
CHG-03 (Sidebar)         CHG-08 (drives SSOT)
    ↓
CHG-06 (deploy paths)
    ↓
CHG-07/14/15 (authz)
    ↓
User decisions (10/11/12/22) → feature completes (09/12/19)
    ↓
Cleanup + tests (20/21)
```

---

## 15. Items Requiring User Confirmation

| # | Discovered | Unclear | Decision needed from you |
|---|------------|---------|---------------------------|
| C-01 | HOD/Parent/Alumni fully coded but `[ON-HOLD]` | Are these permanently deferred, near-term, or discardable? | **Keep on-hold / Re-enable (which first?) / Archive** |
| C-02 | Student calendar, documents library, analytics, notification center, dashboard home exist but are not routed | Intentionally removed from MVP nav, or accidental orphans? | **Re-enable specific pages / Delete / Keep as hidden** |
| C-03 | Director Sidebar hides dashboard/manage/stats/reports | Temporary simplification or permanent? | **Restore nav items / Remove routes** |
| C-04 | Training & Learning is local-only | Should it become a real shared curriculum system? | **Build backend / Keep local demo / Remove from nav** |
| C-05 | UI brand “CDS” vs code `cdc_*` | Official product name? | **Standardize on CDS or CDC everywhere** |
| C-06 | Reports currently mock + unauthenticated | Who may access which report datasets? | **Role matrix for reports** |
| C-07 | Manage Staff incomplete | Is staff management required for v1? | **Implement APIs / Hide feature** |
| C-08 | Atlas vs local Mongo on Paytm laptop (port 27017 blocked) | Preferred dev database strategy? | **Hotspot+Atlas / Docker local Mongo / Remote backend only** |
| C-09 | `DEBUG` default True + seeds against whatever `MONGO_URL` is | Is shared Atlas ever used with DEBUG on? | **Policy: never seed Atlas / separate DB names** |
| C-10 | Document download via query token | Needed for `<img>`/`window.open` patterns? | **Keep with mitigations / Header-only** |
| C-11 | Alumni public talks remain live while alumni portal on-hold | Keep public page? | **Yes / No** |
| C-12 | Priority of security fixes vs feature completion | What is the next delivery goal? | **Harden first / Feature-first with accepted risk** |

**Do not guess these.** Implementation should wait for your answers.

---

## 16. Audit Conclusion

### Counts (approximate)

| Priority | Issues (Section 5) | Changes (Section 13) |
|----------|--------------------|----------------------|
| **P0** | 6 (+1 env network) | 7 |
| **P1** | 10 | 9 |
| **P2** | 10 | 5 |
| **P3** | 3+ | 1+ |
| **User confirmation items** | — | **12** |

### Major change/feature groups identified

1. Security & authZ hardening  
2. Frontend API/client & Sidebar runtime fixes  
3. Deploy/path contract  
4. Drives data SSOT + real reports  
5. Director staff management completion  
6. Student/Director nav product decisions  
7. Training & Learning productization  
8. ON-HOLD role strategy (HOD/Parent/Alumni)  
9. Cleanup & tests  
10. Dev environment / Mongo connectivity  

### Confirmed vs Potential vs Confirmation

- **Confirmed issues** are backed by file evidence in Sections 5–12 (e.g., missing Sidebar imports, reports auth comment, `api.js` token mismatch, ManageStaff mocks).
- **Potential improvements** are marked as such (rate limiting breadth, drawer height, etc.).
- **Requires user confirmation** items are isolated in Section 15.

---

> **This document is an audit and change-planning document only. No application functionality was intentionally modified during this audit.**

**Next phase (after your review):**  
`Audit → Your Confirmation → One change at a time → Implement → Test → Verify → Next`
