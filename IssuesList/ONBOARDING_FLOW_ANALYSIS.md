# HireHub Onboarding Flow Analysis

> Detailed analysis of onboarding for **active roles only**: Student, CDS Member, CDS Director, Counselor.  
> Scope: process design, data collection, email auto-mapping, counselor verification, UI/UX issues, and the **OAuth-only auth** decision.  
> Use **Section 13** as the before/after checklist after remediation work.

---

## 1. Opinion (executive summary)

**The concept is sound.** HireHub’s intended model matches a campus placement portal:

| Role | Intended control model | Verdict |
|------|------------------------|---------|
| **Student** | OAuth identity → counselor login gate → profile → counselor data verify → full access | Correct for trust and accountability |
| **Counselor** | Google OAuth → branch passkey → activate → approve students | Correct for staff onboarding |
| **CDS Member / Director** | Google OAuth → shared team passkey → activate | Correct and appropriately lighter than student |

**What does not fully make sense yet** is the **implementation consistency**:

1. Password signup/login UIs and **demo autofill** still exist while config says **OAuth-only**.
2. Student **password signup** does not enter the same lifecycle as OAuth (email formula + `pending_login_approval`).
3. Student is asked for data that the **VVIT email formula already derives** (and then asked again on profile).
4. Counselor verification UX (wait page, reject path) has dead-ends and confusing redirects.
5. CDS/Director share one onboarding UI (`/cdc/onboarding`) — fine functionally, weaker UX for Director branding.

**Product decision (locked for next work):**  
Remove normal **email/password** login and signup for active roles, including **demo Autofill**. Keep only:

- **Student** → Microsoft authentication  
- **Counselor / CDS Member / CDS Director** → Google authentication  

**Recommendation:** Keep the two-step student counselor verification and the passkey model. Remove password paths first, then fix lifecycle bugs, stop re-asking formula-mapped fields, and repair reject / pending-page transitions.

---

## 2. Source of truth (contract)

Canonical constants live in:

`backend/shared/core/onboarding_contract.py`

| Role | Lifecycle statuses |
|------|-------------------|
| **Student** | `pending_login_approval` → `login_approved` → `pending_profile_verification` → `verified` / `active` |
| **Counselor** | `draft` → `verified` / `active` |
| **CDC Member / Director** | `pending_passkey_confirmation` → `active` |

Policy flags (from `backend/shared/core/config.py`):

- `STUDENT_ONBOARDING_REQUIRE_OAUTH_ONLY = True` (Microsoft)
- `COUNSELOR_ONBOARDING_REQUIRE_OAUTH_ONLY` (Google)
- `CDC_ONBOARDING_REQUIRE_GOOGLE_ONLY = True`
- Passkeys: `COUNSELOR_BRANCH_PASSKEYS_JSON`, `CDC_ONBOARDING_PASSKEY`

Routing gates: `frontend/src/components/common/ProtectedRoute.jsx`  
OAuth redirects: `frontend/src/pages/auth/OAuthCallbackPage.jsx`  
API completion gate: `require_onboarding_complete` in `backend/shared/middleware/auth.py` (blocks drive apply / withdraw / resume until complete)

---

## 3. End-to-end flows

### 3.1 Student (intended OAuth path) — primary path

```mermaid
flowchart TD
  A["Select Student role"] --> B["Microsoft OAuth"]
  B --> C["Upsert user and parse VVIT email"]
  C --> D["Status: pending_login_approval"]
  D --> E{"Counselor mapped?"}
  E -->|No| F["Student onboarding: pick counselor"]
  F --> G["Pending approval: wait login approve"]
  E -->|Yes| G
  G --> H["Counselor Approvals: Login tab"]
  H -->|Approve| I["Status: login_approved"]
  H -->|Reject| J["BUG: status set to draft"]
  I --> K["Forced route: student profile"]
  K --> L["Fill profile and submit for verification"]
  L --> M["Status: pending_profile_verification"]
  M --> N["Pending approval: wait data verify"]
  N --> O["Counselor Approvals: Personal data tab"]
  O -->|Approve| P["verified + onboarding complete + active"]
  O -->|Reject| Q["Stay pending_profile_verification + reason"]
  Q --> K
  P --> R["Full portal: student drives"]
```

**Steps in plain language**

1. Student chooses role → Microsoft sign-in (`@vvit.net`).
2. Backend creates/updates user; **email formula** fills academic identity fields.
3. Status = `pending_login_approval`.
4. If no counselor yet → `/student/onboarding` (dropdown of active counselors only).
5. Student waits on `/pending-approval` until counselor **login-approves**.
6. Status → `login_approved` → app **forces** `/student/profile`.
7. Student completes profile and submits → `pending_profile_verification`.
8. Counselor **personal-data** approve → `verified`, onboarding complete, active.
9. Student can use drives / applications (API also gated by `require_onboarding_complete`).

**Why two counselor checks?**

| Gate | Purpose |
|------|---------|
| Login approval | Is this a real student under my care? — identity / enrollment trust |
| Personal data verification | Is the placement profile accurate enough to apply? — data quality |

That separation is **institutionally sensible**. The pain is UX polish and reject recovery, not the concept.

---

### 3.2 Counselor

```mermaid
flowchart TD
  A["Select Counselor role"] --> B["Google OAuth"]
  B --> C["User draft / inactive"]
  C --> D["Counselor onboarding page"]
  D --> E["Enter branch passkey"]
  E --> F["Branch resolved from passkey config"]
  F --> G["Complete title, designation, phone"]
  G --> H["active + onboarding complete"]
  H --> I["Counselor approvals page"]
  I --> J["Tab: Student login approvals"]
  I --> K["Tab: Personal data verification"]
```

Passkey maps **branch** (for example `CSM` → configured secret). Counselor then becomes the verifier for students who select them.

