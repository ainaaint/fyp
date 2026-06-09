# import sqlite3
# from datetime import datetime

# DB_PATH = "traffic_system.db"

# def init_db():
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
    
#     # 1. Detection Table
#     cursor.execute('''CREATE TABLE IF NOT EXISTS detections 
#         (id INTEGER PRIMARY KEY AUTOINCREMENT, plate_number TEXT, confidence REAL, timestamp TEXT)''')
    
#     # 2. System Status Table
#     cursor.execute('''CREATE TABLE IF NOT EXISTS system_status (id INTEGER PRIMARY KEY, status TEXT)''')
#     cursor.execute("INSERT OR IGNORE INTO system_status (id, status) VALUES (1, 'idle')")

#     # 3. Users Table (Updated with full_name for FR-01 & FR-02)
#     cursor.execute('''CREATE TABLE IF NOT EXISTS users 
#         (id INTEGER PRIMARY KEY AUTOINCREMENT, 
#          full_name TEXT, 
#          username TEXT UNIQUE, 
#          password TEXT, 
#          role TEXT,
#          reset_requested INTEGER DEFAULT 0)''')
    
#     # Check if the table is empty
#     cursor.execute("SELECT COUNT(*) FROM users")
#     user_count = cursor.fetchone()[0]

#     # Only insert if the system is BRAND NEW (0 users)
#     if user_count == 0:
#         # We now include 'System Admin' as the default full_name
#         cursor.execute("INSERT INTO users (full_name, username, password, role) VALUES (?, ?, ?, ?)",
#                        ('System Admin', 'admin', 'admin123', 'admin'))
    
#     conn.commit()
#     conn.close()

# def verify_user(username, password):
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
#     cursor.execute("SELECT role FROM users WHERE username = ? AND password = ?", (username, password))
#     user = cursor.fetchone()

#     if user:
#         cursor.execute("UPDATE users SET reset_requested = 0 WHERE username = ?", (username,))
#         conn.commit()

#     conn.close()
#     return user[0] if user else None

# def add_new_user(full_name, username, password, role):
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
#     try:
#         cursor.execute("INSERT INTO users (full_name, username, password, role) VALUES (?, ?, ?, ?)",
#                        (full_name, username, password, role))
#         conn.commit()
#         return True
#     except sqlite3.IntegrityError:
#         return False
#     finally:
#         conn.close()

# def request_password_reset(username):
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
#     # Check if user exists first
#     cursor.execute("SELECT id FROM users WHERE username = ?", (username,))
#     if cursor.fetchone():
#         cursor.execute("UPDATE users SET reset_requested = 1 WHERE username = ?", (username,))
#         conn.commit()
#         conn.close()
#         return True
#     conn.close()
#     return False

# def migrate_db():
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
#     try:
#         cursor.execute("ALTER TABLE users ADD COLUMN reset_requested INTEGER DEFAULT 0")
#         conn.commit()
#         print("✅ Database migrated: reset_requested column added.")
#     except sqlite3.OperationalError:
#         # This happens if you run the code again; it prevents an error crash
#         print("ℹ️ Database already up to date: Column exists.")
#     finally:
#         conn.close()

import sqlite3
from datetime import datetime, timedelta, timezone

DB_PATH = "traffic_system.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # 1. Detection Table (Fully updated to support image storage, speeds, and vehicle classifications)
    cursor.execute('''CREATE TABLE IF NOT EXISTS detections 
        (id INTEGER PRIMARY KEY AUTOINCREMENT, 
         plate_number TEXT, 
         confidence REAL, 
         timestamp TEXT,
         image_path TEXT,
         vehicle_type TEXT DEFAULT 'Car',
         speed REAL DEFAULT 0.0)''')
    
    # 2. System Status Table
    cursor.execute('''CREATE TABLE IF NOT EXISTS system_status (id INTEGER PRIMARY KEY, status TEXT)''')
    cursor.execute("INSERT OR IGNORE INTO system_status (id, status) VALUES (1, 'idle')")

    # 3. Users Table
    cursor.execute('''CREATE TABLE IF NOT EXISTS users 
        (id INTEGER PRIMARY KEY AUTOINCREMENT, 
         full_name TEXT, 
         username TEXT UNIQUE, 
         password TEXT, 
         role TEXT,
         reset_requested INTEGER DEFAULT 0)''')
    
    cursor.execute("SELECT COUNT(*) FROM users")
    user_count = cursor.fetchone()[0]
    if user_count == 0:
        cursor.execute("INSERT INTO users (full_name, username, password, role) VALUES (?, ?, ?, ?)",
                       ('System Admin', 'admin', 'admin123', 'admin'))
    
    conn.commit()
    conn.close()

def save_detection(plate_number, confidence, image_filename, vehicle_type="Car", speed=55):
    """
    Saves a recognized license plate, vehicle class, speed, and image filename to the database.
    """
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Using local Malaysian clock tracking matching your datetime instance configuration
    now_my = datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d %H:%M:%S")
    
    cursor.execute("""
        INSERT INTO detections (plate_number, confidence, timestamp, image_path, vehicle_type, speed) 
        VALUES (?, ?, ?, ?, ?, ?)
    """, (plate_number, confidence, now_my, image_filename, vehicle_type, speed))
    
    inserted_id = cursor.lastrowid
    conn.commit()
    conn.close()
    
    return {
        "id": inserted_id,
        "plate": plate_number,
        "type": vehicle_type,
        "typeColor": "bg-cyan-500" if vehicle_type == "Car" else "bg-orange-500",
        "speed": speed,
        "confidence": int(confidence),
        "timestamp": now_my.split(" ")[1], # Extract HH:MM:SS for the UI component
        "timeAgo": "Just Now"
    }
# --------------------------------------

def verify_user(username, password):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT role FROM users WHERE username = ? AND password = ?", (username, password))
    user = cursor.fetchone()

    if user:
        cursor.execute("UPDATE users SET reset_requested = 0 WHERE username = ?", (username,))
        conn.commit()

    conn.close()
    return user[0] if user else None

def add_new_user(full_name, username, password, role):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO users (full_name, username, password, role) VALUES (?, ?, ?, ?)",
                       (full_name, username, password, role))
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        return False
    finally:
        conn.close()

def request_password_reset(username):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    # Check if user exists first
    cursor.execute("SELECT id FROM users WHERE username = ?", (username,))
    if cursor.fetchone():
        cursor.execute("UPDATE users SET reset_requested = 1 WHERE username = ?", (username,))
        conn.commit()
        conn.close()
        return True
    conn.close()
    return False

def migrate_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    try:
        cursor.execute("ALTER TABLE users ADD COLUMN reset_requested INTEGER DEFAULT 0")
        conn.commit()
        print("✅ Database migrated: reset_requested column added.")
    except sqlite3.OperationalError:
        # This happens if you run the code again; it prevents an error crash
        print("ℹ️ Database already up to date: Column exists.")
    finally:
        conn.close()