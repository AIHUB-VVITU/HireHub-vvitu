"""
Create database indexes for optimized synchronization
Run this after migration to ensure optimal performance
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from shared.core.database import db, drives, applications
from pymongo import ASCENDING, DESCENDING, TEXT


def create_indexes():
    """Create indexes for drives and applications collections"""
    
    print("=" * 60)
    print("📊 CREATING DATABASE INDEXES")
    print("=" * 60)
    print()
    
    # Drives collection indexes
    print("🔍 Creating indexes for 'drives' collection...")
    print("-" * 60)
    
    # 1. Status index (for filtering active/closed drives)
    try:
        drives.create_index([("status", ASCENDING)], name="idx_status")
        print("   ✅ Created index: idx_status")
    except Exception as e:
        print(f"   ⚠️  idx_status: {e}")
    
    # 2. Deadline index (for upcoming deadlines)
    try:
        drives.create_index([("deadline", ASCENDING)], name="idx_deadline")
        print("   ✅ Created index: idx_deadline")
    except Exception as e:
        print(f"   ⚠️  idx_deadline: {e}")
    
    # 3. CreatedAt index (for recent drives)
    try:
        drives.create_index([("createdAt", DESCENDING)], name="idx_createdAt")
        print("   ✅ Created index: idx_createdAt")
    except Exception as e:
        print(f"   ⚠️  idx_createdAt: {e}")
    
    # 4. Company name index (for search)
    try:
        drives.create_index([("company", ASCENDING)], name="idx_company")
        print("   ✅ Created index: idx_company")
    except Exception as e:
        print(f"   ⚠️  idx_company: {e}")
    
    # 5. Drive code unique index
    try:
        drives.create_index([("driveCode", ASCENDING)], unique=True, name="idx_driveCode_unique")
        print("   ✅ Created index: idx_driveCode_unique")
    except Exception as e:
        print(f"   ⚠️  idx_driveCode_unique: {e}")
    
    # 6. CreatedBy index (for CDC member filtering)
    try:
        drives.create_index([("createdBy", ASCENDING)], name="idx_createdBy")
        print("   ✅ Created index: idx_createdBy")
    except Exception as e:
        print(f"   ⚠️  idx_createdBy: {e}")
    
    # 7. Compound index for active drives with upcoming deadlines
    try:
        drives.create_index([
            ("status", ASCENDING),
            ("deadline", ASCENDING)
        ], name="idx_status_deadline")
        print("   ✅ Created index: idx_status_deadline")
    except Exception as e:
        print(f"   ⚠️  idx_status_deadline: {e}")
    
    # 8. Text index for full-text search
    try:
        drives.create_index([
            ("company", TEXT),
            ("role", TEXT),
            ("description", TEXT)
        ], name="idx_text_search")
        print("   ✅ Created index: idx_text_search")
    except Exception as e:
        print(f"   ⚠️  idx_text_search: {e}")
    
    print()
    
    # Applications collection indexes
    print("🔍 Creating indexes for 'applications' collection...")
    print("-" * 60)
    
    # 1. DriveId index (for finding applicants of a drive)
    try:
        applications.create_index([("driveId", ASCENDING)], name="idx_driveId")
        print("   ✅ Created index: idx_driveId")
    except Exception as e:
        print(f"   ⚠️  idx_driveId: {e}")
    
    # 2. Student email index (for finding student's applications)
    try:
        applications.create_index([("email", ASCENDING)], name="idx_email")
        print("   ✅ Created index: idx_email")
    except Exception as e:
        print(f"   ⚠️  idx_email: {e}")
    
    # 3. Status index (for filtering by application status)
    try:
        applications.create_index([("status", ASCENDING)], name="idx_app_status")
        print("   ✅ Created index: idx_app_status")
    except Exception as e:
        print(f"   ⚠️  idx_app_status: {e}")
    
    # 4. Applied date index (for recent applications)
    try:
        applications.create_index([("appliedDate", DESCENDING)], name="idx_appliedDate")
        print("   ✅ Created index: idx_appliedDate")
    except Exception as e:
        print(f"   ⚠️  idx_appliedDate: {e}")
    
    # 5. Compound index for drive + status
    try:
        applications.create_index([
            ("driveId", ASCENDING),
            ("status", ASCENDING)
        ], name="idx_driveId_status")
        print("   ✅ Created index: idx_driveId_status")
    except Exception as e:
        print(f"   ⚠️  idx_driveId_status: {e}")
    
    print()
    print("=" * 60)
    print("✅ INDEX CREATION COMPLETE")
    print("=" * 60)
    print()
    
    # List all indexes
    print("📋 Current Indexes:")
    print("-" * 60)
    print("\n🗂️ drives collection:")
    for idx in drives.list_indexes():
        print(f"   - {idx['name']}: {idx.get('key', {})}")
    
    print("\n🗂️ applications collection:")
    for idx in applications.list_indexes():
        print(f"   - {idx['name']}: {idx.get('key', {})}")
    
    print()


if __name__ == "__main__":
    try:
        create_indexes()
    except Exception as e:
        print(f"\n❌ Index creation failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