---

### 3.3 CDS Member and CDS Director

```mermaid
flowchart TD
  A["Select CDS Member or Director"] --> B["Google OAuth"]
  B --> C["Status: pending_passkey_confirmation"]
  C --> D["Shared CDC onboarding UI"]
  D --> E["Enter shared CDC passkey"]
  E --> F["Team name from config"]
  F --> G["Status: active"]
  G --> H{"Role?"}
  H -->|Member| I["Member dashboard: jobs"]
  H -->|Director| J["Director dashboard: drives"]
```

Same onboarding surface for both roles (`CDCOnboarding.jsx`). Passkey unlocks **team membership**, not per-branch like counselors. No second-human approval — intentional and lighter.

---

### 3.4 Target auth entry (after password removal)

```mermaid
flowchart TD
  H["Homepage role card"] --> L["Role login page"]
  L --> S{"Role?"}
  S -->|Student| M["Microsoft only"]
  S -->|Counselor| G1["Google only"]
  S -->|CDS Member| G2["Google only"]
  S -->|CDS Director| G3["Google only"]
  M --> O["OAuth callback + onboarding gates"]
  G1 --> O
  G2 --> O
  G3 --> O
```

No email field, no password field, no Autofill demo block, no “create account with password” form for active roles.

---

## 4. Email formula / auto-mapping (students)

There is **no feature literally named “formula”** in code. The equivalent is:

`parse_vvit_student_email()` in `onboarding_contract.py`

**Pattern:** `YY + college + type + branch + seq` @ `vvit.net`  
Example: `23BQ1A4201@vvit.net`

| Parsed piece | Mapped fields |
|--------------|---------------|
| `YY` | `admissionYear`, `passoutYear` (+4) |
| College code (`BQ`) | `collegeName` via `VVIT_COLLEGE_CODE_MAP_JSON` |
| Type (`1A` / `5A`) | `studentType` regular / lateral |
| Branch digits (`42`) | `programCode` / `branchName` via `VVIT_BRANCH_CODE_MAP_JSON` |
| Full local-part | Used as roll identity context |

**Applied when:** Microsoft OAuth upsert (`backend/shared/routes/oauth.py`).

### What is not auto-mapped

| Field | How it is obtained today |
|-------|--------------------------|
| **Section** (A/B/C/D) | Manual on profile |
| **Counselor** | Manual dropdown on `/student/onboarding` |
| **Phone / CGPA / skills / resume / education** | Manual on profile |
| **Parent details / address / social** | Manual on profile |

**Opinion:** Email mapping is the right campus shortcut. The product mistake is still exposing signup/profile fields that **duplicate** mapped values without making them read-only / confirmable.

---

## 5. Data collected per stage (duplication map)

### 5.1 Student

| Stage | Fields asked / set | Already known from? |
|-------|--------------------|---------------------|
| **Password signup UI** (`StudentSignup.jsx`) | firstName, lastName, email, phone, rollNumber, branch, year, cgpa, password | Should be OAuth + email parse — **largely redundant** (to be removed) |
| **OAuth create** | name, email, photo; roll/branch/years/type from email | Authoritative identity |
| **Counselor onboarding page** | counselorId only (identity shown read-only) | Good — minimal |
| **Profile (`login_approved`)** | phone, section, year, cgpa, counselor again?, parents, education, skills, projects, docs, address, social | Re-asks academic fields email already set |
| **Completion checklist** (`profile_utils.py`) | first/last/phone/email, roll, branch, year, cgpa, skills, projects, resume, photo, education | Drives complete-enough UX |

**Duplication hotspots**

1. **branch / year / rollNumber** — email formula → shown again on signup + profile.  
2. **phone** — signup then profile again.  
3. **name** — OAuth then sometimes re-editable without clear locked-from-SSO affordance.  
4. **counselor** — selected at onboarding; profile may allow changing again (re-assignment risk mid-approval).  
5. **Password signup** path may **skip** setting `onboardingStatus` to `pending_login_approval`, undermining the whole verification model.

### 5.2 Counselor

| Stage | Fields |
|-------|--------|
| Signup UI (password — to be removed) | name, email, phone, department, employeeId, specialization, password |
| Onboarding | name, collegeEmail (RO), photo (RO), title, designation, **branch from passkey**, phone, passkey |

**Duplication:** Signup `department` vs passkey-resolved **branch** — department is effectively discarded / overwritten conceptually.

### 5.3 CDS Member / Director

| Stage | Fields |
|-------|--------|
| Signup UI (password — to be removed) | name, email, phone, staff ID (member) / department (director), password |
| Shared onboarding | name, title, designation, phone, photo RO, passkey → team |

**Duplication:** name/phone after Google OAuth are commonly re-entered.

---

## 6. Counselor verification mode (UI/UX deep dive)

### 6.1 Counselor side — Approvals

File: `frontend/src/pages/counselor/Approvals.jsx`  
API: `backend/modules/counselor/routes/approvals.py`

| Tab | Student status filter | Approve result | Reject result |
|-----|----------------------|----------------|---------------|
| **Student login** | `pending_login_approval` | → `login_approved` | → **`draft`** + `lastLoginRejection` |
| **Personal data** | `pending_profile_verification` | → `verified` + complete + active | stays `pending_profile_verification` + `lastPersonalDataRejection` |

Reject on personal data is well designed (mandatory reason, student can edit and resubmit via `lastPersonalDataRejection` exception in `ProtectedRoute`).

Login reject setting student to **`draft`** is **wrong for the student lifecycle** (that status belongs to counselor contract). Students can get **stuck** outside ProtectedRoute’s expected student statuses.

### 6.2 Student side — Pending approval page

File: `frontend/src/pages/auth/PendingApprovalPage.jsx`

