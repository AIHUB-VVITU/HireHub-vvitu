from core.database import profiles
from datetime import datetime

# Update papai@gmail.com profile with year
result = profiles.update_one(
    {"email": "papai@gmail.com"},
    {"$set": {
        "year": "Final Year",
        "currentYear": "Final Year",
        "updatedAt": datetime.utcnow()
    }}
)

print(f"Updated {result.modified_count} profile(s)")

# Verify the update
profile = profiles.find_one({"email": "papai@gmail.com"})
print(f"\nVerification:")
print(f"  Year: {profile.get('year')}")
print(f"  CurrentYear: {profile.get('currentYear')}")
print(f"  Branch: {profile.get('branch')}")
print(f"  CGPA: {profile.get('cgpa')}")
