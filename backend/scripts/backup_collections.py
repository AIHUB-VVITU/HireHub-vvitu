"""
Backup script for job_notifications and drives collections
Run this before migration to ensure data safety
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from shared.core.database import db
from datetime import datetime
import json
from pathlib import Path


def backup_collections():
    """Backup job_notifications and drives before migration"""
    
    # Create backups directory
    backup_dir = Path(__file__).parent / "backups"
    backup_dir.mkdir(exist_ok=True)
    
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    
    print("=" * 60)
    print("📦 BACKUP SCRIPT - HIREHUB DATABASE")
    print("=" * 60)
    print(f"Timestamp: {timestamp}")
    print(f"Backup Directory: {backup_dir}")
    print()
    
    # Backup job_notifications
    print("📋 Backing up job_notifications collection...")
    job_notifications = list(db.job_notifications.find())
    backup_file_1 = backup_dir / f"job_notifications_{timestamp}.json"
    
    with open(backup_file_1, "w", encoding="utf-8") as f:
        json.dump(job_notifications, f, default=str, indent=2, ensure_ascii=False)
    
    print(f"   ✅ Backed up {len(job_notifications)} job notifications")
    print(f"   📁 File: {backup_file_1.name}")
    print()
    
    # Backup drives
    print("📋 Backing up drives collection...")
    drives = list(db.drives.find())
    backup_file_2 = backup_dir / f"drives_{timestamp}.json"
    
    with open(backup_file_2, "w", encoding="utf-8") as f:
        json.dump(drives, f, default=str, indent=2, ensure_ascii=False)
    
    print(f"   ✅ Backed up {len(drives)} drives")
    print(f"   📁 File: {backup_file_2.name}")
    print()
    
    # Backup applications
    print("📋 Backing up applications collection...")
    applications = list(db.applications.find())
    backup_file_3 = backup_dir / f"applications_{timestamp}.json"
    
    with open(backup_file_3, "w", encoding="utf-8") as f:
        json.dump(applications, f, default=str, indent=2, ensure_ascii=False)
    
    print(f"   ✅ Backed up {len(applications)} applications")
    print(f"   📁 File: {backup_file_3.name}")
    print()
    
    print("=" * 60)
    print("✅ BACKUP COMPLETE")
    print("=" * 60)
    print(f"📁 All backups saved to: {backup_dir}")
    print()
    
    return timestamp


if __name__ == "__main__":
    try:
        backup_collections()
    except Exception as e:
        print(f"❌ Backup failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
