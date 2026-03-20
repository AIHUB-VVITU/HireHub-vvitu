"""
Complete Database Analysis Script
Analyzes MongoDB and generates comprehensive report on:
1. All collections and their document counts
2. Data structure and fields in each collection
3. Sample data from each collection
4. Missing/null fields
5. Data relationships
6. Potential data issues
"""

import os
import sys
import io
from pymongo import MongoClient
from datetime import datetime
import json

# Fix Windows encoding issues
if sys.platform == 'win32':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from shared.core.config import settings

def connect_database():
    """Connect to MongoDB"""
    try:
        client = MongoClient(settings.MONGO_URL)
        db = client[settings.DB_NAME]
        return client, db
    except Exception as e:
        print(f"❌ Failed to connect to database: {e}")
        return None, None

def get_collection_stats(db, collection_name):
    """Get statistics for a collection"""
    collection = db[collection_name]
    doc_count = collection.count_documents({})
    return {
        'name': collection_name,
        'count': doc_count,
        'collection': collection
    }

def analyze_collection(db, collection_name):
    """Analyze a single collection"""
    collection = db[collection_name]
    doc_count = collection.count_documents({})

    if doc_count == 0:
        return {
            'name': collection_name,
            'count': 0,
            'status': 'EMPTY',
            'fields': [],
            'samples': []
        }

    # Get sample documents
    samples = list(collection.find().limit(3))

    # Analyze field structure
    all_fields = set()
    field_types = {}
    null_counts = {}

    for doc in collection.find().limit(100):
        for field, value in doc.items():
            all_fields.add(field)

            if field not in field_types:
                field_types[field] = []
                null_counts[field] = 0

            if value is None:
                null_counts[field] += 1
            else:
                field_types[field].append(type(value).__name__)

    # Summarize field types
    field_summary = {}
    for field in all_fields:
        types = list(set(field_types.get(field, [])))
        null_pct = (null_counts.get(field, 0) / doc_count * 100) if doc_count > 0 else 0
        field_summary[field] = {
            'types': types,
            'null_count': null_counts.get(field, 0),
            'null_percentage': round(null_pct, 2)
        }

    return {
        'name': collection_name,
        'count': doc_count,
        'status': 'OK',
        'fields': field_summary,
        'samples': [str(s) for s in samples]
    }

