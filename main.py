# import cv2
# import os
# import uuid
# import json
# import sqlite3
# import uvicorn
# import threading
# import time
# import asyncio
# import re
# from datetime import datetime
# from typing import List
# from fastapi import FastAPI, UploadFile, File, Query, BackgroundTasks, HTTPException, Body, WebSocket, WebSocketDisconnect
# from fastapi.middleware.cors import CORSMiddleware
# from fastapi.staticfiles import StaticFiles
# from ultralytics import YOLO
# from pydantic import BaseModel
# from collections import Counter
# import numpy as np
# import easyocr
# from queue import Queue
# from fastapi.responses import StreamingResponse
# from video_reader import process_video_background 

# # IMPORT from your database file
# from database import init_db, verify_user, add_new_user, migrate_db, DB_PATH, request_password_reset

# app = FastAPI()

# background_tasks_running = False
# is_stream_ready = False

# PLATE_PATTERN = r'^[A-Z0-9]{3,7}$'
# MALAYSIAN_PLATE_PATTERN = re.compile(r'^[A-Z]{1,3}[0-9]{1,4}[A-Z]?$')

# # --- CORS SETTINGS ---
# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],
#     allow_methods=["*"],
#     allow_credentials=True,
#     allow_headers=["*"],
# )

# # --- STATIC FILES & DB INIT ---
# IMAGE_DIR = "static/detections"
# if not os.path.exists(IMAGE_DIR):
#     os.makedirs(IMAGE_DIR, exist_ok=True)

# app.mount("/static", StaticFiles(directory="static"), name="static")

# init_db()

# frame_queue = Queue(maxsize=1)

# # Load Models
# model = YOLO("best.pt").to('cuda')
# reader = easyocr.Reader(['en'], gpu=True)

# WEBCAM_INDEX = 0

# # --- WEBSOCKET MANAGER ---
# class ConnectionManager:
#     def __init__(self):
#         self.active_connections: List[WebSocket] = []

#     async def connect(self, websocket: WebSocket):
#         await websocket.accept()
#         self.active_connections.append(websocket)

#     def disconnect(self, websocket: WebSocket):
#         if websocket in self.active_connections:
#             self.active_connections.remove(websocket)

#     async def broadcast(self, message: dict):
#         # Gather all broadcasts non-blockingly to handle active clients smoothly
#         if not self.active_connections:
#             return
#         tasks = []
#         for connection in self.active_connections:
#             tasks.append(connection.send_json(message))
#         if tasks:
#             await asyncio.gather(*tasks, return_exceptions=True)

# manager = ConnectionManager()

# @app.websocket("/ws/detections")
# async def websocket_endpoint(websocket: WebSocket):
#     await manager.connect(websocket)
#     try:
#         while True:
#             await websocket.receive_text()
#     except WebSocketDisconnect:
#         manager.disconnect(websocket)

# # --- DATA MODELS ---
# class UserCreate(BaseModel):
#     full_name: str
#     username: str
#     password: str
#     role: str

# class ResetPasswordRequest(BaseModel):
#     username: str
#     new_password: str

# def run_engine_wrapper(temp_path: str):
#     global background_tasks_running, is_stream_ready
#     try:
#         process_video_background(temp_path, frame_queue, DB_PATH, model, reader)
#     except Exception as e:
#         print(f"❌ ENGINE CRASHED: {e}")
#     finally:
#         conn = sqlite3.connect(DB_PATH)
#         cursor = conn.cursor()
#         cursor.execute("UPDATE system_status SET status = 'idle' WHERE id = 1")
#         conn.commit()
#         conn.close()

#         background_tasks_running = False
#         is_stream_ready = False

#         if os.path.exists(temp_path): 
#             os.remove(temp_path)

# # --- AUTH ENDPOINTS ---
# @app.post("/login")
# async def login(data: dict):
#     username = data.get("username")
#     password = data.get("password")
#     role = verify_user(username, password)
#     if role:
#         return {"status": "success", "role": role}
#     return {"status": "fail", "message": "Incorrect credentials"}

# @app.post("/request_reset")
# @app.post("/auth/request_reset")
# async def request_reset(username: str):
#     if request_password_reset(username):
#         return {"status": "success", "message": "Admin notified"}
#     raise HTTPException(status_code=404, detail="Username not found")


# # --- ORIGINAL FILE FEED ---
# @app.get("/video_feed")
# async def video_feed():
#     return StreamingResponse(generate(), media_type="multipart/x-mixed-replace; boundary=frame")

# def generate():
#     global is_stream_ready, background_tasks_running
#     while background_tasks_running or not frame_queue.empty():
#         if not frame_queue.empty():
#             try:
#                 frame_bytes = frame_queue.get_nowait()
#                 is_stream_ready = True
                
