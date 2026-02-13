"""
CDC Notifications Routes
Full CRUD + status management for job notifications / placement drives.
Consumed by the frontend's jobNotificationService.js
"""

from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime

from auth.auth_middleware import admin_auth
from core.database import db

router = APIRouter(tags=["CDC Notifications"])

# Collections
cdc_notifications = db.cdc_notifications
cdc_applicants = db.cdc_applicants


def serialize_notification(n):
    """Convert MongoDB document to JSON-safe dict"""
    return {
        "id": str(n["_id"]),
        "jobRole": n.get("jobRole", ""),
        "company": n.get("company", ""),
        "location": n.get("location", ""),
        "salaryRange": n.get("salaryRange", ""),
        "applicationDeadline": n.get("applicationDeadline"),
        "status": n.get("status", "Active"),
        "applicants": n.get("applicantCount", 0),
        "cdcMember": n.get("cdcMember", ""),
        "description": n.get("description", ""),
        "eligibility": n.get("eligibility", {}),
        "createdAt": n.get("createdAt"),
        "updatedAt": n.get("updatedAt"),
    }


# ----------------------------------
# GET ALL NOTIFICATIONS
# ----------------------------------
@router.get("/notifications")
def get_all_notifications(status: str = None, search: str = None):
    """Get all CDC job notifications with optional filters"""
    query = {}
    if status:
        query["status"] = status
    if search:
        query["$or"] = [
            {"jobRole": {"$regex": search, "$options": "i"}},
            {"company": {"$regex": search, "$options": "i"}},
            {"location": {"$regex": search, "$options": "i"}},
        ]

    results = cdc_notifications.find(query).sort("createdAt", -1)
    return [serialize_notification(n) for n in results]


