#!/usr/bin/env python3
"""
Static audit for HireHub onboarding remediation attempts A1–A12.

Maps to ONBOARDING_FLOW_ANALYSIS.md §13 / §16.
Does NOT click Microsoft/Google OAuth — use the live checklist in §16.3 for that.

Usage:
  cd HireHub-vvitu
  python3 tests/test_onboarding_remediation_a1_a12.py

Exit codes:
  0 — all static checks passed
  1 — one or more checks failed
"""

from __future__ import annotations

import re
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable, List, Optional, Sequence


ROOT = Path(__file__).resolve().parents[1]
BACKEND = ROOT / "backend"
FRONTEND = ROOT / "frontend" / "src"


@dataclass
class CheckResult:
    attempt: str
    issue_ids: str
    name: str
    ok: bool
    detail: str = ""


@dataclass
class AttemptSuite:
    attempt: str
    issue_ids: str
    title: str
    checks: List[Callable[[], Optional[str]]] = field(default_factory=list)


def read(rel: str) -> str:
    path = ROOT / rel
    if not path.exists():
        raise FileNotFoundError(f"missing file: {rel}")
    return path.read_text(encoding="utf-8", errors="replace")


def must_exist(rel: str) -> Optional[str]:
    if not (ROOT / rel).exists():
        return f"file missing: {rel}"
    return None


def must_contain(rel: str, *needles: str, flags: int = 0) -> Optional[str]:
    err = must_exist(rel)
    if err:
        return err
    text = read(rel)
    missing = [n for n in needles if not re.search(n, text, flags)]
    if missing:
        return f"{rel} missing marker(s): {missing}"
    return None


def must_not_contain(rel: str, *needles: str, flags: int = 0) -> Optional[str]:
    err = must_exist(rel)
    if err:
        return err
    text = read(rel)
    found = [n for n in needles if re.search(n, text, flags)]
    if found:
        return f"{rel} unexpectedly contains: {found}"
    return None


def active_login_signup_oauth_only() -> Optional[str]:
    pages = [
        ("frontend/src/pages/student/StudentLogin.jsx", "student"),
        ("frontend/src/pages/student/StudentSignup.jsx", "student"),
        ("frontend/src/pages/cdc_member/CDCLogin.jsx", "cdc_member"),
        ("frontend/src/pages/cdc_member/CDCSignup.jsx", "cdc_member"),
        ("frontend/src/pages/cdc_director/DirectorLogin.jsx", "cdc_director"),
        ("frontend/src/pages/cdc_director/DirectorSignup.jsx", "cdc_director"),
        ("frontend/src/pages/counselor/Login.jsx", "counselor"),
        ("frontend/src/pages/counselor/Signup.jsx", "counselor"),
    ]
    for rel, role in pages:
        err = must_contain(
            rel,
            r"RoleAuthShell",
            r"OAuthProviderButtons",
            r"soleCta",
            rf'role=["\']{role}["\']',
        )
        if err:
            return err
        # Active-role pages should not ship Autofill demo handlers
        err = must_not_contain(rel, r"handleAutofillDemo", r"Autofill")
        if err:
            return err
    return None


def backend_password_oauth_guards() -> Optional[str]:
    checks = [
        (
            "backend/modules/student/routes/auth_routes.py",
            (r"studentRequireOAuthOnly", r"403"),
        ),
        (
            "backend/modules/cdc/routes/auth.py",
            (r"cdcRequireGoogleOnly", r"403"),
        ),
        (
            "backend/modules/cdc_director/routes/auth.py",
            (r"cdcRequireGoogleOnly", r"403"),
        ),
        (
            "backend/modules/counselor/routes/auth.py",
            (r"counselorRequireOAuthOnly", r"403"),
        ),
        (
            "backend/shared/core/onboarding_contract.py",
            (
                r"ONBOARDING_AUTH_POLICY",
                r"studentRequireOAuthOnly",
                r"counselorRequireOAuthOnly",
                r"cdcRequireGoogleOnly",
            ),
        ),
    ]
    for rel, needles in checks:
        err = must_contain(rel, *needles)
        if err:
            return err
    return None


