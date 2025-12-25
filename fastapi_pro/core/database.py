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
    print("✅ MongoDB connected successfully")
except Exception as e:
    print("❌ MongoDB connection failed:", e)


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


# -------------------------
# RESOURCE COLLECTIONS (✅ FIXED)
# -------------------------
success_stories = db.success_stories
interview_prep = db.interview_prep
templates = db.templates
