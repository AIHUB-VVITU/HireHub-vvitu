# HireHub — Remaining Issues Register (Post-Remediation Scan)

> **Date:** 2026-08-12  
> **Scope:** Active roles only — Student, CDC/CDS Member, CDC/CDS Director, Counselor  
> **Purpose:** Fresh scan after drive-journey + form/eligibility/layout fixes. Lists **remaining** UI/UX, backend, and database issues with **current vs expected** behavior so you can prioritize the next remediation pass.  
> **Status of this doc:** Analysis only — no code was changed while writing it.

---

## How to read this file

| Column | Meaning |
|--------|---------|
| **ID** | Stable issue id for tracking |
| **Severity** | **P0** = security / wrong navigation / data exposure; **P1** = broken or misleading feature; **P2** = polish / consistency |
| **Area** | UI/UX · Backend · Database |
| **Current** | What happens today |
| **Expected** | What should happen |

**Suggested fix order:** P0 first → P1 product-critical (drives/applications) → P2.

---

## Severity summary

| Severity | Count | Focus |
|----------|------:|-------|
| P0 | 8 | Auth holes, director wrong routes, secrets |
| P1 | 18 | Eligibility gender, metrics fakes, API shape, indexes |
| P2 | 10 | Copy, tooltips, dead routes, silent errors |
| **Total** | **36** | |

---

## P0 — Fix first

### FE-01 — Director “Edit Drive” opens CDC URL
| | |
|--|--|
| **Area** | UI/UX |
| **Roles** | Director |
| **Where** | `/director/drives` → `ViewJobNotifications.jsx` → `handleEditDrive` |
| **Current** | Always navigates to `/cdc/edit-job-notification/:id` |
| **Expected** | Director navigates to `/director/edit-job-notification/:id` (same pattern as create) |

---

### FE-02 — After save/error, form always goes to `/cdc/jobs`
| | |
|--|--|
| **Area** | UI/UX |
| **Roles** | Director |
| **Where** | `CreateJobNotification.jsx` (`navigate('/cdc/jobs')` in multiple places) |
| **Current** | Director leaves director shell / lands on CDC jobs list |
| **Expected** | Redirect by role: `/director/drives` vs `/cdc/jobs` |

---

### BE-01 — Reports generate API has no authentication
| | |
|--|--|
| **Area** | Backend / Auth |
| **Where** | `GET /api/reports/generate` (`modules/reports.py`) |
| **Current** | Unauthenticated caller can pull application/profile-style data dumps |
| **Expected** | Require authenticated role; scope data to that role; never expose raw applications publicly |

---

### BE-02 — Hardcoded JWT secret & onboarding passkeys in source
| | |
|--|--|
| **Area** | Backend / Auth |
| **Where** | `shared/core/config.py` (`SECRET_KEY`, CDC/counselor passkeys); `DEBUG=True` default |
| **Current** | Known defaults ship in repo; tokens/passkeys are guessable if env not overridden |
| **Expected** | Production fails without real secrets; no usable default JWT secret or shared passkeys in code |

---

### BE-03 — JWT role trusted; student routes weakly gated
| | |
|--|--|
| **Area** | Backend / Auth |
| **Where** | `shared/middleware/auth.py`, `modules/student/routes/auth_middleware.py` |
| **Current** | Token `role` not re-checked against DB; some student paths use loose `get_current_user` / `student_auth` |
| **Expected** | Load user from DB each request; enforce role on every student/CDC/counselor endpoint |

---

### BE-04 — Counselor can approve/reject any student by email
| | |
|--|--|
| **Area** | Backend / Auth |
| **Where** | `POST` personal-data / login approval in `modules/counselor/routes/approvals.py` |
| **Current** | List is filtered by assignment, but action handlers only need student email |
| **Expected** | Reject action unless student is assigned to that counselor |

---

### BE-05 — Approved meetings (links/passcodes) visible to any logged-in user
| | |
|--|--|
| **Area** | Backend / Auth |
| **Where** | `GET /api/meetings/approved` |
| **Current** | Any authenticated role can read meeting link/passcode payloads |
| **Expected** | Students see only eligible meetings; CDC/director keep operational lists |

---

### FE-18 — Director Manage Staff still routable as mock success
| | |
|--|--|
| **Area** | UI/UX |
| **Roles** | Director |
| **Where** | `/director/manage-staff` (`ManageStaff.jsx`) — nav hidden, route alive |
| **Current** | Add/delete/toggle toast “success” with no real API |
| **Expected** | Remove route **or** wire real staff APIs; never fake success |

