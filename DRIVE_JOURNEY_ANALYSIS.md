# Drive Journey Analysis — CDS Create → Student Selected

**Scope:** Full placement journey from when a **CDS Member** creates a drive/job notification until a **student is selected** in that drive — including director approval, student apply, round progression, counselor visibility, and placement outcome.

**Date:** 2026-08-12  
**Codebase:** HireHub-vvitu (active roles: Student, CDS Member, CDS Director, Counselor)

> Naming note: Product UI often says **CDS**; code uses **CDC** (`cdc_member`, `cdc_director`). Same role family.

---

## 1. Executive opinion (how it was designed)

### What the team got right
- There **is** an approval gate before students see a drive (member create → Pending Approval → director approve → Active).
- Create UI is comprehensive (company, eligibility, rounds, salary, docs, contacts).
- Student browse/apply UX and CDC applicant bulk-update UI exist and can run a demo end-to-end on the happy path.
- Counselor can see assigned students’ applications (read-only), which fits campus counseling.

### What went wrong architecturally
The journey was built as **several parallel vocabularies and half-finished pipelines**, then stitched together:

| Layer | Name used for the same entity |
|-------|-------------------------------|
| CDS UI / routes | Job Notification (`/cdc/jobs`, `create-job`) |
| Director UI | Drives / Pending Approvals |
| API | `/api/cdc/notifications` |
| MongoDB | `drives` (+ legacy `job_notifications`) |
| Student UI/API | Drives (`/api/student/drives`) |

That naming split caused:
- Dead clients (`/api/cdc/drives`, `/api/cdc/applications/...`)
- Dual status machines (student vs CDC models)
- Fields collected in UI but dropped or transformed incorrectly on create
- Eligibility rules that **look** enforced in UI but are **not** fully enforced on apply

**Verdict:** Designed as a campus placement workflow with the right *phases*, but implemented as a **UI-first prototype** that never fully converged on one domain model (Drive + Application + RoundProgress + PlacementOutcome). It can demo; it is not yet a trustworthy production pipeline.

---

## 2. Intended end-to-end journey (what it *should* be)

```mermaid
flowchart TB
  subgraph P1["Phase 1 — Authoring"]
    A[CDS Member drafts drive] --> B[Submit for approval]
  end
  subgraph P2["Phase 2 — Governance"]
    B --> C{Director review}
    C -->|Approve| D[Drive status = Active]
    C -->|Reject| E[Drive status = Rejected<br/>member can fix & resubmit]
  end
  subgraph P3["Phase 3 — Discovery"]
    D --> F[Eligible students see drive]
    F --> G[Student reviews eligibility & docs]
  end
  subgraph P4["Phase 4 — Application"]
    G --> H[Server validates eligibility + deadline]
    H --> I[Application created: applied]
  end
  subgraph P5["Phase 5 — Selection pipeline"]
    I --> J[CDS advances rounds]
    J --> K[roundProgress + status updated]
    K --> L[Student notified]
  end
  subgraph P6["Phase 6 — Outcome"]
    K --> M{Final decision}
    M -->|Selected| N[Application = selected<br/>Profile placementStatus = placed]
    M -->|Rejected| O[Application = rejected]
  end
```

### Canonical domain model (recommended SSOT)

```mermaid
erDiagram
  DRIVE ||--o{ APPLICATION : receives
  DRIVE ||--o{ ROUND_DEF : defines
  APPLICATION ||--o{ ROUND_PROGRESS : tracks
  STUDENT_PROFILE ||--o{ APPLICATION : submits
  DRIVE {
    string driveId
    string status
    object eligibility
    string[] selectionProcess
    string[] requiredDocuments
  }
  APPLICATION {
    string id
    string driveId
    string email
    string status
    string currentRound
  }
  ROUND_PROGRESS {
    int roundIndex
    string roundName
    string result
  }
  STUDENT_PROFILE {
    string email
    string placementStatus
  }
```

**Status vocabulary (single enum everywhere):**  
`applied → shortlisted → interview → selected | rejected | withdrawn`

---

## 3. Actual journey (as implemented today)