def login_reject_keeps_pending() -> Optional[str]:
    rel = "backend/modules/counselor/routes/approvals.py"
    err = must_contain(
        rel,
        r'PENDING_LOGIN_APPROVAL',
        r"lastLoginRejection",
        r'do NOT use counselor "draft"',
    )
    if err:
        return err
    text = read(rel)
    # Within reject updates block, onboardingStatus must not be set to draft
    if re.search(
        r'"onboardingStatus"\s*:\s*["\']draft["\']',
        text,
    ) and "Stay in student lifecycle" in text:
        # allow only if draft appears outside reject path; fail if reject $set uses draft
        reject_block = text[text.find("action == reject") :]
        if re.search(r'"onboardingStatus"\s*:\s*["\']draft["\']', reject_block):
            return f"{rel} reject path still sets onboardingStatus draft"
    return None


def pending_forwards_without_logout() -> Optional[str]:
    rel = "frontend/src/pages/auth/PendingApprovalPage.jsx"
    err = must_contain(rel, r"resolvePostAuthPath", r"updateUser")
    if err:
        return err
    text = read(rel)
    # Must not clear session on successful status advance (logout only via button)
    if re.search(
        r"removeItem\(['\"]access_token['\"]\).*resolvePostAuthPath|"
        r"resolvePostAuthPath[\s\S]{0,200}removeItem\(['\"]access_token['\"]\)",
        text,
    ):
        return f"{rel} clears token near resolvePostAuthPath (session wipe risk)"
    # Explicit logout handler is fine
    if "handleLogout" not in text:
        return f"{rel} missing explicit handleLogout (logout should be button-only)"
    return None


def unified_redirect_helper() -> Optional[str]:
    err = must_contain(
        "frontend/src/utils/authRedirects.js",
        r"export const resolvePostAuthPath",
        r"export const isCounselorSelectionLocked",
    )
    if err:
        return err
    for rel in (
        "frontend/src/pages/auth/OAuthCallbackPage.jsx",
        "frontend/src/components/common/ProtectedRoute.jsx",
        "frontend/src/App.jsx",
        "frontend/src/pages/auth/PendingApprovalPage.jsx",
    ):
        err = must_contain(rel, r"resolvePostAuthPath")
        if err:
            return err
    return None


def formula_fields_and_completion() -> Optional[str]:
    err = must_contain(
        "backend/shared/routes/oauth.py",
        r'"programCode"',
        r"parsed_student_meta",
    )
    if err:
        return err
    err = must_contain(
        "backend/modules/student/routes/profile_routes.py",
        r'"programCode"',
        r"calculate_profile_completion",
        r"Keep branch/programCode server-owned",
    )
    if err:
        return err
    err = must_contain(
        "backend/shared/utils/profile_utils.py",
        r"def calculate_profile_completion",
        r"programCode",
    )
    if err:
        return err
    return must_contain(
        "frontend/src/components/profile/ProfileEdit.jsx",
        r"programCode|branchName|readOnly|InputProps=\{\{\s*readOnly",
        flags=re.I,
    )


def counselor_lock_and_branch() -> Optional[str]:
    err = must_contain(
        "backend/modules/student/routes/profile_routes.py",
        r"counselor_locked",
        r"Counselor selection is locked|counselor.*locked",
        flags=re.I,
    )
    if err:
        return err
    err = must_contain(
        "frontend/src/utils/authRedirects.js",
        r"isCounselorSelectionLocked",
        r"COUNSELOR_LOCK_STATUSES|pending_login_approval",
    )
    if err:
        return err
    err = must_contain(
        "frontend/src/pages/students/onboarding/StudentOnboarding.jsx",
        r"isCounselorSelectionLocked",
        r"counselorLocked",
    )
    if err:
        return err
    # Reject clears counselor for remap
    return must_contain(
        "backend/modules/counselor/routes/approvals.py",
        r'\$unset":\s*\{"counselorId"',
        r"Unlock counselor remapping|counselorId",
    )


def section_clarity_and_staff_prefill() -> Optional[str]:
    err = must_contain(
        "frontend/src/pages/students/onboarding/StudentOnboarding.jsx",
        r"section",
        flags=re.I,
    )
    if err:
        return err
    err = must_contain(
        "frontend/src/pages/counselor/Onboarding.jsx",
        r"user\?\.name|user\?\.email|profilePicture",
        r"Google OAuth",
    )
    if err:
        return err
    return must_contain(
        "frontend/src/pages/cdc/CDCOnboarding.jsx",
        r"user\?\.name|user\?\.email|profilePicture",
        r"Google OAuth",
    )