---

## P1 — Product / integrity

### FE-03 — Product name “CDS” vs code “CDC”
| | |
|--|--|
| **Area** | UI/UX |
| **Roles** | All |
| **Where** | Login/signup/sidebar/home vs routes `/cdc/*` and roles `cdc_*` |
| **Current** | Users see “CDS Member/Director” but URLs and APIs say CDC |
| **Expected** | One brand name in UI; optionally keep `cdc_*` as internal code with a glossary note |

---

### FE-04 — Global `#root { zoom: 0.75 }` vs body-portaled dialogs
| | |
|--|--|
| **Area** | UI/UX |
| **Roles** | All app pages |
| **Where** | `index.css`; MUI Dialog/Toast portals to `document.body` |
| **Current** | Page chrome scaled; some overlays feel differently sized; transform fallback can leave gutters |
| **Expected** | One scaling strategy that includes modals, **or** remove global zoom and size with layout/CSS |

---

### FE-05 — “Viewed” department metrics are synthesized
| | |
|--|--|
| **Area** | UI/UX |
| **Roles** | Member, Director (expanded drive + exports) |
| **Where** | `DriveCard.jsx` → `deptWiseViewed` (“deterministic distribution”) |
| **Current** | Per-branch Viewed counts look live but are apportioned from totals |
| **Expected** | Real per-branch view events, **or** label UI/export as “Estimated” |

---

### FE-06 — Student applications show hardcoded rounds when drive data missing
| | |
|--|--|
| **Area** | UI/UX |
| **Roles** | Student |
| **Where** | `ApplicationsList.jsx` fallback rounds |
| **Current** | Fake “Online Test / Technical / Interview / Final Selection” appears as that drive’s process |
| **Expected** | Use drive `selectionProcess` only; otherwise empty/“Not available” |

---

### FE-07 — “Rejected” vs “Not Selected” label split
| | |
|--|--|
| **Area** | UI/UX |
| **Roles** | Student |
| **Where** | `constants.js`, `StatusChip.jsx`, Applications filters |
| **Current** | Same status shown as both labels depending on screen |
| **Expected** | One student-facing term everywhere (tabs, chips, filters) |

---

### FE-08 — `under_review` shown as “Applied”
| | |
|--|--|
| **Area** | UI/UX |
| **Roles** | Student |
| **Where** | `StatusChip.jsx` |
| **Current** | Review state looks identical to freshly submitted |
| **Expected** | Distinct “Under review” (or documented mapping) |

---

### FE-09 — Counselor Training & Learning loads student module
| | |
|--|--|
| **Area** | UI/UX |
| **Roles** | Counselor |
| **Where** | `CounselorRoutes.jsx` → `TrainingAndLearning.jsx` with `role="student"` |
| **Current** | Counselor sees student-scoped training UX |
| **Expected** | Counselor-appropriate (or read-only) role prop / page |

---

### FE-10 — Counselor “All Drives” is index but missing from sidebar
| | |
|--|--|
| **Area** | UI/UX |
| **Roles** | Counselor |
| **Where** | `CounselorRoutes.jsx` index vs `Sidebar.jsx` / login redirect to Approvals |
| **Current** | `/counselor` shows All Drives; login goes to Approvals; no nav link back |
| **Expected** | Index matches home redirect, **or** All Drives is a sidebar item |

---

### FE-11 — Application detail page mostly unreachable from list
| | |
|--|--|
| **Area** | UI/UX |
| **Roles** | Student |
| **Where** | List expands in-place; route `applications/:id` used mainly by notifications |
| **Current** | Two different application UXs |
| **Expected** | One primary experience; deep links open that same UX |

---

### FE-12 — Fake emergency phone on application detail
| | |
|--|--|
| **Area** | UI/UX |
| **Roles** | Student |
| **Where** | `ApplicationDetail.jsx` (`+91 12345 67890`) |
| **Current** | Placeholder presented as real help line |
| **Expected** | Real placement contact **or** remove CTA |

---

### FE-13 — Profile deletes without confirmation (projects/experience/docs)
| | |
|--|--|
| **Area** | UI/UX |
| **Roles** | Student |
| **Where** | Profile sections (achievements already confirm) |
| **Current** | One click permanently deletes |
| **Expected** | Confirm dialog for all irreversible deletes |

---

