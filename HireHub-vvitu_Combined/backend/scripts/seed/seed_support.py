from datetime import datetime
from shared.core.database import db

placement_contacts = db.placement_contacts


def seed_support_contacts():
    """Seed placement team contact directory"""
    if placement_contacts.count_documents({}) == 0:
        print("[INFO] Seeding support contacts...")
        
        contacts = [
            {
                "name": "Dr. Rajesh Kumar",
                "role": "Training & Placement Officer",
                "department": "Administration",
                "email": "tpo@college.edu",
                "phone": "+91-9876543210",
                "officeHours": "Monday - Friday, 9:00 AM - 5:00 PM",
                "responsibilities": [
                    "Overall placement strategy and coordination",
                    "Company relations and MOU signing",
                    "Final approvals for placement drives",
                    "Policy decisions"
                ],
                "priority": 1,
                "isAvailable": True,
                "createdAt": datetime.utcnow()
            },
            {
                "name": "Ms. Priya Sharma",
                "role": "Placement Coordinator",
                "department": "Computer Science",
                "email": "priya.coordinator@college.edu",
                "phone": "+91-9876543211",
                "officeHours": "Monday - Saturday, 9:00 AM - 6:00 PM",
                "responsibilities": [
                    "Schedule placement drives",
                    "Student communication and queries",
                    "Drive logistics and coordination",
                    "Document verification"
                ],
                "priority": 2,
                "isAvailable": True,
                "createdAt": datetime.utcnow()
            },
            {
                "name": "Mr. Amit Patel",
                "role": "Placement Coordinator",
                "department": "Electronics & Communication",
                "email": "amit.coordinator@college.edu",
                "phone": "+91-9876543212",
                "officeHours": "Monday - Saturday, 9:00 AM - 6:00 PM",
                "responsibilities": [
                    "Technical aptitude test coordination",
                    "Interview scheduling",
                    "Student feedback collection",
                    "Company follow-ups"
                ],
                "priority": 3,
                "isAvailable": True,
                "createdAt": datetime.utcnow()
            },
            {
                "name": "Dr. Sunita Reddy",
                "role": "HOD - Computer Science",
                "department": "Computer Science",
                "email": "hod.cse@college.edu",
                "phone": "+91-9876543213",
                "officeHours": "Monday - Friday, 10:00 AM - 4:00 PM",
                "responsibilities": [
                    "CSE student placement guidance",
                    "Academic eligibility verification",
                    "Branch-specific concerns",
                    "Faculty coordination"
                ],
                "priority": 4,
                "isAvailable": True,
                "createdAt": datetime.utcnow()
            },
            {
                "name": "Mr. Vikram Singh",
                "role": "HOD - Mechanical",
                "department": "Mechanical Engineering",
                "email": "hod.mech@college.edu",
                "phone": "+91-9876543214",
                "officeHours": "Monday - Friday, 10:00 AM - 4:00 PM",
                "responsibilities": [
                    "Mechanical student placement guidance",
                    "Core company coordination",
                    "Branch eligibility support"
                ],
                "priority": 5,
                "isAvailable": True,
                "createdAt": datetime.utcnow()
            },
            {
                "name": "Rahul Verma",
                "role": "Student Coordinator",
                "department": "Computer Science - Final Year",
                "email": "rahul.student@college.edu",
                "phone": "+91-9876543215",
                "officeHours": "Monday - Saturday, 8:00 AM - 8:00 PM",
                "responsibilities": [
                    "Peer guidance and support",
                    "Drive announcements distribution",
                    "Student doubt resolution",
                    "Event coordination assistance"
                ],
                "priority": 6,
                "isAvailable": True,
                "createdAt": datetime.utcnow()
            },
            {
                "name": "Sneha Gupta",
                "role": "Student Coordinator",
                "department": "Electronics - Final Year",
                "email": "sneha.student@college.edu",
                "phone": "+91-9876543216",
                "officeHours": "Monday - Saturday, 8:00 AM - 8:00 PM",
                "responsibilities": [
                    "WhatsApp group management",
                    "Interview experience collection",
                    "Resource sharing",
                    "General student support"
                ],
                "priority": 7,
                "isAvailable": True,
                "createdAt": datetime.utcnow()
            }
        ]
        
        placement_contacts.insert_many(contacts)
        print(f"[SUCCESS] Seeded {len(contacts)} support contacts")
    else:
        print("[INFO] Support contacts already seeded")


if __name__ == "__main__":
    seed_support_contacts()
