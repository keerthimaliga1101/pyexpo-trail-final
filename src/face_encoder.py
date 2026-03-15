try:
    from insightface.app import FaceAnalysis
except Exception as e:
    msg = (
        "Missing dependency 'insightface'.\n"
        "Install it with: pip install insightface\n"
        "If installation succeeds but import still fails, ensure you have a supported "
        "Python version and required wheels (see insightface docs)."
    )
    raise ImportError(msg) from e

import cv2
import numpy as np

app = FaceAnalysis()
app.prepare(ctx_id=0, det_size=(320, 320))

def get_embedding(frame):
    """Returns list of (embedding, bbox) for all detected faces."""
    faces = app.get(frame)
    results = []
    for face in faces:
        emb = face.embedding
        bbox = face.bbox.astype(int)
        results.append((emb, bbox))
    return results

def get_masked_embedding(frame, bbox):
    """Get embedding for masked face (upper face only)"""
    x1, y1, x2, y2 = bbox
    face_region = frame[y1:y2, x1:x2]
    
    if face_region.size == 0:
        return None
    
    h, w = face_region.shape[:2]
    # Extract upper 60% (forehead and eyes visible through mask)
    upper_60 = face_region[0:int(h * 0.6), 0:w]
    
    # Get embedding for masked region
    faces = app.get(upper_60)
    if faces:
        return faces[0].embedding

    return None