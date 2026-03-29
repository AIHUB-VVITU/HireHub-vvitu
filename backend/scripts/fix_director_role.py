"""
Quick fix for directoor@vvit.net role issue
Updates user role to cdc_director
"""
from shared.core.database import users

def fix_director_role():
    """Fix role for directoor@vvit.net"""
    
    # Update directoor@vvit.net to have cdc_director role
    result = users.update_one(
        {"email": "directoor@vvit.net"},
        {"$set": {"role": "cdc_director"}}
    )
    
    if result.matched_count > 0:
        print(f"✅ Fixed role for directoor@vvit.net to cdc_director")
        
        # Verify the change
        user = users.find_one({"email": "directoor@vvit.net"})
        print(f"   Current role: {user.get('role')}")
    else:
        print("❌ User directoor@vvit.net not found")
    
    # Also fix director@vvit.net if it exists
    result2 = users.update_one(
        {"email": "director@vvit.net"},
        {"$set": {"role": "cdc_director"}}
    )
    
    if result2.matched_count > 0:
        print(f"✅ Fixed role for director@vvit.net to cdc_director")

if __name__ == "__main__":
    print("🔧 Fixing director role...")
    fix_director_role()
    print("✅ Done!")
