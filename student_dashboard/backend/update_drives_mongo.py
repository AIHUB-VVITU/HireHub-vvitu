"""
Standalone MongoDB updater - no dependencies on project structure
Just update MongoDB URI below and run: python update_drives_mongo.py
"""
from pymongo import MongoClient
from datetime import datetime, timedelta

# UPDATE THIS with your MongoDB connection string
MONGO_URI = "mongodb://localhost:27017/"  # Change if your MongoDB is elsewhere
DATABASE_NAME = "hirehub"  # Change if your database name is different
COLLECTION_NAME = "drives"

def update_drives():
    """Update all 4 existing drives with new job description fields"""
    try:
        client = MongoClient(MONGO_URI)
        db = client[DATABASE_NAME]
        drives = db[COLLECTION_NAME]
        
        print("🔄 Connecting to MongoDB...")
        print(f"📁 Database: {DATABASE_NAME}")
        print(f"📦 Collection: {COLLECTION_NAME}\n")
        
        # Update DRIVE001 - Infosys
        result1 = drives.update_one(
            {"driveCode": "DRIVE001"},
            {"$set": {
                "responsibilities": [
                    "Design and develop software applications",
                    "Write clean, maintainable code",
                    "Participate in code reviews",
                    "Collaborate with cross-functional teams",
                    "Debug and troubleshoot application issues"
                ],
                "requiredSkills": ["Java", "Python", "SQL", "Problem Solving", "Communication Skills"],
                "preferredSkills": ["Spring Boot", "React", "Git", "Agile Methodologies"]
            }}
        )
        if result1.modified_count > 0:
            print("✅ Updated DRIVE001 - Infosys")
        else:
            print("⚠️  DRIVE001 - Infosys (no changes or not found)")
        
        # Update DRIVE002 - TCS
        result2 = drives.update_one(
            {"driveCode": "DRIVE002"},
            {"$set": {
                "responsibilities": [
                    "Develop and maintain software solutions",
                    "Work on multiple client projects",
                    "Follow Agile/Scrum methodologies",
                    "Participate in client communication",
                    "Document technical specifications"
                ],
                "requiredSkills": ["C", "C++", "Java", "Communication Skills", "Analytical Thinking"],
                "preferredSkills": ["HTML", "CSS", "JavaScript", "SQL", "Basic Cloud Knowledge"]
            }}
        )
        if result2.modified_count > 0:
            print("✅ Updated DRIVE002 - TCS")
        else:
            print("⚠️  DRIVE002 - TCS (no changes or not found)")
        
        # Update DRIVE003 - Google
        result3 = drives.update_one(
            {"driveCode": "DRIVE003"},
            {"$set": {
                "responsibilities": [
                    "Design scalable systems and architectures",
                    "Write high-performance, production-ready code",
                    "Mentor junior engineers and conduct code reviews",
                    "Lead technical discussions and design reviews",
                    "Participate in on-call rotations",
                    "Contribute to open-source projects"
                ],
                "requiredSkills": ["Data Structures", "Algorithms", "System Design", "Python", "Java", "C++", "Problem Solving"],
                "preferredSkills": ["Distributed Systems", "Cloud (GCP/AWS)", "Kubernetes", "Go", "Machine Learning", "Microservices"]
            }}
        )
        if result3.modified_count > 0:
            print("✅ Updated DRIVE003 - Google")
        else:
            print("⚠️  DRIVE003 - Google (no changes or not found)")
        
        # Update DRIVE004 - Amazon
        result4 = drives.update_one(
            {"driveCode": "DRIVE004"},
            {"$set": {
                "responsibilities": [
                    "Build and scale distributed systems",
                    "Write efficient, testable, and maintainable code",
                    "Participate in on-call rotations",
                    "Design RESTful APIs and microservices",
                    "Collaborate with product managers and designers"
                ],
                "requiredSkills": ["Java", "Python", "Data Structures", "Algorithms", "System Design", "OOP"],
                "preferredSkills": ["AWS", "Docker", "Microservices", "NoSQL", "React", "Kubernetes"]
            }}
        )
        if result4.modified_count > 0:
            print("✅ Updated DRIVE004 - Amazon")
        else:
            print("⚠️  DRIVE004 - Amazon (no changes or not found)")
        
        total_updated = sum([
            result1.modified_count,
            result2.modified_count,
            result3.modified_count,
            result4.modified_count
        ])
        
        print(f"\n🎉 Successfully updated {total_updated} drives!")
        print("\n💡 Next steps:")
        print("   1. Refresh your frontend (Ctrl+Shift+R)")
        print("   2. Check the Job Description section in Overview tab")
        print("   3. You should now see responsibilities and skills!")
        
        client.close()
        
    except Exception as e:
        print(f"\n❌ Error occurred: {e}")
        print("\n🔧 Troubleshooting:")
        print("   1. Make sure MongoDB is running")
        print("   2. Check if MONGO_URI is correct")
        print("   3. Verify database and collection names")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    print("=" * 60)
    print("  📝 MongoDB Drive Updater - Job Description Fields")
    print("=" * 60)
    print()
    update_drives()
    print()
    print("=" * 60)