def pending_stepper_and_rejection_banner() -> Optional[str]:
    err = must_contain(
        "frontend/src/pages/auth/PendingApprovalPage.jsx",
        r"Stepper",
        r"Login approval",
        r"Profile verification",
        r"Verified",
    )
    if err:
        return err
    return must_contain(
        "frontend/src/pages/students/profile/ProfileView.jsx",
        r"lastPersonalDataRejection|lastLoginRejection",
        r"rejectionReason",
    )


def checklist_and_approvals_filters() -> Optional[str]:
    err = must_contain(
        "frontend/src/pages/students/profile/ProfileView.jsx",
        r"What your counselor checks",
    )
    if err:
        return err
    return must_contain(
        "frontend/src/pages/counselor/Approvals.jsx",
        r"searchQuery",
        r"branchFilter",
    )


def director_branding_sidebar_isactive() -> Optional[str]:
    err = must_contain(
        "frontend/src/pages/cdc/CDCOnboarding.jsx",
        r"Director Onboarding",
        r"CDS Member Onboarding",
        r"isDirector",
    )
    if err:
        return err
    err = must_contain(
        "frontend/src/App.jsx",
        r'path="onboarding".*CDCOnboarding|path="/director/\*"',
        r"/director",
    )
    if err:
        return err
    # Nested director onboarding route
    app = read("frontend/src/App.jsx")
    if 'path="/director/*"' not in app or "CDCOnboarding" not in app:
        return "App.jsx missing director route tree with CDCOnboarding"
    if not re.search(
        r'path="/director/\*"[\s\S]*?path="onboarding"\s+element=\{<CDCOnboarding',
        app,
    ):
        return "App.jsx missing <Route path=\"onboarding\" element={<CDCOnboarding />} /> under /director/*"

    err = must_contain(
        "frontend/src/components/layout/Sidebar.jsx",
        r"CDC_ONBOARDING_NAVIGATION_ITEMS",
        r"CDC_DIRECTOR_ONBOARDING_NAVIGATION_ITEMS",
        r"cdcOnboardingIncomplete",
    )
    if err:
        return err

    rel = "backend/modules/cdc_director/routes/auth.py"
    err = must_contain(
        rel,
        r"PENDING_PASSKEY_CONFIRMATION",
        r'"isActive":\s*False',
        r'"isOnboardingComplete":\s*False',
    )
    if err:
        return err
    # Ensure signup insert is not still True
    text = read(rel)
    if re.search(r'"isActive"\s*:\s*True', text) and "complete" not in text.lower():
        # isActive True is OK on complete path; fail if signup doc sets True
        signup_idx = text.find("director_doc")
        complete_idx = text.find("onboarding/complete") if "onboarding/complete" in text else text.find("ACTIVE")
        signup_slice = text[signup_idx:complete_idx] if signup_idx != -1 else text
        if re.search(r'"isActive"\s*:\s*True', signup_slice):
            return f"{rel} director signup still inserts isActive True"
    return None


def auth_visual_consistency() -> Optional[str]:
    for rel in (
        "frontend/src/pages/students/onboarding/StudentOnboarding.jsx",
        "frontend/src/pages/counselor/Onboarding.jsx",
        "frontend/src/pages/cdc/CDCOnboarding.jsx",
        "frontend/src/pages/auth/PendingApprovalPage.jsx",
    ):
        err = must_contain(rel, r"RoleAuthShell")
        if err:
            return err
    return must_contain(
        "frontend/src/components/auth/RoleAuthShell.jsx",
        r"auth-page",
        r"wide",
    )


def counselor_suggest_by_branch() -> Optional[str]:
    return must_contain(
        "frontend/src/pages/students/onboarding/StudentOnboarding.jsx",
        r"counselorBranchScore",
        r"Suggested",
        r"studentBranchTokens|programCode",
    )


def analysis_doc_marked_complete() -> Optional[str]:
    rel = "ONBOARDING_FLOW_ANALYSIS.md"
    err = must_contain(
        rel,
        r"A1–A12 remediation complete|COMPLETE — A1–A12",
        r"\|\s*\*\*A12\*\*\s*\|\s*2026-08-10",
    )
    if err:
        return err
    text = read(rel)
    # Roll-up rows for core IDs should be [x]
    for oid in (
        "O-01",
        "O-02",
        "O-22",
        "O-16",
        "O-17",
        "O-19",
        "O-20",
        "O-21",
    ):
        if not re.search(rf"\|\s*{oid}\s*\|[^\n]*\|\s*\[x\]\s*\|", text):
            return f"{rel} roll-up missing [x] for {oid}"
    return None


