# HireHub — Master QA Report

**Generated:** 2026-10-23 12:58 IST  
**Repo:** `HireHub-vvitu`  
**Verdict:** **ALL AUTOMATED GATES PASS**

---

## 1. Executive summary

| Layer | What it proves | Result |
|-------|----------------|--------|
| **Gate A** | Domain logic, docs contracts, release smoke | 44 passed, 10 deselected in 0.26s |
| **Gate B** | FastAPI routes + Mongo integration | 9 passed, 45 deselected in 1.58s |
| **Full pytest** | Entire `tests/` tree | 54 passed in 1.31s |
| **Playwright E2E** | Phase 1 (12) + Phase 2 (6) browser journeys | 18 passed · 78s |
| **Total automated checks** | Python + browser | **72** |

**Prerequisites used:** MongoDB, `./scripts/dev.sh` (API `:8000`, UI `:5173`), `seed_phase2_qa.py` before Phase 2 flows.

---

## 2. Where everything lives

| Artifact | Path |
|----------|------|
| **This report (Markdown)** | `tests/e2e/HireHub-MASTER-QA-REPORT.md` |
| **This report (HTML)** | `tests/e2e/HireHub-MASTER-QA-REPORT.html` |
| Phase 1 E2E + screenshots | `tests/e2e/playwright/playwright-report/HireHub-QA-Phase1.html` |
| Phase 2 E2E + screenshots | `tests/e2e/playwright/playwright-report/HireHub-QA-Phase2.html` |
| Run logs | `tests/e2e/artifacts/*.log`, `junit-full.xml` |
| Quick reference | `tests/e2e/QA_REPORT.md` |

---

## 3. Testing phases (end-to-end flow)

```mermaid
flowchart LR
  A[Gate A
unit + contract + smoke] --> B[Gate B
api + integration]
  B --> C[Seed Phase 2
data]
  C --> D[Playwright Phase 1
smoke + roles]
  D --> E[Playwright Phase 2
workflows]
  E --> F[Master report
MD + HTML]
```

| Phase | Command | When |
|-------|---------|------|
| Gate A | `./scripts/run_tests.sh` (phase 1 section) or `pytest -m "unit or contract or smoke"` | Every commit / pre-deploy |
| Gate B | `pytest -m "api or integration"` | Needs Mongo + seed users |
| E2E all | `cd tests/e2e/playwright && npm test` | Needs dev stack + seed for P2 |
| Regenerate master | `python3 tests/e2e/generate_master_qa_report.py` | After test runs |

---

## 4. Playwright — Phase 1 catalog (12)

| QA-ID | Area | HireHub flow | Expected |
|-------|------|--------------|----------|
| QA-PUB-01 | Public | Landing → Select role | Four role cards visible |
| QA-PUB-02 | Docs | /docs portal | Documentation shell loads |
| QA-PUB-03 | Student auth | Student login | Microsoft/OAuth messaging |
| QA-PUB-04 | CDC auth | CDS login | Google OAuth CTA |
| QA-API-01 | API | GET /docs | HTTP 200 when API up |
| QA-API-02 | API | Applicants without JWT | 401/403/422 |
| QA-CDC-01 | CDC | /cdc/jobs | Placement Drives + metrics |
| QA-STU-01 | Student | /student/drives | Placement Drives catalog |
| QA-STU-02 | Student | /student/applications | My Applications |
| QA-DIR-01 | Director | Pending approvals | Drive Approvals queue |
| QA-DIR-02 | Director | /director/drives | Placement drives list |
| QA-CDC-02 | CDC | /cdc/create-job | Create drive form loads |

**Spec files:** `specs/01-public-smoke.spec.js` … `05-director-cdc-flows.spec.js`

---

## 5. Playwright — Phase 2 catalog (6)

| QA-ID | Area | HireHub flow | Expected |
|-------|------|--------------|----------|
| QA-P2-01 | Director | Approve pending drive | QA P2 Pending Corp → Active |
| QA-P2-02 | Student | Internal apply | Apply modal + docs → My Applications |
| QA-P2-03 | Student | External proof state | Applied/proof visible on drives |
| QA-P2-04 | CDC | Proof column | Expand drive → Proof on external corp |
| QA-P2-05 | CDC | View Final Results | Dialog with final outcomes |
| QA-P2-06 | Student | View Final Results | My Applications → scoped panel |

