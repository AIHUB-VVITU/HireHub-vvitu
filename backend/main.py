import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from auth.auth_routes import router as auth_router
from students.student_routes import router as student_router
from applications.application_routes import router as application_router
from calendar_api.calendar_routes import router as calendar_router
from announcements.announcement_routes import router as announcement_router
from notifications.notification_routes import router as notification_router
from documents.document_routes import router as document_router
from drives.drive_routes import router as drive_router
from profiles.profile_routes import router as profile_router
from auth.admin_routes import router as admin_router
from resources.resource_routes import router as resource_router
from support.support_routes import router as support_router
from mock_tests.mock_test_routes import router as mock_test_router
from seed.seed_data import seed_announcements
from seed.seed_notification import seed_notifications
from seed.seed_drives import seed_drives
from seed.seed_calendar_events import seed_calendar_events
from seed.seed_resources import seed_resources
from seed.seed_mock_tests import seed_mock_tests
from seed.seed_support import seed_support_contacts

app = FastAPI(title="Hire Hub API")

# Seed data (wrapped in try-except to handle MongoDB connection issues)
try:
    seed_announcements()
    seed_drives()
    seed_notifications()
    seed_calendar_events()
    seed_resources()
    seed_mock_tests()
    seed_support_contacts()
except Exception as e:
    print(f"[WARNING] Seed data skipped due to database connection issue: {str(e)}")
    
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(student_router)
app.include_router(application_router)
app.include_router(calendar_router)
app.include_router(announcement_router)
app.include_router(notification_router)
app.include_router(document_router)
app.include_router(drive_router)
app.include_router(profile_router)
app.include_router(admin_router)
app.include_router(resource_router)
app.include_router(support_router)
app.include_router(mock_test_router)


@app.get("/")
def root():
    return {"status": "Hire Hub backend running"}
