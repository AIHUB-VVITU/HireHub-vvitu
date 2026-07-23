# """
# Parent Applications Tracking Routes
# View all child's job applications with detailed status
# """
# from fastapi import APIRouter, Depends, HTTPException
# from shared.middleware.auth import require_parent
# from shared.core.database import applications, drives, profiles
# from bson import ObjectId
# from datetime import datetime
# from typing import Optional
# import re

# router = APIRouter(prefix="/api/parent/applications")


# def build_application_match_query(email: str):
#     normalized = str(email or "").strip().lower()
#     if not normalized:
#         return {"email": "__missing__"}
#     return {
#         "$or": [
#             {"email": normalized},
#             {"studentEmail": normalized},
#             {"email": {"$regex": f"^{re.escape(normalized)}$", "$options": "i"}},
#             {"studentEmail": {"$regex": f"^{re.escape(normalized)}$", "$options": "i"}}
#         ]
#     }


# def normalize_status(status: str) -> str:
#     return str(status or "").strip().lower().replace("-", "_").replace(" ", "_")


# @router.get("")
# async def get_applications(
#     status: Optional[str] = None,
#     current_user: dict = Depends(require_parent)
# ):
#     """
#     Get all applications of child
#     - Filter by status (optional)
#     - Returns application details with company info
#     """
#     child_email = str(current_user.get("childEmail") or "").strip().lower()
    
#     if not child_email:
#         raise HTTPException(400, "Child email not found in parent profile")
    
#     # Build query
#     query = build_application_match_query(child_email)
#     if status:
#         query["status"] = status
    
#     # Get applications
#     app_list = list(applications.find(query).sort("appliedDate", -1))
    
#     # Format applications with drive details
#     formatted_apps = []
#     for app in app_list:
#         drive_id = app.get("driveId")
#         drive_info = {}
#         company_name = app.get("companyName") or "Unknown"
#         role = app.get("role") or "N/A"
#         package = app.get("package") or "N/A"

#         if drive_id:
#             try:
#                 drive = drives.find_one({"_id": ObjectId(drive_id)})
#                 if drive:
#                     # Use company info from drive if application doesn't have it
#                     if not app.get("companyName"):
#                         company_name = drive.get("company") or drive.get("companyName", "Unknown")
#                     if not app.get("role"):
#                         role = drive.get("role", "N/A")
#                     if not app.get("package"):
#                         package = drive.get("ctc") or drive.get("package", "N/A")

#                     drive_info = {
#                         "eligibilityCriteria": drive.get("eligibilityCriteria", {}),
#                         "driveDate": drive.get("postedDate", None),
#                         "lastDate": drive.get("deadline", None),
#                         "jobDescription": drive.get("description", "N/A")
#                     }
#             except:
#                 pass

#         formatted_apps.append({
#             "id": str(app.get("_id")),
#             "driveId": str(drive_id) if drive_id else None,
#             "companyName": company_name,
#             "role": role,
#             "package": package,
#             "status": app.get("status", "pending"),
#             "appliedDate": app.get("appliedDate", datetime.utcnow()),
#             "driveCode": app.get("driveCode", "N/A"),
#             "driveInfo": drive_info
#         })
    
#     return {
#         "success": True,
#         "count": len(formatted_apps),
#         "applications": formatted_apps
#     }


# @router.get("/{application_id}")
# async def get_application_details(
#     application_id: str,
#     current_user: dict = Depends(require_parent)
# ):
#     """
#     Get detailed information about a specific application
#     """
#     child_email = str(current_user.get("childEmail") or "").strip().lower()
    
#     if not child_email:
#         raise HTTPException(400, "Child email not found in parent profile")
    
#     # Get application
#     try:
#         app = applications.find_one({
#             "_id": ObjectId(application_id),
#             **build_application_match_query(child_email)  # Ensure it's the parent's child
#         })
#     except:
#         raise HTTPException(400, "Invalid application ID")
    
#     if not app:
#         raise HTTPException(404, "Application not found")
    