**Spec files:** `specs/06-phase2-approve.spec.js` … `09-phase2-final-results.spec.js`  
**Seed:** `tests/e2e/seed_phase2_qa.py`

---

## 6. Playwright run (this session)

| # | Test | Status |
|---|------|--------|
| 1 | Step 1–3: Home → Select role → role cards visible (3.3s) | passed |
| 2 | Step 4–5: Docs portal loads nav and default page (1.6s) | passed |
| 3 | Step 6: Student login page shows Microsoft OAuth (no password) (1.7s) | passed |
| 4 | Step 7: CDS login page shows Google OAuth (1.7s) | passed |
| 5 | Step 1: OpenAPI docs respond when API is up (13ms) | passed |
| 6 | Step 2: CDC applicants route requires auth (4ms) | passed |
| 7 | Step 1–4: CDS placement drives list loads (4.4s) | passed |
| 8 | Step 1–3: Default route → Placement Drives catalog (5.3s) | passed |
| 9 | Step 4–5: My Applications page loads (4.2s) | passed |
| 10 | Step 1–3: Pending approvals queue (3.8s) | passed |
| 11 | Step 4–5: Director can view all placement drives (4.2s) | passed |
| 12 | Step 1–2: Create job notification form loads (4.1s) | passed |
| 13 | QA-P2-01: Approve pending QA drive (4.5s) | passed |
| 14 | QA-P2-02: Apply to internal QA drive (5.1s) | passed |
| 15 | QA-P2-03: Student sees external applied state (proof via seed) (4.0s) | passed |
| 16 | QA-P2-04: CDS views proof on expanded drive (4.9s) | passed |
| 17 | QA-P2-05: CDC View Final Results (4.7s) | passed |
| 18 | QA-P2-06: Student View Final Results on application (4.8s) | passed |

---

## 7. Python tests by area

### Unit (eligibility, external tracking, JWT, status) (36)

- `passed` **test_normalize_known_statuses** — `tests/unit/test_application_status`
- `passed` **test_normalize_placement_status** — `tests/unit/test_application_status`
- `passed` **test_normalize_selection_process_list_and_arrow_string** — `tests/unit/test_application_status`
- `passed` **test_status_to_round_result_final** — `tests/unit/test_application_status`
- `passed` **test_build_approval_snapshot_normalizes_fields** — `tests/unit/test_approval_snapshots`
- `passed` **test_serialize_approval_decision_director_create** — `tests/unit/test_approval_snapshots`
- `passed` **test_build_approval_history_entry_approve** — `tests/unit/test_approval_snapshots`
- `passed` **test_canonicalize_branch_upper** — `tests/unit/test_eligibility`
- `passed` **test_canonicalize_year_aliases** — `tests/unit/test_eligibility`
- `passed` **test_canonicalize_gender** — `tests/unit/test_eligibility`
- `passed` **test_eligible_student_passes** — `tests/unit/test_eligibility`
- `passed` **test_ineligible_low_cgpa** — `tests/unit/test_eligibility`
- `passed` **test_ineligible_branch** — `tests/unit/test_eligibility`
- `passed` **test_invalid_criteria_string_fails_closed** — `tests/unit/test_eligibility`
- `passed` **test_missing_profile_fails** — `tests/unit/test_eligibility`
- `passed` **test_elevate_status_never_downgrades** — `tests/unit/test_external_tracking`
- `passed` **test_is_external_drive** — `tests/unit/test_external_tracking`
- `passed` **test_link_click_does_not_create_application** — `tests/unit/test_external_tracking`
- `passed` **test_confirm_applied_creates_application_self_reported** — `tests/unit/test_external_tracking`
- `passed` **test_confirm_with_email_proof_is_proof_submitted** — `tests/unit/test_external_tracking`
- `passed` **test_confirm_not_yet_stays_clicked** — `tests/unit/test_external_tracking`
- `passed` **test_confirm_wont_apply_dismisses** — `tests/unit/test_external_tracking`
- `passed` **test_internal_apply_blocked_on_external_helpers** — `tests/unit/test_external_tracking`
- `passed` **test_csv_import_company_confirmed_overrides_self_report** — `tests/unit/test_external_tracking`
- `passed` **test_csv_import_unmatched_roll_reported** — `tests/unit/test_external_tracking`
- `passed` **test_funnel_counts_clicked_vs_self_reported** — `tests/unit/test_external_tracking`
- `passed` **test_job_notification_create_requires_external_url** — `tests/unit/test_external_tracking`
- `passed` **test_job_notification_create_external_ok** — `tests/unit/test_external_tracking`
- `passed` **test_tracked_url_includes_hh_ref** — `tests/unit/test_external_tracking`
- `passed` **test_confirm_reminder_24h** — `tests/unit/test_external_tracking`
- `passed` **test_manual_status_and_employer_token** — `tests/unit/test_external_tracking`
- `passed` **test_ats_webhook_and_funnel_analytics** — `tests/unit/test_external_tracking`
- `passed` **test_ats_webhook_rejects_bad_secret** — `tests/unit/test_external_tracking`
- `passed` **test_access_token_lifetime_is_at_least_eight_hours** — `tests/unit/test_jwt_config`
- `passed` **test_require_onboarding_complete_blocked** — `tests/unit/test_onboarding_gate`
- `passed` **test_require_onboarding_complete_allowed** — `tests/unit/test_onboarding_gate`