def generate_report(db):
    """Generate complete database analysis report"""
    print("\n" + "="*80)
    print("🔍 HIREHUB DATABASE ANALYSIS REPORT")
    print("="*80)
    print(f"Database: {settings.DB_NAME}")
    print(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print("="*80 + "\n")

    # Get all collections
    collections = db.list_collection_names()
    print(f"📊 Total Collections: {len(collections)}\n")

    all_stats = {}
    total_documents = 0

    # Summary table
    print("COLLECTION SUMMARY:")
    print("-" * 80)
    print(f"{'Collection Name':<35} {'Document Count':<20} {'Status':<25}")
    print("-" * 80)

    for collection_name in sorted(collections):
        stats = get_collection_stats(db, collection_name)
        total_documents += stats['count']
        all_stats[collection_name] = stats

        status = "🟢 OK" if stats['count'] > 0 else "🔴 EMPTY"
        print(f"{collection_name:<35} {stats['count']:<20} {status:<25}")

    print("-" * 80)
    print(f"{'TOTAL':<35} {total_documents:<20}\n")

    # Detailed analysis for each collection
    print("\n" + "="*80)
    print("DETAILED COLLECTION ANALYSIS")
    print("="*80 + "\n")

    for collection_name in sorted(collections):
        analysis = analyze_collection(db, collection_name)

        print(f"\n📦 Collection: {collection_name}")
        print("-" * 80)
        print(f"Total Documents: {analysis['count']}")
        print(f"Status: {analysis['status']}")

        if analysis['count'] == 0:
            print("⚠️  This collection is empty!")
            continue

        # Fields analysis
        print(f"\nFields ({len(analysis['fields'])} total):")
        print("  Field Name                    | Types              | Null Count | Null %")
        print("  " + "-" * 76)

        for field, info in sorted(analysis['fields'].items()):
            types_str = ", ".join(info['types']) if info['types'] else "None"
            null_str = f"{info['null_count']}"
            null_pct_str = f"{info['null_percentage']:.1f}%"
            print(f"  {field:<29} | {types_str:<18} | {null_str:<10} | {null_pct_str:<6}")

        # Sample documents (shortened)
        print(f"\nSample Document(s):")
        for i, sample in enumerate(analysis['samples'], 1):
            # Truncate long sample
            sample_short = sample[:200] + "..." if len(sample) > 200 else sample
            print(f"  Sample {i}: {sample_short}")

    # Data integrity checks
    print("\n" + "="*80)
    print("DATA INTEGRITY CHECKS")
    print("="*80 + "\n")

    checks_results = []

    # Check 1: Users collection
    if 'users' in collections:
        users = db['users']
        user_count = users.count_documents({})

        # Count by role
        roles = {}
        for user in users.find({}, {'role': 1}):
            role = user.get('role', 'unknown')
            roles[role] = roles.get(role, 0) + 1

        print(f"👥 Users Collection ({user_count} total):")
        for role, count in sorted(roles.items()):
            print(f"   - {role}: {count} users")

        # Check for emails
        null_emails = users.count_documents({'email': {'$in': [None, '']}})
        if null_emails > 0:
            print(f"   ⚠️  {null_emails} users with missing/empty email")
        checks_results.append(('Users', 'OK' if user_count > 0 else 'EMPTY'))

    # Check 2: Profiles collection
    if 'profiles' in collections:
        profiles = db['profiles']
        profile_count = profiles.count_documents({})

        # Check placement status
        placement_stats = {}
        for profile in profiles.find({}, {'placementStatus': 1}):
            status = profile.get('placementStatus', 'unknown')
            placement_stats[status] = placement_stats.get(status, 0) + 1

        print(f"\n📋 Profiles Collection ({profile_count} total):")
        for status, count in sorted(placement_stats.items()):
            print(f"   - {status}: {count} profiles")

        checks_results.append(('Profiles/Students', 'OK' if profile_count > 0 else 'EMPTY'))

    # Check 3: Notifications/Drives
    if 'notifications' in collections:
        notifications = db['notifications']
        notif_count = notifications.count_documents({})

        status_stats = {}
        for notif in notifications.find({}, {'status': 1}):
            status = notif.get('status', 'unknown')
            status_stats[status] = status_stats.get(status, 0) + 1

        print(f"\n🎯 Notifications (Drives) Collection ({notif_count} total):")
        for status, count in sorted(status_stats.items()):
            print(f"   - {status}: {count} drives")

        checks_results.append(('Notifications/Drives', 'OK' if notif_count > 0 else 'EMPTY'))

    # Check 4: Applications
    if 'applications' in collections:
        applications = db['applications']
        app_count = applications.count_documents({})

        app_stats = {}
        for app in applications.find({}, {'status': 1}):
            status = app.get('status', 'unknown')
            app_stats[status] = app_stats.get(status, 0) + 1

        print(f"\n📝 Applications Collection ({app_count} total):")
        for status, count in sorted(app_stats.items()):
            print(f"   - {status}: {count} applications")

        checks_results.append(('Applications', 'OK' if app_count > 0 else 'EMPTY'))

    # Check 5: Calendar Events
    if 'calendar_events' in collections:
        calendar = db['calendar_events']
        cal_count = calendar.count_documents({})

        print(f"\n📅 Calendar Events Collection ({cal_count} total):")
        if cal_count == 0:
            print("   ⚠️  No calendar events found")
        else:
            print(f"   ✅ {cal_count} calendar events")

        checks_results.append(('Calendar Events', 'OK' if cal_count > 0 else 'EMPTY'))

    # Check 6: Support tickets
    if 'support_tickets' in collections:
        support = db['support_tickets']
        support_count = support.count_documents({})

        print(f"\n🆘 Support Tickets Collection ({support_count} total):")
        if support_count == 0:
            print("   ⚠️  No support tickets found")
        else:
            print(f"   ✅ {support_count} support tickets")

        checks_results.append(('Support Tickets', 'OK' if support_count > 0 else 'EMPTY'))

    # Data Relationship Checks
    print("\n\n🔗 DATA RELATIONSHIP CHECKS:")
    print("-" * 80)

    if 'users' in collections and 'profiles' in collections:
        users_emails = set(db['users'].distinct('email'))
        profiles_emails = set(db['profiles'].distinct('email'))

        orphaned_profiles = profiles_emails - users_emails
        orphaned_users = users_emails - profiles_emails
        matched = users_emails & profiles_emails

        print(f"\nUsers ↔ Profiles:")
        print(f"  ✅ Matched: {len(matched)} users have profiles")
        if orphaned_profiles:
            print(f"  ⚠️  Orphaned Profiles: {len(orphaned_profiles)} profiles without users")
        if orphaned_users:
            print(f"  ⚠️  Orphaned Users: {len(orphaned_users)} users without profiles")

    if 'applications' in collections and 'profiles' in collections:
        app_emails = set(db['applications'].distinct('email'))
        profile_emails = set(db['profiles'].distinct('email'))

        orphaned_apps = app_emails - profile_emails
        matched = app_emails & profile_emails

        print(f"\nApplications ↔ Profiles:")
        print(f"  ✅ Matched: {len(matched)} applications have student profiles")
        if orphaned_apps:
            print(f"  ⚠️  Orphaned Applications: {len(orphaned_apps)} applications without profiles")

    if 'notifications' in collections and 'applications' in collections:
        notif_ids = set(db['notifications'].distinct('_id'))
        app_notif_ids = set(db['applications'].distinct('notificationId'))

        matched = notif_ids & app_notif_ids
        unused_notifs = notif_ids - app_notif_ids

        print(f"\nNotifications ↔ Applications:")
        print(f"  ✅ Matched: {len(matched)} drives have applications")
        print(f"  ℹ️  Unused Drives: {len(unused_notifs)} drives with no applications")

    # Data Quality Summary
    print("\n\n" + "="*80)
    print("DATA QUALITY SUMMARY")
    print("="*80 + "\n")

    summary = {
        'total_collections': len(collections),
        'total_documents': total_documents,
        'empty_collections': sum(1 for c in collections if db[c].count_documents({}) == 0),
        'checks': checks_results
    }

    print(f"✅ Total Collections: {summary['total_collections']}")
    print(f"✅ Total Documents: {summary['total_documents']}")
    print(f"⚠️  Empty Collections: {summary['empty_collections']}")

    if summary['empty_collections'] == 0:
        print("\n🟢 All collections have data!")
    else:
        print(f"\n🔴 {summary['empty_collections']} collections are empty!")

    print("\n" + "="*80)
    print("END OF REPORT")
    print("="*80 + "\n")

def main():
    """Main execution"""
    print("🚀 Starting Database Analysis...")

    client, db = connect_database()

    if db is None:
        print("Error: Failed to connect to database!")
        return

    try:
        generate_report(db)
    except Exception as e:
        print(f"❌ Error during analysis: {e}")
        import traceback
        traceback.print_exc()
    finally:
        client.close()
        print("✅ Database analysis complete!")

if __name__ == "__main__":
    main()