#     # Get drive details
#     drive_info = {}
#     drive_id = app.get("driveId")
#     if drive_id:
#         try:
#             drive = drives.find_one({"_id": ObjectId(drive_id)})
#             if drive:
#                 drive_info = {
#                     "companyName": drive.get("company") or drive.get("companyName", "Unknown"),
#                     "description": drive.get("description", "N/A"),
#                     "eligibilityCriteria": drive.get("eligibilityCriteria", {}),
#                     "package": drive.get("ctc") or drive.get("package", "N/A"),
#                     "role": drive.get("role", "N/A"),
#                     "driveDate": drive.get("postedDate", None),
#                     "lastDate": drive.get("deadline", None),
#                     "location": drive.get("location", "N/A"),
#                     "jobType": drive.get("jobType", "Full-time")
#                 }
#         except:
#             pass

#     # Use drive info as fallback if application doesn't have company/role
#     app_company = app.get("companyName") or drive_info.get("companyName", "Unknown")
#     app_role = app.get("role") or drive_info.get("role", "N/A")
#     app_package = app.get("package") or drive_info.get("package", "N/A")

#     return {
#         "success": True,
#         "application": {
#             "id": str(app.get("_id")),
#             "companyName": app_company,
#             "role": app_role,
#             "package": app_package,
#             "status": app.get("status", "pending"),
#             "appliedDate": app.get("appliedDate", datetime.utcnow()),
#             "driveCode": app.get("driveCode", "N/A")
#         },
#         "driveDetails": drive_info
#     }


# @router.get("/drive/{drive_id}/round-results")
# async def get_child_round_wise_results(
#     drive_id: str,
#     current_user: dict = Depends(require_parent)
# ):
#     """Return round-wise drive results for the mapped child (parent view)."""
#     child_email = str(current_user.get("childEmail") or "").strip().lower()
#     if not child_email:
#         raise HTTPException(400, "Child email not found in parent profile")

#     if not ObjectId.is_valid(drive_id):
#         raise HTTPException(400, "Invalid drive ID")

#     drive = drives.find_one({"_id": ObjectId(drive_id)})
#     if not drive:
#         raise HTTPException(404, "Drive not found")

#     # Drive applications include all students so branch metrics still match student view.
#     all_apps = list(applications.find({"driveId": drive_id}))

#     selection_process = drive.get("selectionProcess", [])
#     if not selection_process:
#         selection_process = ["Online Test", "Technical Interview", "HR Interview"]

#     current_student_app = next(
#         (
#             app for app in all_apps
#             if str(app.get("email") or app.get("studentEmail") or "").strip().lower() == child_email
#         ),
#         None,
#     )

#     def get_completed_steps_from_status(status: str, total_rounds: int) -> int:
#         value = normalize_status(status)
#         if value in {"withdrawn"}:
#             return 0
#         if value in {"applied", "pending", "in_review"}:
#             return 1
#         if value in {"shortlisted"}:
#             return min(2, total_rounds)
#         if value in {"interview", "interview_scheduled"}:
#             return min(3, total_rounds)
#         if value in {"selected", "rejected"}:
#             return total_rounds
#         return 1

#     def map_round_result(result: str, app_status: str) -> str:
#         value = str(result or "").lower()
#         status_value = normalize_status(app_status)

#         if value == "selected":
#             return "Selected"
#         if value == "rejected":
#             return "Rejected"
#         if value == "withdrawn":
#             return "Withdrawn"
#         if value == "cleared":
#             return "Cleared"
#         if value == "appeared":
#             return "Appeared"

#         if status_value == "selected":
#             return "Selected"
#         if status_value == "rejected":
#             return "Rejected"
#         if status_value == "withdrawn":
#             return "Withdrawn"
#         return "Appeared"

#     total_rounds = len(selection_process)
#     rounds_data = []

#     for round_idx, stage_name in enumerate(selection_process):
#         round_candidates = []
#         current_student_info = {
#             "isListed": False,
#             "status": None,
#             "reachedByOverallStatus": False,
#         }