#                 nparr = np.frombuffer(frame_bytes, np.uint8)
#                 img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

#                 if img is not None:
#                     display_frame = cv2.resize(img, (1280, 720), interpolation=cv2.INTER_AREA)
#                     ret, buffer = cv2.imencode('.jpg', display_frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
#                     if ret:
#                         yield (b'--frame\r\n'
#                                b'Content-Type: image/jpeg\r\n\r\n' + buffer.tobytes() + b'\r\n')
#             except Exception:
#                 continue
#         else:
#             if not background_tasks_running:
#                 is_stream_ready = False
#             break
#         time.sleep(0.03)


# async def generate_live_camera():
#     """
#     Optimized Real-Time Non-Blocking Generator:
#     - Utilizes a shared single network event loop reference for zero stream lag.
#     - Uses concurrent data lookups to maintain smooth real-time video outputs.
#     """
#     vehicle_model = YOLO("yolov8n.pt").to('cuda')
#     plate_model = YOLO("best.pt").to('cuda')
    
#     cap = cv2.VideoCapture(WEBCAM_INDEX)
#     cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
    
#     if not cap.isOpened():
#         print("❌ Error: Could not link to the live camera channel network link.")
#         return

#     active_live_memories = {}
#     counted_tracks = set()     
#     reported_plates = set()    
#     frame_count = 0

#     TARGET_VEHICLE_CLASSES = {2: "Car", 3: "Motorcycle", 5: "Bus", 7: "Truck"}
#     loop = asyncio.get_event_loop()

#     try:
#         while True:
#             # Let the asynchronous loop tick to prevent freezing network tasks
#             await asyncio.sleep(0.001)
            
#             success, frame = cap.read()
#             if not success:
#                 break
            
#             frame_count += 1
#             h, w, _ = frame.shape
#             timestamp_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

#             # --- STREAM 1: PHYSICAL VEHICLE TRACKING (LEFT CARD METRIC) ---
#             try:
#                 vehicle_results = vehicle_model.track(frame, persist=True, tracker="botsort.yaml", stream=True, verbose=False)
#                 for r in vehicle_results:
#                     boxes = r.boxes
#                     if boxes.id is not None:
#                         track_ids = boxes.id.int().cpu().tolist()
#                         cls_ids = boxes.cls.int().cpu().tolist()
#                         xyxy_list = boxes.xyxy.int().cpu().tolist()
                        
#                         for vehicle_box, track_id, cls_id in zip(xyxy_list, track_ids, cls_ids):
#                             if cls_id not in TARGET_VEHICLE_CLASSES:
#                                 continue
                                
#                             v_type = TARGET_VEHICLE_CLASSES[cls_id]
#                             vx1, vy1, vx2, vy2 = vehicle_box
#                             cv2.rectangle(frame, (vx1, vy1), (vx2, vy2), (255, 0, 0), 2)

#                             if track_id not in counted_tracks:
#                                 counted_tracks.add(track_id)
                                
#                                 # Database updates handled smoothly
#                                 conn = sqlite3.connect(DB_PATH)
#                                 cursor = conn.cursor()
#                                 cursor.execute(
#                                     "INSERT INTO detections (track_id, plate_number, vehicle_type, speed, confidence, timestamp, image_path) VALUES (?, ?, ?, ?, ?, ?, ?)",
#                                     (track_id, "VEHICLE_COUNTED", v_type, 50, 0.0, timestamp_str, None)
#                                 )
#                                 conn.commit()
#                                 conn.close()
                                
#                                 ws_counter_payload = {
#                                     "event_type": "vehicle_counted",
#                                     "track_id": track_id,
#                                     "type": v_type
#                                 }
#                                 # Schedule broadcast onto the running event loop without blocking video processing
#                                 loop.create_task(manager.broadcast(ws_counter_payload))
#                                 print(f"🚗 Live Left Card Counter Alert Sent for Track ID: {track_id}")
#             except Exception as vehicle_err:
#                 print(f"⚠️ Vehicle Tracking Stream Error: {vehicle_err}")

#             # --- STREAM 2: LICENSE PLATE TRACKING (RIGHT-SIDE CARD FEED) ---
#             try:
#                 plate_results = plate_model.track(frame, persist=True, tracker="botsort.yaml", stream=True, verbose=False)
#                 for pr in plate_results:
#                     p_boxes = pr.boxes
#                     if p_boxes.id is not None:
#                         p_track_ids = p_boxes.id.int().cpu().tolist()
#                         p_xyxy_list = p_boxes.xyxy.int().cpu().tolist()
                        
#                         for plate_box, p_track_id in zip(p_xyxy_list, p_track_ids):
#                             px1, py1, px2, py2 = plate_box
#                             cv2.rectangle(frame, (px1, py1), (px2, py2), (0, 255, 0), 2)

