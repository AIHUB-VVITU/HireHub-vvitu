import os
import shutil
from typing import Optional
from fastapi import (
    APIRouter,
    Depends,
    UploadFile,
    File,
    Form,
    HTTPException
)
from fastapi.security import OAuth2PasswordBearer
from fastapi.responses import FileResponse
from bson import ObjectId
from datetime import datetime

from auth.auth_middleware import student_auth
from shared.middleware.auth import require_cdc_member
from shared.core.database import documents

router = APIRouter(prefix="/documents", tags=["Documents"])

# -------------------------------------------------
# STORAGE CONFIG
# -------------------------------------------------
UPLOAD_DIR = "uploads/documents"
os.makedirs(UPLOAD_DIR, exist_ok=True)


# -------------------------------------------------
# HELPERS
# -------------------------------------------------
def normalize_status(status: str) -> str:
    return status or "Uploaded"


def _require_roll(user: dict) -> str:
    roll = user.get("rollNumber")
    if roll:
        return roll
    from shared.core.database import profiles
    profile = profiles.find_one({"email": user.get("email")}) or {}
    roll = profile.get("rollNumber") or profile.get("rollNo") or profile.get("rollno")
    if not roll:
        raise HTTPException(
            400,
            "Roll number missing on profile. Complete onboarding / profile before managing documents.",
        )
    return roll


def serialize_document(doc):
    return {
        "id": str(doc["_id"]),
        "name": doc.get("fileName"),
        "documentType": doc.get("documentType"),
        "type": doc.get("contentType"),
        "size": doc.get("size", 0),
        "verificationStatus": normalize_status(doc.get("verificationStatus")),
        "uploadedAt": doc.get("uploadedAt"),
        "driveId": doc.get("driveId"),  # ✅ NEW: Track which drive this is for
        "applicationId": doc.get("applicationId"),  # ✅ NEW: Track application association
        # ✅ WORKING download URL
        "url": f"/documents/{str(doc['_id'])}/download"
    }


# -------------------------------------------------
# GET MY DOCUMENTS
# GET /documents
# -------------------------------------------------
@router.get("")
def get_documents(
    driveId: Optional[str] = None,  # ✅ NEW: Optional filter by drive
    user=Depends(student_auth)
):
    roll = _require_roll(user)

    query = {"rollNumber": roll}
    
    # ✅ NEW: Filter by driveId if provided
    if driveId:
        query["driveId"] = driveId

    docs = documents.find(query)
    return [serialize_document(d) for d in docs]


# -------------------------------------------------
# GET DOCUMENTS FOR SPECIFIC DRIVE
# GET /documents/for-drive/{driveId}
# -------------------------------------------------
@router.get("/for-drive/{driveId}")
def get_documents_for_drive(
    driveId: str,
    user=Depends(student_auth)
):
    """Get all documents uploaded for a specific drive"""
    roll = _require_roll(user)

    docs = documents.find({
        "rollNumber": roll,
        "driveId": driveId
    })
    return [serialize_document(d) for d in docs]


# -------------------------------------------------
# UPLOAD DOCUMENT
# POST /documents
# -------------------------------------------------
@router.post("")
def upload_document(
    documentType: str = Form(...),
    file: UploadFile = File(...),
    driveId: Optional[str] = Form(None),  # ✅ NEW: Optional drive association
    user=Depends(student_auth)
):
    roll = _require_roll(user)

    if not file.filename:
        raise HTTPException(400, "No file selected")

    # ✅ UNIQUE FILE NAME
    stored_filename = f"{roll}_{int(datetime.utcnow().timestamp())}_{file.filename}"
    file_path = os.path.join(UPLOAD_DIR, stored_filename)

    # ✅ SAVE FILE TO DISK
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # ✅ SAVE METADATA TO DB
    doc = {
        "rollNumber": roll,
        "documentType": documentType,
        "fileName": file.filename,
        "storedName": stored_filename,
        "filePath": file_path,
        "contentType": file.content_type,
        "size": os.path.getsize(file_path),
        "verificationStatus": "Uploaded",
        "uploadedAt": datetime.utcnow()
    }
    
    # ✅ NEW: Add drive association if provided
    if driveId:
        doc["driveId"] = driveId

    result = documents.insert_one(doc)
    doc["_id"] = result.inserted_id

    # If uploaded for a drive and there is no reusable profile document of this type,
    # create a profile-level copy so students can reuse it in future drives.
    if driveId:
        existing_profile_doc = documents.find_one({
            "rollNumber": roll,
            "documentType": documentType,
            "$or": [
                {"driveId": {"$exists": False}},
                {"driveId": None},
                {"driveId": ""}
            ]
        })

        if not existing_profile_doc:
            profile_stored_filename = f"{roll}_profile_{int(datetime.utcnow().timestamp())}_{file.filename}"
            profile_file_path = os.path.join(UPLOAD_DIR, profile_stored_filename)
            shutil.copyfile(file_path, profile_file_path)

            profile_doc = {
                "rollNumber": roll,
                "documentType": documentType,
                "fileName": file.filename,
                "storedName": profile_stored_filename,
                "filePath": profile_file_path,
                "contentType": file.content_type,
                "size": os.path.getsize(profile_file_path),
                "verificationStatus": "Uploaded",
                "uploadedAt": datetime.utcnow(),
                "source": "profile-copy",
                "sourceDriveId": driveId
            }
            documents.insert_one(profile_doc)

    return serialize_document(doc)