#         if current_student_app:
#             completed_steps = get_completed_steps_from_status(current_student_app.get("status"), total_rounds)
#             current_student_info["reachedByOverallStatus"] = completed_steps > round_idx

#         for app in all_apps:
#             app_status = app.get("status", "applied")
#             round_progress = app.get("roundProgress") or []
#             app_email = str(app.get("email") or app.get("studentEmail") or "").strip().lower()

#             progress_for_round = next(
#                 (entry for entry in round_progress if entry.get("roundIndex") == round_idx),
#                 None,
#             )

#             if progress_for_round:
#                 is_current_student = app_email == child_email
#                 mapped_status = map_round_result(progress_for_round.get("result"), app_status)
#                 student = {
#                     "sNo": len(round_candidates) + 1,
#                     "regdNo": app.get("rollno") or app.get("rollNo", "N/A"),
#                     "name": app.get("studentName", "Unknown"),
#                     "branch": app.get("branch", "N/A"),
#                     "status": mapped_status,
#                     "email": app.get("email") or app.get("studentEmail"),
#                     "isCurrentStudent": is_current_student,
#                 }
#                 if is_current_student:
#                     current_student_info["isListed"] = True
#                     current_student_info["status"] = mapped_status
#                 round_candidates.append(student)
#                 continue

#             if round_idx == 0 and normalize_status(app_status) not in {"withdrawn"}:
#                 is_current_student = app_email == child_email
#                 mapped_status = map_round_result("appeared", app_status)
#                 student = {
#                     "sNo": len(round_candidates) + 1,
#                     "regdNo": app.get("rollno") or app.get("rollNo", "N/A"),
#                     "name": app.get("studentName", "Unknown"),
#                     "branch": app.get("branch", "N/A"),
#                     "status": mapped_status,
#                     "email": app.get("email") or app.get("studentEmail"),
#                     "isCurrentStudent": is_current_student,
#                 }
#                 if is_current_student:
#                     current_student_info["isListed"] = True
#                     current_student_info["status"] = mapped_status
#                 round_candidates.append(student)

#         rounds_data.append({
#             "roundIndex": round_idx,
#             "roundName": stage_name,
#             "totalCandidates": len(round_candidates),
#             "candidates": round_candidates,
#             "currentStudent": current_student_info,
#         })

#     return {
#         "driveId": drive_id,
#         "company": drive.get("company"),
#         "position": drive.get("role"),
#         "totalRounds": len(rounds_data),
#         "rounds": rounds_data,
#     }