#                             if p_track_id not in active_live_memories:
#                                 active_live_memories[p_track_id] = []

#                             if frame_count % 3 == 0 and p_track_id not in reported_plates:
#                                 plate_crop = frame[max(0, py1-5):min(h, py2+5), max(0, px1-5):min(w, px2+5)]
#                                 if plate_crop.size > 0:
#                                     proc = cv2.resize(plate_crop, None, fx=2.0, fy=2.0, interpolation=cv2.INTER_CUBIC)
#                                     proc = cv2.cvtColor(proc, cv2.COLOR_BGR2GRAY)
#                                     ocr_results = reader.readtext(proc, allowlist='0123456789ABCDEFGHIJKLMNPQRSTUVWXYZ')
#                                     raw_text = "".join([res[1].replace(" ", "") for res in ocr_results if res[2] > 0.1])
#                                     if len(raw_text) >= 3 and MALAYSIAN_PLATE_PATTERN.match(raw_text):
#                                         active_live_memories[p_track_id].append(raw_text)

#                             if active_live_memories.get(p_track_id) and len(active_live_memories[p_track_id]) > 0 and p_track_id not in reported_plates:
#                                 stable_text = Counter(active_live_memories[p_track_id]).most_common(1)[0][0]
#                                 reported_plates.add(p_track_id)
                                
#                                 img_filename = f"live_{uuid.uuid4().hex[:8]}.jpg"
#                                 img_path = os.path.join(IMAGE_DIR, img_filename)
                                
#                                 plate_crop_save = frame[max(0, py1-10):min(h, py2+10), max(0, px1-10):min(w, px2+10)]
#                                 if plate_crop_save.size > 0:
#                                     cv2.imwrite(img_path, plate_crop_save)
#                                 else:
#                                     cv2.imwrite(img_path, frame)
                                
#                                 conn = sqlite3.connect(DB_PATH)
#                                 cursor = conn.cursor()
#                                 cursor.execute(
#                                     "INSERT INTO detections (track_id, plate_number, vehicle_type, speed, confidence, timestamp, image_path) VALUES (?, ?, ?, ?, ?, ?, ?)",
#                                     (p_track_id, stable_text, "Car", 50, 95.0, timestamp_str, img_filename)
#                                 )
#                                 conn.commit()
#                                 last_row_id = cursor.lastrowid
#                                 conn.close()
                                
#                                 ws_payload = {
#                                     "event_type": "plate_identified",
#                                     "id": last_row_id,
#                                     "track_id": p_track_id,
#                                     "plate": stable_text,
#                                     "type": "Car",
#                                     "typeColor": "bg-cyan-500",
#                                     "speed": 50,
#                                     "confidence": 95,
#                                     "timestamp": timestamp_str.split(" ")[1],
#                                     "timeAgo": "Just Now",
#                                     "imageUrl": f"http://localhost:8001/static/detections/{img_filename}"
#                                 }
#                                 loop.create_task(manager.broadcast(ws_payload))
#                                 print(f"✅ Real Plate Card Pushed to Right-Side Feed Stack: {stable_text}")
#             except Exception as plate_err:
#                 print(f"⚠️ Plate Tracking Stream Error: {plate_err}")

#             display_frame = cv2.resize(frame, (1280, 720), interpolation=cv2.INTER_AREA)
#             ret, buffer = cv2.imencode('.jpg', display_frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
#             if not ret:
#                 continue
#             yield (b'--frame\r\n'
#                    b'Content-Type: image/jpeg\r\n\r\n' + buffer.tobytes() + b'\r\n')
#     finally:
#         cap.release()


# @app.get("/get_stats")
# def get_stats():
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
    
#     cursor.execute("SELECT COUNT(*) FROM detections WHERE plate_number = 'VEHICLE_COUNTED'")
#     total_vehicles = cursor.fetchone()[0]
    
#     cursor.execute("SELECT COUNT(*) FROM detections WHERE plate_number != 'VEHICLE_COUNTED'")
#     plates_identified = cursor.fetchone()[0]
    
#     conn.close()
#     return {
#         "vehicles_today": total_vehicles,
#         "plates_today": plates_identified
#     }

# @app.get("/get_recent_plates")
# def get_recent_plates(limit: int = 10):
#     conn = sqlite3.connect(DB_PATH)
#     conn.row_factory = sqlite3.Row
#     cursor = conn.cursor()
    
#     cursor.execute(
#         "SELECT * FROM detections WHERE plate_number != 'VEHICLE_COUNTED' ORDER BY id DESC LIMIT ?", 
#         (limit,)
#     )
#     rows = cursor.fetchall()
#     conn.close()
    
