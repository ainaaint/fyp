import cv2
import sqlite3
import os
import threading
from datetime import datetime
from fastapi import FastAPI, UploadFile, File, Query, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO
import easyocr
import uvicorn

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = "traffic_system.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    # Table for detections
    cursor.execute('''CREATE TABLE IF NOT EXISTS detections 
        (id INTEGER PRIMARY KEY AUTOINCREMENT, plate_number TEXT, confidence REAL, timestamp TEXT)''')
    # Table to track background worker state
    cursor.execute('''CREATE TABLE IF NOT EXISTS system_status 
        (id INTEGER PRIMARY KEY, status TEXT)''')
    cursor.execute("INSERT OR IGNORE INTO system_status (id, status) VALUES (1, 'idle')")
    conn.commit()
    conn.close()

init_db()

model = YOLO("yolov8n.pt") 
reader = easyocr.Reader(['en'])

def run_ocr_logic(temp_path: str):
    """The actual background worker function"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cap = cv2.VideoCapture(temp_path)
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret: break
        if cap.get(cv2.CAP_PROP_POS_FRAMES) % 30 != 0: continue

        results = model(frame, conf=0.4, verbose=False)
        for r in results:
            for box in r.boxes:
                x1, y1, x2, y2 = map(int, box.xyxy[0])
                crop = frame[y1:y2, x1:x2]
                ocr_res = reader.readtext(crop)
                for (_, text, prob) in ocr_res:
                    clean_text = text.upper().replace(" ", "")
                    if len(clean_text) > 3:
                        ts = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                        cursor.execute("INSERT INTO detections (plate_number, confidence, timestamp) VALUES (?, ?, ?)",
                                     (clean_text, float(prob), ts))
                        conn.commit()
    
    # Work is done, set back to idle
    cursor.execute("UPDATE system_status SET status = 'idle' WHERE id = 1")
    conn.commit()
    conn.close()
    cap.release()
    if os.path.exists(temp_path): os.remove(temp_path)

@app.post("/upload_video")
async def upload_video(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    temp_path = f"temp_{file.filename}"
    with open(temp_path, "wb") as buffer:
        buffer.write(await file.read())
    
    # Update status to processing BEFORE starting background task
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("UPDATE system_status SET status = 'processing' WHERE id = 1")
    conn.commit()
    conn.close()

    background_tasks.add_task(run_ocr_logic, temp_path)
    return {"status": "processing_started"}

@app.get("/processing_status")
async def get_status():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT status FROM system_status WHERE id = 1")
    status = cursor.fetchone()[0]
    conn.close()
    return {"status": status}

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
    return [dict(row) for row in rows]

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

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)