### BE-06 — Drive field dual schema (`role`/`jobRole`, `deadline`/`applicationDeadline`)
| | |
|--|--|
| **Area** | Backend / Database |
| **Where** | `drives` writes `role`+`deadline`; some reports/indexes still assume notification fields |
| **Current** | Dead indexes / empty report columns / fragile readers |
| **Expected** | One canonical pair everywhere, or dual-write + dual-read on **every** path |

---

### BE-07 — Gender eligibility without student gender in profile/onboarding
| | |
|--|--|
| **Area** | Backend + UI/UX |
| **Roles** | Student, Member (drive criteria) |
| **Where** | Eligibility uses `gender`; student profile schema/forms have **no gender field** |
| **Current** | Soft-skip when missing → gender filters often ineffective for real students |
| **Expected** | Collect gender in onboarding/profile **or** remove gender criteria until then |

---

### BE-08 — Placement package/role incomplete on select
| | |
|--|--|
| **Area** | Backend |
| **Where** | `application_status.mark_student_placed` |
| **Current** | Uses `ctc` only; structured CTC ignored; errors printed and swallowed |
| **Expected** | Resolve CTC min/max/breakdown; surface failures; define un-place on revert |

---

### BE-09 — Student application API omits `roundProgress` / `currentRound`
| | |
|--|--|
| **Area** | Backend / API shape |
| **Where** | `application_routes.serialize_application` vs FE progress trackers |
| **Current** | Pipeline stores progress; student payload drops it → broken progress UI |
| **Expected** | Include `roundProgress`, `currentRound`, remarks, `statusUpdatedAt` |

---

### BE-10 — Drive approve does not notify CDC member (reject does)
| | |
|--|--|
| **Area** | Backend |
| **Where** | `process_drive_approval` in `notifications.py` |
| **Current** | Reject emails/inbox owner; approve does not target member inbox |
| **Expected** | Notify owner on **both** approve and reject |

---

### BE-11 — Director meeting notifications share mailbox `email: "cdc_directors"`
| | |
|--|--|
| **Area** | Backend |
| **Where** | Meetings notify + director notification query |
| **Current** | Shared sentinel; one “mark read” affects all directors |
| **Expected** | One notification per director user; mark-read scoped per person |

---

### BE-12 — Dual collections `drives` vs `job_notifications`
| | |
|--|--|
| **Area** | Database |
| **Where** | Live CDC writes `drives`; reports/some paths still read `job_notifications` |
| **Current** | Reports can show empty/stale while UI shows live drives |
| **Expected** | Single SSOT collection; migrate leftovers; stop reading dead collection |

---

### DB-01 — Indexes / uniqueness mismatch live schema
| | |
|--|--|
| **Area** | Database |
| **Where** | `scripts/create_indexes.py` (wrong field names); no unique `(email, driveId)` |
| **Current** | Useless indexes; double-apply only prevented in app logic |
| **Expected** | Indexes match `deadline`/`role`/notification `email`+`isRead`; unique application pair |

---

### BE-13 — Documents keyed by JWT `rollNumber` (often missing)
| | |
|--|--|
| **Area** | Backend |
| **Where** | `document_routes.py` |
| **Current** | Valid students can get “Invalid token” if JWT lacks roll; counselor download blocked |
| **Expected** | Resolve roll from DB profile; role-scoped download for counselor/CDC |

---

## P2 — Consistency / polish

### FE-14 — Notification bell deletes without confirm (list confirms)
| | |
|--|--|
| **Area** | UI/UX |
| **Current** | Bell = instant delete; full list = confirm |
| **Expected** | Same confirm pattern |

---

### FE-15 / FE-16 — Pending/Rejected copy vs counters/filters
| | |
|--|--|
| **Area** | UI/UX (Member/Director drives) |
| **Current** | Chip says “Pending for Approval”; filter “Pending Approval”; Rejected metric counts only `status===Rejected` while filter also includes Active + `rejectionReason` |
| **Expected** | One label set; metric and filter use the same definition |

---

### FE-17 — View toggle tooltip says “Card View” for list mode
| | |
|--|--|
| **Area** | UI/UX |
| **Current** | Misleading tooltip |
| **Expected** | Tooltips match Cards / Table |

---

### FE-19 — Orphaned / ON-HOLD pages still routable
| | |
|--|--|
| **Area** | UI/UX |
| **Current** | Student documents/calendar/analytics etc. not in nav but may exist; director dashboards stripped from nav but routed |
| **Expected** | Unmount unused routes or restore nav intentionally |

---

