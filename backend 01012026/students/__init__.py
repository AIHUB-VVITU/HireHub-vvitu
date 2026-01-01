from fastapi import APIRouter, Depends
from auth.auth_middleware import student_auth
from core.database import users, profiles

router = APIRouter(prefix="/students", tags=["Students"])

@router.get("/me")
def get_my_profile(payload=Depends(student_auth)):
    user = users.find_one({"email": payload["email"]}, {"password": 0, "_id": 0})
    profile = profiles.find_one({"email": payload["email"]}, {"_id": 0})

    if not user:
        return {}

    return {
        **user,
        **(profile or {})
    }
