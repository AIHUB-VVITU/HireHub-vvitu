# HireHub QA — Phase 1 & Phase 2

**Full consolidated report (all gates):**  
→ [`HireHub-MASTER-QA-REPORT.md`](./HireHub-MASTER-QA-REPORT.md) · [`HireHub-MASTER-QA-REPORT.html`](./HireHub-MASTER-QA-REPORT.html)  
(72 checks: 54 pytest + 18 Playwright — regenerate via `python3 tests/e2e/generate_master_qa_report.py` after runs)

**Last Phase 1 run:** Mongo up, backend `:8000`, frontend `:5173`, Playwright **12/12 passed** (headed Chrome).

**Last Phase 2 run:** Same stack + `seed_phase2_qa.py`, Playwright **6/6 passed** (`npm run test:phase2`).

---

## 1. Professional testing phases (how QA is structured)

| Phase | What | Command | Purpose |
|-------|------|---------|---------|
| **Gate A** | Unit + contract + smoke | `./scripts/run_tests.sh` | Catch logic/API contract bugs before UI |
| **Gate B** | API + integration | `PYTHONPATH=backend python3 -m pytest tests/ -m "api or integration"` | Real Mongo, auth, director flows |
| **Gate C1** | Browser E2E — Phase 1 catalog | `npm run test:phase1` / `npm run test:live` | Smoke + role shells (read-mostly) |
| **Gate C2** | Browser E2E — Phase 2 catalog | `npm run test:phase2` / `npm run test:phase2:live` | Workflow journeys (apply, approve, proof, final results) |

---

## 2. Live Chrome (watch tests run)

```bash
cd HireHub-vvitu/tests/e2e/playwright
npm install

# Frontend + API already running (./scripts/dev.sh), then:
npm run test:live          # Phase 1, visible Chrome
npm run test:phase2:live   # Phase 2 only, visible Chrome
```

| Script | Effect |
|--------|--------|
| `npm run test:live` | **Visible Chrome**, Phase 1, ~250ms slow-mo |
| `npm run test:phase1` | Visible Chrome, full Phase 1 suite |
| `npm run test:phase2` | Headless/system Chrome, Phase 2 specs `06–09` |
| `npm run test:phase2:live` | Visible Chrome + slow-mo, Phase 2 |
| `HEADED=1 npm test` | Headed without slow-mo |

**Phase 2 prerequisite (data):**

```bash
cd HireHub-vvitu
PYTHONPATH=backend python3 tests/e2e/seed_phase2_qa.py
```

Seed is idempotent: resets `QA P2 Pending Corp` to **Pending Approval** each run; creates/updates internal, external, and final-results drives.

Requires: Mongo, `./scripts/dev.sh`, `PLAYWRIGHT_CHANNEL=chrome` (set in npm scripts).

---

## 3. Reports (open these)

| Report | Path | Contents |
|--------|------|----------|
| **Professional Phase 1** | `tests/e2e/playwright/playwright-report/HireHub-QA-Phase1.html` | HireHub UI; inline screenshots; purpose / why / expected / steps |
| **Professional Phase 2** | `tests/e2e/playwright/playwright-report/HireHub-QA-Phase2.html` | Same reporter, Phase 2 catalog only |
| Playwright default | `tests/e2e/playwright/playwright-report/index.html` | Traces, timeline (`npm run report`) |
| Evidence PNGs | `tests/e2e/playwright/playwright-report/evidence/<QA-ID>/` | Step screenshots (backup) |

```bash
cd tests/e2e/playwright
npm run report:phase1   # opens HireHub-QA-Phase1.html (macOS)
npm run report:phase2   # opens HireHub-QA-Phase2.html (macOS)
```

---

## 4. Phase 1 test catalog (12 cases)

