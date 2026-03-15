"""
View and inspect the students database
Shows all stored data including embeddings
"""
import sys
sys.path.append('backend')
from database import load_db, get_database_stats, get_all_students
import json

def view_database():
    """Display database contents in a readable format"""
    
    print("=" * 70)
    print("STUDENTS DATABASE VIEWER")
    print("=" * 70)
    
    # Get statistics
    stats = get_database_stats()
    
    print("\n DATABASE STATISTICS:")
    print(f"   Total Students: {stats['total_students']}")
    print(f"   Total Images: {stats['total_images']}")
    print(f"   Total Embeddings: {stats['total_embeddings']}")
    print(f"   Last Updated: {stats['last_updated']}")
    
    # Get all students
    students = get_all_students()
    
    if not students:
        print("\n Database is empty!")
        print("   Run 'python generate_embeddings.py' to populate it.")
        return
    
    print("\n" + "=" * 70)
    print("STUDENT RECORDS:")
    print("=" * 70)
    
    for i, (name, data) in enumerate(students.items(), 1):
        print(f"\n{i}.  {name}")
        print(f"   Roll Number: {data.get('roll_number', 'N/A')}")
        print(f"   Created: {data.get('created_at', 'N/A')}")
        print(f"   Images: {len(data.get('images', []))}")
        print(f"   Embeddings: {len(data.get('embeddings', []))}")
        
        # Show first few images
        images = data.get('images', [])
        if images:
            print(f"   Image Files:")
            for img in images[:5]:  # Show first 5
                print(f"      - {img}")
            if len(images) > 5:
                print(f"      ... and {len(images) - 5} more")
        
        # Show embedding info
        embeddings = data.get('embeddings', [])
        if embeddings:
            first_emb = embeddings[0]
            print(f"   Embedding Details:")
            print(f"      - Dimension: {len(first_emb)} features")
            print(f"      - Sample values: {first_emb[:5]}... (showing first 5)")
            print(f"      - Data type: Numerical array (stored as JSON)")
    
    print("\n" + "=" * 70)
    print("✓ All face data is stored as numerical arrays in JSON format")
    print("=" * 70)

def view_raw_json():
    """Display raw JSON structure"""
    print("\n" + "=" * 70)
    print("RAW JSON DATABASE (Partial View)")
    print("=" * 70)
    
    db = load_db()
    
    # Show structure without full embeddings (they're large)
    display_db = {
        "metadata": db.get("metadata", {}),
        "students": {}
    }
    
    for name, data in db.get("students", {}).items():
        display_db["students"][name] = {
            "roll_number": data.get("roll_number"),
            "images": data.get("images", []),
            "embeddings": f"[{len(data.get('embeddings', []))} arrays]",
            "created_at": data.get("created_at")
        }
    
    print(json.dumps(display_db, indent=2))

if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1 and sys.argv[1] == "--raw":
        view_raw_json()
    else:
        view_database()
        
    print("\n Tip: Use 'python view_database.py --raw' to see JSON structure")
