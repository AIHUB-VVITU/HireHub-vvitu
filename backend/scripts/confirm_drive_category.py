"""
Confirm drive category/type data in the database.
Usage:
  python confirm_drive_category.py --limit 20
"""

import os
import sys
import argparse
from collections import Counter

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from shared.core.database import drives  # noqa: E402


def run(limit=20):
    cursor = drives.find({}).limit(limit)
    docs = list(cursor)
    print(f"Found {len(docs)} drives (showing up to {limit})")

    category_counter = Counter()
    missing = []

    for d in docs:
        dc = d.get('driveCategory')
        dt = d.get('driveType')
        dt_legacy = d.get('drive_type')
        category = dc or dt or dt_legacy or ''
        if category:
            category_counter[str(category)] += 1
        else:
            missing.append(str(d.get('_id')))

        print('---')
        print(f"id: {d.get('_id')}")
        print(f"company: {d.get('company')}")
        print(f"role: {d.get('role')}")
        print(f"driveCategory: {dc}")
        print(f"driveType: {dt}")
        print(f"drive_type: {dt_legacy}")
        print(f"resolvedDriveCategory: {category or 'MISSING'}")

    print('=== SUMMARY ===')
    print(f"categoryCounts: {dict(category_counter)}")
    print(f"missingCount: {len(missing)}")
    if missing:
        print(f"missingIds: {missing}")


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--limit', type=int, default=20)
    args = parser.parse_args()
    run(limit=args.limit)