| QA-ID | HireHub flow | Expected |
|-------|----------------|----------|
| QA-PUB-01 | Landing → Select role | Four role cards |
| QA-PUB-02 | `/docs` | Documentation shell |
| QA-PUB-03 | Student login | Microsoft/OAuth messaging |
| QA-PUB-04 | CDS login | Google OAuth |
| QA-API-01 | `GET /docs` | HTTP 200 |
| QA-API-02 | Applicants without JWT | 401/403/422 |
| QA-CDC-01 | CDS `/cdc/jobs` | Placement Drives (onboarding-complete mint) |
| QA-STU-01 | Student `/student/drives` | Placement Drives + metrics |
| QA-STU-02 | Student `/student/applications` | My Applications |
| QA-DIR-01 | Director pending approvals | Drive Approvals + Pending tab |
| QA-DIR-02 | Director `/director/drives` | Placement Drives list |
| QA-CDC-02 | CDS `/cdc/create-job` | Company section visible |

Catalog: `tests/e2e/playwright/helpers/qaPhase1Catalog.js`  
Specs: `tests/e2e/playwright/specs/01–05-*.spec.js`

---

## 5. Phase 2 test catalog (6 cases)

| QA-ID | HireHub flow | Expected |
|-------|----------------|----------|
| QA-P2-01 | Director pending → Approve drive | `QA P2 Pending Corp` approved via UI |
| QA-P2-02 | Student internal apply | Apply modal + docs → My Applications lists internal drive |
| QA-P2-03 | External track (student) | Seeded proof; student drives show applied/proof state |
| QA-P2-04 | CDC expand drive | Proof column on `QA P2 External Corp` |
| QA-P2-05 | CDC View Final Results | Dialog on `QA P2 Final Results Corp` |
| QA-P2-06 | Student View Final Results | My Applications → Details → final results panel |

Catalog: `tests/e2e/playwright/helpers/qaPhase2Catalog.js`  
Specs: `tests/e2e/playwright/specs/06–09-phase2-*.spec.js`  
Seed: `tests/e2e/seed_phase2_qa.py` (+ `helpers/phase2Seed.js` invoked from Playwright `beforeAll`)

**Mint + Mongo:** `users.isOnboardingComplete` must be true for student apply APIs; seed sets onboarding for student, CDC, and director.

---

## 6. Latest gate results

| Gate | Result |
|------|--------|
| `./scripts/run_tests.sh` | **PASS** (last Phase 1 session) |
| `pytest -m "api or integration"` | **9 passed** (last Phase 1 session) |
| Playwright Phase 1 | **12 passed** |
| Playwright Phase 2 | **6 passed** (re-run after seed) |
| Headed run | **Yes** (`PLAYWRIGHT_CHANNEL=chrome`) |

---

## 7. QA accounts (local Mongo seed)

| Email | Role | Notes |
|-------|------|--------|
| `student@vvit.net` | student | Mint + `onboardingStatus: verified`, `isOnboardingComplete: true` |
| `cdc@vvit.net` | cdc_member | Mint + `onboardingStatus: active` |
| `director@vvit.net` | cdc_director | Mint + `onboardingStatus: active` |

Do not paste production OAuth passwords in chat; use mint for automation.

---

## 8. Repo layout (QA)

```
tests/e2e/
  QA_REPORT.md
  seed_phase2_qa.py
  mint_qa_session.py
  fixtures/qa-email-proof.png
  playwright/
    playwright.config.js       ← dual reporters (phase 1 / 2)
    helpers/
      qaPhase1Catalog.js
      qaPhase2Catalog.js
      qaCatalog.js
      qaSteps.js               ← registerPhase1/2Test, proofStep
      phase2Seed.js
      mintSession.js
    reporters/professional-qa-reporter.js
    specs/
      01–05-*.spec.js          ← Phase 1
      06–09-phase2-*.spec.js   ← Phase 2
    playwright-report/
      HireHub-QA-Phase1.html
      HireHub-QA-Phase2.html
```

---

## 9. Known fixes applied for Phase 2 stability

- **Director pending list API:** `pointOfContact: null` no longer breaks `drive_to_notification_response` (safe `or {}` access).
- **Pending seed:** `approvalRequest` + reset to Pending Approval so P2-01 is repeatable.
- **External proof:** redirect + `external/confirm` with PNG in seed; P2-03 asserts UI state.
- **CDC/student cards:** Placement Drives / My Applications use card layout — tests expand **Details** on the matching drive card (not table row).
