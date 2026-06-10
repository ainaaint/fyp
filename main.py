# import cv2
# import os
# from datetime import datetime
# from fastapi import FastAPI, UploadFile, File, Query, BackgroundTasks
# from fastapi.middleware.cors import CORSMiddleware
# from ultralytics import YOLO
# from pydantic import BaseModel
# from fastapi import FastAPI, HTTPException, Body
# from database import request_password_reset
# import easyocr
# import uvicorn
# import sqlite3 # Keep this only if you still use it in the background worker

# # IMPORT from your new file
# from database import init_db, verify_user, add_new_user, migrate_db, DB_PATH

# app = FastAPI()

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# # Call the function from database.py
# init_db()

# model = YOLO("yolov8n.pt") 
# reader = easyocr.Reader(['en'])

# # --- DATA MODELS (Industry Standard) ---
# class UserCreate(BaseModel):
#     full_name: str
#     username: str
#     password: str
#     role: str

# class ResetPasswordRequest(BaseModel):
#     username: str
#     new_password: str

# # --- NEW LOGIN ENDPOINT (FR-02) ---
# @app.post("/login")
# async def login(data: dict):
#     username = data.get("username")
#     password = data.get("password")
    
#     role = verify_user(username, password)
#     if role:
#         return {"status": "success", "role": role}
#     else:
#         # This is the message the "alert" in Next.js will show
#         return {"status": "fail", "message": "Username does not exist or password incorrect"}

# # --- OCR LOGIC ---
# def run_ocr_logic(temp_path: str):
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
    
#     cap = cv2.VideoCapture(temp_path)
#     while cap.isOpened():
#         ret, frame = cap.read()
#         if not ret: break
#         if cap.get(cv2.CAP_PROP_POS_FRAMES) % 30 != 0: continue

#         results = model(frame, conf=0.4, verbose=False)
#         for r in results:
#             for box in r.boxes:
#                 x1, y1, x2, y2 = map(int, box.xyxy[0])
#                 crop = frame[y1:y2, x1:x2]
#                 ocr_res = reader.readtext(crop)
#                 for (_, text, prob) in ocr_res:
#                     clean_text = text.upper().replace(" ", "")
#                     if len(clean_text) > 3:
#                         ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
#                         cursor.execute("INSERT INTO detections (plate_number, confidence, timestamp) VALUES (?, ?, ?)",
#                                      (clean_text, float(prob), ts))
#                         conn.commit()
    
#     cursor.execute("UPDATE system_status SET status = 'idle' WHERE id = 1")
#     conn.commit()
#     conn.close()
#     cap.release()
#     if os.path.exists(temp_path): os.remove(temp_path)

# # --- REST OF YOUR ENDPOINTS ---
# @app.post("/upload_video")
# async def upload_video(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
#     temp_path = f"temp_{file.filename}"
#     with open(temp_path, "wb") as buffer:
#         buffer.write(await file.read())
    
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
#     cursor.execute("UPDATE system_status SET status = 'processing' WHERE id = 1")
#     conn.commit()
#     conn.close()

#     background_tasks.add_task(run_ocr_logic, temp_path)
#     return {"status": "processing_started"}

# @app.get("/admin/get_users")
# async def get_users():
#     try:
#         conn = sqlite3.connect(DB_PATH)
#         conn.row_factory = sqlite3.Row  # This enables dictionary-like access
#         cursor = conn.cursor()
#         cursor.execute("SELECT id, full_name, username, role, reset_requested FROM users")
#         rows = cursor.fetchall()
#         conn.close()
#         return [dict(row) for row in rows]
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=str(e))

# @app.post("/admin/create_user")
# async def create_user(payload: dict = Body(...)):
#     full_name = payload.get("full_name")
#     username = payload.get("username")
#     password = payload.get("password")
#     role = payload.get("role")

#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
    
#     # Check if user exists
#     cursor.execute("SELECT username FROM users WHERE username = ?", (username,))
#     if cursor.fetchone():
#         conn.close()
#         # This was causing your NameError because HTTPException wasn't imported
#         raise HTTPException(status_code=400, detail="Username already exists")

#     try:
#         cursor.execute(
#             "INSERT INTO users (full_name, username, password, role) VALUES (?, ?, ?, ?)",
#             (full_name, username, password, role)
#         )
#         conn.commit()
#         return {"message": "User created successfully"}
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
#     finally:
#         conn.close()

# @app.get("/admin/check_username")
# async def check_username(username: str):
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
#     cursor.execute("SELECT username FROM users WHERE username = ?", (username,))
#     exists = cursor.fetchone() is not None
#     conn.close()
#     return {"exists": exists}

