#!/usr/bin/env python3
"""
Helper script to check current available drives and which ones a student has applied for.
Shows student info (roll number, name, email, branch) alongside drive application status.

Usage:
    python check_student_drive_applications.py <student_email>
    
Example:
    python check_student_drive_applications.py john.doe@example.com
"""

import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from shared.core.database import drives, applications, profiles
from bson import ObjectId
from datetime import datetime

def get_student_info(email):
    """Fetch student profile information."""
    student = profiles.find_one({"email": email})
    if not student:
        return None
    
    return {
        "email": email,
        "name": f"{student.get('firstName', '')} {student.get('lastName', '')}".strip(),
        "rollNumber": student.get("rollNumber") or student.get("rollno", "N/A"),
        "branch": student.get("branch") or student.get("department", "N/A"),
        "batch": student.get("batch", "N/A"),
        "cgpa": student.get("cgpa", "N/A")
    }

def get_active_drives():
    """Fetch all active drives."""
    return list(drives.find({
        "$or": [
            {"status": {"$in": ["active", "Active"]}},
            {"status": {"$exists": False}},
            {"status": None}
        ],
        "isExpired": {"$ne": True}
    }).sort("postedDate", -1))

def get_student_applications(email):
    """Get student's applications with drive details."""
    apps = list(applications.find({"email": email}))
    
    # Map drive IDs to application status
    app_map = {}
    for app in apps:
        drive_id = str(app.get("driveId"))
        app_map[drive_id] = {
            "status": app.get("status", "applied"),
            "appliedAt": app.get("appliedAt")
        }
    
    return app_map

def format_date(date_obj):
    """Format MongoDB date objects for display."""
    if not date_obj:
        return "N/A"
    if isinstance(date_obj, datetime):
        return date_obj.strftime("%d-%b-%Y %H:%M")
    return str(date_obj)

def format_row(col1, col2, col3, col4, col5, col6, col7, col8, widths):
    """Format a table row with fixed column widths."""
    row = f"{str(col1):<{widths[0]}} | {str(col2):<{widths[1]}} | {str(col3):<{widths[2]}} | {str(col4):<{widths[3]}} | {str(col5):<{widths[4]}} | {str(col6):<{widths[5]}} | {str(col7):<{widths[6]}} | {str(col8):<{widths[7]}}"
    return row

def main():
    if len(sys.argv) < 2:
        print("❌ Error: Student email required")
        print("\nUsage: python check_student_drive_applications.py <student_email>")
        print("Example: python check_student_drive_applications.py student@example.com")
        sys.exit(1)
    
    student_email = sys.argv[1].strip().lower()
    
    # Get student info
    student_info = get_student_info(student_email)
    if not student_info:
        print(f"❌ Student not found: {student_email}")
        sys.exit(1)
    
    print("\n" + "="*120)
    print("📋 STUDENT PLACEMENT DRIVE APPLICATION STATUS")
    print("="*120)
    
    # Display student info
    print(f"\n👤 Student Information:")
    print(f"   Name:           {student_info['name']}")
    print(f"   Roll Number:    {student_info['rollNumber']}")
    print(f"   Email:          {student_info['email']}")
    print(f"   Branch:         {student_info['branch']}")
    print(f"   Batch:          {student_info['batch']}")
    print(f"   CGPA:           {student_info['cgpa']}")
    
    # Get active drives and applications
    active_drives = get_active_drives()
    app_map = get_student_applications(student_email)
    
    print(f"\n📊 Drive Summary:")
    print(f"   Total Active Drives:    {len(active_drives)}")
    print(f"   Applied Drives:         {len(app_map)}")
    print(f"   Not Applied:            {len(active_drives) - len(app_map)}")
    
    # Display table
    print("\n" + "="*120)
    print("📝 DRIVES LIST:")
    print("="*120)
    
    # Column widths
    widths = [3, 20, 15, 8, 16, 15, 12, 16]
    
    # Print header
    header = format_row("#", "Company", "Role", "CTC", "Deadline", "Application", "Status", "Applied On", widths)
    print(header)
    print("-" * 120)
    
    # Print rows
    for idx, drive in enumerate(active_drives, 1):
        drive_id = str(drive["_id"])
        applied = drive_id in app_map
        
        col1 = idx
        col2 = drive.get("company", "N/A")[:20]
        col3 = drive.get("role", "N/A")[:15]
        col4 = str(drive.get("ctc", "N/A"))[:8]
        col5 = format_date(drive.get("deadline"))[:16]
        col6 = "✅ APPLIED" if applied else "❌ NOT"
        col7 = app_map[drive_id]["status"].upper()[:12] if applied else "-"
        col8 = format_date(app_map[drive_id]["appliedAt"])[:16] if applied else "-"
        
        row = format_row(col1, col2, col3, col4, col5, col6, col7, col8, widths)
        print(row)
    
    print("\n" + "="*120)
    print("Legend:")
    print("  ✅ APPLIED  - You have already applied to this drive")
    print("  ❌ NOT     - You have not applied to this drive yet")
    print("="*120 + "\n")

if __name__ == "__main__":
    main()

