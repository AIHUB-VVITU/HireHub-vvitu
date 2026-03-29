"""
Seed Alumni Users and Posts
Creates demo alumni accounts and sample alumni posts for testing
"""
from shared.core.database import users, alumni_posts, db
from datetime import datetime, timedelta
import bcrypt


def hash_password(password: str) -> str:
    """Hash password using bcrypt"""
    return bcrypt.hashpw(
        password.encode("utf-8"),
        bcrypt.gensalt()
    ).decode("utf-8")


async def seed_alumni():
    """Create alumni users and posts"""
    
    print("=" * 60)
    print("🌱 Starting Alumni data seeding...")
    print("=" * 60)
    
    # Test password for all demo accounts
    test_password = hash_password("password123")
    
    # 1. Create demo Alumni users
    alumni_users_data = [
        {
            "firstName": "Priya",
            "lastName": "Sharma",
            "email": "alumni@vvit.net",
            "phone": "9876543220",
            "password": test_password,
            "role": "alumni",
            "graduationYear": 2020,
            "currentCompany": "Google",
            "currentPosition": "Software Engineer",
            "createdAt": datetime.utcnow(),
            "isActive": True
        },
        {
            "firstName": "Arun",
            "lastName": "Kumar",
            "email": "arun.kumar@alumni.vvit.net",
            "phone": "9876543221",
            "password": test_password,
            "role": "alumni",
            "graduationYear": 2019,
            "currentCompany": "Microsoft",
            "currentPosition": "Senior Software Developer",
            "createdAt": datetime.utcnow(),
            "isActive": True
        },
        {
            "firstName": "Sneha",
            "lastName": "Reddy",
            "email": "sneha.reddy@alumni.vvit.net",
            "phone": "9876543222",
            "password": test_password,
            "role": "alumni",
            "graduationYear": 2021,
            "currentCompany": "Amazon",
            "currentPosition": "Product Manager",
            "createdAt": datetime.utcnow(),
            "isActive": True
        }
    ]
    
    alumni_user_ids = []
    
    for alumni_data in alumni_users_data:
        existing_user = users.find_one({"email": alumni_data["email"]})
        
        if existing_user:
            print(f"✅ Alumni user already exists: {alumni_data['email']}")
            alumni_user_ids.append(existing_user["_id"])
        else:
            result = users.insert_one(alumni_data)
            alumni_user_ids.append(result.inserted_id)
            print(f"✅ Created alumni user: {alumni_data['firstName']} {alumni_data['lastName']} ({alumni_data['email']})")
    
    print(f"\n✅ Total alumni users: {len(alumni_user_ids)}")
    
    # 2. Create sample alumni posts
    print("\n📝 Creating sample alumni posts...")
    
    sample_posts = [
        # Career Advice Posts
        {
            "postType": "career_advice",
            "alumniId": str(alumni_user_ids[0]),
            "authorName": "Priya Sharma",
            "authorCompany": "Google",
            "authorPosition": "Software Engineer",
            "isVerified": False,
            "topic": "Breaking into FAANG Companies",
            "advice": "Focus on data structures and algorithms. Practice LeetCode daily. System design is crucial for senior roles. Don't neglect behavioral interviews - they matter just as much as technical skills.",
            "targetAudience": ["Final Year Students", "Pre-Final Year Students"],
            "tags": ["FAANG", "Interview Prep", "DSA", "Career Growth"],
            "likes": 45,
            "comments": 12,
            "createdAt": datetime.utcnow() - timedelta(days=5),
            "visibility": "public"
        },
        {
            "postType": "career_advice",
            "alumniId": str(alumni_user_ids[2]),
            "authorName": "Sneha Reddy",
            "authorCompany": "Amazon",
            "authorPosition": "Product Manager",
            "topic": "Transitioning from Developer to Product Manager",
            "advice": "Start by understanding the business side of your current projects. Learn about user research, product strategy, and stakeholder management. Build a portfolio of product thinking exercises and case studies.",
            "targetAudience": ["All Students", "Aspiring PMs"],
            "tags": ["Product Management", "Career Switch", "PM Interview"],
            "likes": 32,
            "comments": 8,
            "createdAt": datetime.utcnow() - timedelta(days=3),
            "visibility": "public"
        },
        
        # Success Story Posts
        {
            "postType": "success_story",
            "alumniId": str(alumni_user_ids[0]),
            "authorName": "Priya Sharma",
            "authorCompany": "Google",
            "authorPosition": "Software Engineer",
            "currentCompany": "Google",
            "currentPosition": "Software Engineer",
            "salary": "₹35 LPA",
            "story": "Started my journey at VVIT in 2016. Participated in hackathons, contributed to open source, and consistently practiced coding. Got placed in TCS during campus placements (₹3.5 LPA). After 2 years, switched to a startup (₹12 LPA). Worked hard, improved my system design skills, and finally cracked Google in 2022. The key is consistent learning and never giving up!",
            "keyLearnings": ["Never stop learning", "Open source contributions helped a lot", "Campus placements are just the start", "Patience and persistence pay off"],
            "tags": ["Success Story", "Google", "Career Journey"],
            "likes": 89,
            "comments": 24,
            "createdAt": datetime.utcnow() - timedelta(days=7),
            "visibility": "public"
        },
        {
            "postType": "success_story",
            "alumniId": str(alumni_user_ids[1]),
            "authorName": "Arun Kumar",
            "authorCompany": "Microsoft",
            "authorPosition": "Senior Software Developer",
            "currentCompany": "Microsoft",
            "currentPosition": "Senior Software Developer",
            "salary": "₹42 LPA",
            "story": "My journey from VVIT CSE batch 2019. Got placed in Infosys (₹3.5 LPA) during campus. Learned .NET and Azure on the job. After 18 months, moved to a product company (₹15 LPA). Built expertise in cloud technologies and got certified in Azure. Microsoft reached out via LinkedIn after seeing my profile and projects. Currently working on Azure infrastructure.",
            "keyLearnings": ["Build strong LinkedIn presence", "Certifications do matter", "Network with industry professionals", "Keep your skills updated"],
            "tags": ["Microsoft", "Azure", "Cloud Computing"],
            "likes": 67,
            "comments": 19,
            "createdAt": datetime.utcnow() - timedelta(days=10),
            "visibility": "public"
        },
        
        # Industry Insights Posts
        {
            "postType": "industry_insights",
            "alumniId": str(alumni_user_ids[1]),
            "authorName": "Arun Kumar",
            "authorCompany": "Microsoft",
            "authorPosition": "Senior Software Developer",
            "industry": "Cloud Computing",
            "trends": ["AI/ML integration in cloud services", "Serverless architecture growth", "Kubernetes dominance", "Edge computing expansion"],
            "skills": ["Docker", "Kubernetes", "Terraform", "AWS/Azure/GCP", "Python", "Go"],
            "insights": "Cloud computing is no longer optional - it's essential. Companies are moving from lift-and-shift to cloud-native applications. The demand for DevOps and SRE roles is skyrocketing. Learn Infrastructure as Code (IaC) tools like Terraform. Understanding multi-cloud strategies is becoming important.",
            "futureOutlook": "The future is multi-cloud and AI-integrated. Expect more automation, better security tools, and continued growth in edge computing. Sustainability in cloud computing will become a key focus area.",
            "tags": ["Cloud", "DevOps", "Industry Trends"],
            "likes": 54,
            "comments": 15,
            "createdAt": datetime.utcnow() - timedelta(days=2),
            "visibility": "public"
        },
        {
            "postType": "industry_insights",
            "alumniId": str(alumni_user_ids[2]),
            "authorName": "Sneha Reddy",
            "authorCompany": "Amazon",
            "authorPosition": "Product Manager",
            "industry": "Product Management",
            "trends": ["AI-powered product features", "Data-driven decision making", "Customer obsession", "Agile methodologies"],
            "skills": ["SQL", "Data Analysis", "User Research", "Wireframing", "Stakeholder Management", "Strategic Thinking"],
            "insights": "Product Management is becoming more data-driven. You need to be comfortable with SQL, analytics tools, and A/B testing frameworks. Understanding user psychology and behavioral economics gives you an edge. Technical PMs who can code have an advantage.",
            "futureOutlook": "AI will augment PM work, not replace it. Focus on strategic thinking, empathy, and problem-solving. The role will evolve to include more AI/ML product strategy and ethical considerations.",
            "tags": ["Product Management", "PM Skills", "Product Strategy"],
            "likes": 41,
            "comments": 11,
            "createdAt": datetime.utcnow() - timedelta(days=1),
            "visibility": "public"
        },
        
        # Q&A Posts
        {
            "postType": "q_and_a",
            "alumniId": str(alumni_user_ids[0]),
            "authorName": "Priya Sharma",
            "authorCompany": "Google",
            "authorPosition": "Software Engineer",
            "question": "Should I focus on competitive programming or development projects for placements?",
            "answer": "Both are important, but it depends on your target companies. For product-based companies (Google, Microsoft, Amazon), strong competitive programming skills are crucial - they heavily test DSA in interviews. For service-based companies, projects matter more. My advice: Build 2-3 solid projects to showcase your development skills, but dedicate significant time to DSA practice. Aim for at least 300-400 LeetCode problems before placement season.",
            "tags": ["Placements", "Competitive Programming", "Projects"],
            "likes": 78,
            "comments": 23,
            "createdAt": datetime.utcnow() - timedelta(days=4),
            "visibility": "public"
        },
        {
            "postType": "q_and_a",
            "alumniId": str(alumni_user_ids[1]),
            "authorName": "Arun Kumar",
            "authorCompany": "Microsoft",
            "authorPosition": "Senior Software Developer",
            "question": "How important is CGPA for off-campus opportunities?",
            "answer": "For campus placements, CGPA matters as companies set cutoffs. For off-campus, it matters less - your skills, projects, and experience take priority. Most companies ask for CGPA only during background verification. However, maintain at least 7.0+ to keep doors open. Focus more on building real-world skills, contributing to open source, and networking. My CGPA was 7.8, and it never held me back in off-campus interviews.",
            "tags": ["CGPA", "Off-Campus", "Career Advice"],
            "likes": 62,
            "comments": 17,
            "createdAt": datetime.utcnow() - timedelta(days=6),
            "visibility": "public"
        }
    ]
    
    # Clear existing posts by these alumni (for re-seeding)
    alumni_posts.delete_many({"alumniId": {"$in": [str(uid) for uid in alumni_user_ids]}})
    
    # Insert posts
    if sample_posts:
        result = alumni_posts.insert_many(sample_posts)
        print(f"✅ Created {len(result.inserted_ids)} alumni posts")
        
        # Print post summary
        post_types = {}
        for post in sample_posts:
            post_type = post['postType']
            post_types[post_type] = post_types.get(post_type, 0) + 1
        
        print("\n📊 Post Distribution:")
        for post_type, count in post_types.items():
            print(f"   - {post_type}: {count}")
    
    print("\n" + "=" * 60)
    print("✅ Alumni seeding completed successfully!")
    print("=" * 60)
    print("\n🔑 Demo Alumni Credentials:")
    print("   Email: alumni@vvit.net")
    print("   Password: password123")
    print("\n   Email: arun.kumar@alumni.vvit.net")
    print("   Password: password123")
    print("\n   Email: sneha.reddy@alumni.vvit.net")
    print("   Password: password123")
    print("=" * 60)


if __name__ == "__main__":
    import asyncio
    asyncio.run(seed_alumni())