# @app.get("/processing_status")
# async def get_status():
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
#     cursor.execute("SELECT status FROM system_status WHERE id = 1")
#     status = cursor.fetchone()[0]
#     conn.close()
#     return {"status": status}

# @app.get("/search_plate")
# async def search_plate(query: str = Query(None)):
#     conn = sqlite3.connect(DB_PATH)
#     conn.row_factory = sqlite3.Row
#     cursor = conn.cursor()
#     if query:
#         cursor.execute("SELECT * FROM detections WHERE plate_number LIKE ? ORDER BY id DESC", (f"%{query.upper()}%",))
#     else:
#         cursor.execute("SELECT * FROM detections ORDER BY id DESC LIMIT 50")
#     rows = cursor.fetchall()
#     conn.close()
#     return [dict(row) for row in rows]

# @app.get("/get_stats")
# async def get_stats():
#     today = datetime.now().strftime("%Y-%m-%d")
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
#     cursor.execute("SELECT COUNT(*) FROM detections WHERE timestamp LIKE ?", (f"{today}%",))
#     total = cursor.fetchone()[0] or 0
#     cursor.execute("SELECT COUNT(DISTINCT plate_number) FROM detections WHERE timestamp LIKE ?", (f"{today}%",))
#     unique = cursor.fetchone()[0] or 0
#     conn.close()
#     return {"vehicles_today": total, "plates_today": unique}


# @app.post("/request_reset")
# async def request_reset(username: str):
#     success = request_password_reset(username)
#     if success:
#         return {"status": "success", "message": "Admin notified"}
#     else:
#         raise HTTPException(status_code=404, detail="User not found")
    
# @app.post("/auth/request_reset")
# async def request_reset(username: str):
#     success = request_password_reset(username)
#     if success:
#         return {"message": "Reset request logged"}
#     else:
#         raise HTTPException(status_code=404, detail="Username not found")

# @app.post("/admin/reset_user_password")
# async def reset_user_password(request: ResetPasswordRequest):
#     try:
#         conn = sqlite3.connect(DB_PATH)
#         cursor = conn.cursor()
        
#         # We perform both actions in one SQL command
#         # 1. Update the password to the new one
#         # 2. Reset the requested flag to 0 (This turns the badge Green)
#         cursor.execute("""
#             UPDATE users 
#             SET password = ?, reset_requested = 0 
#             WHERE username = ?
#         """, (request.new_password, request.username))
        
#         conn.commit()
        
#         if cursor.rowcount == 0:
#             conn.close()
#             raise HTTPException(status_code=404, detail="User not found")
            
#         conn.close()
#         return {"message": "Password reset successfully and status cleared"}
#     except Exception as e:
#         raise HTTPException(status_code=500, detail=str(e))

# if __name__ == "__main__":
#     init_db()
#     migrate_db()

#     uvicorn.run(app, host="0.0.0.0", port=8000)

import cv2
import os
import uuid
import json
import sqlite3
import uvicorn
import threading
import time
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
import re
from queue import Queue
from fastapi.responses import StreamingResponse
from video_reader import process_video_background 

# IMPORT from your database file
from database import init_db, verify_user, add_new_user, migrate_db, DB_PATH, request_password_reset

app = FastAPI()

background_tasks_running = False
is_stream_ready = False

PLATE_PATTERN = r'^[A-Z0-9]{3,7}$'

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
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                pass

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

def run_engine_wrapper(temp_path: str):
    global background_tasks_running, is_stream_ready
    try:
        process_video_background(temp_path, frame_queue, DB_PATH)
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
    else:
        time.sleep(0.1)      


