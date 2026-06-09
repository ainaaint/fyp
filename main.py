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
import time  # <-- Ensure time is imported cleanly for the loop delays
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

# Paste your exact phone stream connection string verified in VLC earlier
# Changed to 0 to use the local integrated built-in webcam hardware source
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
    """This triggers your month of work in video_reader.py"""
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


# --- ORIGINAL FILE FEED (Kept intact for uploaded videos) ---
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
    Captures directly from the webcam, running custom YOLO tracking, crop, 
    temporal voting, database saving, and live WebSocket broadcasting.
    """
    cap = cv2.VideoCapture(WEBCAM_INDEX)
    cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)
    
    if not cap.isOpened():
        print("❌ Error: Could not link to the live camera channel network link.")
        return

    # In-memory track history matching your tracking logic
    active_live_memories = {}
    # Track which IDs have already been committed to the database to prevent duplicate hammering
    saved_tracks = set()
    frame_count = 0

    while True:
        success, frame = cap.read()
        if not success:
            break
        
        for _ in range(2):
            cap.grab()

        frame_count += 1

        try:
            results = model.track(frame, persist=True, tracker="botsort.yaml", stream=True, verbose=False)
            
            for r in results:
                boxes = r.boxes
                if boxes.id is not None:
                    track_ids = boxes.id.int().cpu().tolist()
                    cls_ids = boxes.cls.int().cpu().tolist() if boxes.cls is not None else [0] * len(track_ids)
                    
                    for box, track_id, cls_id in zip(boxes, track_ids, cls_ids):
                        x1, y1, x2, y2 = map(int, box.xyxy[0])
                        h, w, _ = frame.shape
                        
                        if track_id not in active_live_memories:
                            active_live_memories[track_id] = []

                        # Run EasyOCR every 3 frames per object to keep stream performance smooth
                        if frame_count % 3 == 0:
                            plate_crop = frame[max(0, y1-10):min(h, y2+10), max(0, x1-10):min(w, x2+10)]
                            
                            if plate_crop.size > 0:
                                proc = cv2.resize(plate_crop, None, fx=2.0, fy=2.0, interpolation=cv2.INTER_CUBIC)
                                proc = cv2.cvtColor(proc, cv2.COLOR_BGR2GRAY)
                                
                                ocr_results = reader.readtext(proc, allowlist='0123456789ABCDEFGHIJKLMNPQRSTUVWXYZ')
                                raw_text = "".join([res[1].replace(" ", "") for res in ocr_results if res[2] > 0.1])
                                
                                # RELAXED MODIFICATION: Match standard longer plates up to 8 characters for validation
                                if len(raw_text) >= 3 and re.match(r'^[A-Z0-9]{3,8}$', raw_text):
                                    active_live_memories[track_id].append(raw_text)
                        
                        # --- TEMPORAL VOTING & DATABASE STORAGE ---
                        stable_text = ""
                        if active_live_memories.get(track_id) and len(active_live_memories[track_id]) > 0:
                            stable_text = Counter(active_live_memories[track_id]).most_common(1)[0][0]
                        
                        # MODIFIED CRITERIA: Lower to >= 1 for prompt database writing testing
                        if stable_text and len(active_live_memories[track_id]) >= 1 and track_id not in saved_tracks:
                            saved_tracks.add(track_id)
                            
                            vehicle_mapping = {0: "Car", 1: "Motorcycle", 2: "Truck", 3: "Bus"}
                            v_type = vehicle_mapping.get(cls_id, "Car")
                            
                            img_filename = f"live_{uuid.uuid4().hex[:8]}.jpg"
                            img_path = os.path.join(IMAGE_DIR, img_filename)
                            
                            vehicle_crop = frame[max(0, y1-30):min(h, y2+30), max(0, x1-30):min(w, x2+30)]
                            if vehicle_crop.size > 0:
                                cv2.imwrite(img_path, vehicle_crop)
                            else:
                                cv2.imwrite(img_path, frame)
                                
                            timestamp_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                            
                            try:
                                conn = sqlite3.connect(DB_PATH)
                                cursor = conn.cursor()
                                cursor.execute(
                                    "INSERT INTO detections (plate_number, vehicle_type, speed, confidence, timestamp, image_path) VALUES (?, ?, ?, ?, ?, ?)",
                                    (stable_text, v_type, 50, 95.0, timestamp_str, img_filename)
                                )
                                conn.commit()
                                last_row_id = cursor.lastrowid
                                conn.close()
                                
                                # FIXED PAYLOAD STRUCT FIELDS: Match frontend keys expected in page.tsx layout mapping
                                import asyncio
                                ws_payload = {
                                    "id": last_row_id,
                                    "plate": stable_text,
                                    "type": v_type,
                                    "typeColor": "bg-green-500" if v_type == "Motorcycle" else "bg-orange-500" if v_type == "Truck" else "bg-cyan-500",
                                    "speed": 50,
                                    "confidence": 95,
                                    "timestamp": timestamp_str.split(" ")[1],
                                    "timeAgo": "Just Now",
                                    "imageUrl": f"http://localhost:8001/static/detections/{img_filename}"
                                }
                                asyncio.run(manager.broadcast(ws_payload))
                                print(f"💾 Saved and Broadcasted: {stable_text} ({v_type})")
                            except Exception as db_err:
                                print(f"❌ Database Insertion Error: {db_err}")

                        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
                        label = f"ID {track_id} {stable_text}".strip()
                        cv2.putText(frame, label, (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 0), 2)
                        
        except Exception as e:
            print(f"⚠️ Live Engine Error: {e}")

        display_frame = cv2.resize(frame, (1280, 720), interpolation=cv2.INTER_AREA)
        ret, buffer = cv2.imencode('.jpg', display_frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
        
        if not ret:
            continue
            
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + buffer.tobytes() + b'\r\n')

    cap.release()

@app.get("/live_camera_feed")
async def live_camera_feed():
    """Endpoint explicitly built for your Next.js Dashboard live camera display component."""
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

@app.get("/get_stats")
async def get_stats():
    today = datetime.now().strftime("%Y-%m-%d")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM detections WHERE timestamp LIKE ?", (f"{today}%",))
    total = cursor.fetchone()[0] or 0
    cursor.execute("SELECT COUNT(DISTINCT plate_number) FROM detections WHERE timestamp LIKE ?", (f"{today}%",))
    unique = cursor.fetchone()[0] or 0
    conn.close()
    return {"vehicles_today": total, "plates_today": unique}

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