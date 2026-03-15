import cv2
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from face_encoder import get_embedding
from dataset_loader import load_known_faces
from recognition import find_match


# =========================
# Load Dataset
# =========================

known_faces = load_known_faces()
print("Students loaded:", list(known_faces.keys()))


# =========================
# Open Webcam
# =========================

camera = None
for cam_index in (1, 0):
    camera = cv2.VideoCapture(cam_index, cv2.CAP_DSHOW)
    if camera.isOpened():
        print(f"Camera started on index {cam_index}...")
        break
if camera is None or not camera.isOpened():
    raise RuntimeError("Could not open webcam")


# =========================
# Main Loop
# =========================

while True:

    ret, frame = camera.read()
    if not ret:
        continue

    emb_results = get_embedding(frame)
    detected_labels = []

    for live_emb, bbox in emb_results:
        student = find_match(live_emb, known_faces)
        detected_labels.append(student if student else "Unknown")

        # Draw bounding box
        x1, y1, x2, y2 = bbox
        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)

        # Put label above the box (or Unknown)
        label = student if student else "Unknown"
        color = (0, 255, 0) if student else (0, 0, 255)
        cv2.putText(frame, label, (x1, max(y1 - 10, 20)),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.8, color, 2)

    if detected_labels:
        print("Detected:", ", ".join(detected_labels))

    cv2.imshow("Live Attendance Prototype", frame)

    if cv2.waitKey(1) == 27:
        break


camera.release()
cv2.destroyAllWindows()