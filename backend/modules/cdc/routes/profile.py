from fastapi import APIRouter, Depends
from shared.middleware.auth import require_cdc_member

router = APIRouter()

@router.get("/profile/me")
def get_cdc_member_profile(current_user: dict = Depends(require_cdc_member)):
    # This is a placeholder. In a real application, you would fetch this from a database.
    return {
        "email": current_user.get("email"),
        "firstName": "CDC",
        "lastName": "Member",
        "role": "cdc_member",
        "profilePictureUrl": "" # Add a default or fetched image URL here
    }