```mermaid
sequenceDiagram
  participant M as CDS Member UI
  participant API as /api/cdc/notifications
  participant DB as Mongo drives + applications
  participant D as Director PendingApprovals
  participant S as Student UI
  participant C as Counselor UI

  M->>API: POST ?submit_for_approval=true
  Note over API: Stores as drives<br/>status=Pending Approval
  Note over API: requiredDocuments hardcoded<br/>Resume + ID Card
  D->>API: GET /pending-approvals
  D->>API: POST /{id}/approval approve
  API->>DB: status=Active (+ calendar)
  S->>S: GET /api/student/drives Active only
  S->>S: UI eligibility check client-side
  S->>API: POST /api/student/drives/{id}/apply
  Note over API: Server checks gender only
  API->>DB: application status=applied
  M->>API: PATCH/bulk applicants + round
  API->>DB: status + roundProgress
  Note over API: No student notification<br/>No profile.placementStatus write
  C->>API: GET counselor student applications
  Note over C: Read-only; raw status
```

---

## 4. Phases, issues, and expected behavior

### Phase 1 — CDS Member creates / edits drive

**Actual**
- UI: `CreateJobNotification.jsx` → `POST/PUT /api/cdc/notifications`
- Persists to Mongo `drives` via `transform_to_drive_format`
- “Save as Draft” = **localStorage only** (not server Draft)
- Director creating via same UI can publish **Active** immediately (skips approval)

**Issues**

| ID | Severity | Issue | Expected |
|----|----------|-------|----------|
| D1 | Critical | `requiredDocuments` from UI **ignored on create**; backend hardcodes `["Resume","ID Card"]` | Persist docs from form on create |
| D2 | High | `driveCategory` stored but **missing** from CDC list/detail API response (FE falls back to On-Campus) | Return category in `drive_to_notification_response` |
| D3 | High | Salary parsed poorly (`₹5-10 LPA` → keep max only; bad parse → CTC 0) | Store structured `{min,max,currency,unit}` |
| D4 | Medium | Multi-city locations joined into one string → single list element | Store location array of cities |
| D5 | Medium | Year eligibility (`allowedYears`) not in create UI; BE checks wrong key (`year`) | Collect years in UI; one field name everywhere |
| D6 | Medium | Update path can store `selectionProcess` as **string**; create stores **list** | Always store `string[]` |
| D7 | Medium | Update handler references undefined `new_status` (likely 500 after write) | Fix variable / close-side effects |
| D8 | Low | Dead client still calls `/api/cdc/drives` | Remove or implement one SSOT API |
| D9 | Low | Naming: Job Notification vs Drive vs Notification | Pick one product term; alias APIs |

```mermaid
flowchart LR
  UI[Create form fields] -->|transform_to_drive_format| DB[(drives)]
  UI -->|requiredDocuments| X[Dropped]
  UI -->|hardcoded Resume/ID| DB
  UI -->|salary string| Y[Fragile parse]
  Y --> DB
```

---

### Phase 2 — Director approval

**Actual**
- `GET /api/cdc/notifications/pending-approvals`
- `POST /api/cdc/notifications/{id}/approval` with `approve` / `reject`
- Approve → `Active` (or `Closed` if pendingAction=close) + calendar for “eligible” students

**Issues**

| ID | Severity | Issue | Expected |
|----|----------|-------|----------|
| A1 | Critical | Edit of Active drive **mutates fields first**, then sets Pending; **Reject does not restore `beforeSnapshot`** | Treat Pending as proposed change; reject = restore snapshot OR keep Active unchanged until approve |
| A2 | High | Calendar eligibility uses BE `is_eligible` **without gender** | Same eligibility as student apply |
| A3 | Medium | Director sidebar pending badge may use **wrong response shape** (`data` array vs `{pendingApprovals,total}`) | Align Sidebar with API contract |
| A4 | Low | Create FE may send `pendingAction: 'update'` while create should be `'create'` | Correct pendingAction on create |

```mermaid
stateDiagram-v2
  [*] --> PendingApproval: Member submit
  PendingApproval --> Active: Director approve
  PendingApproval --> Rejected: Director reject
  Active --> PendingApproval: Member edits / close request
  Rejected --> PendingApproval: Member resubmits
  Active --> Closed: Approved close
```

**Opinion:** Approval UX is the strongest part of governance, but reject-after-edit without snapshot restore makes the “approval” of *changes* unsafe.

---

### Phase 3 — Student discovers drive