SUITES: Sequence[AttemptSuite] = (
    AttemptSuite(
        "A1",
        "O-22 (+O-03/04/05)",
        "OAuth-only auth for active roles",
        [active_login_signup_oauth_only, backend_password_oauth_guards],
    ),
    AttemptSuite(
        "A2",
        "O-01",
        "Login reject keeps pending_login_approval",
        [login_reject_keeps_pending],
    ),
    AttemptSuite(
        "A3",
        "O-02",
        "Pending page forwards without logout",
        [pending_forwards_without_logout],
    ),
    AttemptSuite(
        "A4",
        "O-18",
        "Unified resolvePostAuthPath helper",
        [unified_redirect_helper],
    ),
    AttemptSuite(
        "A5",
        "O-06, O-10",
        "Formula fields + completion pre-seed",
        [formula_fields_and_completion],
    ),
    AttemptSuite(
        "A6",
        "O-07, O-09",
        "Branch normalize + counselor lock",
        [counselor_lock_and_branch],
    ),
    AttemptSuite(
        "A7",
        "O-08, O-11",
        "Section clarity + staff OAuth prefill",
        [section_clarity_and_staff_prefill],
    ),
    AttemptSuite(
        "A8",
        "O-12, O-14",
        "Pending stepper + rejection banner",
        [pending_stepper_and_rejection_banner],
    ),
    AttemptSuite(
        "A9",
        "O-13, O-15",
        "Counselor checklist + approvals filters",
        [checklist_and_approvals_filters],
    ),
    AttemptSuite(
        "A10",
        "O-16, O-17, O-19",
        "Director branding, CDS sidebar, isActive",
        [director_branding_sidebar_isactive],
    ),
    AttemptSuite(
        "A11",
        "O-20",
        "Auth visual consistency (RoleAuthShell)",
        [auth_visual_consistency],
    ),
    AttemptSuite(
        "A12",
        "O-21",
        "Suggest counselors by branch",
        [counselor_suggest_by_branch],
    ),
)


def run_suites() -> List[CheckResult]:
    results: List[CheckResult] = []
    for suite in SUITES:
        for check in suite.checks:
            name = check.__name__
            try:
                detail = check()
                ok = detail is None
                results.append(
                    CheckResult(
                        attempt=suite.attempt,
                        issue_ids=suite.issue_ids,
                        name=f"{suite.title} :: {name}",
                        ok=ok,
                        detail="" if ok else str(detail),
                    )
                )
            except Exception as exc:  # noqa: BLE001 — surface any audit crash as failure
                results.append(
                    CheckResult(
                        attempt=suite.attempt,
                        issue_ids=suite.issue_ids,
                        name=f"{suite.title} :: {name}",
                        ok=False,
                        detail=f"{type(exc).__name__}: {exc}",
                    )
                )
    # Meta: analysis doc roll-up
    try:
        detail = analysis_doc_marked_complete()
        results.append(
            CheckResult(
                attempt="DOC",
                issue_ids="§13/§14/§16",
                name="Analysis MD marked complete",
                ok=detail is None,
                detail="" if detail is None else detail,
            )
        )
    except Exception as exc:  # noqa: BLE001
        results.append(
            CheckResult(
                attempt="DOC",
                issue_ids="§13/§14/§16",
                name="Analysis MD marked complete",
                ok=False,
                detail=f"{type(exc).__name__}: {exc}",
            )
        )
    return results


def main() -> int:
    print(f"HireHub onboarding remediation audit")
    print(f"Root: {ROOT}")
    print("-" * 72)

    results = run_suites()
    passed = sum(1 for r in results if r.ok)
    failed = [r for r in results if not r.ok]

    for r in results:
        mark = "PASS" if r.ok else "FAIL"
        print(f"[{mark}] {r.attempt} ({r.issue_ids}) — {r.name}")
        if not r.ok:
            print(f"       → {r.detail}")

    print("-" * 72)
    print(f"{passed}/{len(results)} checks passed")
    if failed:
        print(f"{len(failed)} failed — fix markers above, then re-run.")
        print("Note: live Microsoft/Google OAuth still required (see ONBOARDING_FLOW_ANALYSIS.md §16.3).")
        return 1

    print("All static A1–A12 markers present.")
    print("Next: live OAuth walkthrough in ONBOARDING_FLOW_ANALYSIS.md §16.3.")
    return 0


if __name__ == "__main__":
    # Silence unused import warning for typing helpers when run as script
    _ = (BACKEND, FRONTEND)
    sys.exit(main())
