# import cv2
# import easyocr
# from ultralytics import YOLO
# import os
# import math
# import re
# import numpy as np
# from collections import Counter
# # Import database tools
# from database import save_detection

# VIDEO_PATH = "Video Test 1 Bukit Bintang.mp4" 
# YOLO_MODEL_PATH = "best.pt"

# PLATE_PATTERN = r"^[A-NP-Z]{1,10}\d{1,4}[A-NP-Z]?$"

# def process_video():
#     if not os.path.exists(VIDEO_PATH):
#         print("Cannot find video at path")
#         return
#     if not os.path.exists(YOLO_MODEL_PATH):
#         print("Cannot find YOLO model at path")
#         return

#     print("Waking up EasyOCR AI")
#     reader = easyocr.Reader(['en'])

#     print("Loading YOLOv8 Plate Detector")
#     model = YOLO(YOLO_MODEL_PATH)

#     print("Opening video stream")
#     cap = cv2.VideoCapture(VIDEO_PATH)

#     active_plate_memories = {} 

#     while cap.isOpened():
#         ret, frame = cap.read()
#         if not ret:
#             print("Video finished Processing final lifetime votes")
#             break

#         results = model.track(frame, persist=True, tracker="botsort.yaml", stream=True, verbose=False) 

#         for r in results:
#             boxes = r.boxes
            
#             if boxes.id is not None:
#                 track_ids = boxes.id.int().cpu().tolist()
                
#                 for box, track_id in zip(boxes, track_ids):
#                     x1, y1, x2, y2 = map(int, box.xyxy[0])
                    
#                     pad_x = 30
#                     pad_y = 20 
#                     h, w, _ = frame.shape
#                     x1 = max(0, x1 - pad_x)
#                     y1 = max(0, y1 - pad_y)
#                     x2 = min(w, x2 + pad_x)
#                     y2 = min(h, y2 + pad_y)

#                     plate_crop = frame[y1:y2, x1:x2]

#                     if plate_crop.size > 0:
                        
#                         plate_crop = cv2.resize(plate_crop, None, fx=2.0, fy=2.0, interpolation=cv2.INTER_CUBIC)
#                         plate_crop = cv2.cvtColor(plate_crop, cv2.COLOR_BGR2GRAY)
                        
#                         # Apply a Sharpening Filter to force V and W points to appear clearly
#                         kernel = np.array([[0, -1, 0], [-1, 5, -1], [0, -1, 0]])
#                         plate_crop = cv2.filter2D(plate_crop, -1, kernel)
                        
#                         ocr_results = reader.readtext(plate_crop, allowlist='0123456789ABCDEFGHIJKLMNPQRSTUVWXYZ', decoder='beamsearch', beamWidth=5, slope_ths=0.5)
                        
#                         raw_text = ""
#                         for (bbox, text, prob) in ocr_results:
#                             if prob > 0.1: 
#                                 cleaned_text = text.replace(" ", "")
#                                 raw_text += cleaned_text

#                         if track_id not in active_plate_memories:
#                             active_plate_memories[track_id] = []
                            
#                         if len(raw_text) >= 4 and re.match(PLATE_PATTERN, raw_text):
#                             active_plate_memories[track_id].append(raw_text)
                        
#                         stable_text = ""
#                         if len(active_plate_memories[track_id]) > 0:
#                             vote_counts = Counter(active_plate_memories[track_id])
#                             stable_text = vote_counts.most_common(1)[0][0]

#                         cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
#                         cv2.putText(frame, f"ID {track_id} {stable_text}", (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)

#         cv2.imshow("FYP Video Plate Reader", frame)

#         if cv2.waitKey(1) & 0xFF == ord('q'):
#             break

#     cap.release()
#     cv2.destroyAllWindows()
    
#     print("\n========================================")
#     print("FINAL RECOGNIZED LICENSE PLATES (BY TRACK)")
#     print("========================================")
    
#     # We iterate through EVERY unique Track ID detected
#     for track_id, history in active_plate_memories.items():
#         if len(history) > 0:
#             # The VOTING still happens here, but per vehicle
#             vote_counts = Counter(history)
#             best_plate, votes_for_this_plate = vote_counts.most_common(1)[0]
            
