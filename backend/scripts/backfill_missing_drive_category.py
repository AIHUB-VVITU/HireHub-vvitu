"""
Backfill missing drive category values for legacy drives.

Usage:
  python backfill_missing_drive_category.py
  python backfill_missing_drive_category.py --dry-run
"""

import os
import sys
import argparse

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from shared.core.database import drives  # noqa: E402

DEFAULT_CATEGORY = "On-Campus"


def run(dry_run=False):
    query = {
        "$or": [
            {"driveCategory": {"$in": [None, "", "-"]}},
            {"driveType": {"$in": [None, "", "-"]}},
            {"drive_type": {"$in": [None, "", "-"]}},
        ]
    }

    docs = list(drives.find(query, {"company": 1, "role": 1, "driveCategory": 1, "driveType": 1, "drive_type": 1}))
    print(f"Found {len(docs)} candidate drives")

    modified = 0
    for doc in docs:
        existing_category = doc.get("driveCategory") or doc.get("driveType") or doc.get("drive_type")
        if existing_category and str(existing_category).strip() not in {"", "-"}:
            continue

        if dry_run:
            print(f"[DRY-RUN] Would set {doc.get('_id')} ({doc.get('company')}) to {DEFAULT_CATEGORY}")
            continue

        result = drives.update_one(
            {"_id": doc["_id"]},
            {
                "$set": {
                    "driveCategory": DEFAULT_CATEGORY,
                    "driveType": DEFAULT_CATEGORY,
                }
            }
        )
        if result.modified_count > 0:
            modified += 1
            print(f"Updated {doc.get('_id')} ({doc.get('company')}) -> {DEFAULT_CATEGORY}")

    print(f"Modified drives: {modified}")


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--dry-run', action='store_true')
    args = parser.parse_args()
    run(dry_run=args.dry_run)
