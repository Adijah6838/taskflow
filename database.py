import sqlite3

# Define the database filename
DATABASE_NAME = 'taskflow.db'

def get_db_connection():
    """
    Creates and returns a connection to the SQLite database.
    """
    # We use global DATABASE_NAME so tests can swap it out
    global DATABASE_NAME 
    conn = sqlite3.connect(DATABASE_NAME)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            priority TEXT NOT NULL,
            status TEXT NOT NULL,
            due_date TEXT,
            created_at TEXT NOT NULL
        )
    ''')
    conn.commit()
    conn.close()
    print(f"Database initialized successfully! '{DATABASE_NAME}' is ready.")

if __name__ == '__main__':
    init_db()