**Actual**
- Only `Active` (non-expired) drives via `GET /api/student/drives`
- Filters / eligibility chips use frontend `checkEligibility`

**Issues**

| ID | Severity | Issue | Expected |
|----|----------|-------|----------|
| S1 | High | FE vs BE eligibility diverge (AIML↔CSM alias, gender, years, rollNo vs rollno) | Shared eligibility module used by FE + BE |
| S2 | Medium | ActiveDrives eligibility count often omits gender from student object | Pass full profile into checker |
| S3 | Medium | What CDS thought they published (docs/category/CTC) can differ from student view | After D1–D4 fixed, student view matches authoring |

---

### Phase 4 — Student applies

**Actual**
- UI: DriveDetail / ApplyModal → `POST /api/student/drives/{id}/apply`
- Creates application: `status=applied`, snapshots, docs
- Client also has dead `POST /api/student/applications` create helper

**Issues**

| ID | Severity | Issue | Expected |
|----|----------|-------|----------|
| P1 | Critical | **Server apply checks gender only** — branch/CGPA/backlogs/year/deadline bypassable via API | Enforce full eligibility + deadline server-side |
| P2 | High | Dead `createApplication` client path with no matching backend POST | Delete dead client or wire one create API |
| P3 | Medium | Duplicate detection by email+driveId only (OK) but inconsistent id fields elsewhere (`studentId` vs email) | One applicant identity key (prefer email + profileId) |

```mermaid
flowchart TD
  A[Student clicks Apply] --> B{UI eligibility}
  B -->|fail| Z[Blocked in UI]
  B -->|pass| C[POST apply]
  C --> D{Server checks}
  D -->|today: gender only| E[Application created]
  D -->|should: full criteria + deadline| E
```

---

### Phase 5 — CDS advances rounds / statuses

**Actual**
- Primary UI: `ViewJobNotifications.jsx` applicants panel
- APIs: `PATCH .../applicants/{id}` and `POST .../applicants/bulk-update`
- Status inferred from round name heuristics (interview → interview; last round → selected; else shortlisted)
- Writes `roundProgress[]` with results mostly `"appeared"` for mid statuses

**Issues**

| ID | Severity | Issue | Expected |
|----|----------|-------|----------|
| R1 | High | Two CDC update worlds: working notifications API vs dead `/api/cdc/applications/*` | One applications API used by all UIs |
| R2 | High | Bulk update **does not notify** student (student-router `/status` does notify but doesn’t write roundProgress) | Every status change: update progress + notify |
| R3 | High | Mid-pipeline results collapse to `"appeared"`; no explicit cleared/failed per round | Explicit per-round result: appeared / cleared / failed |
| R4 | Medium | No auto-reject of non-advanced applicants when cohort moves | Optional policy: “advance selected, reject rest of round” |
| R5 | Medium | Progress UI invents “Under Review” step never written by CDC | Align tracker steps to drive’s `selectionProcess` |
| R6 | Medium | Round-results legacy fallback only fills round 0 if no progress | Always materialize roundProgress on apply |

```mermaid
flowchart LR
  subgraph Today
    U1[CDS bulk update] --> DB1[status + roundProgress]
    U2[Student /status API] --> DB2[status only + notify]
    U3[Dead cdcService applications] --> X[404 / unused]
  end
  subgraph Target
    U[Single update API] --> DB[status + roundProgress + notify]
  end
```

---

### Phase 6 — Selected / placed outcome

**Actual**
- Final round bulk → application `status=selected`
- Shows in My Applications / counselor apps
- **Does not** write `profiles.placementStatus`
- Profile `/me` often omits placement status; OAuth seed uses `"Active"` (case-sensitive traps elsewhere)

**Issues**

| ID | Severity | Issue | Expected |
|----|----------|-------|----------|
| O1 | Critical | Selection does **not** update student placement profile | On selected: `placementStatus=placed` + company/package/driveId |
| O2 | High | Director “placed” analytics may query by `studentId` while apps are keyed by **email** | Join by email (or always store profileId on apply) |
| O3 | Medium | `Active` vs `active` case inconsistency for calendar/eligibility helpers | Normalize to lowercase enum |
| O4 | Medium | Counselor sees raw statuses (not normalized like student serializer) | Shared status normalizer |