### Smoke (Docker, nginx, release gates) (4)

- `passed` **test_frontend_docs_plugin_exists** — `tests/smoke/test_release_gates`
- `passed` **test_docker_frontend_copies_docs** — `tests/smoke/test_release_gates`
- `passed` **test_nginx_serves_doc_files** — `tests/smoke/test_release_gates`
- `passed` **test_access_token_env_example_is_eight_hours** — `tests/smoke/test_release_gates`

### API (OpenAPI, auth refresh, approvals, external) (9)

- `passed` **test_approval_decisions_requires_director** — `tests/api/test_drive_approvals_api`
- `passed` **test_approval_decisions_approve_list_shape** — `tests/api/test_drive_approvals_api`
- `passed` **test_pending_approvals_endpoint** — `tests/api/test_drive_approvals_api`
- `passed` **test_external_redirect_confirm_funnel_import** — `tests/api/test_external_tracking_api`
- `passed` **test_external_v2_v3_endpoints** — `tests/api/test_external_tracking_api`
- `passed` **test_external_endpoints_require_auth** — `tests/api/test_external_tracking_api`
- `passed` **test_openapi_exposes_critical_hirehub_paths** — `tests/api/test_openapi_and_auth_refresh`
- `passed` **test_auth_refresh_requires_bearer** — `tests/api/test_openapi_and_auth_refresh`
- `passed` **test_auth_refresh_with_valid_token** — `tests/api/test_openapi_and_auth_refresh`

### E2E journey catalog (documentation) (1)

- `passed` **test_e2e_journey_catalog_documented** — `tests/e2e/test_journey_catalog`

### Other (4)

- `passed` **test_docs_nav_json_exists** — `tests/contracts/test_docs_nav_contract`
- `passed` **test_every_nav_item_has_markdown** — `tests/contracts/test_docs_nav_contract`
- `passed` **test_default_path_resolves** — `tests/contracts/test_docs_nav_contract`
- `passed` **test_workflow_docs_include_mermaid_fences** — `tests/contracts/test_docs_nav_contract`

---

## 8. Not automated in Playwright (future)

- Real Microsoft/Google OAuth (automation uses `mint_qa_session.py`)
- CDC **create drive** UI-only path (Phase 2 seeds via Mongo/API)
- Bulk final-results **download RBAC** (dialogs covered; export buttons not)
- Meeting approvals, training modules, load/performance tests

---

## 9. Reproduce this report

```bash
cd HireHub-vvitu
./scripts/dev.sh
python3 -m pytest tests/ --junitxml=tests/e2e/artifacts/junit-full.xml -q
PYTHONPATH=backend python3 tests/e2e/seed_phase2_qa.py
cd tests/e2e/playwright && PLAYWRIGHT_CHANNEL=chrome PLAYWRIGHT_SKIP_WEBSERVER=1 npx playwright test 2>&1 | tee ../artifacts/playwright-run.log
python3 tests/e2e/generate_master_qa_report.py
open tests/e2e/HireHub-MASTER-QA-REPORT.html
```
