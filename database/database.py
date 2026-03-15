import json
import os
from datetime import datetime
import numpy as np

# Custom JSON encoder for numpy arrays
class NumpyEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, np.ndarray):
            return obj.tolist()
        elif isinstance(obj, np.floating):
            return float(obj)
        elif isinstance(obj, np.integer):
            return int(obj)
        return super().default(obj)

# Get the database directory
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(SCRIPT_DIR, "database")
DB_FILE = os.path.join(DB_PATH, "students_db.json")
ATTENDANCE_FILE = os.path.join(DB_PATH, "attendance.json")

# Ensure database directory exists
if not os.path.exists(DB_PATH):
    os.makedirs(DB_PATH)


def _new_db_template():
    return {}


def _backup_corrupted_db():
    if not os.path.exists(DB_FILE):
        return

    base_backup_path = DB_FILE + ".backup"
    backup_path = base_backup_path

    if os.path.exists(backup_path):
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        backup_path = f"{base_backup_path}.{timestamp}"

    os.replace(DB_FILE, backup_path)


def _load_json_file(file_path):
    with open(file_path, 'r', encoding='utf-8-sig') as f:
        return json.load(f)

def init_db():
    """Initialize the database file if it doesn't exist"""
    if not os.path.exists(DB_FILE):
        data = _new_db_template()
        save_db(data)
        return data
    
    # Try to load existing file
    try:
        return _load_json_file(DB_FILE)
    except (json.JSONDecodeError, UnicodeDecodeError, OSError):
        print("⚠ Database file corrupted. Backing up and creating new...")
        _backup_corrupted_db()
        
        # Create fresh database
        data = _new_db_template()
        save_db(data)
        return data

def load_db():
    """Load the database from JSON file"""
    try:
        return _load_json_file(DB_FILE)
    except FileNotFoundError:
        return init_db()
    except (json.JSONDecodeError, UnicodeDecodeError, OSError):
        return init_db()

def save_db(data):
    """Save the database to JSON file"""
    with open(DB_FILE, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=4, cls=NumpyEncoder)

def add_student(name, roll_number):
    """Add a new student to the database"""
    db = load_db()
    
    if name not in db:
        db[name] = []
        save_db(db)
        print(f"Student {name} added to database")
    else:
        print(f"Student {name} already exists in database")
    
    return db

def add_embedding_to_student(name, image_path, embedding):
    """Add an embedding (face data) to a student's record
    
    Args:
        name: Student name
        image_path: Path to the image file
        embedding: Numpy array of face embedding (will be converted to list)
    """
    db = load_db()
    
    if name not in db:
        db[name] = []
    
    # Convert numpy array to list for JSON serialization
    if isinstance(embedding, np.ndarray):
        embedding_list = embedding.tolist()
    else:
        embedding_list = embedding
    
    db[name].append(embedding_list)
    save_db(db)
    print(f"Embedding added for {name} - {image_path}")

def get_student(name):
    """Get a student's information from the database"""
    db = load_db()
    if name in db and isinstance(db[name], list):
        return {"embeddings": db[name]}
    return None

def get_all_students():
    """Get all students from the database"""
    db = load_db()
    # In simplified format, students are keys in the root dict
    return {name: {"embeddings": embs} for name, embs in db.items() if isinstance(embs, list)}

def get_student_embeddings(name):
    """Get all embeddings for a student as numpy arrays
    
    Returns:
        List of numpy arrays
    """
    db = load_db()
    if name in db and isinstance(db[name], list):
        embeddings = db[name]
        result = []
        for emb in embeddings:
            try:
                if isinstance(emb, list):
                    arr = np.array(emb, dtype=np.float32)
                else:
                    arr = np.asarray(emb, dtype=np.float32)
                # Flatten if needed and ensure 1D
                arr = arr.flatten()
                result.append(arr)
            except Exception as e:
                print(f"Warning: Could not convert embedding: {e}")
        return result
    return []

def get_all_embeddings():
    """Get all students with their embeddings as numpy arrays
    
    Returns:
        Dictionary: {student_name: [numpy arrays of embeddings]}
    """
    db = load_db()
    result = {}
    
    for student_name, embeddings in db.items():
        if isinstance(embeddings, list) and len(embeddings) > 0:
            result[student_name] = []
            for emb in embeddings:
                try:
                    # Ensure it's a simple 1D array
                    if isinstance(emb, list):
                        arr = np.array(emb, dtype=np.float32)
                    else:
                        arr = np.asarray(emb, dtype=np.float32)
                    
                    # Flatten if needed and ensure 1D
                    arr = arr.flatten()
                    result[student_name].append(arr)
                except Exception as e:
                    print(f"Warning: Could not convert embedding for {student_name}: {e}")
    
    return result

def update_student_roll(name, new_roll):
    """Update a student's roll number (not applicable in simplified format)"""
    print(f"Note: Simplified format doesn't store roll numbers")
    return None

def delete_student(name):
    """Delete a student from the database"""
    db = load_db()
    
    if name in db:
        del db[name]
        save_db(db)
        print(f"Student {name} deleted from database")
    else:
        print(f"Student {name} not found")

def add_attendance_record(name, timestamp, status="Present"):
    """Record attendance for a student
    
    Args:
        name: Student name
        timestamp: ISO format timestamp
        status: Attendance status (Present/Absent/Late)
    """
    try:
        # Load or create attendance file
        if os.path.exists(ATTENDANCE_FILE):
            with open(ATTENDANCE_FILE, 'r') as f:
                attendance_data = json.load(f)
        else:
            attendance_data = {"records": []}
        
        # Add new record
        attendance_data["records"].append({
            "name": name,
            "timestamp": timestamp,
            "status": status
        })
        
        # Save
        with open(ATTENDANCE_FILE, 'w') as f:
            json.dump(attendance_data, f, indent=4)
        
        return True
    except Exception as e:
        print(f"Error recording attendance: {e}")
        return False

def get_database_stats():
    """Get statistics about the database"""
    db = load_db()
    total_students = len([s for s in db if isinstance(db[s], list)])
    total_embeddings = sum(len(db[s]) for s in db if isinstance(db[s], list))
    
    return {
        "total_students": total_students,
        "total_images": total_embeddings,
        "total_embeddings": total_embeddings,
        "last_updated": datetime.now().isoformat()
    }