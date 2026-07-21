from fastapi import APIRouter, Depends, HTTPException
from shared.core.database import users
from shared.core.onboarding_contract import get_cdc_onboarding_team_name
from shared.middleware.auth import require_cdc_member

router = APIRouter()

@router.get("/profile/me")
def get_cdc_member_profile(current_user: dict = Depends(require_cdc_member)):
    user = users.find_one({"email": current_user.get("email"), "role": "cdc_member"})
    if not user:
        raise HTTPException(status_code=404, detail="CDC member not found")

    team_name = get_cdc_onboarding_team_name()
    team_members_count = users.count_documents({
        "role": {"$in": ["cdc_member", "cdc_director"]},
        "department": team_name,
    })

    return {
        "success": True,
        "id": str(user.get("_id")),
        "firstName": user.get("firstName", ""),
        "lastName": user.get("lastName", ""),
        "name": user.get("name") or f"{user.get('firstName', '')} {user.get('lastName', '')}".strip(),
        "email": user.get("email", ""),
        "role": "cdc_member",
        "title": user.get("title"),
        "designation": user.get("designation"),
        "department": user.get("department") or team_name,
        "phone": user.get("phone"),
        "profilePicture": user.get("profilePicture"),
        "profilePictureUrl": user.get("profilePicture"),
        "onboardingStatus": user.get("onboardingStatus"),
        "isOnboardingComplete": bool(user.get("isOnboardingComplete", False)),
        "isActive": bool(user.get("isActive", False)),
        "teamMembersCount": team_members_count,
    }
