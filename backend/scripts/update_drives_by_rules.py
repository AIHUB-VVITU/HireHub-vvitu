"""
Apply rule-based updates to existing drives.
Dry-run by default; use --apply to commit.

Rules applied (per user request):
- Walmart (company name contains 'Walmart'):
  - set driveCategory = 'Off-Campus'
  - set eligibilityCriteria.genderEligibility = ['Female']
  - set eligibilityCriteria.minCGPA = 7
  - set eligibilityCriteria.branches = [provided list]
- Off-campus drives (company name matches any in OFFCAMPUS_LIST):
  - set driveCategory = 'Off-Campus'
  - set eligibilityCriteria.genderEligibility = ['Male','Female']

Usage:
  python update_drives_by_rules.py           # dry run
  python update_drives_by_rules.py --apply   # apply changes
  python update_drives_by_rules.py --apply --commit-limit 10
"""

from __future__ import annotations
import argparse
import os
import sys
from datetime import datetime

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from shared.core.database import drives  # noqa: E402

# User-specified constants
WALMART_COMPANY_TOKEN = 'Walmart'
WALMART_BRANCHES = ['CIV', 'EEE', 'MEC', 'ECE', 'CSE', 'INF', 'CSM', 'AIML', 'CAI', 'CAD', 'CIC', 'CSO']
OFFCAMPUS_LIST = [
    'Kaar Technologies',
    'Afford Medical Technologies',
    'Walmart',
    'AutoRabit'
]


def matches_company(name: str, token: str) -> bool:
    if not name:
        return False
    return token.lower() in name.lower()


def build_updates_for_doc(doc: dict) -> dict:
    company = doc.get('company') or ''
    updates = {}

    # Walmart-specific rule
    if matches_company(company, WALMART_COMPANY_TOKEN):
        # driveCategory
        if (doc.get('driveCategory') or '') != 'Off-Campus':
            updates['driveCategory'] = 'Off-Campus'
        # genderEligibility -> ['Female']
        crit = doc.get('eligibilityCriteria') or {}
        ge = crit.get('genderEligibility')
        if not isinstance(ge, list) or [str(x).strip() for x in ge] != ['Female']:
            updates['eligibilityCriteria.genderEligibility'] = ['Female']
        # minCGPA
        mincg = crit.get('minCGPA') if crit else None
        if mincg is None or float(mincg) < 7:
            updates['eligibilityCriteria.minCGPA'] = 7
        # branches set to WALMART_BRANCHES (override if different)
        branches = crit.get('branches') or []
        norm_branches = [str(b).strip() for b in branches if str(b).strip()]
        if set([b.upper() for b in norm_branches]) != set([b.upper() for b in WALMART_BRANCHES]):
            updates['eligibilityCriteria.branches'] = WALMART_BRANCHES

    # Off-campus list rule (ensure Off-Campus and genderBoth)
    if any(matches_company(company, token) for token in OFFCAMPUS_LIST):
        if (doc.get('driveCategory') or '') != 'Off-Campus':
            updates['driveCategory'] = 'Off-Campus'
        crit = doc.get('eligibilityCriteria') or {}
        ge = crit.get('genderEligibility')
        if not isinstance(ge, list) or set([str(x).strip().lower() for x in ge]) != set(['male','female']):
            updates['eligibilityCriteria.genderEligibility'] = ['Male','Female']

    if updates:
        updates['updatedAt'] = datetime.utcnow()
    return updates


def run(apply_changes: bool = False, commit_limit: int | None = None) -> int:
    docs = list(drives.find({}))
    to_update = []
    for d in docs:
        upd = build_updates_for_doc(d)
        if upd:
            to_update.append((d, upd))

    print(f"Scanned {len(docs)} drives")
    print(f"Drives to update: {len(to_update)}")
    for doc, upd in to_update:
        print('---')
        print(f"id: {doc.get('_id')}")
        print(f"company: {doc.get('company')}")
        print(f"proposed updates: {upd}")

    if not apply_changes:
        print('\nDry run complete. Re-run with --apply to commit changes.')
        return 0

    applied = 0
    count = 0
    for doc, upd in to_update:
        if commit_limit and count >= commit_limit:
            break
        res = drives.update_one({'_id': doc.get('_id')}, {'$set': upd})
        if getattr(res, 'modified_count', 0) > 0:
            applied += 1
        count += 1

    print(f"Applied updates to {applied} drives")
    return applied


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Update drives by explicit rules (Walmart/off-campus).')
    parser.add_argument('--apply', action='store_true', help='Write changes')
    parser.add_argument('--commit-limit', type=int, default=None, help='Limit number of commits')
    args = parser.parse_args()
    run(apply_changes=args.apply, commit_limit=args.commit_limit)