**Good**

- Polls every 10s.
- Distinguishes login-pending vs profile-pending copy.
- Shows rejection chip when present.

**Broken / confusing**

When status leaves `pending_login_approval` / `pending_profile_verification` (for example becomes `login_approved` or `verified`), the page **clears the session** and sends the user to `/select-role`:

```53:56:frontend/src/pages/auth/PendingApprovalPage.jsx
        if (!['pending_login_approval', 'pending_profile_verification'].includes(statusKey)) {
          sessionStorage.removeItem('access_token');
          sessionStorage.removeItem('user_info');
          navigate('/select-role', { replace: true });
```

Copy implies automatic progress, but the real behavior is **logout**. After login approval, student should be forwarded to `/student/profile` (still authenticated). After final verify, to `/student/drives`.

### 6.3 Sidebar gating while incomplete

| Role | Incomplete sidebar behavior |
|------|----------------------------|
| Student (not verified/complete) | Often **Profile only** |
| Counselor (not active) | **Onboarding only** |
| CDS / Director | Full nav listed, but `ProtectedRoute` still forces `/cdc/onboarding` |

CDS/Director showing full nav while blocked is **UI noise** — looks clickable, then redirects.

---

## 7. Feature modification — OAuth-only auth (no password / no autofill)

### 7.1 Decision

For **active roles only** (Student, CDS Member, CDS Director, Counselor):

| Remove | Keep |
|--------|------|
| Email + password login forms | Microsoft OAuth (Student) |
| Password signup forms | Google OAuth (Counselor, CDS Member, CDS Director) |
| Demo **Autofill** credential blocks | Role badge, back to home, theme toggle |
| Links like “Create account” that open password signup | Post-OAuth onboarding (passkey / counselor pick) |
| Manual `login(email, password, role)` entry points on these pages | Shared `OAuthProviderButtons` as primary CTA |

On-hold roles (HOD / Parent / Alumni) are out of scope unless you later ask to clean them too.

### 7.2 Why this belongs in onboarding work

Password paths **bypass or weaken** the onboarding contract:

- Student password signup does **not** set `pending_login_approval` / email formula.
- Demo autofill encourages fake credentials and confuses real OAuth policy.
- Config already says OAuth-only; UI still advertises the opposite.

Removing them collapses issues **O-03, O-04, O-05** into one deliberate feature: **O-22**.

### 7.3 Code surfaces to remove or narrow (implementation checklist)

**Frontend — active role login pages (strip form + autofill)**

- `frontend/src/pages/student/StudentLogin.jsx`
- `frontend/src/pages/cdc_member/CDCLogin.jsx`
- `frontend/src/pages/cdc_director/DirectorLogin.jsx`
- `frontend/src/pages/counselor/Login.jsx`

**Frontend — active role signup pages (replace with OAuth-only or redirect to login)**

- `frontend/src/pages/student/StudentSignup.jsx`
- `frontend/src/pages/cdc_member/CDCSignup.jsx`
- `frontend/src/pages/cdc_director/DirectorSignup.jsx`
- `frontend/src/pages/counselor/Signup.jsx`

**Frontend — shared auth helpers (stop exposing password for these roles)**

- `frontend/src/context/AuthContext.jsx` — `login` / `signup` password paths for active roles
- `frontend/src/services/authService.js` — role password signup/login endpoints
- Homepage / role cards: “Sign up” should open OAuth login (or OAuth signup mode), not a password form

**Backend — harden (do not leave alternate door open)**

- Student `POST /auth/signup` and password `POST /auth/login` — reject or disable when OAuth-only flag is true
- Counselor password signup/login — already partly blocked; ensure consistent 403
- CDC `/register` and Director password signup — disable or 403 under Google-only policy
- Keep OAuth routes + onboarding/passkey APIs

**Explicitly remove from UI**

- Email input, password input, show/hide password
- Submit “Sign in with password”
- Demo credentials panel + Autofill button
- “Don’t have an account? Create … account” password signup links (replace with “Continue with Microsoft/Google”)

### 7.4 Target login page UX (after change)

Each `/*/login` page shows:

1. HireHub logo + role badge  
2. Short line: “Continue with Microsoft” or “Continue with Google”  
3. OAuth button(s) only  
4. Back to Home  

No username, no password, no autofill.

---

## 8. Issue register (for next work)

Priorities: **P0** = broken / trust risk · **P1** = strong UX / data quality · **P2** = polish / consistency.

### P0 — Fix first

| ID | Issue | Why it matters | Suggested direction |
|----|-------|----------------|---------------------|
| **O-01** | Login reject sets student `onboardingStatus = "draft"` | Student leaves defined lifecycle; hard to recover | Use `pending_login_approval` + rejection flag, or dedicated `login_rejected` |
| **O-02** | `PendingApprovalPage` logs out when status advances | Feels broken; forces re-login mid-flow | Forward to profile / drives with session kept |
| **O-03** | Password signup UIs vs OAuth-only policy | Mixed signals; long unused forms | Folded into **O-22** — remove password UIs |
| **O-04** | CDC FE `/signup` vs BE `/register` mismatch | Dead password path | Folded into **O-22** — remove path |
| **O-05** | Student password signup skips lifecycle status | Bypasses counselor login gate | Folded into **O-22** — remove path |
| **O-22** | Remove email/password login, signup, and Autofill for active roles | Align product with Microsoft/Google-only auth | OAuth-only login pages + backend 403 on password auth |

### P1 — Data repetition and auto-map UX