### FE-20 — Counselor approvals use `alert` + full page reload
| | |
|--|--|
| **Area** | UI/UX |
| **Current** | Native alerts + `window.location.reload()` |
| **Expected** | Toast + React Query invalidation |

---

### FE-21 — Student clear-filters leaves date range
| | |
|--|--|
| **Area** | UI/UX |
| **Current** | `dateFrom` / `dateTo` not reset |
| **Expected** | Clear all filter fields |

---

### FE-22 — Apply modal sets `#root` to `inert`
| | |
|--|--|
| **Area** | UI/UX / a11y |
| **Current** | Whole app root inert while dialog open (risky with body portals + zoom) |
| **Expected** | Rely on MUI Dialog focus trap only |

---

### BE-14 — Drive status casing inconsistency
| | |
|--|--|
| **Area** | Backend |
| **Current** | Mix of `Active` / `active` / missing status on legacy docs |
| **Expected** | Canonical title-case on write; student list only approved Active |

---

### BE-15 — Silent `except` / print-only failures
| | |
|--|--|
| **Area** | Backend |
| **Current** | Calendar/notify/placement failures look like API success |
| **Expected** | Structured logs + partial-success flags |

---

### BE-16 — Reports largely mock / wrong collection
| | |
|--|--|
| **Area** | Backend |
| **Current** | Hardcoded KPIs; reads `job_notifications` |
| **Expected** | Real queries on `drives` / `applications` / `profiles` with role scope |

---

### BE-17 — CSM vs AIML both listed; eligibility treats them as separate
| | |
|--|--|
| **Area** | Backend + UI |
| **Current** | Product decision: separate branches (correct if intentional). Branch masters still diverge (VVIT map `CSM` vs reports injecting `AIML`) |
| **Expected** | One shared branch vocabulary for onboarding, CDC form, eligibility, reports |

---

## Already improved recently (do not re-open unless regression)

These were addressed in the last remediation passes; keep them as regression checks:

- Drive create/edit form hydration (salary, locations, contacts, N/A, draft safety)
- `driveCategory` PUT 422 (`On-Campus` vs `On Campus`)
- Director rejection reason visible to CDC member (list + edit + inbox on reject)
- CSM/AIML no longer auto-aliased as the same branch
- CDC drives list loads Pending/Rejected/Draft (not Active-only)
- Student eligibility gender soft-handling + full profile fields in DriveCard
- Student expanded drive layout overflow/clipping
- Apply modal document row overlap layout

---

## Recommended next 3 attempts (optional)

| Attempt | Theme | Issues |
|---------|--------|--------|
| **A** | Trust & security | BE-01, BE-02, BE-03, BE-04, BE-05 |
| **B** | Director/CDC navigation + approvals UX | FE-01, FE-02, FE-15/16, BE-10, BE-11 |
| **C** | Student truthfulness | FE-05, FE-06, FE-07, FE-08, BE-07, BE-09, DB-01 |

---

## Checklist (for future “done?” tracking)

Copy and tick as you fix:

- [ ] FE-01 Director edit URL
- [ ] FE-02 Role-aware post-save redirect
- [ ] BE-01 Secure reports generate
- [ ] BE-02 Remove default secrets
- [ ] BE-03 DB-backed auth / role enforce
- [ ] BE-04 Counselor ownership on approve/reject
- [ ] BE-05 Scope approved meetings
- [ ] FE-18 Manage Staff mock route
- [ ] FE-03 CDS/CDC naming
- [ ] FE-04 Zoom strategy
- [ ] FE-05 Real or labeled Viewed metrics
- [ ] FE-06 No fake application rounds
- [ ] FE-07 One reject label
- [ ] FE-08 Under-review label
- [ ] FE-09 Counselor training role
- [ ] FE-10 Counselor All Drives nav
- [ ] FE-11 Unify application detail UX
- [ ] FE-12 Remove fake emergency phone
- [ ] FE-13 Profile delete confirms
- [ ] BE-06 Canonical drive fields
- [ ] BE-07 Gender in profile or drop criteria
- [ ] BE-08 Placement CTC completeness
- [ ] BE-09 Student application progress fields
- [ ] BE-10 Approve notify member
- [ ] BE-11 Per-director notifications
- [ ] BE-12 Retire `job_notifications`
- [ ] DB-01 Correct indexes + unique apply
- [ ] BE-13 Documents via profile roll
- [ ] FE-14…FE-22 / BE-14…BE-17 (P2 batch)

---

*End of register. Next step when ready: pick Attempt A/B/C (or individual IDs) and implement.*
