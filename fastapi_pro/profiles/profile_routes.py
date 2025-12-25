from fastapi import APIRouter, Depends
from auth.auth_middleware import student_auth
from core.database import users, profiles
from schemas.profile_schema import ProfileUpdateSchema

router = APIRouter(prefix="/profile", tags=["Profile"])


# -------------------------------------------------
# GET LOGGED-IN STUDENT PROFILE
# GET /students/me
# -------------------------------------------------
@router.get("/me")
def get_profile(user=Depends(student_auth)):
    user_data = users.find_one(
        {"email": user["email"]},
        {"_id": 0, "password": 0}
    )

    profile = profiles.find_one(
        {"email": user["email"]},
        {"_id": 0}
    )

    if not user_data:
        return {}

    return {
        "firstName": user_data.get("firstName"),
        "lastName": user_data.get("lastName"),
        "email": user_data.get("email"),
        "phone": user_data.get("phone"),
        "rollNumber": user_data.get("rollNumber"),

        "branch": profile.get("branch") if profile else None,
        "year": profile.get("year") if profile else None,
        "cgpa": profile.get("cgpa") if profile else None,
        "backlogs": profile.get("backlogs") if profile else None,

        "skills": profile.get("skills", []) if profile else [],
        "address": profile.get("address") if profile else {},
        "socialLinks": profile.get("socialLinks") if profile else {},
        "resume": profile.get("resume") if profile else None
    }


# -------------------------------------------------
# UPDATE PROFILE
# PUT /students/me
# -------------------------------------------------
@router.put("/me")
def update_profile(
    data: ProfileUpdateSchema,
    user=Depends(student_auth)
):
    # -----------------------
    # UPDATE USERS COLLECTION
    # -----------------------
    user_update = {}
    if data.firstName is not None:
        user_update["firstName"] = data.firstName
    if data.lastName is not None:
        user_update["lastName"] = data.lastName
    if data.phone is not None:
        user_update["phone"] = data.phone

    if user_update:
        users.update_one(
            {"email": user["email"]},
            {"$set": user_update}
        )

    # -----------------------
    # UPDATE PROFILES COLLECTION
    # -----------------------
    profile_update = {}

    if data.branch is not None:
        profile_update["branch"] = data.branch
    if data.year is not None:
        profile_update["year"] = data.year
    if data.cgpa is not None:
        profile_update["cgpa"] = data.cgpa
    if data.backlogs is not None:
        profile_update["backlogs"] = data.backlogs
    if data.skills is not None:
        profile_update["skills"] = data.skills
    if data.address is not None:
        profile_update["address"] = data.address.dict()
    if data.socialLinks is not None:
        profile_update["socialLinks"] = data.socialLinks.dict()

    if profile_update:
        profiles.update_one(
            {"email": user["email"]},
            {"$set": profile_update},
            upsert=True
        )

    return {"message": "Profile updated successfully"}
