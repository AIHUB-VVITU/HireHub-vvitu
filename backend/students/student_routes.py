# students/student_routes.py

from fastapi import APIRouter, Depends, HTTPException
from auth.auth_middleware import student_auth
from core.database import users, profiles

router = APIRouter(prefix="/students", tags=["Students"])


@router.get("/me")
def get_my_profile(payload=Depends(student_auth)):
    email = payload.get("email")

    user = users.find_one({"email": email}, {"_id": 0})
    profile = profiles.find_one({"email": email}, {"_id": 0})

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "user": user,
        "profile": profile or {}
    }

@router.delete("/{email}")
def delete_student(email: str, user=Depends(student_auth)):
    if user["role"] != "student":
        raise HTTPException(status_code=403, detail="Not authorized")

    users.delete_one({"email": email})
    profiles.delete_one({"email": email})

    return {"message": "Student deleted successfully"}