| ID | Issue | Why it matters | Suggested direction |
|----|-------|----------------|---------------------|
| **O-06** | Re-ask branch / year / roll after email parse | Friction + inconsistent edits vs SSO identity | Show as read-only confirmed fields; allow report-mismatch only |
| **O-07** | Branch vocabulary inconsistent (CSE vs CSM vs full names) | Mismatches in filters, drives eligibility, counselor lists | Normalize on `programCode`; display `branchName` |
| **O-08** | Section never auto-mapped, but asked late | Fine conceptually; timing unclear | Keep manual; optionally ask once after counselor pick |
| **O-09** | Counselor selectable again on profile during/after approval | Can orphan approval queues | Lock counselor after login submit until reject / admin change |
| **O-10** | Profile completion % includes fields already from OAuth | Misleading incomplete after SSO | Pre-seed checklist from parsed + OAuth fields |
| **O-11** | Counselor/CDC re-enter name and phone post-OAuth | Unnecessary typing | Prefill + confirm |

### P1 — Verification UX

| ID | Issue | Why it matters | Suggested direction |
|----|-------|----------------|---------------------|
| **O-12** | Two wait states share one page without clear timeline | Students do not know which step | Stepper: Login → Profile → Verified |
| **O-13** | No in-app what-counselor-sees preview | Resubmits miss required fields | Checklist aligned to counselor personal-data review |
| **O-14** | Reject reason not always surfaced prominently on profile edit | Student fixes wrong things | Sticky rejection banner with exact reason |
| **O-15** | Counselor Approvals density / basic MUI | Slow for high student volume | Filters by branch/section; bulk actions later |

### P2 — Consistency and product polish

| ID | Issue | Suggested direction |
|----|-------|---------------------|
| **O-16** | Director uses `/cdc/onboarding` branding | Role-aware copy or `/director/onboarding` alias |
| **O-17** | CDS/Director full sidebar while incomplete | Mirror counselor: show Onboarding only |
| **O-18** | PublicRoute / password login redirect inconsistencies | Same onboarding redirect helper as OAuth callback (simpler after O-22) |
| **O-19** | Director DB insert may mark `isActive` inconsistently vs pending response | Single write path matching CDC contract |
| **O-20** | Auth pages visual language mixed | Extend RoleAuthShell / marketing tokens to onboarding + pending |
| **O-21** | No auto-assign counselor by branch/section | Optional Phase-B: suggest by `programCode`, still confirm manually |

---

## 9. Does the overall design make sense?

### Keep (do not rip out)

1. Student dual counselor gates — login trust + profile quality.  
2. VVIT email auto-mapping — high value, campus-native.  
3. Passkeys for staff roles — simple institutional control.  
4. Central `onboarding_contract.py` — right place for statuses and maps.  
5. API `require_onboarding_complete` on apply — correct hard gate.  
6. Microsoft (student) / Google (staff) OAuth as the only entry.

### Change (implementation, not concept)

1. **Remove password + Autofill** for active roles (**O-22**).  
2. Treat OAuth + formula as the primary identity spine; forms should confirm, not reinvent.  
3. Make reject/approve transitions state-machine clean (no `draft` for students; no logout on progress).  
4. Unify onboarding UI chrome with the new homepage / role-login visual system.

### Optional future enhancements (after P0/P1)

- Suggest counselors filtered by student branch from email parse.  
- Notify student in real time when approved — reduce polling-only UX.  
- Director-specific onboarding passkey if governance requires separation from members.

---

## 10. Process checklist (stakeholder explanation)

### Student journey (happy path)

1. Open HireHub → choose **Student**.  
2. Sign in with **Microsoft** (`@vvit.net`).  
3. System reads roll/branch/year from email.  
4. Choose **Counselor**.  
5. Wait for counselor **login approval**.  
6. Complete **placement profile** (section, CGPA, resume, education, etc.).  
7. Submit for **personal data verification**.  
8. Wait for counselor **profile approval**.  
9. Browse drives and apply.

### Counselor journey

1. Google sign-in → enter **branch passkey** → complete profile.  
2. Open **Approvals**.  
3. Approve student logins.  
4. Later approve student personal data (or reject with reason).

### CDS Member / Director journey

1. Google sign-in → enter **placement team passkey** → complete staff fields.  
2. Enter role dashboard (jobs / drives / approvals as per role).

---

## 11. Key file index

| Area | Path |
|------|------|
| Contract | `backend/shared/core/onboarding_contract.py` |
| Config / passkeys | `backend/shared/core/config.py` |
| OAuth upsert + email parse use | `backend/shared/routes/oauth.py` |
| Onboarding API gate | `backend/shared/middleware/auth.py` |
| Student profile submit | `backend/modules/student/routes/profile_routes.py` |
| Counselor approvals | `backend/modules/counselor/routes/approvals.py` |
| Profile completion weights | `backend/shared/utils/profile_utils.py` |
| Route gates | `frontend/src/components/common/ProtectedRoute.jsx` |
| OAuth redirect | `frontend/src/pages/auth/OAuthCallbackPage.jsx` |
| Pending wait UI | `frontend/src/pages/auth/PendingApprovalPage.jsx` |
| Student counselor pick | `frontend/src/pages/students/onboarding/StudentOnboarding.jsx` |
| Counselor onboarding | `frontend/src/pages/counselor/Onboarding.jsx` |
| CDC/Director onboarding | `frontend/src/pages/cdc/CDCOnboarding.jsx` |
| Counselor approvals UI | `frontend/src/pages/counselor/Approvals.jsx` |
| Password login UIs to strip | `StudentLogin.jsx`, `CDCLogin.jsx`, `DirectorLogin.jsx`, `counselor/Login.jsx` |
| Password signup UIs to strip | `StudentSignup.jsx`, `CDCSignup.jsx`, `DirectorSignup.jsx`, `counselor/Signup.jsx` |

---

## 12. Suggested work order (next sessions)