#     recent_plates = []
#     for row in rows:
#         d = dict(row)
#         if not MALAYSIAN_PLATE_PATTERN.fullmatch(d["plate_number"]):
#             continue
#         recent_plates.append({
#             "id": d["id"],
#             "track_id": d["track_id"],
#             "plate": d["plate_number"],
#             "type": d["vehicle_type"],
#             "typeColor": "bg-cyan-500",
#             "speed": d["speed"],
#             "confidence": int(d["confidence"]),
#             "timestamp": d["timestamp"].split(" ")[1] if " " in d["timestamp"] else d["timestamp"],
#             "timeAgo": "Saved",
#             "imageUrl": f"http://localhost:8001/static/detections/{d['image_path']}" if d.get("image_path") else None,
#         })
        
#     return recent_plates

# @app.get("/live_camera_feed")
# async def live_camera_feed():
#     # Return directly using the async-safe generator expression
#     return StreamingResponse(generate_live_camera(), media_type="multipart/x-mixed-replace; boundary=frame")


# # TO:
# @app.post("/upload_video")
# async def upload_video(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
#     global background_tasks_running, is_stream_ready

#     if background_tasks_running:
#         raise HTTPException(status_code=409, detail="A video is already being processed. Please wait for it to finish.")

#     background_tasks_running = True
#     is_stream_ready = False

#     unique_id = uuid.uuid4().hex[:8]
#     temp_path = f"temp_{unique_id}_{file.filename}"
#     with open(temp_path, "wb") as buffer:
#         buffer.write(await file.read())
    
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
#     cursor.execute("UPDATE system_status SET status = 'processing' WHERE id = 1")
#     conn.commit()
#     conn.close()

#     background_tasks.add_task(run_engine_wrapper, temp_path)
#     return {"status": "processing_started"}

# @app.get("/search_plate")
# async def search_plate(query: str = Query(None)):
#     conn = sqlite3.connect(DB_PATH)
#     conn.row_factory = sqlite3.Row
#     cursor = conn.cursor()
    
#     if query:
#         cursor.execute(
#             "SELECT * FROM detections WHERE plate_number LIKE ? ORDER BY timestamp DESC",
#             (f"%{query}%",)
#         )
#     else:
#         cursor.execute("SELECT * FROM detections ORDER BY timestamp DESC")
        
#     rows = cursor.fetchall()
#     conn.close()
    
#     res = []
#     for row in rows:
#         d = dict(row)
#         d["image_url"] = f"http://localhost:8001/static/detections/{d['image_path']}" if d.get("image_path") else None
#         res.append(d)
        
#     return res

# @app.get("/processing_status")
# async def processing_status():
#     global is_stream_ready, background_tasks_running
#     return {
#         "status": "processing" if background_tasks_running else "idle",
#         "stream_ready": is_stream_ready 
#     }


# # --- ADMIN ENDPOINTS ---
# @app.get("/admin/get_users")
# async def get_users():
#     conn = sqlite3.connect(DB_PATH)
#     conn.row_factory = sqlite3.Row
#     cursor = conn.cursor()
#     cursor.execute("SELECT id, full_name, username, role, reset_requested FROM users")
#     rows = cursor.fetchall()
#     conn.close()
#     return [dict(row) for row in rows]

# @app.post("/admin/create_user")
# async def create_user(payload: dict = Body(...)):
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
#     try:
#         cursor.execute("INSERT INTO users (full_name, username, password, role) VALUES (?, ?, ?, ?)",
#                        (payload['full_name'], payload['username'], payload['password'], payload['role']))
#         conn.commit()
#         return {"message": "User created"}
#     except:
#         raise HTTPException(status_code=400, detail="Error creating user")
#     finally:
#         conn.close()

# @app.post("/admin/reset_user_password")
# async def reset_user_password(request: ResetPasswordRequest):
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
#     cursor.execute("UPDATE users SET password = ?, reset_requested = 0 WHERE username = ?", 
#                    (request.new_password, request.username))
#     conn.commit()
#     conn.close()
#     return {"message": "Reset successful"}

# if __name__ == "__main__":
#     init_db()
#     migrate_db()

#     conn = sqlite3.connect(DB_PATH)
#     conn.execute("UPDATE system_status SET status = 'idle' WHERE id = 1")
#     conn.commit()
#     conn.close()

#     uvicorn.run(app, host="0.0.0.0", port=8001)

import cv2
import os
import uuid
import json
import sqlite3
import uvicorn
import threading
import time
import asyncio
import re
from datetime import datetime
from typing import List
from fastapi import FastAPI, UploadFile, File, Query, BackgroundTasks, HTTPException, Body, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from ultralytics import YOLO
from pydantic import BaseModel
from collections import Counter
import numpy as np
import easyocr
from queue import Queue
from fastapi.responses import StreamingResponse
from video_reader import process_video_background 