def generate_live_camera():
    """
    Parallel Two-Model Pipeline with Real-Time Counter Broadcasts:
    - Stream 1: Sends an immediate payload strictly to update the "Total Vehicles" count.
    - Stream 2: Sends an independent payload strictly for license plates on the right-side feed.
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

    while True:
        success, frame = cap.read()
        if not success:
            break
        
        for _ in range(2):
            cap.grab()

        frame_count += 1
        h, w, _ = frame.shape
        timestamp_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

        # --- STREAM 1: PHYSICAL VEHICLE TRACKING (LEFT CARD METRIC ONLY) ---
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

                        # BROADCAST COUNTER METRIC ONLY
                        if track_id not in counted_tracks:
                            counted_tracks.add(track_id)
                            try:
                                conn = sqlite3.connect(DB_PATH)
                                cursor = conn.cursor()
                                cursor.execute(
                                    "INSERT INTO detections (track_id, plate_number, vehicle_type, speed, confidence, timestamp, image_path) VALUES (?, ?, ?, ?, ?, ?, ?)",
                                    (track_id, "VEHICLE_COUNTED", v_type, 50, 0.0, timestamp_str, None)
                                )
                                conn.commit()
                                conn.close()
                                
                                # CRITICAL: Send a clean structural metric payload that DOES NOT look like a license plate card
                                import asyncio
                                ws_counter_payload = {
                                    "event_type": "vehicle_counted",
                                    "track_id": track_id,
                                    "type": v_type
                                }
                                asyncio.run(manager.broadcast(ws_counter_payload))
                                print(f"🚗 Live Left Card Counter Alert Sent for Track ID: {track_id}")
                            except Exception as db_err:
                                print(f"❌ Counter DB Log Error: {db_err}")
        except Exception as vehicle_err:
            print(f"⚠️ Vehicle Tracking Stream Error: {vehicle_err}")

        # --- STREAM 2: LICENSE PLATE TRACKING (RIGHT-SIDE CARD FEED ONLY) ---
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
                                if len(raw_text) >= 3 and re.match(r'^[A-Z0-9]{3,8}$', raw_text):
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
                            
                            try:
                                conn = sqlite3.connect(DB_PATH)
                                cursor = conn.cursor()
                                cursor.execute(
                                    "INSERT INTO detections (track_id, plate_number, vehicle_type, speed, confidence, timestamp, image_path) VALUES (?, ?, ?, ?, ?, ?, ?)",
                                    (p_track_id, stable_text, "Car", 50, 95.0, timestamp_str, img_filename)
                                )
                                conn.commit()
                                last_row_id = cursor.lastrowid
                                conn.close()
                                
                                # Send a clean plate payload to the right side
                                import asyncio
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
                                asyncio.run(manager.broadcast(ws_payload))
                                print(f"✅ Real Plate Card Pushed to Right-Side Feed Stack: {stable_text}")
                            except Exception as db_err:
                                print(f"❌ Plate UI Feed Broadcast Error: {db_err}")

                        current_plate = Counter(active_live_memories[p_track_id]).most_common(1)[0][0] if active_live_memories.get(p_track_id) else "SCANNING..."
                        label = f"PLATE ID {p_track_id} [{current_plate}]"
                        cv2.putText(frame, label, (px1, py1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)
        except Exception as plate_err:
            print(f"⚠️ Plate Tracking Stream Error: {plate_err}")

        display_frame = cv2.resize(frame, (1280, 720), interpolation=cv2.INTER_AREA)
        ret, buffer = cv2.imencode('.jpg', display_frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
        if not ret:
            continue
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + buffer.tobytes() + b'\r\n')

    cap.release()

@app.get("/get_stats")
def get_stats():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Total Vehicles Card
    cursor.execute("SELECT COUNT(*) FROM detections WHERE plate_number = 'VEHICLE_COUNTED'")
    total_vehicles = cursor.fetchone()[0]
    
    # Plates Identified Card
    cursor.execute("SELECT COUNT(*) FROM detections WHERE plate_number != 'VEHICLE_COUNTED'")
    plates_identified = cursor.fetchone()[0]
    
    conn.close()
    return {
        "vehicles_today": total_vehicles,
        "plates_today": plates_identified
    }

@app.get("/live_camera_feed")
async def live_camera_feed():
    return StreamingResponse(generate_live_camera(), media_type="multipart/x-mixed-replace; boundary=frame")


@app.post("/upload_video")
async def upload_video(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    global background_tasks_running, is_stream_ready
   
    background_tasks_running = True
    is_stream_ready = False
   
    temp_path = f"temp_{file.filename}"
    with open(temp_path, "wb") as buffer:
        buffer.write(await file.read())
    
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("UPDATE system_status SET status = 'processing' WHERE id = 1")
    conn.commit()
    conn.close()

    background_tasks.add_task(run_engine_wrapper, temp_path)
    return {"status": "processing_started"}

@app.get("/search_plate")
async def search_plate(query: str = Query(None)):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    if query:
        cursor.execute("SELECT * FROM detections WHERE plate_number LIKE ? ORDER BY id DESC", (f"%{query.upper()}%",))
    else:
        cursor.execute("SELECT * FROM detections ORDER BY id DESC LIMIT 50")
    
    rows = cursor.fetchall()
    conn.close()
    
    res = []
    for row in rows:
        d = dict(row)
        d["image_url"] = f"http://localhost:8001/static/detections/{d['image_path']}" if d.get("image_path") else None
        res.append(d)
    return res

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