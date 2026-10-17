from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
from shared.middleware.auth import require_cdc_member, require_onboarding_complete
from shared.core.database import drive_queries, job_notifications, users, cdc_members
from ..models.query import QueryCreate, QueryResponse, QueryChatResponse, Message, MessageCreate
from bson import ObjectId
from datetime import datetime

router = APIRouter(tags=["Drive Queries"])

# Student Route: Create a new query or send a message
@router.post("/queries/student/send", response_model=QueryChatResponse)
async def student_send_message(query_data: MessageCreate, drive_id: str, current_user: dict = Depends(require_onboarding_complete)):
    student_email = current_user.get("email")
    if not student_email:
        raise HTTPException(status_code=401, detail="User email not found")

    # Verify drive exists and get coordinator
    drive_id_obj = None
    try:
        drive_id_obj = ObjectId(drive_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid drive ID format")

    # Use the unified drives collection if possible, fallback to job_notifications
    from shared.core.database import drives as main_drives
    drive = main_drives.find_one({"_id": drive_id_obj})
    if not drive:
        drive = job_notifications.find_one({"_id": drive_id_obj})
        
    if not drive:
        raise HTTPException(status_code=404, detail="Drive not found")

    # More robust check for coordinator ID
    # Use cdcMember first, then announcedBy, then postedBy
    coordinator_id = drive.get("cdcMember") or drive.get("announcedBy") or drive.get("postedBy") or drive.get("coordinator_id")
    
    if not coordinator_id:
        # Check for contactEmail as fallback
        coordinator_id = drive.get("contactEmail") or "placement@vvit.ac.in"
    
    # Ensure coordinator_id is a string (email)
    if isinstance(coordinator_id, ObjectId):
        # If it's an ID, we should ideally look up the email, but for now stringify it
        coordinator_id = str(coordinator_id)

    # Find existing query session
    query = drive_queries.find_one({
        "drive_id": drive_id,
        "student_id": student_email
    })

    new_message = Message(
        sender_id=student_email,
        sender_role="student",
        content=query_data.content,
        attachments=query_data.attachments or []
    )

    if not query:
        # Create new query session
        query_obj = {
            "drive_id": drive_id,
            "student_id": student_email,
            "coordinator_id": coordinator_id,
            "status": "pending",
            "messages": [new_message.dict()],
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        }
        result = drive_queries.insert_one(query_obj)
        query_id_str = str(result.inserted_id)
        query_obj["id"] = query_id_str
        return query_obj
    else:
        # Add message to existing session
        drive_queries.update_one(
            {"_id": query["_id"]},
            {
                "$push": {"messages": new_message.dict()},
                "$set": {"updated_at": datetime.now(), "status": "pending"}
            }
        )
        query["messages"].append(new_message.dict())
        query["id"] = str(query["_id"])
        return query

# Student Route: Get chat history for a drive
@router.get("/queries/student/history/{drive_id}", response_model=Optional[QueryChatResponse])
async def get_student_query_history(drive_id: str, current_user: dict = Depends(require_onboarding_complete)):
    student_email = current_user.get("email")
    query = drive_queries.find_one({
        "drive_id": drive_id,
        "student_id": student_email
    })
    if not query:
        return None
    
    query["id"] = str(query["_id"])
    return query

# CDC Route: Get all queries for the coordinator
@router.get("/queries/coordinator/all", response_model=List[QueryChatResponse])
async def get_coordinator_queries(current_user: dict = Depends(require_cdc_member)):
    coord_email = current_user.get("email")
    
    # Check if user is an admin - if so, allow seeing all queries or those matching their email
    # For common CDC members, we still want them to see queries addressed to them specifically
    # or general queries if they are high-level coordinators.
    
    query_filter = {"coordinator_id": coord_email}
    
    # If the coordinator is using a generic email or we want to allow 
    # all CDC members to see queries by default (collaborative support)
    # Check if this user is a "Super Admin" or general "CDC Admin"
    is_admin = current_user.get("role") in ["admin", "cdc_admin", "director"]
    
    if is_admin:
        # Admins see everything for better support
        query_filter = {}
    else:
        # Regular members see queries addressed to them or to the general placement email
        query_filter = {
            "$or": [
                {"coordinator_id": coord_email},
                {"coordinator_id": "placement@vvit.ac.in"},
                {"coordinator_id": "cdc@vvit.net"}
            ]
        }

    queries = list(drive_queries.find(query_filter).sort("updated_at", -1))
    
    response = []
    for q in queries:
        q["id"] = str(q["_id"])
        # Ensure messages are included for the full view
        if not q.get("messages"):
            q["messages"] = []
            
        # Get last message
        if q.get("messages") and len(q["messages"]) > 0:
            q["last_message"] = q["messages"][-1]
        
        # Enrich with student name (optional optimization)
        student = users.find_one({"email": q["student_id"]})
        if student:
            q["student_name"] = student.get("name", q["student_id"])
        
        # Enrich with drive title
        try:
            drive_obj_id = ObjectId(q["drive_id"])
            drive = job_notifications.find_one({"_id": drive_obj_id})
            if drive:
                q["drive_title"] = drive.get("jobRole") or drive.get("company")
        except:
            pass
            
        response.append(q)
    return response

# CDC Route: Reply to a student
@router.post("/queries/coordinator/reply/{query_id}", response_model=QueryChatResponse)
async def coordinator_reply(query_id: str, msg: MessageCreate, current_user: dict = Depends(require_cdc_member)):
    coord_email = current_user.get("email")
    
    query = drive_queries.find_one({"_id": ObjectId(query_id)})
    if not query:
        raise HTTPException(status_code=404, detail="Query session not found")
    
    # Authorization gate
    is_admin = current_user.get("role") in ["admin", "cdc_admin", "director"]
    is_assigned = query.get("coordinator_id") == coord_email
    is_general = query.get("coordinator_id") in ["placement@vvit.ac.in", "cdc@vvit.net"]
    
    if not (is_admin or is_assigned or is_general):
        raise HTTPException(status_code=403, detail="Not authorized to reply to this query")

    new_message = Message(
        sender_id=coord_email,
        sender_role="cdc_member",
        content=msg.content,
        attachments=msg.attachments or []
    )

    drive_queries.update_one(
        {"_id": ObjectId(query_id)},
        {
            "$push": {"messages": new_message.dict()},
            "$set": {
                "updated_at": datetime.now(),
                "status": "responded",
                "last_message": new_message.dict()
            }
        }
    )
    
    query["messages"].append(new_message.dict())
    query["status"] = "responded"
    query["id"] = str(query["_id"])
    return query

# Mark as read/viewed by student
@router.patch("/queries/student/mark-read/{drive_id}")
async def student_mark_read(drive_id: str, current_user: dict = Depends(require_onboarding_complete)):
    student_id = current_user.get("email")
    drive_queries.update_one(
        {"drive_id": drive_id, "student_id": student_id},
        {"$set": {"status": "read"}}
    )
    return {"status": "success"}

# CDC Route: Resolve a query
@router.patch("/queries/coordinator/resolve/{query_id}")
async def resolve_query(query_id: str, current_user: dict = Depends(require_cdc_member)):
    coord_email = current_user.get("email")
    result = drive_queries.update_one(
        {"_id": ObjectId(query_id), "coordinator_id": coord_email},
        {"$set": {"status": "resolved", "updated_at": datetime.now()}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Query not found or unauthorized")
    return {"message": "Query marked as resolved"}
