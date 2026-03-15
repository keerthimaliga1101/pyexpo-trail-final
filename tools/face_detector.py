from scipy.spatial.distance import cosine


def find_match(live_emb, known_faces):

    best_match = None
    best_score = 0

    for student, emb_list in known_faces.items():

        for emb in emb_list:

            similarity = 1 - cosine(live_emb, emb)

            if similarity > best_score:
                best_score = similarity
                best_match = student

    # Threshold (tuned for webcam)
    if best_score > 0.50:
        return best_match

    return None
    