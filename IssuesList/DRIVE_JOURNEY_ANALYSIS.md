# Drive Journey Analysis — CDS Create → Student Selected

**Scope:** Full placement journey from when a **CDS Member** creates a drive until a **student is selected** in that drive — including director approval, student apply, round progression, counselor visibility, and placement outcome.

**Date:** 2026-08-12  
**Last updated:** 2026-08-12 (all backlog items completed)  
**Codebase:** HireHub-vvitu (active roles: Student, CDS Member, CDS Director, Counselor)

> Naming note: Product UI often says **CDS**; code uses **CDC** (`cdc_member`, `cdc_director`). Same role family.  
> **SSOT term:** **Drive** (Mongo `drives`). `/api/cdc/notifications` remains the CDS write/read alias.

---

## Remediation status

| Attempt | Focus | Result |
|---------|--------|--------|
| **1 — Trust** | P1, D1, A1, O1, S1, D7 | Done |
| **2 — Pipeline** | R1–R3, R5–R6, D6, O2–O4 | Done |
| **3 — Polish** | D2–D5, D8–D9, A2–A4, P2, R4 | Done |
| **Follow-up** | S2, server Draft, D9 UI copy | Done |

**Legend:** ✅ Done

---

## 1. Executive opinion (how it was designed)

### What the team got right
- There **is** an approval gate before students see a drive (member create → Pending Approval → director approve → Active).
- Create UI is comprehensive (company, eligibility, rounds, salary, docs, contacts).
- Student browse/apply UX and CDC applicant bulk-update UI exist and can run a demo end-to-end on the happy path.
- Counselor can see assigned students’ applications (read-only), which fits campus counseling.

### What went wrong (historical) — now remediated
The journey was built as **several parallel vocabularies and half-finished pipelines**. Attempts 1–3 + follow-up closed the trust, pipeline, and polish gaps (eligibility on apply, docs/CTC/locations/years, snapshot-safe approval, placement status, shared status/rounds, Drive naming, server Draft, ActiveDrives gender).

**Verdict (current):** Production-credible create → approve → apply → select pipeline with shared domain helpers.

---

## 2. Intended end-to-end journey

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

**Status vocabulary:** `applied → shortlisted → interview → selected | rejected | withdrawn`  
**Shared normalizer:** `backend/shared/utils/application_status.py`

---

## 3. Actual journey (current)

```mermaid
sequenceDiagram
  participant M as CDS Member UI
  participant API as /api/cdc/notifications
  participant DB as Mongo drives + applications
  participant D as Director PendingApprovals
  participant S as Student UI
  participant C as Counselor UI

  M->>API: POST Draft (optional) / POST submit_for_approval
  Note over API: drives + docs/CTC/locations/years<br/>pendingAction=create
  D->>API: GET /pending-approvals
  D->>API: POST /{id}/approval approve
  API->>DB: Active + calendar (shared eligibility)
  S->>API: GET drives / POST apply
  Note over API: Full eligibility + deadline<br/>roundProgress seeded
  M->>API: PATCH/bulk applicants
  Note over API: progress + notify + placement on selected
  C->>API: Counselor apps (normalized status)
```

---

## 4. Phases & issue status

### Phase 1 — CDS Member creates / edits drive

| ID | Severity | Status | Issue | Fix |
|----|----------|--------|-------|-----|
| D1 | Critical | ✅ | requiredDocuments ignored on create | `normalize_required_documents` |
| D2 | High | ✅ | driveCategory missing from API | Returned in response |
| D3 | High | ✅ | Fragile salary parse | `parse_salary_range` + min/max/unit |
| D4 | Medium | ✅ | Multi-city as one string | Location city array |
| D5 | Medium | ✅ | allowedYears missing / wrong key | Create UI + `allowedYears`/`year` |
| D6 | Medium | ✅ | selectionProcess string on update | Always `string[]` |
| D7 | Medium | ✅ | `new_status` NameError | Fixed |
| D8 | Low | ✅ | Dead `/api/cdc/drives` clients | Aliased to notifications |
| D9 | Low | ✅ | Job Notification vs Drive naming | Drive SSOT + product-facing copy |
| Draft | Medium | ✅ | Draft was localStorage-only | Server `status=Draft` save/load |

### Phase 2 — Director approval

| ID | Severity | Status | Issue | Fix |
|----|----------|--------|-------|-----|
| A1 | Critical | ✅ | Edit mutate + reject no restore | Deferred proposedUpdate |
| A2 | High | ✅ | Calendar eligibility incomplete | Shared `is_eligible` |
| A3 | Medium | ✅ | Sidebar pending shape wrong | `data.pendingApprovals` |
| A4 | Low | ✅ | pendingAction `update` on create | `create` |

### Phase 3 — Student discovers drive

