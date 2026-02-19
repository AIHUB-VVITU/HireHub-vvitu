from fastapi import APIRouter
from shared.core.database import users

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/users")
def get_all_users():
    return list(users.find({}, {"_id": 0, "password": 0}))
