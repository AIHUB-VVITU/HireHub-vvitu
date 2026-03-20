from fastapi import APIRouter, Depends
from bson import ObjectId
from datetime import datetime

from auth.auth_middleware import student_auth
from shared.middleware.auth import require_cdc_member
from shared.core.database import db

router = APIRouter(prefix="/support", tags=["Support"])

# Contact Directory Collection
contacts = db.placement_contacts


def serialize_contact(contact):
    return {
        "id": str(contact["_id"]),
        "name": contact.get("name"),
        "role": contact.get("role"),  # Placement Officer, TPO, Coordinator, HOD
        "department": contact.get("department"),
        "email": contact.get("email"),
        "phone": contact.get("phone"),
        "officeHours": contact.get("officeHours"),
        "responsibilities": contact.get("responsibilities", []),
        "priority": contact.get("priority", 999),  # For sorting
        "isAvailable": contact.get("isAvailable", True)
    }


# ----------------------------------
# GET ALL CONTACTS
# ----------------------------------
@router.get("/contacts")
def get_placement_contacts(user=Depends(student_auth)):
    """Get all placement team contacts sorted by priority"""
    all_contacts = contacts.find({"isAvailable": True}).sort("priority", 1)
    return [serialize_contact(c) for c in all_contacts]


# ----------------------------------
# GET CONTACT BY ROLE
# ----------------------------------
@router.get("/contacts/role/{role}")
def get_contacts_by_role(role: str, user=Depends(student_auth)):
    """Get contacts filtered by role"""
    role_contacts = contacts.find({"role": role, "isAvailable": True})
    return [serialize_contact(c) for c in role_contacts]


# ----------------------------------
# ADD CONTACT (CDC MEMBER)
# ----------------------------------
@router.post("/contacts")
def add_contact(data: dict, cdc_member=Depends(require_cdc_member)):
    """CDC Member adds a new contact to the directory"""
    contact = {
        "name": data.get("name"),
        "role": data.get("role"),
        "department": data.get("department"),
        "email": data.get("email"),
        "phone": data.get("phone"),
        "officeHours": data.get("officeHours", "Mon-Fri, 9 AM - 5 PM"),
        "responsibilities": data.get("responsibilities", []),
        "priority": data.get("priority", 999),
        "isAvailable": True,
        "createdAt": datetime.utcnow()
    }
    
    result = contacts.insert_one(contact)
    return {"message": "Contact added successfully", "id": str(result.inserted_id)}


# ----------------------------------
# UPDATE CONTACT (CDC MEMBER)
# ----------------------------------
@router.put("/contacts/{contact_id}")
def update_contact(contact_id: str, data: dict, cdc_member=Depends(require_cdc_member)):
    """CDC Member updates contact information"""
    update_fields = {}
    
    for field in ["name", "role", "department", "email", "phone", "officeHours", "responsibilities", "priority", "isAvailable"]:
        if field in data:
            update_fields[field] = data[field]
    
    if update_fields:
        contacts.update_one(
            {"_id": ObjectId(contact_id)},
            {"$set": update_fields}
        )
    
    return {"message": "Contact updated successfully"}


# ----------------------------------
# DELETE CONTACT (CDC MEMBER)
# ----------------------------------
@router.delete("/contacts/{contact_id}")
def delete_contact(contact_id: str, cdc_member=Depends(require_cdc_member)):
    """CDC Member deletes a contact"""
    contacts.delete_one({"_id": ObjectId(contact_id)})
    return {"message": "Contact deleted successfully"}


# ----------------------------------
# GET HIERARCHY
# ----------------------------------
@router.get("/hierarchy")
def get_placement_hierarchy(user=Depends(student_auth)):
    """Get the placement team organizational hierarchy"""
    hierarchy = {
        "structure": [
            {
                "level": 1,
                "title": "Training & Placement Officer (TPO)",
                "description": "Overall in-charge of placement activities",
                "contactFor": ["Policy decisions", "Major concerns", "Final approvals"]
            },
            {
                "level": 2,
                "title": "Placement Coordinators",
                "description": "Manage day-to-day placement operations",
                "contactFor": ["Drive scheduling", "Student queries", "Company coordination"]
            },
            {
                "level": 3,
                "title": "Department HODs",
                "description": "Departmental placement support",
                "contactFor": ["Branch-specific issues", "Eligibility queries", "Academic concerns"]
            },
            {
                "level": 4,
                "title": "Student Coordinators",
                "description": "Peer support and assistance",
                "contactFor": ["General doubts", "Process clarification", "Peer guidance"]
            }
        ],
        "escalationPath": "Student Coordinator → Placement Coordinator → HOD → TPO"
    }
    
    return hierarchy
