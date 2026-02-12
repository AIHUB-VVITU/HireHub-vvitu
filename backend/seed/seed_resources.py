from datetime import datetime
from core.database import resources


def seed_resources():
    """Seed initial resources data"""
    if resources.count_documents({}) == 0:
        print("[INFO] Seeding resources...")
        
        sample_resources = [
            # Aptitude Resources
            {
                "title": "Quantitative Aptitude - Complete Guide",
                "category": "Aptitude",
                "resourceType": "PDF",
                "description": "Comprehensive guide covering all quantitative aptitude topics including profit/loss, time/work, and probability.",
                "url": "https://drive.google.com/file/d/sample-aptitude-guide/view",
                "tags": ["aptitude", "quantitative", "beginner"],
                "uploadedBy": "admin@hirehub.com",
                "uploadedAt": datetime.utcnow(),
                "isActive": True,
                "views": 45,
                "upvotes": 12,
                "upvotedBy": []
            },
            {
                "title": "Logical Reasoning Practice Sets",
                "category": "Aptitude",
                "resourceType": "PDF",
                "description": "100+ logical reasoning questions with detailed solutions for placement preparation.",
                "url": "https://drive.google.com/file/d/sample-logical-reasoning/view",
                "tags": ["aptitude", "logical", "practice"],
                "uploadedBy": "admin@hirehub.com",
                "uploadedAt": datetime.utcnow(),
                "isActive": True,
                "views": 38,
                "upvotes": 9,
                "upvotedBy": []
            },
            
            # Technical Resources
            {
                "title": "Data Structures & Algorithms - Full Course",
                "category": "Technical",
                "resourceType": "Video",
                "description": "Complete DSA course covering arrays, linked lists, trees, graphs, and dynamic programming.",
                "url": "https://www.youtube.com/watch?v=sample-dsa-course",
                "tags": ["dsa", "algorithms", "data-structures"],
                "uploadedBy": "admin@hirehub.com",
                "uploadedAt": datetime.utcnow(),
                "isActive": True,
                "views": 127,
                "upvotes": 34,
                "upvotedBy": []
            },
            {
                "title": "Operating Systems Concepts",
                "category": "Technical",
                "resourceType": "PDF",
                "description": "Core OS concepts: process management, memory management, file systems, and deadlocks.",
                "url": "https://drive.google.com/file/d/sample-os-concepts/view",
                "tags": ["operating-systems", "technical", "concepts"],
                "uploadedBy": "admin@hirehub.com",
                "uploadedAt": datetime.utcnow(),
                "isActive": True,
                "views": 56,
                "upvotes": 15,
                "upvotedBy": []
            },
            {
                "title": "DBMS Interview Questions",
                "category": "Technical",
                "resourceType": "Link",
                "description": "Top 100 DBMS interview questions with answers covering SQL, normalization, and transactions.",
                "url": "https://www.geeksforgeeks.org/dbms-interview-questions",
                "tags": ["dbms", "sql", "interview"],
                "uploadedBy": "admin@hirehub.com",
                "uploadedAt": datetime.utcnow(),
                "isActive": True,
                "views": 89,
                "upvotes": 22,
                "upvotedBy": []
            },
            
            # Coding Resources
            {
                "title": "LeetCode Top 100 Problems",
                "category": "Coding",
                "resourceType": "Link",
                "description": "Must-solve coding problems for technical interviews. Covers all important patterns.",
                "url": "https://leetcode.com/problemset/top-100-liked/",
                "tags": ["coding", "practice", "leetcode"],
                "uploadedBy": "admin@hirehub.com",
                "uploadedAt": datetime.utcnow(),
                "isActive": True,
                "views": 203,
                "upvotes": 56,
                "upvotedBy": []
            },
            {
                "title": "Competitive Programming Guide",
                "category": "Coding",
                "resourceType": "PDF",
                "description": "Complete guide to competitive programming with problem-solving strategies.",
                "url": "https://drive.google.com/file/d/sample-cp-guide/view",
                "tags": ["competitive", "coding", "algorithms"],
                "uploadedBy": "admin@hirehub.com",
                "uploadedAt": datetime.utcnow(),
                "isActive": True,
                "views": 67,
                "upvotes": 18,
                "upvotedBy": []
            },
            
            # HR Resources
            {
                "title": "HR Interview Preparation Guide",
                "category": "HR",
                "resourceType": "PDF",
                "description": "Complete guide covering behavioral questions, STAR method, and common HR scenarios.",
                "url": "https://drive.google.com/file/d/sample-hr-guide/view",
                "tags": ["hr", "interview", "behavioral"],
                "uploadedBy": "admin@hirehub.com",
                "uploadedAt": datetime.utcnow(),
                "isActive": True,
                "views": 112,
                "upvotes": 28,
                "upvotedBy": []
            },
            {
                "title": "Tell Me About Yourself - Guide",
                "category": "HR",
                "resourceType": "Video",
                "description": "How to answer the most common HR interview question effectively.",
                "url": "https://www.youtube.com/watch?v=sample-hr-video",
                "tags": ["hr", "interview", "introduction"],
                "uploadedBy": "admin@hirehub.com",
                "uploadedAt": datetime.utcnow(),
                "isActive": True,
                "views": 94,
                "upvotes": 21,
                "upvotedBy": []
            },
            
            # Mock Tests
            {
                "title": "Infosys Mock Test - Full Length",
                "category": "Mock Tests",
                "resourceType": "Link",
                "description": "Complete Infosys pattern mock test with 60 minutes timer.",
                "url": "https://www.indiabix.com/online-test/infosys/",
                "tags": ["mock-test", "infosys", "aptitude"],
                "uploadedBy": "admin@hirehub.com",
                "uploadedAt": datetime.utcnow(),
                "isActive": True,
                "views": 156,
                "upvotes": 41,
                "upvotedBy": []
            },
            {
                "title": "TCS CodeVita Practice",
                "category": "Mock Tests",
                "resourceType": "Link",
                "description": "TCS CodeVita pattern coding problems for practice.",
                "url": "https://www.hackerrank.com/tcs-codevita-practice",
                "tags": ["mock-test", "tcs", "coding"],
                "uploadedBy": "admin@hirehub.com",
                "uploadedAt": datetime.utcnow(),
                "isActive": True,
                "views": 134,
                "upvotes": 37,
                "upvotedBy": []
            }
        ]
        
        resources.insert_many(sample_resources)
        print(f"[SUCCESS] Seeded {len(sample_resources)} resources")
    else:
        print("[INFO] Resources already seeded")


if __name__ == "__main__":
    seed_resources()