1. **P0 auth cleanup:** **O-22** (removes O-03/O-04/O-05 in practice).  
2. **P0 state machine:** O-01, O-02.  
3. **P1 data:** O-06, O-07, O-09, O-10.  
4. **P1 UX:** O-12, O-14, O-20.  
5. **P2:** O-16, O-17, O-21.

When ready, start with **O-22**, then **O-01 / O-02**.

---

## 13. Before / after scenarios — verification checklist

Use this section **after** the remediation pass. Mark **Solved?** when the After behavior matches reality.

Legend for **Solved?**: `[ ]` open · `[x]` solved · `[~]` partial

### P0

#### O-01 — Login reject status

| | |
|--|--|
| **Before** | Counselor rejects student login → DB sets `onboardingStatus = "draft"`. Student is outside the student lifecycle. ProtectedRoute does not know what to do; student can appear stuck or inconsistently redirected. |
| **After** | Reject keeps a student-valid status (for example stay `pending_login_approval` with `lastLoginRejection`, or dedicated `login_rejected`). Student can see the reason and re-request / re-pick counselor per product rules. |
| **How to verify** | As counselor, reject a pending login with a reason. As student, refresh: status is not `draft`; rejection reason is visible; recovery path works. |
| **Solved?** | [x] |

#### O-02 — Pending page logout on progress

| | |
|--|--|
| **Before** | While student waits on `/pending-approval`, counselor approves login. Next poll clears `sessionStorage` and sends student to `/select-role` (logged out). |
| **After** | Same poll detects `login_approved` → navigates to `/student/profile` **with session kept**. On final `verified` → `/student/drives` (or role home) with session kept. |
| **How to verify** | Keep pending page open; approve from counselor account; student lands on profile/drives still logged in. |
| **Solved?** | [x] |

#### O-03 / O-04 / O-05 — Password paths (superseded by O-22)

| | |
|--|--|
| **Before** | Login/signup pages show email, password, Autofill, and create-account links. Student password signup may skip lifecycle. CDC signup endpoint mismatch. |
| **After** | Covered by **O-22**. No separate password happy path remains for active roles. |
| **Solved?** | [x] track under O-22 |

#### O-22 — OAuth-only (remove password + Autofill)

| | |
|--|--|
| **Before** | `/student/login`, `/cdc/login`, `/director/login`, `/counselor/login` show email/password fields, Sign in button, Demo credentials + Autofill. Signup pages collect long password forms. Users can attempt manual credentials. |
| **After** | Those pages show **only** the correct OAuth CTA (Microsoft for student, Google for staff). No password inputs, no Autofill, no password signup forms for active roles. Password API calls return 403 (or routes removed). Homepage Sign up / Login both lead to OAuth entry. |
| **How to verify** | Open each active-role login URL: no email/password/Autofill. Click only OAuth. Attempt password API with curl/Postman → rejected. Signup URLs either redirect to OAuth login or show OAuth-only. |
| **Solved?** | [x] |

### P1 — Data / auto-map

#### O-06 — Re-asking formula fields

| | |
|--|--|
| **Before** | After Microsoft login, profile/onboarding still asks editable branch / year / roll that email already parsed. |
| **After** | Those fields appear read-only (or confirm-only) with values from email parse; mismatch is a support/report path, not free edit by default. |
| **How to verify** | OAuth as `23BQ1A4201@vvit.net`-style account; profile shows mapped branch/year/roll locked. |
| **Solved?** | [x] |

#### O-07 — Branch vocabulary

| | |
|--|--|
| **Before** | Same student may show `CSE`, `CSM`, or long branch name in different screens; filters disagree. |
| **After** | Storage uses `programCode`; UI displays `branchName` consistently. |
| **How to verify** | Same student identity across onboarding, profile, counselor list, drive eligibility. |
| **Solved?** | [x] |

#### O-08 — Section timing

| | |
|--|--|
| **Before** | Section only appears deep in profile; students unsure when it matters. |
| **After** | Section still manual, but asked at a clear step (profile or post-counselor onboarding) with short helper text. |
| **How to verify** | New student path asks for section once, at the documented step. |
| **Solved?** | [x] |

#### O-09 — Counselor re-select on profile

| | |
|--|--|
| **Before** | Student can change counselor on profile while login/profile approval is in flight; approvals can orphan. |
| **After** | Counselor locked after selection/submit until reject or admin remaps. |
| **How to verify** | After selecting counselor, profile does not allow changing counselor during pending states. |
| **Solved?** | [x] |

#### O-10 — Profile completion after OAuth

| | |
|--|--|
| **Before** | Completion % treats OAuth/email-mapped fields as missing; looks incomplete immediately after SSO. |
| **After** | Checklist pre-seeded from OAuth + email parse; % reflects only truly missing placement fields. |
| **How to verify** | Fresh OAuth student sees non-zero completion for name/email/roll/branch without retyping. |
| **Solved?** | [x] |

#### O-11 — Staff name/phone re-entry

| | |
|--|--|
| **Before** | After Google OAuth, counselor/CDC onboarding asks name/phone again from scratch. |
| **After** | Prefills from OAuth profile; user confirms/edits once. |
| **How to verify** | Google login → onboarding fields already filled. |
| **Solved?** | [x] |

### P1 — Verification UX

#### O-12 — Pending stepper

| | |
|--|--|
| **Before** | One pending page; unclear whether waiting on login or profile verification. |
| **After** | Visible stepper: Login approval → Profile → Verified; current step highlighted. |
| **How to verify** | Move through both waits; stepper advances correctly. |
| **Solved?** | [x] |

#### O-13 — Counselor review preview

| | |
|--|--|
| **Before** | Student submits without knowing what counselor checks; bounce rejects. |
| **After** | Pre-submit checklist matches counselor personal-data review fields. |
| **How to verify** | Checklist items match Approvals personal-data view. |
| **Solved?** | [x] |