#             # LOGIC: If this plate won the vote for this specific car,
#             # and we saw it at least 3 times (to avoid tiny glitches)
#             if votes_for_this_plate >= 3:
#                 print(f"Track {track_id}: {best_plate} ({votes_for_this_plate} votes)")
                
#                 # Save to database immediately
#                 save_detection(best_plate, votes_for_this_plate)

#     print("========================================\n")
#     print("Database updated: All unique vehicles saved.")

# if __name__ == "__main__":
#     process_video()
#########################################################################
# import cv2
# import easyocr
# from ultralytics import YOLO
# import os
# import math
# import re
# import numpy as np
# from collections import Counter
# import uuid
# import sqlite3
# from datetime import datetime

# # Import database tools
# from database import save_detection

# VIDEO_PATH = "Video Test 1 Bukit Bintang.mp4" 
# YOLO_MODEL_PATH = "best.pt"
# IMG_DIR = "static/detections"

# # Ensure the image storage directory exists
# os.makedirs(IMG_DIR, exist_ok=True)

# PLATE_PATTERN = r"^[A-NP-Z]{1,10}\d{1,4}[A-NP-Z]?$"

# def process_video_background(video_path, frame_queue, db_path):
   
# try:
#          target_video = video_path if video_path else VIDEO_PATH 

#          if not os.path.exists(target_video):
#              print("Cannot find video at path")
#              return
#          if not os.path.exists(YOLO_MODEL_PATH):
#            print("Cannot find YOLO model at path")
#            return

#          print("Waking up EasyOCR AI")
#          reader = easyocr.Reader(['en'], gpu=True)

#          print("Loading YOLOv8 Plate Detector")
#          model = YOLO(YOLO_MODEL_PATH).to('cuda')

#          print("Opening video stream")
#          cap = cv2.VideoCapture(target_video)

#          active_plate_memories = {} 
#          best_crop_memories = {}  # Stores the best vehicle crop for each track_id

#          while cap.isOpened():
#            ret, frame = cap.read()
#            if not ret:
#             print("Video finished. Processing final lifetime votes...")
#             break

#             results = model.track(frame, persist=True, tracker="botsort.yaml", stream=True, verbose=False) 

#            for r in results:
#             boxes = r.boxes
            
#             if boxes.id is not None:
#                 track_ids = boxes.id.int().cpu().tolist()
                
#                 for box, track_id in zip(boxes, track_ids):
#                     x1, y1, x2, y2 = map(int, box.xyxy[0])
                    
#                     # --- VEHICLE CROP LOGIC ---
#                     # We increase the padding significantly to capture the car body
#                     # instead of just the plate.
#                     v_pad_w = 200  # Wide padding for the car body
#                     v_pad_h = 150  # Height padding for the car body
                    
#                     h, w, _ = frame.shape
#                     vx1 = max(0, x1 - v_pad_w)
#                     vy1 = max(0, y1 - v_pad_h)
#                     vx2 = min(w, x2 + v_pad_w)
#                     vy2 = min(h, y2 + v_pad_h)

#                     # Capture the vehicle crop
#                     vehicle_crop = frame[vy1:vy2, vx1:vx2]
                    
#                     # --- OCR CROP LOGIC (Tight for AI) ---
#                     # Keep a tight crop for the OCR reader to maintain accuracy
#                     plate_crop = frame[max(0, y1-10):min(h, y2+10), max(0, x1-10):min(w, x2+10)]

#                     if plate_crop.size > 0:
#                         # Pre-processing for OCR
#                         processed_crop = cv2.resize(plate_crop, None, fx=2.0, fy=2.0, interpolation=cv2.INTER_CUBIC)
#                         processed_crop = cv2.cvtColor(processed_crop, cv2.COLOR_BGR2GRAY)
                        
#                         kernel = np.array([[0, -1, 0], [-1, 5, -1], [0, -1, 0]])
#                         processed_crop = cv2.filter2D(processed_crop, -1, kernel)
                        
