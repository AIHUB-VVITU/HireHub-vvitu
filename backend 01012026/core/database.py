# core/database.py

from pymongo import MongoClient
from gridfs import GridFS
from core.config import MONGO_URL, DB_NAME


# -------------------------
# MONGO CLIENT
# -------------------------
client = MongoClient(
    MONGO_URL,
    serverSelectionTimeoutMS=5000,
    connectTimeoutMS=5000,
    retryWrites=True,
    tz_aware=True
)

try:
    client.admin.command("ping")
    print("[SUCCESS] MongoDB connected successfully")
except Exception as e:
    print("[WARNING] MongoDB connection failed:", str(e))
    print("[INFO] Backend will start but database features won't work until MongoDB is running")


# -------------------------
# DATABASE
# -------------------------
db = client[DB_NAME]


# -------------------------
# GRIDFS (FILE STORAGE)
# -------------------------
fs = GridFS(db)


# -------------------------
# CORE COLLECTIONS
# -------------------------
users = db.users
profiles = db.profiles
drives = db.drives
applications = db.applications
documents = db.documents
notifications = db.notifications
calendar_events = db.calendar_events
announcements = db.announcements
resources = db.resources  # NEW - Resources Hub collection
mock_tests = db.mock_tests  # Mock test collection
test_attempts = db.test_attempts  # Test attempts collection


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
