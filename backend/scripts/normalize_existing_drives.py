"""
Bulk normalize existing drives to match new schema expectations:
- Normalize `driveCategory` to 'On-Campus' or 'Off-Campus'
- Ensure `eligibilityCriteria` is an object; normalize `branches` (empty list means all)
- Normalize `eligibilityCriteria.genderEligibility` into a list (empty list means all genders)
- Normalize `requiredDocuments` into an array

Usage:
  python normalize_existing_drives.py            # dry run
  python normalize_existing_drives.py --apply    # perform updates
  python normalize_existing_drives.py --apply --limit 100
"""

from __future__ import annotations

import argparse
import os
import sys
from datetime import datetime
from typing import List, Optional

# Ensure backend package can be imported
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from shared.core.database import drives  # noqa: E402


def normalize_drive_category(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    v = str(value).strip()
    if not v:
        return None
    lower = v.lower()
    # Accept common variants
    if 'on' in lower and 'camp' in lower:
        return 'On-Campus'
    if 'off' in lower and 'camp' in lower:
        return 'Off-Campus'
    # direct mapping
    if lower in ('on-campus', 'on campus', 'oncampus'):
        return 'On-Campus'
    if lower in ('off-campus', 'off campus', 'offcampus'):
        return 'Off-Campus'
    # fallback: return original trimmed
    return v


def normalize_branches(value) -> List[str]:
    if value is None:
        return []
    if isinstance(value, list):
        return [str(x).strip() for x in value if str(x).strip()]
    if isinstance(value, str):
        parts = [p.strip() for p in value.replace('\n', ',').split(',') if p.strip()]
        return parts
    return []


def normalize_gender_eligibility(value) -> List[str]:
    if value is None:
        return []
    if isinstance(value, list):
        return [str(x).strip() for x in value if str(x).strip()]
    if isinstance(value, str):
        parts = [p.strip() for p in value.split(',') if p.strip()]
        return parts
    return []


def normalize_required_documents(value) -> List[str]:
    if value is None:
        return []
    if isinstance(value, list):
        return [str(x).strip() for x in value if str(x).strip()]
    if isinstance(value, str):
        parts = [p.strip() for p in value.replace('\n', ',').split(',') if p.strip()]
        return parts
    return []


def should_normalize(doc: dict) -> bool:
    """Return True if any normalization is required."""
    changed = False
    # driveCategory
    orig_cat = doc.get('driveCategory') or doc.get('driveType')
    norm_cat = normalize_drive_category(orig_cat) if orig_cat is not None else None
    if norm_cat is not None and norm_cat != (doc.get('driveCategory') or None):
        changed = True

    # eligibilityCriteria
    crit = doc.get('eligibilityCriteria') or {}
    # branches
    branches = normalize_branches(crit.get('branches'))
    # if branches contains '__ALL__' or is empty string, normalize to []
    if '__ALL__' in [b.upper() for b in branches]:
        changed = True
    # gender
    ge = normalize_gender_eligibility(crit.get('genderEligibility'))
    if not isinstance(crit.get('genderEligibility'), list) or (isinstance(crit.get('genderEligibility'), list) and [str(x).strip() for x in crit.get('genderEligibility')] != ge):
        changed = True

    # requiredDocuments
    rd = normalize_required_documents(doc.get('requiredDocuments'))
    if not isinstance(doc.get('requiredDocuments'), list) or [str(x).strip() for x in doc.get('requiredDocuments') or []] != rd:
        changed = True

    return changed


def build_update(doc: dict) -> dict:
    update = {}
    # driveCategory normalization
    orig_cat = doc.get('driveCategory') or doc.get('driveType')
    norm_cat = normalize_drive_category(orig_cat) if orig_cat is not None else None
    if norm_cat is not None and norm_cat != doc.get('driveCategory'):
        update['driveCategory'] = norm_cat

    # eligibilityCriteria normalization
    crit = doc.get('eligibilityCriteria') or {}
    branches = normalize_branches(crit.get('branches'))
    # remove __ALL__ if present => store as empty list to mean all
    branches_upper = [b.upper() for b in branches]
    if '__ALL__' in branches_upper:
        branches = []
    if branches != crit.get('branches'):
        update['eligibilityCriteria.branches'] = branches

    ge = normalize_gender_eligibility(crit.get('genderEligibility'))
    # store as list (empty list means all)
    if ge != crit.get('genderEligibility'):
        update['eligibilityCriteria.genderEligibility'] = ge

    # requiredDocuments
    rd = normalize_required_documents(doc.get('requiredDocuments'))
    if rd != doc.get('requiredDocuments'):
        update['requiredDocuments'] = rd

    if update:
        update['updatedAt'] = datetime.utcnow()
    return update


def run(apply_changes: bool = False, limit: Optional[int] = None) -> int:
    query = {}
    cursor = drives.find(query)
    docs = list(cursor)
    print(f"Scanned {len(docs)} drives")

    to_update = []
    for doc in docs:
        if should_normalize(doc):
            upd = build_update(doc)
            to_update.append((doc, upd))

    print(f"Drives needing normalization: {len(to_update)}")
    for d, upd in to_update[:25]:
        print(f"- {d.get('company','?')} | {d.get('role','?')} -> {upd}")
    if not apply_changes:
        print("Dry run complete. Re-run with --apply to write changes.")
        return 0

    updated = 0
    count = 0
    for doc, upd in to_update:
        if limit and count >= limit:
            break
        result = drives.update_one({'_id': doc.get('_id')}, {'$set': upd})
        if getattr(result, 'modified_count', 0) > 0:
            updated += 1
        count += 1

    print(f"Applied updates to {updated} drives")
    return updated


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Normalize existing drives to new schema shapes')
    parser.add_argument('--apply', action='store_true', help='Write changes to DB')
    parser.add_argument('--limit', type=int, default=None, help='Limit number of updates applied')
    args = parser.parse_args()
    run(apply_changes=args.apply, limit=args.limit)
