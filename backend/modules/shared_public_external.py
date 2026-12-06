"""
Public endpoints for external-drive employer upload + ATS webhooks.
No college staff login required — token/secret gated.
"""
from __future__ import annotations

from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/public", tags=["External Public"])


class PublicImportBody(BaseModel):
    listType: str = "applicants"
    rows: List[Dict[str, Any]] = []
    companyContact: Optional[str] = None


class AtsWebhookBody(BaseModel):
    listType: Optional[str] = "applicants"
    event: Optional[str] = None
    rows: Optional[List[Dict[str, Any]]] = None
    applicants: Optional[List[Dict[str, Any]]] = None
    email: Optional[str] = None
    rollNo: Optional[str] = None
    status: Optional[str] = None
    round: Optional[str] = None


@router.get("/external-upload/{token}")
def public_upload_info(token: str):
    from shared.utils.external_tracking import resolve_drive_by_upload_token

    try:
        drive = resolve_drive_by_upload_token(token)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    return {
        "success": True,
        "data": {
            "company": drive.get("company"),
            "role": drive.get("role"),
            "driveId": str(drive["_id"]),
            "instructions": "Upload applicant/shortlist rows as JSON { listType, rows:[{rollNo,email,status,round}] }.",
        },
    }


@router.post("/external-upload/{token}")
def public_upload_import(token: str, body: PublicImportBody):
    from shared.utils.external_tracking import import_company_rows, resolve_drive_by_upload_token

    try:
        drive = resolve_drive_by_upload_token(token)
        result = import_company_rows(
            str(drive["_id"]),
            rows=body.rows or [],
            list_type=body.listType,
            uploaded_by=f"employer_magic_link:{body.companyContact or 'unknown'}",
        )
        return {"success": True, "data": result, "message": "Upload reconciled"}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.post("/external-ats/{drive_id}")
def public_ats_webhook(
    drive_id: str,
    body: AtsWebhookBody,
    x_hirehub_secret: Optional[str] = Header(default=None, alias="X-HireHub-Secret"),
):
    from shared.utils.external_tracking import process_ats_webhook

    payload = body.model_dump(exclude_none=True)
    try:
        result = process_ats_webhook(drive_id, x_hirehub_secret or "", payload)
        return {"success": True, "data": result}
    except PermissionError as exc:
        raise HTTPException(status_code=401, detail=str(exc))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