#### O-14 — Rejection banner on profile

| | |
|--|--|
| **Before** | Reject reason easy to miss; student edits wrong fields. |
| **After** | Sticky banner shows exact `lastPersonalDataRejection` / login rejection reason on profile edit. |
| **How to verify** | Reject with unique reason string; student profile shows that string prominently. |
| **Solved?** | [x] |

#### O-15 — Approvals usability

| | |
|--|--|
| **Before** | Dense basic list; hard with many pending students. |
| **After** | Filters (branch/section/status) and clearer queue UX. |
| **How to verify** | Counselor can filter queue and find a student quickly. |
| **Solved?** | [x] |

### P2

#### O-16 — Director onboarding branding

| | |
|--|--|
| **Before** | Director lands on CDS-flavored `/cdc/onboarding` copy. |
| **After** | Director-specific title/copy or `/director/onboarding` alias. |
| **How to verify** | Director OAuth → page says Director onboarding. |
| **Solved?** | [x] |

#### O-17 — Incomplete CDS/Director sidebar

| | |
|--|--|
| **Before** | Full sidebar visible while Forced to onboarding. |
| **After** | Only onboarding (or minimal) items until active. |
| **How to verify** | Incomplete CDS user sidebar matches counselor incomplete pattern. |
| **Solved?** | [x] |

#### O-18 — Redirect helper consistency

| | |
|--|--|
| **Before** | Password login and OAuth callback use different redirect logic. |
| **After** | Single helper; after O-22 password path gone, all entry uses OAuth callback rules. |
| **How to verify** | Every active-role entry hits same post-auth gate outcomes. |
| **Solved?** | [x] |

#### O-19 — Director `isActive` consistency

| | |
|--|--|
| **Before** | Director may be marked active in DB while response still says pending passkey. |
| **After** | DB flags match `pending_passkey_confirmation` until complete. |
| **How to verify** | Inspect user doc immediately after Google OAuth for director. |
| **Solved?** | [x] |

#### O-20 — Auth visual consistency

| | |
|--|--|
| **Before** | Homepage polished; onboarding/pending still old MUI mix. |
| **After** | Onboarding + pending use same auth/marketing shell language as role login. |
| **How to verify** | Side-by-side screenshot: login, onboarding, pending share tokens/layout. |
| **Solved?** | [x] |

#### O-21 — Counselor suggest by branch

| | |
|--|--|
| **Before** | Full counselor list; no branch hint from email parse. |
| **After** | Optional: list filtered/suggested by student `programCode`; still manual confirm. |
| **How to verify** | CSM-mapped student sees CSM counselors suggested first. |
| **Solved?** | [x] |

---

### Roll-up tracker

| ID | Priority | Short title | Solved? |
|----|----------|-------------|---------|
| O-01 | P0 | Login reject ≠ draft | [x] |
| O-02 | P0 | Pending page keeps session + forwards | [x] |
| O-22 | P0 | OAuth-only; remove password + Autofill | [x] |
| O-06 | P1 | Formula fields read-only | [x] |
| O-07 | P1 | Branch code normalization | [x] |
| O-08 | P1 | Section step clarity | [x] |
| O-09 | P1 | Lock counselor mid-approval | [x] |
| O-10 | P1 | Completion % pre-seed | [x] |
| O-11 | P1 | Prefill staff OAuth fields | [x] |
| O-12 | P1 | Pending stepper | [x] |
| O-13 | P1 | Counselor review checklist | [x] |
| O-14 | P1 | Rejection banner | [x] |
| O-15 | P1 | Approvals filters | [x] |
| O-16 | P2 | Director onboarding branding | [x] |
| O-17 | P2 | Incomplete sidebar for CDS | [x] |
| O-18 | P2 | Unified redirect helper | [x] |
| O-19 | P2 | Director isActive consistency | [x] |
| O-20 | P2 | Auth visual consistency | [x] |
| O-21 | P2 | Suggest counselor by branch | [x] |

O-03, O-04, O-05 are tracked via **O-22** — **completed with A1**.

### Attempt completion log

| Attempt | Date | Result |
|---------|------|--------|
| **A1** | 2026-08-10 | Done — OAuth-only FE + BE 403 password paths (O-22 / O-03 / O-04 / O-05) |
| **A2** | 2026-08-10 | Done — login reject keeps `pending_login_approval` (O-01) |
| **A3** | 2026-08-10 | Done — pending page forwards without logout (O-02) |
| **A4** | 2026-08-10 | Done — `resolvePostAuthPath` shared helper (O-18) |
| **A5** | 2026-08-10 | Done — formula identity RO + completion pre-seed (O-06 / O-10) |
| **A6** | 2026-08-10 | Done — programCode/branchName + counselor lock (O-07 / O-09) |
| **A7** | 2026-08-10 | Done — section clarity + staff OAuth prefill (O-08 / O-11) |
| **A8** | 2026-08-10 | Done — pending stepper + rejection banner (O-12 / O-14) |
| **A9** | 2026-08-10 | Done — counselor checklist + approvals filters (O-13 / O-15) |
| **A10** | 2026-08-10 | Done — director branding, CDS sidebar gate, isActive fix (O-16 / O-17 / O-19) |
| **A11** | 2026-08-10 | Done — RoleAuthShell on onboarding + pending (O-20) |
| **A12** | 2026-08-10 | Done — counselor list sorted/suggested by branch (O-21) |

---

## 14. Bottom line

**Concept: yes — it makes sense for VVIT placement.**  
**Auth decision: Microsoft (students) + Google (staff) only — remove password forms and Autofill.**  
**Implementation: A1–A12 remediation complete for active roles (Student, CDS Member, CDS Director, Counselor).**

