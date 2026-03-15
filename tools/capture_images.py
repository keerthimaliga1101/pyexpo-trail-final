import cv2
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from database.database import add_student, add_embedding_to_student, get_student
from src.face_encoder import get_embedding

name = input("Enter student name: ")
roll = input("Enter student roll number: ")

# Add student to database
add_student(name, roll)

path = f"datasets/{name}"
os.makedirs(path, exist_ok=True)

cap = None
for cam_index in (1, 0):
    cap = cv2.VideoCapture(cam_index, cv2.CAP_DSHOW)
    if cap.isOpened():
        print(f"Camera opened on index {cam_index}")
        break
if cap is None or not cap.isOpened():
    raise RuntimeError("Could not open webcam (external or laptop camera)")

# Get existing image count from database
student_data = get_student(name)
if student_data and student_data["images"]:
    count = len(student_data["images"])
else:
    count = 0

while True:
    ret, frame = cap.read()

    cv2.imshow("Capture - Press S to Save", frame)

    key = cv2.waitKey(1)

    if key == ord('s'):
        img_filename = f"{path}/img{count}.jpg"
        cv2.imwrite(img_filename, frame)
        print(f"Saved image: {img_filename}")
        
        # Generate face embedding from the captured frame
        print("Generating face embedding...")
        embedding = get_embedding(frame)
        
        if embedding is not None:
            # Store embedding in database
            add_embedding_to_student(name, img_filename, embedding)
            print(f"Embedding stored in database (Count: {count})")
        else:
            print("Warning: Could not detect face in image. Image saved but no embedding stored.")
        
        count += 1

    if key == 27:
        break

cap.release()
cv2.destroyAllWindows()