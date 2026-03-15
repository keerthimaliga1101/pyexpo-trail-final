"""

"""
import os
import sys
import cv2

# Add parent directory to path so we can import modules
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database.database import add_student, add_embedding_to_student, get_database_stats, init_db
from src.face_encoder import get_embedding

DATASETS_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "datasets")

def generate_embeddings_for_all():
    
    print("=" * 60)
    print("FACE EMBEDDING GENERATOR - Converting Images to JSON Data")
    print("=" * 60)
    
    # Initialize database
    init_db()
    
    if not os.path.exists(DATASETS_PATH):
        print(f"\n Error: '{DATASETS_PATH}' folder not found!")
        return
    
    students = [d for d in os.listdir(DATASETS_PATH) 
                if os.path.isdir(os.path.join(DATASETS_PATH, d))]
    
    if not students:
        print(f"\n No student folders found in '{DATASETS_PATH}'")
        return
    
    print(f"\nFound {len(students)} student(s) to process")
    print("-" * 60)
    
    total_embeddings = 0
    total_images = 0
    failed_images = 0
    
    for student_name in students:
        print(f"\n Processing: {student_name}")
        student_folder = os.path.join(DATASETS_PATH, student_name)
        
        # Add student to database (with default roll number)
        add_student(student_name, "N/A")
        
        image_files = [f for f in os.listdir(student_folder) 
                      if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
        
        print(f"   Found {len(image_files)} image(s)")
        
        for img_name in image_files:
            img_path = os.path.join(student_folder, img_name)
            total_images += 1
            
            # Read image
            img = cv2.imread(img_path)
            
            if img is None:
                print(f"    Failed to read: {img_name}")
                failed_images += 1
                continue
            
            # Generate embedding (facial feature extraction)
            emb_results = get_embedding(img)
            
            if emb_results and len(emb_results) > 0:
                face_emb, bbox = emb_results[0]  # Extract embedding and bbox from tuple
                # Store embedding in JSON database
                add_embedding_to_student(student_name, img_path, face_emb)
                total_embeddings += 1
                print(f"    {img_name} - Embedding generated and stored")
            else:
                print(f"    {img_name} - No face detected")
                failed_images += 1
    
    print("\n" + "=" * 60)
    print("GENERATION COMPLETE")
    print("=" * 60)
    print(f"Total images processed: {total_images}")
    print(f"Embeddings generated: {total_embeddings}")
    print(f"Failed/No face: {failed_images}")
    
    # Show database stats
    stats = get_database_stats()
    print("\n Database Statistics:")
    print(f"   Students: {stats['total_students']}")
    print(f"   Images: {stats['total_images']}")
    print(f"   Embeddings: {stats['total_embeddings']}")
    print(f"   Last updated: {stats['last_updated']}")
    
    print("\n All embeddings are now stored in 'students_db.json'")
    print(" Face recognition will load data directly from JSON (FAST!)")
    print("=" * 60)

if __name__ == "__main__":
    try:
        generate_embeddings_for_all()
    except Exception as e:
        print(f"\n Error occurred: {e}")
        import traceback
        traceback.print_exc()
