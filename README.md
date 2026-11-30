# TaskFlow - Full-Stack Task Management Application

TaskFlow is a web-based task management platform designed to help teams organize daily work, monitor deadlines, and track productivity. It replaces error-prone spreadsheets with a modern, responsive dashboard.

## 🚀 Technologies Used

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Backend:** Python 3, Flask
- **Database:** SQLite
- **Testing:** Python `unittest`

## 📂 Project Architecture

The application follows a modular, full-stack architecture:

1. **Frontend (`static/` & `templates/`):** 
   - `index.html` provides the semantic structure.
   - `style.css` handles the responsive, modern UI (using Flexbox and CSS Grid).
   - `app.js` uses the Fetch API to communicate with the backend asynchronously (no page reloads).
2. **Backend (`app.py`):** 
   - A Flask REST API that handles routing, request parsing, and independent input validation. 
   - Generates UTC timestamps for tasks to prevent client-side tampering.
3. **Database (`database.py`):** 
   - Uses SQLite for persistent data storage.
   - Utilizes parameterized SQL queries (`?`) to prevent SQL injection attacks.
   - Automatically initializes the `taskflow.db` file and `tasks` table on first run.
4. **Testing (`tests/test_app.py`):** 
   - Includes 9 automated integration tests using a separate temporary database to ensure CRUD operations and statistics work correctly without affecting production data.

## 🛠️ Installation and Setup

Follow these steps to run the application locally:

**1. Clone the repository (or navigate to the project folder):**
```bash
cd taskflow