| ID | Severity | Status | Issue | Fix |
|----|----------|--------|-------|-----|
| S1 | High | ✅ | FE/BE eligibility diverge | Shared eligibility module |
| S2 | Medium | ✅ | ActiveDrives omitted gender | Full profile into checker |
| S3 | Medium | ✅ | Published fields ≠ student view | Follows D1–D4 |

### Phase 4 — Student applies

| ID | Severity | Status | Issue | Fix |
|----|----------|--------|-------|-----|
| P1 | Critical | ✅ | Apply gender-only | Full eligibility + deadline |
| P2 | High | ✅ | Dead createApplication | Alias to drive apply |
| P3 | Medium | ✅ | Identity inconsistency | email + studentEmail + profileId |

### Phase 5 — CDS advances rounds

| ID | Severity | Status | Issue | Fix |
|----|----------|--------|-------|-----|
| R1 | High | ✅ | Dual / dead status APIs | Shared pipeline |
| R2 | High | ✅ | Bulk no notify | Notify every change |
| R3 | High | ✅ | All results `appeared` | cleared / appeared / failed / selected |
| R4 | Medium | ✅ | No reject-others policy | Optional `rejectOthersInRound` |
| R5 | Medium | ✅ | Fake Under Review step | Tracker = selectionProcess |
| R6 | Medium | ✅ | No roundProgress on apply | Seeded on apply |

### Phase 6 — Selected / placed

| ID | Severity | Status | Issue | Fix |
|----|----------|--------|-------|-----|
| O1 | Critical | ✅ | No placementStatus write | `mark_student_placed` |
| O2 | High | ✅ | Director join by studentId | Join by email + profile |
| O3 | Medium | ✅ | Active/active casing | Normalized lowercase |
| O4 | Medium | ✅ | Counselor raw statuses | Shared normalizer |

---

## 5. Backlog — all complete

1. ~~P1~~ ✅ · 2. ~~D1~~ ✅ · 3. ~~A1~~ ✅ · 4. ~~O1~~ ✅  
5. ~~R1/R2~~ ✅ · 6. ~~S1~~ ✅ · 7. ~~D6/D7~~ ✅  
8. ~~D9 Drive SSOT~~ ✅ · 9. ~~Dead clients~~ ✅ · 10. ~~Server Draft~~ ✅ · 11. ~~CTC + locations~~ ✅  
12. ~~S2 ActiveDrives gender~~ ✅  

---

## 6. Shared architecture (current)

| Concern | Path |
|---------|------|
| Eligibility | `backend/shared/utils/eligibility.py` · `frontend/src/utils/eligibilityChecker.js` |
| Status / rounds / notify / place | `backend/shared/utils/application_status.py` |
| Salary / location / years | `backend/shared/utils/drive_fields.py` |
| Calendar eligibility | `backend/shared/utils/calendar_utils.py` |
| CDS API | `backend/modules/cdc/routes/notifications.py` |
| CDS create UI | `frontend/src/pages/cdc_member/CreateJobNotification.jsx` |
| CDS list / applicants | `frontend/src/pages/cdc_member/ViewJobNotifications.jsx` |
| Student apply | `backend/modules/student/routes/drive_routes.py` |
| ActiveDrives | `frontend/src/pages/students/dashboard/ActiveDrives.jsx` |

---

## 7. Overall rating (after remediation)

| Area | Score (1–5) | Comment |
|------|-------------|---------|
| Phase thinking | 5 | End-to-end campus workflow intact |
| Domain consistency | 5 | Drive SSOT + shared helpers |
| Eligibility integrity | 5 | FE preview + BE enforce + calendar |
| Selection / placement | 5 | App + profile + notify + analytics |
| CDS rounds UX | 5 | Progress + optional reject-others |
| Governance | 5 | Snapshot-safe approval |
| Counselor path | 4 | Shared statuses; read-only by design |

**Bottom line:** Drive journey backlog from this analysis is **fully completed**.

---

## 8. Issue checklist summary

| ID | Status | ID | Status | ID | Status |
|----|--------|----|--------|----|--------|
| D1 | ✅ | A1 | ✅ | P1 | ✅ |
| D2 | ✅ | A2 | ✅ | P2 | ✅ |
| D3 | ✅ | A3 | ✅ | P3 | ✅ |
| D4 | ✅ | A4 | ✅ | R1 | ✅ |
| D5 | ✅ | S1 | ✅ | R2 | ✅ |
| D6 | ✅ | S2 | ✅ | R3 | ✅ |
| D7 | ✅ | S3 | ✅ | R4 | ✅ |
| D8 | ✅ | O1 | ✅ | R5 | ✅ |
| D9 | ✅ | O2 | ✅ | R6 | ✅ |
| Draft | ✅ | O3 | ✅ | | |
| | | O4 | ✅ | | |

**Counts:** ✅ **34 / 34 completed**

---

*Originally generated from codebase analysis. Updated after Attempts 1–3 + follow-up (S2, D9, server Draft) — 2026-08-12.*
