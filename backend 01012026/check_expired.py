from core.database import drives

# Check expired drives
expired = list(drives.find({"isExpired": True}))
active = list(drives.find({"isExpired": False}))

print(f"Expired drives: {len(expired)}")
print(f"Active drives: {len(active)}")

print(f"\nExpired drive details:")
for d in expired:
    print(f"  - {d.get('company')} ({d.get('role')})")

print(f"\nActive drive details:")
for d in active:
    print(f"  - {d.get('company')} ({d.get('role')}) - Deadline: {d.get('deadline')}")
