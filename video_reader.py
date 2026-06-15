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