# -------------------------------------------------
# DOWNLOAD DOCUMENT
# GET /documents/{id}/download
# -------------------------------------------------
@router.get("/{id}/download")
def download_document(
    id: str, 
    token: Optional[str] = None,
    auth_token: str = Depends(OAuth2PasswordBearer(tokenUrl="/auth/login", auto_error=False))
):
    """
    Download a document
    ✅ Supports Student and CDC access
    ✅ Allows automated browser downloads via direct link (token in query or header)
    """
    # Use token from query if provided, otherwise from header
    active_token = token or auth_token
    
    if not active_token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    try:
        # Decode token to verify user
        from jose import jwt
        from shared.core.config import SECRET_KEY, ALGORITHM
        payload = jwt.decode(active_token, SECRET_KEY, algorithms=[ALGORITHM])
        
        email = payload.get("email")
        role = payload.get("role")
        roll = payload.get("rollNumber")
        
        if not email:
            raise HTTPException(401, "Invalid token")
            
        try:
            oid = ObjectId(id)
        except Exception:
            raise HTTPException(400, "Invalid document ID")

        # Query based on role
        query = {"_id": oid}
        if role == "student":
            # Students can only download their own
            query["rollNumber"] = roll
        elif role not in ["cdc_member", "cdc_director"]:
            # Other roles (HOD, Counselor, etc.) would need their own logic if needed
            # For now, only CDC/Director can view all for verification
            raise HTTPException(403, "Insufficient permissions")

        doc = documents.find_one(query)
        if not doc:
            raise HTTPException(404, "Document not found")

        file_path = doc.get("filePath")
        if not file_path or not os.path.exists(file_path):
            raise HTTPException(404, "Physical file not found on server")

        # Return file with download attachment headers
        return FileResponse(
            path=file_path,
            filename=doc.get("fileName", "download"),
            media_type=doc.get("contentType", "application/octet-stream")
        )
        
    except Exception as e:
        if isinstance(e, HTTPException): raise e
        raise HTTPException(401, "Invalid or expired token")


# -------------------------------------------------
# CDC VIEW DOCUMENT (FOR CDC DASHBOARD)
# -------------------------------------------------
@router.get("/cdc/{id}/view")
def cdc_view_document(id: str, cdc_user=Depends(require_cdc_member)):
    """Allow CDC members to fetch document details and URL for any ID"""
    try:
        oid = ObjectId(id)
    except Exception:
        raise HTTPException(400, "Invalid document ID")

    doc = documents.find_one({"_id": oid})
    if not doc:
        raise HTTPException(404, "Document not found")
        
    return serialize_document(doc)


# -------------------------------------------------
# DELETE DOCUMENT
# DELETE /documents/{id}
# -------------------------------------------------
@router.delete("/{id}")
def delete_document(id: str, user=Depends(student_auth)):
    roll = _require_roll(user)

    try:
        oid = ObjectId(id)
    except Exception:
        raise HTTPException(400, "Invalid document ID")

    doc = documents.find_one({
        "_id": oid,
        "rollNumber": roll
    })

    if not doc:
        raise HTTPException(404, "Document not found")

    # ✅ DELETE FILE FROM DISK
    file_path = doc.get("filePath")
    if file_path and os.path.exists(file_path):
        os.remove(file_path)

    documents.delete_one({"_id": oid})

    return {"message": "Document deleted successfully"}

@router.get("/has-resume")
def has_resume(user=Depends(student_auth)):
    roll = _require_roll(user)

    doc = documents.find_one({
        "rollNumber": roll,
        "documentType": "Resume"
    })

    return {"hasResume": bool(doc)}

