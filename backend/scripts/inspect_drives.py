"""
Inspect drive documents to help diagnose why normalization didn't apply.
Prints first N drives with key fields: _id, company, role, driveCategory, driveType, eligibilityCriteria.branches, eligibilityCriteria.genderEligibility, requiredDocuments

Usage:
  python inspect_drives.py --limit 20
"""

import os
import sys
import argparse

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from shared.core.database import drives  # noqa: E402


def run(limit=20):
    cursor = drives.find({}).limit(limit)
    docs = list(cursor)
    print(f"Found {len(docs)} drives (showing up to {limit})")
    for d in docs:
        _id = d.get('_id')
        company = d.get('company')
        role = d.get('role')
        dc = d.get('driveCategory')
        dt = d.get('driveType')
        crit = d.get('eligibilityCriteria') or {}
        branches = crit.get('branches')
        ge = crit.get('genderEligibility')
        rd = d.get('requiredDocuments')
        print('---')
        print(f"id: {_id}")
        print(f"company: {company}")
        print(f"role: {role}")
        print(f"driveCategory: {dc}")
        print(f"driveType: {dt}")
        print(f"branches: {branches}")
        print(f"genderEligibility: {ge}")
        print(f"requiredDocuments: {rd}")

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--limit', type=int, default=20)
    args = parser.parse_args()
    run(limit=args.limit)
