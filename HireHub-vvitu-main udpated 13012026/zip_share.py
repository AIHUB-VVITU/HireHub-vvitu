"""
HireHub Project Zipper
Creates a shareable zip file excluding heavy/unnecessary files
"""
import os
import zipfile
from pathlib import Path
from datetime import datetime

# Folders and files to EXCLUDE from zip
EXCLUDE_PATTERNS = [
    'node_modules',
    '.venv',
    'venv',
    'env',
    '__pycache__',
    '.git',
    '.idea',
    '.vscode',
    'dist',
    'build',
    'uploads',  # User uploaded documents
    '*.pyc',
    '*.pyo',
    '*.log',
    '.DS_Store',
    'Thumbs.db',
    # '.env',  # Sensitive environment variables
    '*.db',
    '*.sqlite',
    '*.sqlite3',
]

def should_exclude(path):
    """Check if path should be excluded from zip"""
    path_str = str(path)
    
    for pattern in EXCLUDE_PATTERNS:
        if pattern in path_str:
            return True
        if path.name == pattern:
            return True
        if pattern.startswith('*') and path.name.endswith(pattern[1:]):
            return True
    
    return False

def create_shareable_zip():
    """Create zip file of HireHub project excluding unnecessary files"""
    
    # Get current directory
    project_dir = Path.cwd()
    project_name = project_dir.name
    
    # Create zip filename with timestamp
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    zip_filename = f"HireHub_Shareable_{timestamp}.zip"
    zip_path = project_dir.parent / zip_filename
    
    print(f"🗜️  Creating shareable zip: {zip_filename}")
    print(f"📂 Source: {project_dir}")
    print(f"💾 Output: {zip_path}")
    print(f"\n🚫 Excluding: {', '.join(EXCLUDE_PATTERNS[:8])}...\n")
    
    included_count = 0
    excluded_count = 0
    total_size = 0
    
    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(project_dir):
            root_path = Path(root)
            
            # Remove excluded directories from dirs list (prevents os.walk from entering them)
            dirs[:] = [d for d in dirs if not should_exclude(root_path / d)]
            
            for file in files:
                file_path = root_path / file
                
                # Skip if excluded
                if should_exclude(file_path):
                    excluded_count += 1
                    continue
                
                # Add to zip with relative path
                relative_path = file_path.relative_to(project_dir.parent)
                zipf.write(file_path, relative_path)
                
                included_count += 1
                total_size += file_path.stat().st_size
                
                # Show progress every 100 files
                if included_count % 100 == 0:
                    print(f"  ✓ Added {included_count} files...")
    
    zip_size = zip_path.stat().st_size
    
    print(f"\n✅ Zip created successfully!")
    print(f"📊 Statistics:")
    print(f"   • Files included: {included_count}")
    print(f"   • Files excluded: {excluded_count}")
    print(f"   • Original size: {total_size / (1024*1024):.2f} MB")
    print(f"   • Zip size: {zip_size / (1024*1024):.2f} MB")
    print(f"   • Compression: {(1 - zip_size/total_size)*100:.1f}%")
    print(f"\n📦 Share this file: {zip_filename}")
    print(f"\n📝 Your friends should:")
    print(f"   1. Extract the zip")
    print(f"   2. Backend: python -m venv .venv → .venv\\Scripts\\activate → pip install -r requirements.txt")
    print(f"   3. Frontend: npm install")
    print(f"   4. Create .env file with MongoDB connection string")

if __name__ == "__main__":
    try:
        create_shareable_zip()
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