| Layer | Verdict |
|-------|---------|
| Contract / status model | Kept; student lifecycle no longer collapses to counselor `draft` on login reject |
| Auth entry | OAuth-only for active roles; password BE paths 403 when policy flags are on |
| Redirect / gates | Single `resolvePostAuthPath` used by OAuth callback, ProtectedRoute, PublicRoute, pending page |
| Profile / identity | Email-formula fields seeded + read-only; completion pre-seeded; counselor lock while pending |
| Staff polish | Role-aware director onboarding, incomplete CDS/Director sidebar, director `isActive` pending until passkey |
| UX shell | Login + onboarding + pending share `RoleAuthShell` / `auth-page` |

**Out of scope (still on-hold):** HOD / Parent / Alumni password Autofill UIs — intentionally untouched.  
**Static audit:** run `python3 tests/test_onboarding_remediation_a1_a12.py` (see §16).  
**Live audit:** still do one OAuth walkthrough per active role; static checks cannot click Microsoft/Google.

---

## 15. Implementation plan (COMPLETE)

> **Status:** COMPLETE — A1–A12 done. All Section 13 IDs for active roles marked solved.  
> **Process rule:** After each attempt below is merged/verified, tick the matching **Solved?** boxes in **Section 13** and the roll-up tracker.  
> **Closed:** Permission gate no longer applies; plan executed 2026-08-10.

### Working rules

1. One **Attempt** at a time (or one tight batch if you approve a named attempt).  
2. Active roles only: Student, CDS Member, CDS Director, Counselor. On-hold roles untouched.  
3. Prefer smallest safe change; no drive-by refactors.  
4. After each attempt: update this file (`[x]` on completed IDs) + short chat summary of what changed and how to verify.  
5. Do not commit unless asked.

### Attempt map

| Attempt | IDs | Goal | Main touchpoints |
|---------|-----|------|------------------|
| **A1** | O-22 (+ O-03/O-04/O-05) | OAuth-only entry; remove password + Autofill | Role login/signup pages, AuthContext/authService, BE password routes 403 |
| **A2** | O-01 | Login reject stays in student lifecycle | `counselor/routes/approvals.py`, contract status, FE reject recovery |
| **A3** | O-02 | Pending page forwards without logout | `PendingApprovalPage.jsx`, optionally AuthContext refresh |
| **A4** | O-18 | Single post-auth redirect helper | New util + OAuthCallback + ProtectedRoute alignment |
| **A5** | O-06, O-10 | Formula fields read-only + completion pre-seed | Profile edit/view, `profile_utils.py`, OAuth upsert seeds |
| **A6** | O-07, O-09 | Branch `programCode` normalize + lock counselor | Profile schema/UI, select_counselor, profile update guards |
| **A7** | O-08, O-11 | Section step clarity + staff OAuth prefill | Student onboarding/profile copy; CDC/Counselor onboarding forms |
| **A8** | O-12, O-14 | Pending stepper + rejection banner | `PendingApprovalPage.jsx`, Profile edit |
| **A9** | O-13, O-15 | Counselor review checklist + approvals filters | Approvals UI, student submit checklist |
| **A10** | O-16, O-17, O-19 | Director branding, CDS sidebar gate, isActive consistency | CDCOnboarding copy/route, Sidebar, director auth insert |
| **A11** | O-20 | Auth visual consistency | RoleAuthShell on onboarding + pending |
| **A12** | O-21 | Optional counselor suggest by branch | StudentOnboarding counselor list ordering/filter |

---

### Attempt A1 — O-22 OAuth-only (password + Autofill out)

**How I will solve it**

1. Rebuild the four active **login** pages on `RoleAuthShell` with **only** `OAuthProviderButtons` (Student → Microsoft; others → Google). Remove email/password state, submit handlers, Autofill, demo panels.  
2. Change four **signup** pages to the same OAuth-only shell (or hard-redirect `/*/signup` → `/*/login`). Homepage “Sign up” points at OAuth entry, not password forms.  
3. Backend: when OAuth-only / Google-only flags are true, password `signup` / `login` / `register` for these roles return **403** with a clear message.  
4. Leave on-hold role password UIs alone.  
5. Smoke: each login URL shows OAuth only; password API rejected.

**Done when:** Section 13 O-22 (+ O-03/O-04/O-05) checked.

---

### Attempt A2 — O-01 login reject status

**How I will solve it**

1. Stop writing student `onboardingStatus = "draft"` on login reject.  
2. Prefer: keep `pending_login_approval`, set `lastLoginRejection`, optionally `isActive: false`. (Alternative: add `login_rejected` to contract + ProtectedRoute — only if keep-pending is insufficient.)  
3. Ensure student can see reason and remain in a recoverable gate (pending page or onboarding).  
4. Add/adjust a small backend test if one exists for approvals.

**Done when:** O-01 checked.

---

### Attempt A3 — O-02 pending forward without logout

**How I will solve it**

1. Remove session clear on status leave in `PendingApprovalPage`.  
2. On `login_approved` → `navigate('/student/profile')` and refresh `user_info` / AuthContext.  
3. On `verified` / `active` + complete → `navigate` to student home (`/student/drives`).  
4. Keep logout only on explicit Logout button or auth errors.

**Done when:** O-02 checked.

---

### Attempt A4 — O-18 unified redirect helper

**How I will solve it**

1. Extract `resolvePostAuthPath(user)` from OAuth callback + ProtectedRoute rules.  
2. Use it from OAuth callback and any remaining entry points.  
3. Ensures A1/A3 behavior stays consistent.

**Done when:** O-18 checked.

---

### Attempt A5 — O-06 + O-10 formula identity + completion

**How I will solve it**

