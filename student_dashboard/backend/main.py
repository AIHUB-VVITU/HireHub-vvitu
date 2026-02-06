import os
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from auth.auth_routes import router as auth_router
from applications.application_routes import router as application_router
from calendar_api.calendar_routes import router as calendar_router
from notifications.notification_routes import router as notification_router
from analytics.analytics_routes import router as analytics_router
from documents.document_routes import router as document_router
from drives.drive_routes import router as drive_router
from profiles.profile_routes import router as profile_router
from auth.admin_routes import router as admin_router
from support.support_routes import router as support_router
from analytics.analytics_routes import router as analytics_router
from scripts.seed.seed_drives import seed_drives
from scripts.seed.seed_calendar_events import seed_calendar_events
from scripts.seed.seed_support import seed_support_contacts
from scripts.seed.seed_profiles import seed_student_profiles
from scripts.seed.seed_drive_updates import seed_drive_updates
from scripts.seed.seed_applications import seed_sample_applications

# ============================================
# RATE LIMITING SETUP
# ============================================
# WHY RATE LIMITING?
# 1. PREVENTS ABUSE: Stops brute force attacks on login endpoints
# 2. PROTECTS RESOURCES: Prevents single user from overloading the server
# 3. ENSURES FAIRNESS: All users get equal access to API resources
# 4. PREVENTS DDOS: Mitigates distributed denial of service attacks
# 5. COST CONTROL: Reduces excessive database queries and server load

limiter = Limiter(key_func=get_remote_address)

app = FastAPI(title="Hire Hub API")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Seed data (wrapped in try-except to handle MongoDB connection issues)
try:
    # ❌ DISABLED - Problematic Seeds (Commented out to prevent issues)
    # seed_announcements()       # Issue: Creates fake demo announcements with no user association
    # seed_notifications()       # CRITICAL: Line 7 has notifications.delete_many({}) - DELETES ALL real user notifications on every restart!
    # seed_calendar_events()     # Issue: Uses hardcoded fake emails (rajak@gmail.com, ramkrishna@gmail.com) that may not exist
    
    # ✅ ESSENTIAL - Core placement drive features
    seed_drives()                # Creates 4 drives: Infosys, TCS, Google, Amazon with driveCode
    seed_student_profiles()      # Creates 10 students with real data (fixes N/A issue in Eligible Students)
    seed_sample_applications()   # Creates 6 applications (enables "hasApplied" status with green checkmarks)
    seed_drive_updates()         # Creates 8 placement team updates (populates Drive Updates Feed)
    
    # ✅ USEFUL - Supporting features
    seed_support_contacts()      # Creates placement team contact directory (Dr. Rajesh Kumar, coordinators)
    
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
app.include_router(application_router)
app.include_router(calendar_router)
app.include_router(notification_router)
app.include_router(analytics_router)
app.include_router(document_router)
app.include_router(drive_router)
app.include_router(profile_router)
app.include_router(admin_router)
app.include_router(support_router)
app.include_router(analytics_router)


@app.get("/")
def root():
    return {"status": "Hire Hub backend running"}


if __name__ == "__main__":
    import sys
    
    # Check if seed command is passed
    if len(sys.argv) > 1 and sys.argv[1] == "seed":
        from scripts.seed.seed_drives import seed_drives
        print("🌱 Seeding drives...")
        seed_drives()
        print("✅ Done!")
    else:
        # Run normal FastAPI app
        import uvicorn
        uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
