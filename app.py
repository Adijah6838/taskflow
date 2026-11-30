from flask import Flask, request, jsonify, render_template
from datetime import datetime
from database import get_db_connection, init_db

app = Flask(__name__)

# Ensure database is initialized when the app starts
with app.app_context():
    init_db()

# ---------------------------------------------------------
# FRONTEND ROUTE
# ---------------------------------------------------------
@app.route('/')
def index():
    return render_template('index.html')


# ---------------------------------------------------------
# API ROUTES
# ---------------------------------------------------------

# GET /api/tasks - Retrieve all tasks (with optional search & filters)
@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    search_query = request.args.get('search', '')
    priority_filter = request.args.get('priority', '')
    status_filter = request.args.get('status', '')

    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Start building the query dynamically based on filters
    query = "SELECT * FROM tasks WHERE 1=1"
    params = []

    if search_query:
        query += " AND title LIKE ?"
        params.append(f"%{search_query}%")
    if priority_filter:
        query += " AND priority = ?"
        params.append(priority_filter)
    if status_filter:
        query += " AND status = ?"
        params.append(status_filter)

    # Order by newest first
    query += " ORDER BY id DESC"

    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()

    # Convert sqlite3.Row objects to dictionaries
    tasks = [dict(row) for row in rows]
    return jsonify(tasks), 200


# GET /api/tasks/<id> - Retrieve a single task
@app.route('/api/tasks/<int:task_id>', methods=['GET'])
def get_task(task_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
    row = cursor.fetchone()
    conn.close()

    if row is None:
        return jsonify({"error": "Task not found"}), 404

    return jsonify(dict(row)), 200


# POST /api/tasks - Create a new task
@app.route('/api/tasks', methods=['POST'])
def create_task():
    data = request.get_json()
    
    # 1. Validate input
    if not data or not data.get('title') or not data['title'].strip():
        return jsonify({"error": "Task title cannot be empty"}), 400

    priority = data.get('priority')
    if priority not in ['Low', 'Medium', 'High']:
        return jsonify({"error": "Priority must be Low, Medium, or High"}), 400

    status = data.get('status')
    if status not in ['Pending', 'In Progress', 'Completed']:
        return jsonify({"error": "Status must be Pending, In Progress, or Completed"}), 400

    # 2. Prepare data
    title = data['title'].strip()
    description = data.get('description', '')
    due_date = data.get('due_date', '')
    created_at = datetime.utcnow().isoformat() # Backend generates the timestamp

    # 3. Insert into database
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO tasks (title, description, priority, status, due_date, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        (title, description, priority, status, due_date, created_at)
    )
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()

    return jsonify({"message": "Task created successfully", "id": new_id}), 201


# PUT /api/tasks/<id> - Update an existing task
@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    data = request.get_json()
    
    if not data:
        return jsonify({"error": "No data provided"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Check if task exists
    cursor.execute("SELECT * FROM tasks WHERE id = ?", (task_id,))
    if cursor.fetchone() is None:
        conn.close()
        return jsonify({"error": "Task not found"}), 404

    # Validate priority if it is being updated
    if 'priority' in data and data['priority'] not in ['Low', 'Medium', 'High']:
        conn.close()
        return jsonify({"error": "Priority must be Low, Medium, or High"}), 400
        
    # Validate status if it is being updated
    if 'status' in data and data['status'] not in ['Pending', 'In Progress', 'Completed']:
        conn.close()
        return jsonify({"error": "Status must be Pending, In Progress, or Completed"}), 400

    # Update fields dynamically
    cursor.execute('''
        UPDATE tasks 
        SET title = ?, description = ?, priority = ?, status = ?, due_date = ?
        WHERE id = ?
    ''', (
        data.get('title'),
        data.get('description', ''),
        data.get('priority'),
        data.get('status'),
        data.get('due_date', ''),
        task_id
    ))
    conn.commit()
    conn.close()

    return jsonify({"message": "Task updated successfully"}), 200


# DELETE /api/tasks/<id> - Delete a task
@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Check if it exists first
    cursor.execute("SELECT id FROM tasks WHERE id = ?", (task_id,))
    if cursor.fetchone() is None:
        conn.close()
        return jsonify({"error": "Task not found"}), 404

    cursor.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    conn.commit()
    conn.close()

    return jsonify({"message": "Task deleted successfully"}), 200


# GET /api/statistics - Retrieve dashboard stats
@app.route('/api/statistics', methods=['GET'])
def get_statistics():
    conn = get_db_connection()
    cursor = conn.cursor()

    # Get counts for each status
    cursor.execute("SELECT COUNT(*) FROM tasks")
    total = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM tasks WHERE status = 'Completed'")
    completed = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM tasks WHERE status = 'Pending'")
    pending = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM tasks WHERE status = 'In Progress'")
    in_progress = cursor.fetchone()[0]

    # Calculate Overdue tasks (Due date is before today AND status is not Completed)
    today = datetime.utcnow().date().isoformat()
    cursor.execute("SELECT COUNT(*) FROM tasks WHERE due_date < ? AND due_date != '' AND status != 'Completed'", (today,))
    overdue = cursor.fetchone()[0]

    conn.close()

    return jsonify({
        "total": total,
        "completed": completed,
        "pending": pending,
        "in_progress": in_progress,
        "overdue": overdue
    }), 200


if __name__ == '__main__':
    app.run(debug=True, port=5000)