# ----------------------------------
# GET SINGLE NOTIFICATION
# ----------------------------------
@router.get("/notifications/{notification_id}")
def get_notification_by_id(notification_id: str):
    """Get a single notification by ID"""
    try:
        n = cdc_notifications.find_one({"_id": ObjectId(notification_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid notification ID")

    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")

    return serialize_notification(n)


# ----------------------------------
# CREATE NOTIFICATION
# ----------------------------------
@router.post("/notifications")
def create_notification(data: dict):
    """Create a new job notification"""
    notification = {
        "jobRole": data.get("jobRole", ""),
        "company": data.get("company", ""),
        "location": data.get("location", ""),
        "salaryRange": data.get("salaryRange", ""),
        "applicationDeadline": data.get("applicationDeadline"),
        "status": data.get("status", "Active"),
        "description": data.get("description", ""),
        "eligibility": data.get("eligibility", {}),
        "cdcMember": data.get("cdcMember", ""),
        "applicantCount": 0,
        "updates": [],
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow(),
    }

    result = cdc_notifications.insert_one(notification)
    notification["_id"] = result.inserted_id
    return serialize_notification(notification)


# ----------------------------------
# UPDATE NOTIFICATION
# ----------------------------------
@router.put("/notifications/{notification_id}")
def update_notification(notification_id: str, data: dict):
    """Update an existing notification"""
    try:
        oid = ObjectId(notification_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid notification ID")

    update_fields = {}
    for field in ["jobRole", "company", "location", "salaryRange",
                   "applicationDeadline", "status", "description",
                   "eligibility", "cdcMember"]:
        if field in data:
            update_fields[field] = data[field]

    update_fields["updatedAt"] = datetime.utcnow()

    result = cdc_notifications.update_one(
        {"_id": oid},
        {"$set": update_fields}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")

    return {"message": "Notification updated successfully"}


# ----------------------------------
# DELETE NOTIFICATION
# ----------------------------------
@router.delete("/notifications/{notification_id}")
def delete_notification(notification_id: str):
    """Delete a notification"""
    try:
        oid = ObjectId(notification_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid notification ID")

    result = cdc_notifications.delete_one({"_id": oid})

    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")

    return {"message": "Notification deleted successfully"}


# ----------------------------------
# CHANGE NOTIFICATION STATUS
# ----------------------------------
@router.patch("/notifications/{notification_id}/status")
def change_notification_status(notification_id: str, data: dict):
    """Change notification status (Active/Closed)"""
    try:
        oid = ObjectId(notification_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid notification ID")

    new_status = data.get("status")
    if new_status not in ("Active", "Closed", "Draft"):
        raise HTTPException(status_code=400, detail="Invalid status value")

    cdc_notifications.update_one(
        {"_id": oid},
        {"$set": {"status": new_status, "updatedAt": datetime.utcnow()}}
    )

    return {"message": f"Status changed to {new_status}"}


# ----------------------------------
# NOTIFICATION UPDATES (ANNOUNCEMENTS)
# ----------------------------------
@router.post("/notifications/{notification_id}/updates")
def add_notification_update(notification_id: str, data: dict):
    """Add an update/announcement to a notification"""
    try:
        oid = ObjectId(notification_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid notification ID")

    update_entry = {
        "title": data.get("title", ""),
        "description": data.get("description", ""),
        "type": data.get("type", "info"),
        "timestamp": datetime.utcnow(),
    }

    cdc_notifications.update_one(
        {"_id": oid},
        {"$push": {"updates": update_entry}, "$set": {"updatedAt": datetime.utcnow()}}
    )

    return {"message": "Update added successfully"}


@router.get("/notifications/{notification_id}/updates")
def get_notification_updates(notification_id: str):
    """Get all updates for a notification"""
    try:
        n = cdc_notifications.find_one({"_id": ObjectId(notification_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid notification ID")

    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")

    return n.get("updates", [])


# ----------------------------------
# SEND NOTIFICATION TO STUDENTS
# ----------------------------------
@router.post("/notifications/{notification_id}/send")
def send_notification_to_students(notification_id: str, data: dict):
    """Send notification to students (placeholder)"""
    return {"message": "Notification sent to students", "notificationId": notification_id}


# ----------------------------------
# APPLICANT MANAGEMENT
# ----------------------------------
@router.get("/notifications/{notification_id}/applicants")
def get_notification_applicants(notification_id: str, status: str = None, search: str = None):
    """Get applicants for a notification"""
    query = {"notificationId": notification_id}
    if status:
        query["status"] = status

    applicants = cdc_applicants.find(query)
    result = []
    for a in applicants:
        result.append({
            "id": str(a["_id"]),
            "studentName": a.get("studentName", ""),
            "rollNo": a.get("rollNo", ""),
            "email": a.get("email", ""),
            "status": a.get("status", "applied"),
            "appliedAt": a.get("appliedAt"),
        })
    return result


@router.patch("/notifications/{notification_id}/applicants/{applicant_id}")
def update_applicant_status(notification_id: str, applicant_id: str, data: dict):
    """Update an applicant's status"""
    try:
        oid = ObjectId(applicant_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid applicant ID")

    update_fields = {}
    if "status" in data:
        update_fields["status"] = data["status"]
    if "remarks" in data:
        update_fields["remarks"] = data["remarks"]

    cdc_applicants.update_one({"_id": oid}, {"$set": update_fields})
    return {"message": "Applicant status updated"}


@router.post("/notifications/{notification_id}/applicants/bulk-update")
def bulk_update_applicants(notification_id: str, data: dict):
    """Bulk update applicant statuses"""
    applicant_ids = data.get("applicantIds", [])
    new_status = data.get("status", "")

    if not applicant_ids or not new_status:
        raise HTTPException(status_code=400, detail="applicantIds and status are required")

    oids = [ObjectId(aid) for aid in applicant_ids]
    cdc_applicants.update_many(
        {"_id": {"$in": oids}},
        {"$set": {"status": new_status}}
    )

    return {"message": f"Updated {len(applicant_ids)} applicants to {new_status}"}