@router.get("/drive/{drive_id}/round-results")
def get_round_wise_results(drive_id: str, payload=Depends(student_auth)):
    """
    Get round-wise application results for a specific drive.
    """
    print("🚀🚀🚀 NEW VERSION IS RUNNING! 🚀🚀🚀")
    print(f"🔍 DEBUG: get_round_wise_results called for drive: {drive_id}")
    
    # Validate ObjectId
    if not ObjectId.is_valid(drive_id):
        raise HTTPException(status_code=400, detail="Invalid drive ID")
    
    # Get drive
    drive = drives.find_one({"_id": ObjectId(drive_id)})
    if not drive:
        raise HTTPException(status_code=404, detail="Drive not found")
    
    # Get all applications for this drive
    all_apps = list(applications.find({"driveId": drive_id}))
    
    # Get selection process
    selection_process = drive.get("selectionProcess", [])
    if isinstance(selection_process, str):
        selection_process = [
            stage.strip()
            for stage in selection_process.split("→")
            if stage.strip()
        ]
    if not selection_process:
        selection_process = ["Online Test", "Technical Interview", "HR Interview"]
    
    def map_round_result(result: str, app_status: str) -> str:
        value = str(result or "").lower()
        status_value = normalize_status(app_status)

        if value == "selected":
            return "Selected"
        if value == "rejected":
            return "Rejected"
        if value == "withdrawn":
            return "Withdrawn"
        if value == "cleared":
            return "Cleared"
        if value == "appeared":
            return "Appeared"

        if status_value == "selected":
            return "Selected"
        if status_value == "rejected":
            return "Rejected"
        if status_value == "withdrawn":
            return "Withdrawn"
        return "Appeared"
    
    current_student_email = str(payload.get("email", "")).lower()
    
    current_student_app = next(
        (app for app in all_apps if str(app.get("email", "")).lower() == current_student_email),
        None,
    )

    def get_completed_steps_from_status(status: str, total_rounds: int) -> int:
        value = normalize_status(status)
        if value in {"withdrawn"}:
            return 0
        if value in {"applied", "pending"}:
            return 1
        if value in {"shortlisted"}:
            return min(2, total_rounds)
        if value in {"interview", "interview_scheduled"}:
            return min(3, total_rounds)
        if value in {"selected", "rejected"}:
            return total_rounds
        return 1

    total_rounds = len(selection_process)

    # Build candidate lists for each round
    rounds_data = []
    for round_idx, stage_name in enumerate(selection_process):
        round_candidates = []
        current_student_info = {
            "isListed": False,
            "status": None,
            "reachedByOverallStatus": False,
        }

        if current_student_app:
            completed_steps = get_completed_steps_from_status(current_student_app.get("status"), total_rounds)
            current_student_info["reachedByOverallStatus"] = completed_steps > round_idx
        
        for app in all_apps:
            app_status = app.get("status", "applied")
            round_progress = app.get("roundProgress") or []
            app_email = app.get("email")
            
            # ✅ FIX: Use application data directly
            regd_no = app.get("rollNo") or app.get("rollno") or "N/A"
            name = app.get("studentName") or "Unknown"
            branch = app.get("branch") or "N/A"
            
            # 🔍 DEBUG: Print what we're getting
            print(f"  📝 App: {app_email}")
            print(f"     rollNo: {app.get('rollNo')}")
            print(f"     studentName: {app.get('studentName')}")
            print(f"     branch: {app.get('branch')}")
            print(f"     regd_no: {regd_no}")

            # Preferred source: explicit round progress
            progress_for_round = next(
                (entry for entry in round_progress if entry.get("roundIndex") == round_idx),
                None,
            )

            if progress_for_round:
                is_current_student = str(app_email or "").lower() == current_student_email
                mapped_status = map_round_result(progress_for_round.get("result"), app_status)
                
                student = {
                    "sNo": len(round_candidates) + 1,
                    "regdNo": regd_no,  # ✅ Should be 23BQ1A4201
                    "name": name,
                    "branch": branch,
                    "status": mapped_status,
                    "email": app_email,
                    "isCurrentStudent": is_current_student,
                }
                
                if is_current_student:
                    current_student_info["isListed"] = True
                    current_student_info["status"] = mapped_status
                round_candidates.append(student)
                continue

            # Fallback for legacy applications without roundProgress
            if round_idx == 0 and app_status not in {"withdrawn"}:
                is_current_student = str(app_email or "").lower() == current_student_email
                mapped_status = map_round_result("appeared", app_status)
                
                student = {
                    "sNo": len(round_candidates) + 1,
                    "regdNo": regd_no,  # ✅ Should be 23BQ1A4201
                    "name": name,
                    "branch": branch,
                    "status": mapped_status,
                    "email": app_email,
                    "isCurrentStudent": is_current_student,
                }
                
                if is_current_student:
                    current_student_info["isListed"] = True
                    current_student_info["status"] = mapped_status
                round_candidates.append(student)
        
        rounds_data.append({
            "roundIndex": round_idx,
            "roundName": stage_name,
            "totalCandidates": len(round_candidates),
            "candidates": round_candidates,
            "currentStudent": current_student_info,
        })
    
    return {
        "driveId": drive_id,
        "company": drive.get("company"),
        "position": drive.get("role"),
        "totalRounds": len(rounds_data),
        "rounds": rounds_data
    }