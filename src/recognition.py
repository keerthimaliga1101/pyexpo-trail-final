from scipy.spatial.distance import cosine
import numpy as np


def find_match(live_emb, known_faces):
    """
    Match a live embedding against known face embeddings.
    
    Args:
        live_emb: Embedding from current frame (1D array or list)
        known_faces: Dictionary of {student_name: [embeddings]}
    
    Returns:
        Student name if match found above threshold, None otherwise
    """
    best_match = None
    best_score = 0
    
    # Convert live embedding to 1D array
    try:
        live_emb_arr = np.array(live_emb, dtype=np.float32)
        if live_emb_arr.ndim > 1:
            live_emb_arr = live_emb_arr.flatten()
    except Exception as e:
        print(f"Error processing live embedding: {e}")
        return None
    
    if len(known_faces) == 0:
        return None

    # Compare against all known embeddings
    for student, emb_list in known_faces.items():
        if not isinstance(emb_list, list):
            # Handle case where emb_list is a single embedding
            emb_list = [emb_list]
        
        for emb in emb_list:
            try:
                # Skip if embedding is malformed (e.g., a tuple with bbox)
                if isinstance(emb, (tuple, list)) and len(emb) == 2 and isinstance(emb[1], (tuple, list)):
                    # This looks like (embedding, bbox) - extract just the embedding
                    emb = emb[0]
                
                # Convert to array and ensure it's 1D
                emb_arr = np.array(emb, dtype=np.float32)
                if emb_arr.ndim > 1:
                    emb_arr = emb_arr.flatten()
                
                # Skip if dimensions don't match
                if len(live_emb_arr) != len(emb_arr):
                    continue
                
                # Calculate similarity
                similarity = 1 - cosine(live_emb_arr, emb_arr)

                if similarity > best_score:
                    best_score = similarity
                    best_match = student
                    
            except Exception as e:
                continue

    # Threshold (tuned for webcam)
    if best_score > 0.20:
        return best_match

    return None