# analytics/superset_routes.py

from fastapi import APIRouter, Depends
from pydantic import BaseModel
from auth.auth_middleware import student_auth

router = APIRouter(prefix="/analytics", tags=["Analytics"])


class SupersetEmbedRequest(BaseModel):
    dashboardId: int


@router.post("/superset/embed")
def get_superset_embed(
    body: SupersetEmbedRequest,
    payload=Depends(student_auth)
):
    """
    PLACEHOLDER implementation.
    In production, generate Superset guest token here.
    """

    dashboard_id = body.dashboardId

    return {
        "dashboardId": dashboard_id,
        "embedUrl": f"http://localhost:8088/superset/dashboard/{dashboard_id}/?standalone=1",
        "student": payload.get("email")
    }
