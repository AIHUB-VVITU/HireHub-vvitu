# seed_drives.py
from datetime import datetime, timedelta
from shared.core.database import drives


def seed_drives():
    """
    Seed the drives collection in an idempotent way.
    - If a drive (company + role) already exists, it will NOT be duplicated.
    - New drives you add to this list will be inserted on the next run.
    """

    # Static seeding of demo drives has been disabled to ensure the system
    # relies on dynamic drive creation only. If you need to re-enable demo
    # drives for local testing, add entries here deliberately and run the
    # script with caution. For production, avoid static seeds.
    seed_data = []

    if not seed_data:
        print("[INFO] Static drive seeding is disabled. No drives will be inserted.")
        return

    # Idempotent upsert using driveCode as unique identifier
    inserted_count = 0
    updated_count = 0
    
    for drive in seed_data:
        # Use upsert with driveCode as unique identifier
        result = drives.update_one(
            {"driveCode": drive["driveCode"]},  # Find by driveCode
            {"$set": drive},  # Update/insert the entire drive
            upsert=True  # Insert if doesn't exist
        )
        
        if result.upserted_id:
            inserted_count += 1
        elif result.modified_count > 0:
            updated_count += 1
    
    if inserted_count > 0:
        print(f"✓ Seeded {inserted_count} new drives successfully!")
    if updated_count > 0:
        print(f"✓ Updated {updated_count} existing drives")
    if inserted_count == 0 and updated_count == 0:
        print("[INFO] Drives already seeded, no changes needed")