#                         ocr_results = reader.readtext(processed_crop, allowlist='0123456789ABCDEFGHIJKLMNPQRSTUVWXYZ', decoder='beamsearch', beamWidth=5)
                        
#                         raw_text = "".join([res[1].replace(" ", "") for res in ocr_results if res[2] > 0.1])

#                         if track_id not in active_plate_memories:
#                             active_plate_memories[track_id] = []
                            
#                         if len(raw_text) >= 4 and re.match(PLATE_PATTERN, raw_text):
#                             active_plate_memories[track_id].append(raw_text)
                            
#                             # Store the vehicle crop as the "best memory"
#                             if track_id not in best_crop_memories:
#                                 best_crop_memories[track_id] = vehicle_crop

#                         stable_text = ""
#                         if len(active_plate_memories[track_id]) > 0:
#                             vote_counts = Counter(active_plate_memories[track_id])
#                             stable_text = vote_counts.most_common(1)[0][0]

#                         cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
#                         cv2.putText(frame, f"ID {track_id} {stable_text}", (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)

# # 1. Resize for the web display (720p is clear but light)
#                         display_frame = cv2.resize(frame, (1280, 720), interpolation=cv2.INTER_AREA)
        
#         # 2. Encode with Quality 80 (Reduces file size by 50% with almost no visual loss)
#                         _, buffer = cv2.imencode('.jpg', display_frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
        
#                         if frame_queue.full():
#                           frame_queue.get_nowait()
#                           frame_queue.put(buffer.tobytes())

# except Exception as e:
#     print(f"Error processing frame: {e}")
#     continue

#         # cv2.imshow("FYP Video Plate Reader", frame)

#         # if cv2.waitKey(1) & 0xFF == ord('q'):
#         #     break

#     cap.release()
#     # cv2.destroyAllWindows()
    
#     print("\nProcessing Database Updates...")
    
#     for track_id, history in active_plate_memories.items():
#         if len(history) >= 3:
#             vote_counts = Counter(history)
#             best_plate, votes = vote_counts.most_common(1)[0]
            
#             filename = f"car_{uuid.uuid4().hex[:8]}.jpg"
#             filepath = os.path.join(IMG_DIR, filename)
            
#             if track_id in best_crop_memories:
#                 cv2.imwrite(filepath, best_crop_memories[track_id])
#                 save_detection(best_plate, votes, filename)
#                 print(f"Saved Vehicle {best_plate} to {filename}")

# if __name__ == "__main__":
#     # process_video()

#     import queue
#     process_video_background(VIDEO_PATH, queue.Queue(), "traffic.db")

import cv2
import easyocr
from ultralytics import YOLO
import os
import re
import numpy as np
from collections import Counter
import uuid
import time
from datetime import datetime, timedelta, timezone
from database import save_detection

VIDEO_PATH = "Video Test 1 Bukit Bintang.mp4" 
YOLO_MODEL_PATH = "best.pt"
IMG_DIR = "static/detections"

os.makedirs(IMG_DIR, exist_ok=True)
PLATE_PATTERN = r"^[A-NP-Z]{1,10}\d{1,4}[A-NP-Z]?$"