# IMPORT from your database file
# TO:
from database import init_db, verify_user, add_new_user, migrate_db, DB_PATH, request_password_reset, add_watched_plate, get_watched_plate_count

app = FastAPI()

background_tasks_running = False
is_stream_ready = False

PLATE_PATTERN = r'^[A-Z0-9]{3,7}$'
MALAYSIAN_PLATE_PATTERN = re.compile(r'^[A-Z]{1,3}[0-9]{1,4}[A-Z]?$')

# --- CORS SETTINGS ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_credentials=True,
    allow_headers=["*"],
)

# --- STATIC FILES & DB INIT ---
IMAGE_DIR = "static/detections"
if not os.path.exists(IMAGE_DIR):
    os.makedirs(IMAGE_DIR, exist_ok=True)

app.mount("/static", StaticFiles(directory="static"), name="static")

init_db()

frame_queue = Queue(maxsize=1)

# Load Models
model = YOLO("best.pt").to('cuda')
reader = easyocr.Reader(['en'], gpu=True)

WEBCAM_INDEX = 0

# --- WEBSOCKET MANAGER ---
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        # Gather all broadcasts non-blockingly to handle active clients smoothly
        if not self.active_connections:
            return
        tasks = []
        for connection in self.active_connections:
            tasks.append(connection.send_json(message))
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)

manager = ConnectionManager()

@app.websocket("/ws/detections")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# --- DATA MODELS ---
class UserCreate(BaseModel):
    full_name: str
    username: str
    password: str
    role: str

class ResetPasswordRequest(BaseModel):
    username: str
    new_password: str

# TO:
def run_engine_wrapper(temp_path: str, run_id: str):
    global background_tasks_running, is_stream_ready
    try:
        process_video_background(temp_path, frame_queue, DB_PATH, model, reader, run_id)
    except Exception as e:
        print(f"❌ ENGINE CRASHED: {e}")
    finally:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("UPDATE system_status SET status = 'idle' WHERE id = 1")
        conn.commit()
        conn.close()

        background_tasks_running = False
        is_stream_ready = False

        if os.path.exists(temp_path): 
            os.remove(temp_path)

# --- AUTH ENDPOINTS ---
@app.post("/login")
async def login(data: dict):
    username = data.get("username")
    password = data.get("password")
    role = verify_user(username, password)
    if role:
        return {"status": "success", "role": role}
    return {"status": "fail", "message": "Incorrect credentials"}

@app.post("/request_reset")
@app.post("/auth/request_reset")
async def request_reset(username: str):
    if request_password_reset(username):
        return {"status": "success", "message": "Admin notified"}
    raise HTTPException(status_code=404, detail="Username not found")


# --- ORIGINAL FILE FEED ---
@app.get("/video_feed")
async def video_feed():
    return StreamingResponse(generate(), media_type="multipart/x-mixed-replace; boundary=frame")

