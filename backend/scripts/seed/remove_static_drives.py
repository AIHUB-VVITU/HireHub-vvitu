"""
Remove static/demo drives inserted by earlier seeds.
Run with: python remove_static_drives.py
"""
import os
from shared.core.database import drives


def remove_static_drives():
    """Delete legacy seeded drives matching the DRIVE00* pattern.

    Returns the number of deleted documents.
    """
    pattern = {"driveCode": {"$regex": r"^DRIVE00"}}
    result = drives.delete_many(pattern)
    print(f"[CLEANUP] Removed {result.deleted_count} static drives matching '^DRIVE00'.")
    return int(result.deleted_count)


def remove_static_drives_once(flag_filename='.static_drives_removed'):
    """Run removal only once per repository by creating a local flag file.

    This is safe to call on import/startup; it will no-op after the first run.
    """
    repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
    flag_path = os.path.join(repo_root, flag_filename)

    if os.path.exists(flag_path):
        print(f"[CLEANUP] Skip removal, flag file exists: {flag_path}")
        return 0

    try:
        deleted = remove_static_drives()
        # Create the flag file so reloads don't run this again
        with open(flag_path, 'w') as f:
            f.write(f"removed={deleted}\n")
        print(f"[CLEANUP] Flag file created: {flag_path}")
        return deleted
    except Exception as e:
        print(f"[CLEANUP] Error running remove_static_drives_once: {e}")
        return 0


if __name__ == '__main__':
    remove_static_drives_once()
