import os
import cv2
from face_encoder import get_embedding
from database.database import get_all_embeddings, get_all_students

DATASET_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "datasets")

def load_known_faces():
    """
    Load face embeddings from JSON database.
    Falls back to generating from images if no embeddings exist in database.
    """
    # Try to load embeddings directly from database (FAST - data stored as 0s and 1s in JSON)
    known_faces = get_all_embeddings()
    
    if known_faces:
        print(f" Loaded embeddings from JSON database for {len(known_faces)} students")
        return known_faces
    
    # Fallback: Generate embeddings from images (SLOWER)
    print(" No embeddings in database. Generating from images...")
    print("   Run 'python generate_embeddings.py' to store in database")
    
    known_faces = {}
    students_db = get_all_students()
    
    # If database is empty, scan folder
    if not students_db:
        print("Database is empty. Scanning datasets folder...")
        if os.path.exists(DATASET_PATH):
            for student in os.listdir(DATASET_PATH):
                folder = os.path.join(DATASET_PATH, student)
                if os.path.isdir(folder):
                    students_db[student] = {"images": [], "embeddings": []}

    for student in students_db.keys():
        folder = os.path.join(DATASET_PATH, student)
        
        if not os.path.exists(folder):
            continue

        embeddings = []

        for img_name in os.listdir(folder):
            img_path = os.path.join(folder, img_name)
            img = cv2.imread(img_path)

            if img is None:
                continue

            emb = get_embedding(img)

            if emb is not None:
                embeddings.append(emb)

        if embeddings:
            known_faces[student] = embeddings
            print(f" Generated {len(embeddings)} embeddings for {student}")

    if not known_faces:
        print(" No students found!")
    
    return known_faces
