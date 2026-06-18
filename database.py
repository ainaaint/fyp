# import sqlite3
# from datetime import datetime, timedelta, timezone

# DB_PATH = "traffic_system.db"

# def init_db():
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
    
#     # Added track_id INTEGER column to track individual vehicles accurately
#     cursor.execute('''CREATE TABLE IF NOT EXISTS detections 
#         (id INTEGER PRIMARY KEY AUTOINCREMENT, 
#          track_id INTEGER,
#          plate_number TEXT, 
#          confidence REAL, 
#          timestamp TEXT,
#          image_path TEXT,
#          vehicle_type TEXT DEFAULT 'Car',
#          speed REAL DEFAULT 0.0)''')
    
#     # 2. System Status Table
#     cursor.execute('''CREATE TABLE IF NOT EXISTS system_status (id INTEGER PRIMARY KEY, status TEXT)''')
#     cursor.execute("INSERT OR IGNORE INTO system_status (id, status) VALUES (1, 'idle')")

#     # 3. Users Table
#     cursor.execute('''CREATE TABLE IF NOT EXISTS users 
#         (id INTEGER PRIMARY KEY AUTOINCREMENT, 
#          full_name TEXT, 
#          username TEXT UNIQUE, 
#          password TEXT, 
#          role TEXT,
#          reset_requested INTEGER DEFAULT 0)''')
    
#     cursor.execute("SELECT COUNT(*) FROM users")
#     user_count = cursor.fetchone()[0]
#     if user_count == 0:
#         cursor.execute("INSERT INTO users (full_name, username, password, role) VALUES (?, ?, ?, ?)",
#                        ('System Admin', 'admin', 'admin123', 'admin'))
    
#     conn.commit()
#     conn.close()

# def save_detection(track_id, plate_number, confidence, image_filename, vehicle_type="Car", speed=55):
#     """
#     Saves a recognized license plate with its unique tracker tracking ID identifier.
#     """
#     conn = sqlite3.connect(DB_PATH)
#     cursor = conn.cursor()
    
#     now_my = datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d %H:%M:%S")
    
#     cursor.execute("""
#         INSERT INTO detections (track_id, plate_number, confidence, timestamp, image_path, vehicle_type, speed) 
#         VALUES (?, ?, ?, ?, ?, ?, ?)
#     """, (track_id, plate_number, confidence, now_my, image_filename, vehicle_type, speed))
    
#     inserted_id = cursor.lastrowid
#     conn.commit()
#     conn.close()
    
#     return {
#         "id": inserted_id,
#         "track_id": track_id,
#         "plate": plate_number,
#         "type": vehicle_type,
#         "typeColor": "bg-cyan-500" if vehicle_type == "Car" else "bg-orange-500",
#         "speed": speed,
#         "confidence": int(confidence),
#         "timestamp": now_my.split(" ")[1],
#         "timeAgo": "Just Now"
#     }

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
#     except sqlite3.OperationalError:
#         pass
    
#     try:
#         cursor.execute("ALTER TABLE detections ADD COLUMN track_id INTEGER")
#         conn.commit()
#         print("✅ Database migrated: track_id column added to detections.")
#     except sqlite3.OperationalError:
#         print("ℹ️ Database already up to date: track_id exists.")
#     finally:
#         conn.close()

import sqlite3
from datetime import datetime, timedelta, timezone

DB_PATH = "traffic_system.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # 1. Detections Table
   # TO:
    cursor.execute('''CREATE TABLE IF NOT EXISTS detections 
      (id INTEGER PRIMARY KEY AUTOINCREMENT, 
       track_id INTEGER,
       plate_number TEXT, 
       confidence REAL, 
       timestamp TEXT,
       image_path TEXT,
       vehicle_type TEXT DEFAULT 'Car',
       speed REAL DEFAULT 0.0,
       run_id TEXT)''')
    
    # 2. System Status Table
    cursor.execute('''CREATE TABLE IF NOT EXISTS system_status (id INTEGER PRIMARY KEY, status TEXT)''')
    cursor.execute("INSERT OR IGNORE INTO system_status (id, status) VALUES (1, 'idle')")

    # 3. Users Table
    cursor.execute('''CREATE TABLE IF NOT EXISTS users 
        (id INTEGER PRIMARY KEY AUTOINCREMENT, 
         full_name TEXT, \r
         username TEXT UNIQUE, \r
         password TEXT, \r
         role TEXT,\r
         reset_requested INTEGER DEFAULT 0)''')
    
    cursor.execute("SELECT COUNT(*) FROM users")
    user_count = cursor.fetchone()[0]
    if user_count == 0:
        cursor.execute("INSERT INTO users (full_name, username, password, role) VALUES (?, ?, ?, ?)",
                       ("Super Admin", "admin", "admin123", "super-admin"))
        conn.commit()

    # 4. Watched Plates Table
    cursor.execute('''CREATE TABLE IF NOT EXISTS watched_plates 
        (id INTEGER PRIMARY KEY AUTOINCREMENT, 
         plate_number TEXT UNIQUE)''')
    conn.commit()
    conn.close()

# TO:
def save_detection(track_id, plate_number, confidence, image_path, vehicle_type="Car", speed=0.0, run_id=None):
    """Saves a single vehicle detection log into the database."""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    cursor.execute(
        """INSERT INTO detections (track_id, plate_number, confidence, timestamp, image_path, vehicle_type, speed, run_id) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (track_id, plate_number, confidence, timestamp, image_path, vehicle_type, speed, run_id)
    )
    conn.commit()
    conn.close()

def add_watched_plate(plate_number):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    try:
        cursor.execute("INSERT INTO watched_plates (plate_number) VALUES (?)", (plate_number.upper(),))
        conn.commit()
        return True
    except sqlite3.IntegrityError:
        return False  # already being watched
    finally:
        conn.close()

def get_watched_plate_count(plate_number):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute(
        "SELECT COUNT(*) FROM detections WHERE plate_number = ? AND plate_number != 'VEHICLE_COUNTED'",
        (plate_number.upper(),)
    )
    count = cursor.fetchone()[0]
    conn.close()
    return count

def verify_user(username, password):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("SELECT role FROM users WHERE username = ? AND password = ?", (username, password))
    user = cursor.fetchone()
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
    except sqlite3.OperationalError:
        pass
    
    try:
        cursor.execute("ALTER TABLE detections ADD COLUMN track_id INTEGER")
        conn.commit()
    except sqlite3.OperationalError:
        pass

   
    try:
        cursor.execute("ALTER TABLE detections ADD COLUMN run_id TEXT")
        conn.commit()
    except sqlite3.OperationalError:
        pass
    conn.close()