def generate():
    global is_stream_ready, background_tasks_running
    while background_tasks_running or not frame_queue.empty():
        if not frame_queue.empty():
            try:
                frame_bytes = frame_queue.get_nowait()
                is_stream_ready = True
                
                nparr = np.frombuffer(frame_bytes, np.uint8)
                img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

                if img is not None:
                    display_frame = cv2.resize(img, (1280, 720), interpolation=cv2.INTER_AREA)
                    ret, buffer = cv2.imencode('.jpg', display_frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
                    if ret:
                        yield (b'--frame\r\n'
                               b'Content-Type: image/jpeg\r\n\r\n' + buffer.tobytes() + b'\r\n')
            except Exception:
                continue
        else:
            if not background_tasks_running:
                is_stream_ready = False
            break
        time.sleep(0.03)


async def generate_live_camera():
    """
    Optimized Real-Time Non-Blocking Generator:
    - Utilizes a shared single network event loop reference for zero stream lag.
    - Uses concurrent data lookups to maintain smooth real-time video outputs.
    """
    vehicle_model = YOLO("yolov8n.pt").to('cuda')
    plate_model = YOLO("best.pt").to('cuda')
    
    cap = cv2.VideoCapture(WEBCAM_INDEX)
    cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
    
    if not cap.isOpened():
        print("❌ Error: Could not link to the live camera channel network link.")
        return

    active_live_memories = {}
    counted_tracks = set()     
    reported_plates = set()    
    frame_count = 0

    TARGET_VEHICLE_CLASSES = {2: "Car", 3: "Motorcycle", 5: "Bus", 7: "Truck"}
    loop = asyncio.get_event_loop()

    try:
        while True:
            # Let the asynchronous loop tick to prevent freezing network tasks
            await asyncio.sleep(0.001)
            
            success, frame = cap.read()
            if not success:
                break
            
            frame_count += 1
            h, w, _ = frame.shape
            timestamp_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

            # --- STREAM 1: PHYSICAL VEHICLE TRACKING (LEFT CARD METRIC) ---
            try:
                vehicle_results = vehicle_model.track(frame, persist=True, tracker="botsort.yaml", stream=True, verbose=False)
                for r in vehicle_results:
                    boxes = r.boxes
                    if boxes.id is not None:
                        track_ids = boxes.id.int().cpu().tolist()
                        cls_ids = boxes.cls.int().cpu().tolist()
                        xyxy_list = boxes.xyxy.int().cpu().tolist()
                        
                        for vehicle_box, track_id, cls_id in zip(xyxy_list, track_ids, cls_ids):
                            if cls_id not in TARGET_VEHICLE_CLASSES:
                                continue
                                
                            v_type = TARGET_VEHICLE_CLASSES[cls_id]
                            vx1, vy1, vx2, vy2 = vehicle_box
                            cv2.rectangle(frame, (vx1, vy1), (vx2, vy2), (255, 0, 0), 2)

                            if track_id not in counted_tracks:
                                counted_tracks.add(track_id)
                                
                                # Database updates handled smoothly
                                conn = sqlite3.connect(DB_PATH)
                                cursor = conn.cursor()
                                cursor.execute(
                                    "INSERT INTO detections (track_id, plate_number, vehicle_type, speed, confidence, timestamp, image_path) VALUES (?, ?, ?, ?, ?, ?, ?)",
                                    (track_id, "VEHICLE_COUNTED", v_type, 50, 0.0, timestamp_str, None)
                                )
                                conn.commit()
                                conn.close()
                                
                                ws_counter_payload = {
                                    "event_type": "vehicle_counted",
                                    "track_id": track_id,
                                    "type": v_type
                                }
                                # Schedule broadcast onto the running event loop without blocking video processing
                                loop.create_task(manager.broadcast(ws_counter_payload))
                                print(f"🚗 Live Left Card Counter Alert Sent for Track ID: {track_id}")
            except Exception as vehicle_err:
                print(f"⚠️ Vehicle Tracking Stream Error: {vehicle_err}")

            # --- STREAM 2: LICENSE PLATE TRACKING (RIGHT-SIDE CARD FEED) ---
            try:
                plate_results = plate_model.track(frame, persist=True, tracker="botsort.yaml", stream=True, verbose=False)
                for pr in plate_results:
                    p_boxes = pr.boxes
                    if p_boxes.id is not None:
                        p_track_ids = p_boxes.id.int().cpu().tolist()
                        p_xyxy_list = p_boxes.xyxy.int().cpu().tolist()
                        
                        for plate_box, p_track_id in zip(p_xyxy_list, p_track_ids):
                            px1, py1, px2, py2 = plate_box
                            cv2.rectangle(frame, (px1, py1), (px2, py2), (0, 255, 0), 2)

                            if p_track_id not in active_live_memories:
                                active_live_memories[p_track_id] = []

                            if frame_count % 3 == 0 and p_track_id not in reported_plates:
                                plate_crop = frame[max(0, py1-5):min(h, py2+5), max(0, px1-5):min(w, px2+5)]
                                if plate_crop.size > 0:
                                    proc = cv2.resize(plate_crop, None, fx=2.0, fy=2.0, interpolation=cv2.INTER_CUBIC)
                                    proc = cv2.cvtColor(proc, cv2.COLOR_BGR2GRAY)
                                    ocr_results = reader.readtext(proc, allowlist='0123456789ABCDEFGHIJKLMNPQRSTUVWXYZ')
                                    raw_text = "".join([res[1].replace(" ", "") for res in ocr_results if res[2] > 0.1])
                                    if len(raw_text) >= 3 and MALAYSIAN_PLATE_PATTERN.match(raw_text):
                                        active_live_memories[p_track_id].append(raw_text)

                            if active_live_memories.get(p_track_id) and len(active_live_memories[p_track_id]) > 0 and p_track_id not in reported_plates:
                                stable_text = Counter(active_live_memories[p_track_id]).most_common(1)[0][0]
                                reported_plates.add(p_track_id)
                                
                                img_filename = f"live_{uuid.uuid4().hex[:8]}.jpg"
                                img_path = os.path.join(IMAGE_DIR, img_filename)
                                
                                plate_crop_save = frame[max(0, py1-10):min(h, py2+10), max(0, px1-10):min(w, px2+10)]
                                if plate_crop_save.size > 0:
                                    cv2.imwrite(img_path, plate_crop_save)
                                else:
                                    cv2.imwrite(img_path, frame)
                                
                                conn = sqlite3.connect(DB_PATH)
                                cursor = conn.cursor()
                                cursor.execute(
                                    "INSERT INTO detections (track_id, plate_number, vehicle_type, speed, confidence, timestamp, image_path) VALUES (?, ?, ?, ?, ?, ?, ?)",
                                    (p_track_id, stable_text, "Car", 50, 95.0, timestamp_str, img_filename)
                                )
                                conn.commit()
                                last_row_id = cursor.lastrowid
                                conn.close()
                                
                                ws_payload = {
                                    "event_type": "plate_identified",
                                    "id": last_row_id,
                                    "track_id": p_track_id,
                                    "plate": stable_text,
                                    "type": "Car",
                                    "typeColor": "bg-cyan-500",
                                    "speed": 50,
                                    "confidence": 95,
                                    "timestamp": timestamp_str.split(" ")[1],
                                    "timeAgo": "Just Now",
                                    "imageUrl": f"http://localhost:8001/static/detections/{img_filename}"
                                }
                                loop.create_task(manager.broadcast(ws_payload))
                                print(f"✅ Real Plate Card Pushed to Right-Side Feed Stack: {stable_text}")
            except Exception as plate_err:
                print(f"⚠️ Plate Tracking Stream Error: {plate_err}")

            display_frame = cv2.resize(frame, (1280, 720), interpolation=cv2.INTER_AREA)
            ret, buffer = cv2.imencode('.jpg', display_frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
            if not ret:
                continue
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + buffer.tobytes() + b'\r\n')
    finally:
        cap.release()


# TO:
@app.get("/get_stats")
def get_stats():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) FROM detections WHERE plate_number = 'VEHICLE_COUNTED'")
    total_vehicles = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM detections WHERE plate_number != 'VEHICLE_COUNTED'")
    plates_identified = cursor.fetchone()[0]

    cursor.execute("SELECT AVG(speed) FROM detections WHERE plate_number != 'VEHICLE_COUNTED' AND speed > 0")
    avg_speed_row = cursor.fetchone()[0]
    avg_speed = round(avg_speed_row, 1) if avg_speed_row is not None else 0.0
    
    conn.close()
    return {
        "vehicles_today": total_vehicles,
        "plates_today": plates_identified,
        "avg_speed": avg_speed
    }