def process_video_background(video_path, frame_queue, db_path):
    try:
        target_video = video_path if video_path else VIDEO_PATH 

        if not os.path.exists(target_video):
            print("Cannot find video at path")
            return
        
        print("Waking up EasyOCR AI")
        reader = easyocr.Reader(['en'], gpu=True)

        print("Loading YOLOv8 Plate Detector")
        model = YOLO(YOLO_MODEL_PATH).to('cuda')

        print("Opening video stream")
        cap = cv2.VideoCapture(target_video)

        frame_count = 0
        active_plate_memories = {} 
        best_crop_memories = {} 

        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                print("Video finished.")
                break

            frame_count += 1
            # Print every 30 frames just to show the terminal is alive
            if frame_count % 30 == 0:
                print(f"--- Processing Frame {frame_count} ---")

            # AI Detection
            results = model.track(frame, persist=True, tracker="botsort.yaml", stream=True, verbose=False) 

            for r in results:
                boxes = r.boxes
                if boxes.id is not None:
                    track_ids = boxes.id.int().cpu().tolist()
                    
                    for box, track_id in zip(boxes, track_ids):
                        x1, y1, x2, y2 = map(int, box.xyxy[0])
                        h, w, _ = frame.shape
                        
                        # --- VEHICLE CROP (For Database) ---
                        vx1, vy1 = max(0, x1 - 200), max(0, y1 - 150)
                        vx2, vy2 = min(w, x2 + 200), min(h, y2 + 150)
                        vehicle_crop = frame[vy1:vy2, vx1:vx2]

                        # --- OCR CROP (For AI) ---
                        plate_crop = frame[max(0, y1-10):min(h, y2+10), max(0, x1-10):min(w, x2+10)]

                        if plate_crop.size > 0:
                            # Pre-processing
                            proc = cv2.resize(plate_crop, None, fx=2.0, fy=2.0, interpolation=cv2.INTER_CUBIC)
                            proc = cv2.cvtColor(proc, cv2.COLOR_BGR2GRAY)
                            
                            ocr_results = reader.readtext(proc, allowlist='0123456789ABCDEFGHIJKLMNPQRSTUVWXYZ')
                            raw_text = "".join([res[1].replace(" ", "") for res in ocr_results if res[2] > 0.1])

                            if track_id not in active_plate_memories:
                                active_plate_memories[track_id] = []
                            
                            if len(raw_text) >= 4 and re.match(PLATE_PATTERN, raw_text):
                                active_plate_memories[track_id].append(raw_text)

                                print(f"  [OCR] Track {track_id}: Captured '{raw_text}'")

                                if track_id not in best_crop_memories:
                                    best_crop_memories[track_id] = vehicle_crop

                        # Visual Feedback on frame
                        stable_text = ""
                        if active_plate_memories.get(track_id):
                            stable_text = Counter(active_plate_memories[track_id]).most_common(1)[0][0]
                        
                        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
                        cv2.putText(frame, f"ID {track_id} {stable_text}", (x1, y1 - 10), 
                                    cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)

            # --- NEW: Breathing room for the web server ---
            # This allows /processing_status to respond while the AI works
            if frame_count % 5 == 0:
                time.sleep(0.001)

            # --- STREAMING LOGIC (Must be inside while loop, but outside for results) ---
            display_frame = cv2.resize(frame, (1280, 720))
            _, buffer = cv2.imencode('.jpg', display_frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
            
            if frame_queue.full():
                try: frame_queue.get_nowait()
                except: pass
            frame_queue.put(buffer.tobytes())

        cap.release()

        # Save to Database after video ends
        print("\n" + "="*30)
        print("FINALIZING DETECTIONS")
        print("="*30)

        malaysia_tz = timezone(timedelta(hours=8))
        
        # Save to Database after video ends
        print("\nSaving detections to database...")
        for track_id, history in active_plate_memories.items():
            if len(history) >= 3:
                best_plate, votes = Counter(history).most_common(1)[0]
                filename = f"car_{uuid.uuid4().hex[:8]}.jpg"

                timestamp_my = datetime.now(malaysia_tz).strftime("%Y-%m-%d %H:%M:%S")

                print(f"SAVING: Plate {best_plate} | Votes: {votes} | File: {filename}")

                if track_id in best_crop_memories:
                    cv2.imwrite(os.path.join(IMG_DIR, filename), best_crop_memories[track_id])
                    save_detection(best_plate, votes, filename)
                else:
                 print(f"SKIPPED: Track {track_id} had too few detections ({len(history)})")

        # --- CLEANUP: Tell main.py we are finished ---
        print("AI Processing Complete. Cleaning up flags...")
        import main
        main.background_tasks_running = False
        main.is_stream_ready = False

    except Exception as e:
        print(f"CRITICAL ERROR: {e}")
        try:
            import main
            main.background_tasks_running = False
            main.is_stream_ready = False
        except:
            pass

if __name__ == "__main__":
    import queue
    process_video_background(VIDEO_PATH, queue.Queue(maxsize=10), "traffic_system.db")