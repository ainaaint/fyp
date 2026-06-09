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
    
    # 1. Detection Table
    cursor.execute('''CREATE TABLE IF NOT EXISTS detections 
        (id INTEGER PRIMARY KEY AUTOINCREMENT, plate_number TEXT, confidence REAL, timestamp TEXT)''')
    
    # 2. System Status Table
    cursor.execute('''CREATE TABLE IF NOT EXISTS system_status (id INTEGER PRIMARY KEY, status TEXT)''')
    cursor.execute("INSERT OR IGNORE INTO system_status (id, status) VALUES (1, 'idle')")

    # 3. Users Table (Updated with full_name for FR-01 & FR-02)
    cursor.execute('''CREATE TABLE IF NOT EXISTS users 
        (id INTEGER PRIMARY KEY AUTOINCREMENT, 
         full_name TEXT, 
         username TEXT UNIQUE, 
         password TEXT, 
         role TEXT,
         reset_requested INTEGER DEFAULT 0)''')
    
    # Check if the table is empty
    cursor.execute("SELECT COUNT(*) FROM users")
    user_count = cursor.fetchone()[0]

    # Only insert if the system is BRAND NEW (0 users)
    if user_count == 0:
        # We now include 'System Admin' as the default full_name
        cursor.execute("INSERT INTO users (full_name, username, password, role) VALUES (?, ?, ?, ?)",
                       ('System Admin', 'admin', 'admin123', 'admin'))
    
    conn.commit()
    conn.close()

# --- ADDED FUNCTION FOR ANPR SAVING ---
def save_detection(plate_number, confidence, image_filename):
    """
    Saves a recognized license plate and its associated image filename to the database.
    """
    malaysia_tz = timezone(timedelta(hours=8))
    # Get current time in Malaysia
    now_my = datetime.now(malaysia_tz).strftime("%Y-%m-%d %H:%M:%S")

    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute("""
        INSERT INTO detections (plate_number, confidence, timestamp, image_path) 
        VALUES (?, ?, CURRENT_TIMESTAMP, ?)
    """, (plate_number, confidence, image_filename))
    
    conn.commit()
    conn.close()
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