@app.get("/get_report_stats")
async def get_report_stats():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    # Peak traffic hour
    cursor.execute("""
        SELECT strftime('%H', timestamp) as hour, COUNT(*) as count
        FROM detections
        WHERE plate_number != 'VEHICLE_COUNTED'
        GROUP BY hour
        ORDER BY count DESC
        LIMIT 1
    """)
    peak_row = cursor.fetchone()
    peak_hour = peak_row["hour"] if peak_row else None

    # Most frequent plate
    cursor.execute("""
        SELECT plate_number, COUNT(*) as visits
        FROM detections
        WHERE plate_number != 'VEHICLE_COUNTED'
        GROUP BY plate_number
        ORDER BY visits DESC
        LIMIT 1
    """)
    frequent_row = cursor.fetchone()
    frequent_plate = frequent_row["plate_number"] if frequent_row else None
    frequent_visits = frequent_row["visits"] if frequent_row else 0

    # Detections per hour (all 24 hours, 0 if none)
    cursor.execute("""
        SELECT strftime('%H', timestamp) as hour, COUNT(*) as count
        FROM detections
        WHERE plate_number != 'VEHICLE_COUNTED'
        GROUP BY hour
    """)
    hour_counts = {row["hour"]: row["count"] for row in cursor.fetchall()}
    hourly_data = [{"hour": f"{h:02d}", "count": hour_counts.get(f"{h:02d}", 0)} for h in range(24)]

    conn.close()

    # Format peak hour as "5:00 PM" style
    peak_time_display = "N/A"
    if peak_hour is not None:
        hour_int = int(peak_hour)
        period = "AM" if hour_int < 12 else "PM"
        display_hour = hour_int % 12
        if display_hour == 0:
            display_hour = 12
        peak_time_display = f"{display_hour}:00 {period}"

    return {
        "peak_time": peak_time_display,
        "frequent_plate": frequent_plate or "N/A",
        "frequent_visits": frequent_visits,
        "hourly_data": hourly_data
    }

