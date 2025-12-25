from fastapi import APIRouter, Depends, HTTPException
from bson import ObjectId
from datetime import datetime

from auth.auth_middleware import student_auth
from core.database import applications, drives

router = APIRouter(prefix="/applications", tags=["Applications"])


# -----------------------------------------
# INTERNAL HELPERS
# -----------------------------------------
def normalize_status(status: str) -> str:
    mapping = {
        "applied": "applied",
        "shortlisted": "shortlisted",
        "interview_scheduled": "interview",
        "interview": "interview",
        "selected": "selected",
        "rejected": "rejected",
        "withdrawn": "withdrawn"
    }
    return mapping.get(status, status)


def serialize_application(app, drive=None):
    return {
        "id": str(app["_id"]),
        "driveId": app["driveId"],

        "company": drive.get("company") if drive else "Unknown Company",
        "position": drive.get("role") if drive else "Unknown Role",
        "package": drive.get("ctc") if drive else 0,

        # ✅ standardized lowercase status
        "status": normalize_status(app.get("status", "applied")),

        # ✅ appliedAt instead of appliedDate
        "appliedAt": app.get("appliedAt"),

        "nextStep": app.get("nextStep"),
        "isSample": False
    }


# -----------------------------------------
# GET MY APPLICATIONS
# Frontend: GET /applications/me
# -----------------------------------------
@router.get("/me")
def get_my_applications(payload=Depends(student_auth)):
    email = payload["email"]
    results = []

    for app in applications.find({"email": email}):
        drive = drives.find_one({"_id": ObjectId(app["driveId"])})
        results.append(serialize_application(app, drive))

    return results


# -----------------------------------------
# APPLICATION STATS
# Frontend: GET /applications/stats
# -----------------------------------------
@router.get("/stats")
def get_application_stats(payload=Depends(student_auth)):
    email = payload["email"]
    apps = list(applications.find({"email": email}))

    return {
        "total": len(apps),
        "applied": len([a for a in apps if a["status"] == "applied"]),
        "shortlisted": len([a for a in apps if a["status"] == "shortlisted"]),
        # ✅ fixed interview status
        "interview": len([a for a in apps if a["status"] == "interview"]),
        "selected": len([a for a in apps if a["status"] == "selected"]),
        "rejected": len([a for a in apps if a["status"] == "rejected"])
    }


# -----------------------------------------
# APPLICATION DETAIL
# Frontend: GET /applications/{id}
# -----------------------------------------
@router.get("/{application_id}")
def get_application_detail(application_id: str, payload=Depends(student_auth)):
    app = applications.find_one({
        "_id": ObjectId(application_id),
        "email": payload["email"]
    })

    if not app:
        raise HTTPException(status_code=404, detail="Application not found")

    drive = drives.find_one({"_id": ObjectId(app["driveId"])})
    return serialize_application(app, drive)


# -----------------------------------------
# WITHDRAW APPLICATION
# Frontend: POST /applications/{id}/withdraw
# -----------------------------------------
@router.post("/{application_id}/withdraw")
def withdraw_application(
    application_id: str,
    data: dict,
    payload=Depends(student_auth)
):
    result = applications.update_one(
        {
            "_id": ObjectId(application_id),
            "email": payload["email"]
        },
        {
            "$set": {
                "status": "withdrawn",
                "withdrawReason": data.get("reason"),
                "withdrawnAt": datetime.utcnow()
            }
        }
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Application not found")

    return {"message": "Application withdrawn successfully"}