1. Profile UI: roll / branch / admission-related year fields from email parse → **read-only** (show programCode/branchName).  
2. Ensure OAuth upsert writes the same fields profile completion reads.  
3. `calculate_profile_completion`: treat OAuth/email-seeded fields as filled.  
4. Optional small “Report mismatch” note (no full edit unless you later ask).

**Done when:** O-06, O-10 checked.

---

### Attempt A6 — O-07 + O-09 branch normalize + counselor lock

**How I will solve it**

1. Prefer storing/displaying via `programCode` + `branchName` map from contract.  
2. After counselor selected / login pending or later, block counselor change on profile update API + hide control in UI until reject/admin path.  

**Done when:** O-07, O-09 checked.

---

### Attempt A7 — O-08 + O-11 section + staff prefill

**How I will solve it**

1. Clarify where section is collected (profile step copy / helper). Keep manual.  
2. Prefill counselor/CDC onboarding name/phone/photo from OAuth user payload.

**Done when:** O-08, O-11 checked.

---

### Attempt A8 — O-12 + O-14 pending stepper + rejection banner

**How I will solve it**

1. Add a simple 3-step stepper on pending page (Login → Profile → Verified).  
2. Sticky rejection banner on profile edit using `lastPersonalDataRejection` / login rejection.

**Done when:** O-12, O-14 checked.

---

### Attempt A9 — O-13 + O-15 counselor checklist + filters

**How I will solve it**

1. Student submit UI: checklist mirroring counselor personal-data review fields.  
2. Approvals: basic filters (status/branch/search) without a full redesign.

**Done when:** O-13, O-15 checked.

---

### Attempt A10 — O-16 + O-17 + O-19 director/CDS polish

**How I will solve it**

1. Role-aware onboarding title for director (and optional `/director/onboarding` alias).  
2. Sidebar: incomplete CDS/Director → onboarding-only items (like counselor).  
3. Director create path: `isActive` / onboarding flags match pending passkey until complete.

**Done when:** O-16, O-17, O-19 checked.

---

### Attempt A11 — O-20 auth visual consistency

**How I will solve it**

1. Port student onboarding + pending (+ staff onboarding if still raw MUI) onto RoleAuthShell / shared marketing tokens.  
2. Match login pages from A1.

**Done when:** O-20 checked.

---

### Attempt A12 — O-21 counselor suggest (optional)

**How I will solve it**

1. Filter or sort counselors by student `programCode` / branch from email parse.  
2. Still require manual confirm — no silent auto-assign.

**Done when:** O-21 checked (or marked skipped if you decline optional).

---

### Permission gate — CLOSED

Plan executed with user approval (`proceed`). A1→A12 complete. Use **§16** for audit/testing instead of re-approving attempts.

---

## 16. Final audit — A1–A12 (what “done” means)

There were **12 remediation attempts** (A1–A12). Together they cover every **Solved?** row in §13 for active roles (O-01…O-22; O-03/O-04/O-05 folded into O-22).

### 16.1 Coverage map

| Attempt | Issue IDs | Automated static check | Still needs live OAuth? |
|---------|-----------|------------------------|-------------------------|
| A1 | O-22 (+O-03/04/05) | Active-role login/signup = OAuth `soleCta`; BE password routes guard 403 | Yes — click Microsoft/Google once per role |
| A2 | O-01 | Login reject keeps `pending_login_approval` + `lastLoginRejection` | Yes — counselor reject flow |
| A3 | O-02 | Pending page uses `resolvePostAuthPath`; no session wipe on advance | Yes — poll after approve |
| A4 | O-18 | Helper exported; wired in OAuthCallback, ProtectedRoute, App PublicRoute | Light |
| A5 | O-06, O-10 | OAuth upsert `programCode`; profile GET + completion pre-seed | Yes — profile screen RO fields |
| A6 | O-07, O-09 | Counselor lock API + FE lock; reject clears counselor | Yes |
| A7 | O-08, O-11 | Section copy on student onboarding; staff forms prefill OAuth | Light |
| A8 | O-12, O-14 | Stepper on pending; rejection banner on ProfileView | Light |
| A9 | O-13, O-15 | Checklist copy; Approvals search + branch filter | Light |
| A10 | O-16, O-17, O-19 | Director title/route; CDS incomplete nav; director insert `isActive: False` | Light |
| A11 | O-20 | Onboarding + pending use `RoleAuthShell` | Visual spot-check |
| A12 | O-21 | `counselorBranchScore` sort + “Suggested” label | Yes — CSM student list order |

### 16.2 Automated test script

Existing prior art: only `backend/tests/test_require_onboarding_gate.py` (middleware gate — not A1–A12).

**New:** repo-root static auditor for all twelve attempts:

```bash
cd HireHub-vvitu
python3 tests/test_onboarding_remediation_a1_a12.py
```

Exit code `0` = all static markers present. Failures print attempt + missing evidence.

### 16.3 Manual live checklist (recommended once)

1. Student Microsoft → onboarding → counselor → pending stepper → counselor approve → profile → submit → verify.  
2. Counselor reject login → student stays pending with reason → can re-pick counselor.  
3. Counselor / CDS / Director Google → passkey onboarding → incomplete sidebar only shows onboarding until active.  
4. Director URL `/director/onboarding` shows Director copy; user doc `isActive: false` until complete.  
5. Confirm active-role login pages have **no** email/password/Autofill.

### 16.4 Final conclusion

| Question | Answer |
|----------|--------|
| Are the 12 planned remediation attempts complete? | **Yes (A1–A12).** |
| Are §13 Solved? boxes for active-role issues checked? | **Yes.** |
| Is password Autofill gone for active roles? | **Yes** (on-hold roles may still have Autofill — intentional). |
| Is production “proven” without a live OAuth pass? | **No** — run §16.2 then §16.3. |
| Any open remediation from this plan? | **None** for active roles. Future work is product enhancement, not A1–A12 debt. |

---

