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
ASSUMED_CAR_WIDTH_METERS = 1.8

os.makedirs(IMG_DIR, exist_ok=True)
PLATE_PATTERN = r"^[A-NP-Z]{1,10}\d{1,4}[A-NP-Z]?$"

def compute_iou(box1, box2):
    x1, y1, x2, y2 = box1
    x1b, y1b, x2b, y2b = box2
    
    xi1, yi1 = max(x1, x1b), max(y1, y1b)
    xi2, yi2 = min(x2, x2b), min(y2, y2b)
    
    inter_area = max(0, xi2 - xi1) * max(0, yi2 - yi1)
    box1_area = (x2 - x1) * (y2 - y1)
    box2_area = (x2b - x1b) * (y2b - y1b)
    union_area = box1_area + box2_area - inter_area
    
    return inter_area / union_area if union_area > 0 else 0

def process_video_background(video_path, frame_queue, db_path, model, reader, run_id=None):
    try:
        target_video = video_path if video_path else VIDEO_PATH 

        if not os.path.exists(target_video):
            print("Cannot find video at path")
            return

        print("Opening video stream")
        cap = cv2.VideoCapture(target_video)

        fps = cap.get(cv2.CAP_PROP_FPS)
        if fps <= 0 or fps != fps:
            fps = 30

        frame_count = 0
        active_plate_memories = {} 
        best_crop_memories = {} 
        position_memories = {}
        speed_estimates = {}

        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                print("Video finished.")
                break

            frame_count += 1
            if frame_count % 30 == 0:
                print(f"--- Processing Frame {frame_count} ---")

            results = model.track(frame, persist=True, tracker="botsort.yaml", stream=True, verbose=False) 

            for r in results:
                boxes = r.boxes
                if boxes.id is not None:
                   track_ids = boxes.id.int().cpu().tolist()
                   confidences = boxes.conf.cpu().tolist()
                   xyxy_all = boxes.xyxy.int().cpu().tolist()

                   keep_indices = list(range(len(xyxy_all)))
                   suppressed = set()
                   for i in range(len(xyxy_all)):
                      if i in suppressed:
                        continue
                      for j in range(i + 1, len(xyxy_all)):
                        if j in suppressed:
                           continue
                        if compute_iou(xyxy_all[i], xyxy_all[j]) > 0.5:
                           if confidences[i] >= confidences[j]:
                              suppressed.add(j)
                           else:
                              suppressed.add(i)

                   for idx in keep_indices:
                        if idx in suppressed:
                           continue

                        track_id = track_ids[idx]
                        x1, y1, x2, y2 = xyxy_all[idx]
                        h, w, _ = frame.shape

                        center_x = (x1 + x2) / 2
                        center_y = (y1 + y2) / 2
                        box_width_px = x2 - x1

                        if track_id not in position_memories:
                            position_memories[track_id] = []
                        position_memories[track_id].append((frame_count, center_x, center_y, box_width_px))

                        if len(position_memories[track_id]) >= 2:
                            prev_frame, prev_x, prev_y, prev_width = position_memories[track_id][-2]
                            curr_frame, curr_x, curr_y, curr_width = position_memories[track_id][-1]

                            frame_gap = curr_frame - prev_frame
                            if frame_gap > 0 and prev_width > 0:
                                pixel_distance = ((curr_x - prev_x) ** 2 + (curr_y - prev_y) ** 2) ** 0.5
                                avg_box_width = (prev_width + curr_width) / 2
                                meters_per_pixel = ASSUMED_CAR_WIDTH_METERS / avg_box_width if avg_box_width > 0 else 0

                                time_elapsed_sec = frame_gap / fps
                                speed_mps = (pixel_distance * meters_per_pixel) / time_elapsed_sec if time_elapsed_sec > 0 else 0
                                speed_kmh = speed_mps * 3.6

                                if 0 < speed_kmh < 200:
                                    if track_id not in speed_estimates:
                                        speed_estimates[track_id] = []
                                    speed_estimates[track_id].append(speed_kmh)

                        vx1, vy1 = max(0, x1 - 200), max(0, y1 - 150)
                        vx2, vy2 = min(w, x2 + 200), min(h, y2 + 150)
                        vehicle_crop = frame[vy1:vy2, vx1:vx2]

                        plate_crop = frame[max(0, y1-10):min(h, y2+10), max(0, x1-10):min(w, x2+10)]

                        if plate_crop.size > 0:
                            proc = cv2.resize(plate_crop, None, fx=2.0, fy=2.0, interpolation=cv2.INTER_CUBIC)
                            proc = cv2.cvtColor(proc, cv2.COLOR_BGR2GRAY)
                            
                            ocr_results = reader.readtext(proc, allowlist='0123456789ABCDEFGHIJKLMNPQRSTUVWXYZ')
                            filtered_results = [res for res in ocr_results if res[2] > 0.1]
                            raw_text = "".join([res[1].replace(" ", "") for res in filtered_results])

                            avg_confidence = (
                                  sum(res[2] for res in filtered_results) / len(filtered_results)
                                  if filtered_results else 0.0 )

                            if track_id not in active_plate_memories:
                                    active_plate_memories[track_id] = []

                            if len(raw_text) >= 4 and re.match(PLATE_PATTERN, raw_text):
                                    active_plate_memories[track_id].append((raw_text, avg_confidence))

                            print(f"  [OCR] Track {track_id}: Captured '{raw_text}' (conf: {avg_confidence:.2f})")

                            if track_id not in best_crop_memories:
                                    best_crop_memories[track_id] = vehicle_crop

                            stable_text = ""
                            if active_plate_memories.get(track_id):
                               texts_only = [t for t, c in active_plate_memories[track_id]]
                               stable_text = Counter(texts_only).most_common(1)[0][0]
                        
                        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
                        cv2.putText(frame, f"ID {track_id} {stable_text}", (x1, y1 - 10), 
                                    cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)

            if frame_count % 5 == 0:
                time.sleep(0.001)

            display_frame = cv2.resize(frame, (1280, 720))
            _, buffer = cv2.imencode('.jpg', display_frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
            
            if frame_queue.full():
                try: frame_queue.get_nowait()
                except: pass
            frame_queue.put(buffer.tobytes())

        cap.release()

        print("\n" + "="*30)
        print("FINALIZING DETECTIONS")
        print("="*30)

        malaysia_tz = timezone(timedelta(hours=8))
        
        print("\nSaving detections to database...")

        MIN_CONFIDENCE_PCT = 50

        for track_id, history in active_plate_memories.items():
            if len(history) >= 3:
                texts_only = [t for t, c in history]
                best_plate, votes = Counter(texts_only).most_common(1)[0]

                matching_confidences = [c for t, c in history if t == best_plate]
                avg_confidence_pct = (sum(matching_confidences) / len(matching_confidences)) * 100

                if avg_confidence_pct < MIN_CONFIDENCE_PCT:
                    print(f"SKIPPED: Track {track_id} | Plate {best_plate} | Confidence {avg_confidence_pct:.1f}% below {MIN_CONFIDENCE_PCT}% threshold")
                    continue

                filename = f"car_{uuid.uuid4().hex[:8]}.jpg"
                timestamp_my = datetime.now(malaysia_tz).strftime("%Y-%m-%d %H:%M:%S")

                print(f"SAVING: Plate {best_plate} | Votes: {votes} | Confidence: {avg_confidence_pct:.1f}% | File: {filename}")

                if track_id in best_crop_memories:
                    cv2.imwrite(os.path.join(IMG_DIR, filename), best_crop_memories[track_id])

                    final_speed = 0.0
                    if track_id in speed_estimates and len(speed_estimates[track_id]) > 0:
                        final_speed = sum(speed_estimates[track_id]) / len(speed_estimates[track_id])

                    save_detection(
                        track_id=track_id,
                        plate_number=best_plate,
                        confidence=avg_confidence_pct,
                        image_path=filename,
                        speed=round(final_speed, 1),
                        run_id=run_id
                    )
                else:
                    print(f"SKIPPED: Track {track_id} had too few detections ({len(history)})")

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

# def process_video_background(video_path, frame_queue, db_path, model, reader, run_id=None):
#     try:
#         target_video = video_path if video_path else VIDEO_PATH 

#         if not os.path.exists(target_video):
#             print("Cannot find video at path")
#             return

#         print("Opening video stream")
#         cap = cv2.VideoCapture(target_video)

#         frame_count = 0
#         active_plate_memories = {} 
#         best_crop_memories = {} 
#         position_memories = {}
#         speed_estimates = {}  

#         while cap.isOpened():
#             ret, frame = cap.read()
#             if not ret:
#                 print("Video finished.")
#                 break

#             frame_count += 1
#             # Print every 30 frames just to show the terminal is alive
#             if frame_count % 30 == 0:
#                 print(f"--- Processing Frame {frame_count} ---")

#             # AI Detection
#             results = model.track(frame, persist=True, tracker="botsort.yaml", stream=True, verbose=False) 

#             for r in results:
#                 boxes = r.boxes
#                 if boxes.id is not None:
#                    track_ids = boxes.id.int().cpu().tolist()
#                    confidences = boxes.conf.cpu().tolist()
#                    xyxy_all = boxes.xyxy.int().cpu().tolist()

#                    # Deduplicate overlapping boxes, keeping the highest-confidence one
#                    keep_indices = list(range(len(xyxy_all)))
#                    suppressed = set()
#                    for i in range(len(xyxy_all)):
#                       if i in suppressed:
#                         continue
#                       for j in range(i + 1, len(xyxy_all)):
#                         if j in suppressed:
#                            continue
#                         if compute_iou(xyxy_all[i], xyxy_all[j]) > 0.5:
#                            if confidences[i] >= confidences[j]:
#                               suppressed.add(j)
#                            else:
#                               suppressed.add(i)

#                    for idx in keep_indices:
#                         if idx in suppressed:
#                            continue

#                         track_id = track_ids[idx]
#                         x1, y1, x2, y2 = xyxy_all[idx]
#                         h, w, _ = frame.shape

#                         center_x = (x1 + x2) / 2
# center_y = (y1 + y2) / 2
# box_width_px = x2 - x1

# if track_id not in position_memories:
#     position_memories[track_id] = []
# position_memories[track_id].append((frame_count, center_x, center_y, box_width_px))

# # Estimate speed using the most recent two observations of this track
# if len(position_memories[track_id]) >= 2:
#     prev_frame, prev_x, prev_y, prev_width = position_memories[track_id][-2]
#     curr_frame, curr_x, curr_y, curr_width = position_memories[track_id][-1]

#     frame_gap = curr_frame - prev_frame
#     if frame_gap > 0 and prev_width > 0:
#         pixel_distance = ((curr_x - prev_x) ** 2 + (curr_y - prev_y) ** 2) ** 0.5
#         avg_box_width = (prev_width + curr_width) / 2
#         meters_per_pixel = ASSUMED_CAR_WIDTH_METERS / avg_box_width if avg_box_width > 0 else 0

#         time_elapsed_sec = frame_gap / fps
#         speed_mps = (pixel_distance * meters_per_pixel) / time_elapsed_sec if time_elapsed_sec > 0 else 0
#         speed_kmh = speed_mps * 3.6

#         # Filter out unrealistic outliers (camera jitter, detection noise)
#         if 0 < speed_kmh < 200:
#             if track_id not in speed_estimates:
#                 speed_estimates[track_id] = []
#             speed_estimates[track_id].append(speed_kmh)
#                         # --- VEHICLE CROP (For Database) ---
#                         vx1, vy1 = max(0, x1 - 200), max(0, y1 - 150)
#                         vx2, vy2 = min(w, x2 + 200), min(h, y2 + 150)
#                         vehicle_crop = frame[vy1:vy2, vx1:vx2]

#                         # --- OCR CROP (For AI) ---
#                         plate_crop = frame[max(0, y1-10):min(h, y2+10), max(0, x1-10):min(w, x2+10)]

#                         if plate_crop.size > 0:
#                             # Pre-processing
#                             proc = cv2.resize(plate_crop, None, fx=2.0, fy=2.0, interpolation=cv2.INTER_CUBIC)
#                             proc = cv2.cvtColor(proc, cv2.COLOR_BGR2GRAY)
                            
#                             ocr_results = reader.readtext(proc, allowlist='0123456789ABCDEFGHIJKLMNPQRSTUVWXYZ')
#                             filtered_results = [res for res in ocr_results if res[2] > 0.1]
#                             raw_text = "".join([res[1].replace(" ", "") for res in filtered_results])

#                             # Average confidence across the OCR boxes that made up this reading
#                             avg_confidence = (
#                                   sum(res[2] for res in filtered_results) / len(filtered_results)
#                                   if filtered_results else 0.0 )

#                             if track_id not in active_plate_memories:
#                                     active_plate_memories[track_id] = []

#                             if len(raw_text) >= 4 and re.match(PLATE_PATTERN, raw_text):
#                                     active_plate_memories[track_id].append((raw_text, avg_confidence))

#                             print(f"  [OCR] Track {track_id}: Captured '{raw_text}' (conf: {avg_confidence:.2f})")

#                             if track_id not in best_crop_memories:
#                                     best_crop_memories[track_id] = vehicle_crop

#                             stable_text = ""
#                             if active_plate_memories.get(track_id):
#                                texts_only = [t for t, c in active_plate_memories[track_id]]
#                                stable_text = Counter(texts_only).most_common(1)[0][0]
                        
#                         cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
#                         cv2.putText(frame, f"ID {track_id} {stable_text}", (x1, y1 - 10), 
#                                     cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)

#             # --- NEW: Breathing room for the web server ---
#             # This allows /processing_status to respond while the AI works
#             if frame_count % 5 == 0:
#                 time.sleep(0.001)

#             # --- STREAMING LOGIC (Must be inside while loop, but outside for results) ---
#             display_frame = cv2.resize(frame, (1280, 720))
#             _, buffer = cv2.imencode('.jpg', display_frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
            
#             if frame_queue.full():
#                 try: frame_queue.get_nowait()
#                 except: pass
#             frame_queue.put(buffer.tobytes())

#         cap.release()

#         # Save to Database after video ends
#         print("\n" + "="*30)
#         print("FINALIZING DETECTIONS")
#         print("="*30)

#         malaysia_tz = timezone(timedelta(hours=8))
        
#         # Save to Database after video ends
#         # Save to Database after video ends
#         print("\nSaving detections to database...")

#         MIN_CONFIDENCE_PCT = 50

#         for track_id, history in active_plate_memories.items():
#             if len(history) >= 3:
#                 texts_only = [t for t, c in history]
#                 best_plate, votes = Counter(texts_only).most_common(1)[0]

#                 # Average confidence across only the votes matching the winning plate text
#                 matching_confidences = [c for t, c in history if t == best_plate]
#                 avg_confidence_pct = (sum(matching_confidences) / len(matching_confidences)) * 100

#                 if avg_confidence_pct < MIN_CONFIDENCE_PCT:
#                     print(f"SKIPPED: Track {track_id} | Plate {best_plate} | Confidence {avg_confidence_pct:.1f}% below {MIN_CONFIDENCE_PCT}% threshold")
#                     continue

#                 filename = f"car_{uuid.uuid4().hex[:8]}.jpg"
#                 timestamp_my = datetime.now(malaysia_tz).strftime("%Y-%m-%d %H:%M:%S")

#                 print(f"SAVING: Plate {best_plate} | Votes: {votes} | Confidence: {avg_confidence_pct:.1f}% | File: {filename}")

#                 # TO:
# if track_id in best_crop_memories:
#     cv2.imwrite(os.path.join(IMG_DIR, filename), best_crop_memories[track_id])

#     final_speed = 0.0
#     if track_id in speed_estimates and len(speed_estimates[track_id]) > 0:
#         final_speed = sum(speed_estimates[track_id]) / len(speed_estimates[track_id])

#     save_detection(
#         track_id=track_id,
#         plate_number=best_plate,
#         confidence=avg_confidence_pct,
#         image_path=filename,
#         speed=round(final_speed, 1),
#         run_id=run_id
#     )
#                 else:
#                     print(f"SKIPPED: Track {track_id} had too few detections ({len(history)})")

#         # --- CLEANUP: Tell main.py we are finished ---
#         print("AI Processing Complete. Cleaning up flags...")
#         import main
#         main.background_tasks_running = False
#         main.is_stream_ready = False
#     except:
#         pass

# if __name__ == "__main__":
#     import queue
#     process_video_background(VIDEO_PATH, queue.Queue(maxsize=10), "traffic_system.db")

