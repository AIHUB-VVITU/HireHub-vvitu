from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime

from core.database import drives, applications, announcements
from auth.auth_middleware import student_auth

router = APIRouter(prefix="/drives", tags=["Drives"])


# ----------------------------------
# HELPER: SERIALIZE DRIVE
# ----------------------------------
def serialize_drive(drive):
    return {
        "id": str(drive["_id"]),
        "driveCode": drive.get("driveCode"),
        "company": drive.get("company"),
        "role": drive.get("role"),
        "ctc": drive.get("ctc"),
        "ctcBreakdown": drive.get("ctcBreakdown"),
        "location": drive.get("location"),
        "deadline": drive.get("deadline"),
        "postedDate": drive.get("postedDate"),
        "description": drive.get("description"),
        "selectionProcess": drive.get("selectionProcess", []),
        "requiredDocuments": drive.get("requiredDocuments", []),
        "eligibilityCriteria": drive.get("eligibilityCriteria", {}),
        "isExpired": drive.get("isExpired", False)
    }


# ----------------------------------
# GET ALL DRIVES
# ----------------------------------
@router.get("")
def get_all_drives(user=Depends(student_auth)):
    return [serialize_drive(d) for d in drives.find({})]


# ----------------------------------
# GET ACTIVE DRIVES
# ----------------------------------
@router.get("/active")
def get_active_drives(user=Depends(student_auth)):
    return [serialize_drive(d) for d in drives.find({"isExpired": False})]


# ----------------------------------
# GET DRIVE BY ID OR CODE
# ----------------------------------
@router.get("/{drive_id}")
def get_drive_by_id(drive_id: str, user=Depends(student_auth)):
    drive = None

    if ObjectId.is_valid(drive_id):
        drive = drives.find_one({"_id": ObjectId(drive_id)})

    if not drive:
        drive = drives.find_one({"driveCode": drive_id})

    if not drive:
        return {
            "exists": False,
            "message": "Drive archived or removed"
        }

    return serialize_drive(drive)


# ----------------------------------
# APPLY TO DRIVE
# ----------------------------------
@router.post("/{drive_id}/apply")
def apply_to_drive(drive_id: str, data: dict, user=Depends(student_auth)):
    email = user["email"]

    drive = None
    if ObjectId.is_valid(drive_id):
        drive = drives.find_one({"_id": ObjectId(drive_id)})

    if not drive:
        drive = drives.find_one({"driveCode": drive_id})

    if not drive:
        raise HTTPException(status_code=404, detail="Drive not found")

    drive_db_id = str(drive["_id"])
    drive_code = drive.get("driveCode")

    # Prevent duplicate application
    if applications.find_one({"email": email, "driveId": drive_db_id}):
        raise HTTPException(status_code=400, detail="Already applied")

    # Save application
    applications.insert_one({
        "email": email,
        "driveId": drive_db_id,
        "driveCode": drive_code,
        "status": "applied",
        "appliedDate": datetime.utcnow().isoformat()
    })

    # ✅ DISABLE RELATED ANNOUNCEMENTS FOR THIS STUDENT
    announcements.update_many(
        {"relatedDrive": drive_code},
        {"$addToSet": {"disabledFor": email}}
    )

    return {"message": "Application submitted successfully"}
