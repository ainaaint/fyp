import sqlite3

# Ensure this matches the DB name used in your main.py
conn = sqlite3.connect("traffic_system.db") 
cursor = conn.cursor()

try:
    cursor.execute("ALTER TABLE detections ADD COLUMN image_path TEXT")
    conn.commit()
    print("✅ Column 'image_path' added successfully!")
except sqlite3.OperationalError as e:
    print(f"❌ Error or already fixed: {e}")

conn.close()