```mermaid
flowchart TD
  SEL[Application status = selected] --> APPUI[Visible in My Applications]
  SEL -.->|missing today| PROF[Profile placementStatus = placed]
  SEL -.->|broken join risk| DIR[Director placed analytics]
  PROF --> CAL[Exclude from further drive calendar / policies]
```

---

### Cross-cutting: Counselor / Parent / HOD visibility

| Role | What works | Gap |
|------|------------|-----|
| Counselor | Assigned students → apps + round boards | Roster-first UX; raw status; read-only |
| Parent/HOD | Similar application/round endpoints in modules | Same status/eligibility inconsistencies |
| Student | Best polished apply + list UX | Trust broken by server eligibility gap |

---

## 5. Priority fix backlog (recommended order)

### P0 — Trust & correctness
1. **P1** Enforce full eligibility + deadline on apply  
2. **D1** Persist `requiredDocuments` on create  
3. **A1** Snapshot-safe edit approval (reject restores or doesn’t mutate early)  
4. **O1** Write placement status on selected  

### P1 — Pipeline integrity
5. **R1/R2** Unify CDC status update + always notify + always roundProgress  
6. **S1** Shared eligibility module (FE+BE)  
7. **D6/D7** Fix update selectionProcess type + `new_status` bug  

### P2 — Product clarity
8. Rename product language to one term (**Drive** recommended)  
9. Remove dead clients (`cdcService` drives/applications)  
10. Server-side Draft status (replace localStorage draft)  
11. Structured CTC + locations  

---

## 6. Suggested target architecture (opinion)

```mermaid
flowchart TB
  subgraph WritePaths["Single write APIs"]
    W1[POST /api/cdc/drives]
    W2[POST /api/cdc/drives/id/approval]
    W3[POST /api/student/drives/id/apply]
    W4[PATCH /api/cdc/drives/id/applications/bulk]
  end
  subgraph Rules["Shared domain rules"]
    E[eligibility.py / eligibility.js same contract]
    ST[ApplicationStatus enum]
    PL[PlacementOutcome service]
  end
  W1 --> E
  W3 --> E
  W4 --> ST
  W4 --> PL
```

**Design principles**
1. **One entity name** in UI + API + DB (`drives`). Keep `/notifications` as deprecated alias if needed.  
2. **Server is source of truth** for eligibility and deadlines — UI is preview only.  
3. **Approval means “change set”**, not “already written then maybe revert”.  
4. **Selection is a domain event** that updates application + profile + notifications + analytics.  
5. **Round progress is first-class**, not inferred only from status labels.

---

## 7. Overall rating

| Area | Score (1–5) | Comment |
|------|-------------|---------|
| Phase thinking (create→approve→apply→select) | 4 | Right campus workflow |
| Domain consistency | 2 | Job/drive/notification split |
| Eligibility integrity | 2 | UI yes, API partial |
| Selection / placement outcome | 2 | App status yes, profile/analytics weak |
| Ops UX for CDS rounds | 3 | Usable bulk UI; heuristics & dual APIs |
| Governance (director) | 3 | Works; edit/reject snapshot unsafe |
| Counselor support path | 3 | Good intent; status sync gaps |

**Bottom line:** The journey is **directionally correct** for VVIT placements, but today it is a **demo-capable pipeline with trust gaps**. Closing P0 items makes it production-credible; renaming + shared eligibility + placement events makes it maintainable for the team.

---

## 8. Key file map

| Concern | Path |
|---------|------|
| CDS create UI | `frontend/src/pages/cdc_member/CreateJobNotification.jsx` |
| CDS list / applicants | `frontend/src/pages/cdc_member/ViewJobNotifications.jsx` |
| CDS API | `backend/modules/cdc/routes/notifications.py` |
| Director approvals UI | `frontend/src/pages/cdc_director/PendingApprovals.jsx` |
| Student drives | `backend/modules/student/routes/drive_routes.py` |
| Student applications | `backend/modules/student/routes/application_routes.py` |
| Student browse UI | `frontend/src/pages/students/dashboard/ActiveDrives.jsx` |
| FE eligibility | `frontend/src/utils/eligibilityChecker.js` |
| Counselor apps | `backend/modules/counselor/routes/students.py` |

---

*Generated from codebase analysis for deployment/product planning. Use this as the remediation backlog for the drive journey.*
