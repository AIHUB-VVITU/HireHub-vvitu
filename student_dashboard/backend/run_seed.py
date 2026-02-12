"""
Simple seed runner - Run this from the backend directory
Usage: python run_seed.py
"""
import sys
from pathlib import Path

# Add backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

# Now import and run the seed function
from scripts.seed.seed_drives import seed_drives

if __name__ == "__main__":
    print("🌱 Starting drive seeding...")
    try:
        seed_drives()
        print("✅ Seeding completed successfully!")
    except Exception as e:
        print(f"❌ Error during seeding: {e}")
        import traceback
        traceback.print_exc()