@app.get("/get_recent_plates")
def get_recent_plates(limit: int = 10):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute(
        "SELECT * FROM detections WHERE plate_number != 'VEHICLE_COUNTED' ORDER BY id DESC LIMIT ?", 
        (limit,)
    )
    rows = cursor.fetchall()
    conn.close()
    
    recent_plates = []
    for row in rows:
        d = dict(row)
        if not MALAYSIAN_PLATE_PATTERN.fullmatch(d["plate_number"]):
            continue
        recent_plates.append({
            "id": d["id"],
            "track_id": d["track_id"],
            "plate": d["plate_number"],
            "type": d["vehicle_type"],
            "typeColor": "bg-cyan-500",
            "speed": d["speed"],
            "confidence": int(d["confidence"]),
            "timestamp": d["timestamp"].split(" ")[1] if " " in d["timestamp"] else d["timestamp"],
            "timeAgo": "Saved",
            "imageUrl": f"http://localhost:8001/static/detections/{d['image_path']}" if d.get("image_path") else None,
        })
        
    return recent_plates

@app.get("/live_camera_feed")
async def live_camera_feed():
    # Return directly using the async-safe generator expression
    return StreamingResponse(generate_live_camera(), media_type="multipart/x-mixed-replace; boundary=frame")

# TO:
current_run_id = None

@app.post("/upload_video")
async def upload_video(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    global background_tasks_running, is_stream_ready, current_run_id

    if background_tasks_running:
        raise HTTPException(status_code=409, detail="A video is already being processed. Please wait for it to finish.")

    background_tasks_running = True
    is_stream_ready = False

    run_id = uuid.uuid4().hex[:8]
    current_run_id = run_id

    temp_path = f"temp_{run_id}_{file.filename}"
    with open(temp_path, "wb") as buffer:
        while chunk := await file.read(1024 * 1024):  # 1MB chunks
            buffer.write(chunk)

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("UPDATE system_status SET status = 'processing' WHERE id = 1")
    conn.commit()
    conn.close()

    background_tasks.add_task(run_engine_wrapper, temp_path, run_id)
    return {"status": "processing_started", "run_id": run_id}

# TO:
@app.get("/search_plate")
async def search_plate(query: str = Query(None)):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    if query:
        cursor.execute(
            "SELECT * FROM detections WHERE plate_number LIKE ? AND plate_number != 'VEHICLE_COUNTED' ORDER BY timestamp DESC",
            (f"%{query}%",)
        )
    else:
        cursor.execute("SELECT * FROM detections WHERE plate_number != 'VEHICLE_COUNTED' ORDER BY timestamp DESC")
        
    rows = cursor.fetchall()
    conn.close()
    
    res = []
    for row in rows:
        d = dict(row)
        d["image_url"] = f"http://localhost:8001/static/detections/{d['image_path']}" if d.get("image_path") else None
        res.append(d)
        
    return res

@app.get("/search_plate_by_run")
async def search_plate_by_run(run_id: str = Query(...)):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    cursor.execute(
        "SELECT * FROM detections WHERE run_id = ? AND plate_number != 'VEHICLE_COUNTED' ORDER BY timestamp DESC",
        (run_id,)
    )
    rows = cursor.fetchall()
    conn.close()
    
    res = []
    for row in rows:
        d = dict(row)
        d["image_url"] = f"http://localhost:8001/static/detections/{d['image_path']}" if d.get("image_path") else None
        res.append(d)
        
    return res

@app.post("/watch_plate")
async def watch_plate(payload: dict = Body(...)):
    plate = payload.get("plate_number", "").strip().upper()
    if not plate:
        raise HTTPException(status_code=400, detail="Plate number is required")
    
    added = add_watched_plate(plate)
    count = get_watched_plate_count(plate)
    
    return {"plate_number": plate, "count": count, "newly_added": added}

@app.get("/processing_status")
async def processing_status():
    global is_stream_ready, background_tasks_running
    return {
        "status": "processing" if background_tasks_running else "idle",
        "stream_ready": is_stream_ready 
    }


# --- ADMIN ENDPOINTS ---
@app.get("/admin/get_users")
async def get_users():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT id, full_name, username, role, reset_requested FROM users")
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

@app.post("/admin/create_user")
async def create_user(payload: dict = Body(...)):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO users (full_name, username, password, role) VALUES (?, ?, ?, ?)",
                       (payload['full_name'], payload['username'], payload['password'], payload['role']))
        conn.commit()
        return {"message": "User created"}
    except:
        raise HTTPException(status_code=400, detail="Error creating user")
    finally:
        conn.close()

@app.post("/admin/reset_user_password")
async def reset_user_password(request: ResetPasswordRequest):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("UPDATE users SET password = ?, reset_requested = 0 WHERE username = ?", 
                   (request.new_password, request.username))
    conn.commit()
    conn.close()
    return {"message": "Reset successful"}

if __name__ == "__main__":
    init_db()
    migrate_db()

    conn = sqlite3.connect(DB_PATH)
    conn.execute("UPDATE system_status SET status = 'idle' WHERE id = 1")
    conn.commit()
    conn.close()

    uvicorn.run(app, host="0.0.0.0", port=8001)
