"""
Bulk update existing drives so AIML appears alongside CSM in eligibility branches.

Safe default behavior:
- Dry run only unless --apply is passed.
- Only updates drives whose eligibilityCriteria.branches already contains CSM.
- Appends AIML when missing; preserves existing branch order.
- Does not remove CSM, so eligibility matching can continue to treat AIML as an alias.

Usage:
  python add_aiml_to_existing_drives.py
  python add_aiml_to_existing_drives.py --apply
  python add_aiml_to_existing_drives.py --apply --creator cdc@vvit.net
"""

from __future__ import annotations

import argparse
import os
import sys
from datetime import datetime
from typing import Iterable, List


sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from shared.core.database import drives  # noqa: E402


def normalize_branches(value) -> List[str]:
    if isinstance(value, list):
        return [str(item).strip().upper() for item in value if str(item).strip()]
    if isinstance(value, str):
        return [item.strip().upper() for item in value.split(',') if item.strip()]
    return []


def should_update_drive(drive_doc: dict, creator_filter: Iterable[str] | None = None) -> bool:
    criteria = drive_doc.get('eligibilityCriteria') or {}
    branches = normalize_branches(criteria.get('branches'))

    if not branches:
        return False

    if 'CSM' not in branches:
        return False

    if 'AIML' in branches:
        return False

    if creator_filter:
        created_by = str(drive_doc.get('createdBy') or drive_doc.get('announcedBy') or '').strip().lower()
        announced_by = str(drive_doc.get('announcedBy') or drive_doc.get('createdBy') or '').strip().lower()
        if created_by not in creator_filter and announced_by not in creator_filter:
            return False

    return True


def build_updated_branches(branches: List[str]) -> List[str]:
    updated = list(branches)
    if 'CSM' in updated and 'AIML' not in updated:
        csm_index = updated.index('CSM')
        updated.insert(csm_index + 1, 'AIML')
    return updated


def run(apply_changes: bool = False, creator_filter: List[str] | None = None) -> int:
    query = {}
    if creator_filter:
        query = {
            '$or': [
                {'createdBy': {'$in': creator_filter}},
                {'announcedBy': {'$in': creator_filter}},
            ]
        }

    docs = list(drives.find(query))
    to_update = []

    print('=' * 80)
    print('AIML DRIVE BRANCH MIGRATION')
    print('=' * 80)
    print(f'Total drives scanned: {len(docs)}')
    print(f'Mode: {"APPLY" if apply_changes else "DRY RUN"}')
    if creator_filter:
        print(f'Creator filter: {", ".join(creator_filter)}')
    print()

    for doc in docs:
        criteria = doc.get('eligibilityCriteria') or {}
        branches = normalize_branches(criteria.get('branches'))
        if should_update_drive(doc, creator_filter):
            updated_branches = build_updated_branches(branches)
            to_update.append((doc, branches, updated_branches))

    print(f'Drives to update: {len(to_update)}')
    for doc, branches, updated_branches in to_update[:25]:
        print(f"- {doc.get('company', 'Unknown')} | {doc.get('role', 'Unknown')} | {branches} -> {updated_branches}")
    if len(to_update) > 25:
        print(f'... and {len(to_update) - 25} more')
    print()

    if not apply_changes:
        print('Dry run complete. Re-run with --apply to write changes.')
        return 0

    updated_count = 0
    for doc, _, updated_branches in to_update:
        drive_id = doc.get('_id')
        result = drives.update_one(
            {'_id': drive_id},
            {
                '$set': {
                    'eligibilityCriteria.branches': updated_branches,
                    'updatedAt': datetime.utcnow(),
                }
            },
        )
        if result.modified_count > 0:
            updated_count += 1

    print(f'Updated drives: {updated_count}')
    return updated_count


def parse_args():
    parser = argparse.ArgumentParser(description='Append AIML to existing CSM drives.')
    parser.add_argument('--apply', action='store_true', help='Write changes to the database')
    parser.add_argument(
        '--creator',
        action='append',
        default=[],
        help='Optional creator email to limit updates (can be passed multiple times)',
    )
    return parser.parse_args()


if __name__ == '__main__':
    args = parse_args()
    run(apply_changes=args.apply, creator_filter=[c.strip().lower() for c in args.creator if c.strip()])