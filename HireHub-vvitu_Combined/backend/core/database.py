"""
COMPATIBILITY LAYER - Deprecated
This file exists for backward compatibility only.
All new code should import from shared.core.database
"""

# Import everything from the new location
from shared.core.database import (
    client,
    db,
    fs,
    users,
    profiles,
    drives,
    applications,
    documents,
    notifications,
    calendar_events,
    mock_tests,
    test_attempts,
    support_contacts,
    announcements,
    cdc_members,
    job_notifications,
    placement_stats,
    company_visits,
    audit_logs,
    system_settings,
    get_collection,
    get_database,
    get_client,
    get_db
)

__all__ = [
    'client', 'db', 'fs',
    'users', 'profiles', 'drives', 'applications', 'documents',
    'notifications', 'calendar_events', 'mock_tests', 'test_attempts',
    'support_contacts', 'announcements',
    'cdc_members', 'job_notifications', 'placement_stats', 'company_visits',
    'audit_logs', 'system_settings',
    'get_collection', 'get_database', 'get_client', 'get_db'
]


# -------------------------
# RESOURCE COLLECTIONS (✅ FIXED)
# -------------------------
success_stories = db.success_stories
interview_prep = db.interview_prep
templates = db.templates


# -------------------------
# PLACEMENT COLLECTIONS
# -------------------------
placement_contacts = db.placement_contacts  # Placement team members
drive_updates = db.drive_updates  # Drive-specific updates from placement team
