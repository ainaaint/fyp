import cv2
import sqlite3
import os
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
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS detections (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            plate_number TEXT,
            confidence REAL,
            timestamp TEXT
        )
    ''')
    # New table to track if the system is busy
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS system_status (
            id INTEGER PRIMARY KEY,
            status TEXT,
            last_count INTEGER
        )
    ''')
    cursor.execute("INSERT OR IGNORE INTO system_status (id, status, last_count) VALUES (1, 'idle', 0)")
    conn.commit()
    conn.close()

init_db()

model = YOLO("yolov8n.pt") 
reader = easyocr.Reader(['en'])

# --- Background Task for Processing ---
def process_video_in_background(temp_path: str):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Set status to processing
    cursor.execute("UPDATE system_status SET status = 'processing' WHERE id = 1")
    conn.commit()

    cap = cv2.VideoCapture(temp_path)
    found_count = 0
    
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret: break
        if cap.get(cv2.CAP_PROP_POS_FRAMES) % 30 != 0: continue

        results = model(frame, conf=0.4, verbose=False)
        for r in results:
            for box in r.boxes:
                x1, y1, x2, y2 = map(int, box.xyxy[0])
                crop = frame[y1:y2, x1:x2]
                ocr_results = reader.readtext(crop)
                for (_, text, prob) in ocr_results:
                    clean_text = text.upper().replace(" ", "")
                    if len(clean_text) > 3:
                        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                        cursor.execute(
                            "INSERT INTO detections (plate_number, confidence, timestamp) VALUES (?, ?, ?)",
                            (clean_text, float(prob), timestamp)
                        )
                        found_count += 1
                        conn.commit()
    
    # Finalize
    cursor.execute("UPDATE system_status SET status = 'idle', last_count = ? WHERE id = 1", (found_count,))
    conn.commit()
    conn.close()
    cap.release()
    if os.path.exists(temp_path): os.remove(temp_path)

@app.get("/processing_status")
async def get_processing_status():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT status, last_count FROM system_status WHERE id = 1")
    row = cursor.fetchone()
    conn.close()
    return {"status": row[0], "total_found": row[1]}

@app.post("/upload_video")
async def upload_video(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    temp_path = f"temp_{file.filename}"
    with open(temp_path, "wb") as buffer:
        buffer.write(await file.read())
    
    # Start processing in background so the request returns immediately
    background_tasks.add_task(process_video_in_background, temp_path)
    return {"status": "started"}

@app.get("/search_plate")
async def search_plate(query: str = Query(None)):
    if not query: return []
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM detections WHERE plate_number LIKE ? ORDER BY timestamp DESC", (f"%{query.upper()}%",))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)