import unittest
import os
import json
import database
import app as app_module
from app import app

class TaskFlowTestCase(unittest.TestCase):

    def setUp(self):
        """Set up a temporary database for testing before each test."""
        # Override the database name to use a test file
        self.test_db = 'test_taskflow.db'
        database.DATABASE_NAME = self.test_db
        
        # Initialize the test database
        database.init_db()
        
        # Configure the Flask test client
        app.config['TESTING'] = True
        self.client = app.test_client()

    def tearDown(self):
        """Delete the temporary database after each test."""
        if os.path.exists(self.test_db):
            os.remove(self.test_db)

    # --- TEST CASES ---

    def test_create_task_success(self):
        """Test creating a task successfully."""
        response = self.client.post('/api/tasks', json={
            "title": "Test Task",
            "description": "Testing description",
            "priority": "High",
            "status": "Pending",
            "due_date": "2026-12-01"
        })
        self.assertEqual(response.status_code, 201)
        data = json.loads(response.data)
        self.assertIn("id", data)
        self.assertEqual(data["message"], "Task created successfully")

    def test_create_task_invalid_empty_title(self):
        """Test that creating a task with an empty title fails (400)."""
        response = self.client.post('/api/tasks', json={
            "title": "   ",
            "priority": "High",
            "status": "Pending"
        })
        self.assertEqual(response.status_code, 400)
        self.assertIn("error", json.loads(response.data))

    def test_create_task_invalid_priority(self):
        """Test that creating a task with an invalid priority fails (400)."""
        response = self.client.post('/api/tasks', json={
            "title": "Test",
            "priority": "Urgent", # Invalid
            "status": "Pending"
        })
        self.assertEqual(response.status_code, 400)
        self.assertIn("error", json.loads(response.data))

    def test_get_all_tasks(self):
        """Test retrieving all tasks."""
        # Create two tasks
        self.client.post('/api/tasks', json={"title": "Task 1", "priority": "Low", "status": "Pending"})
        self.client.post('/api/tasks', json={"title": "Task 2", "priority": "High", "status": "Completed"})
        
        response = self.client.get('/api/tasks')
        self.assertEqual(response.status_code, 200)
        tasks = json.loads(response.data)
        self.assertEqual(len(tasks), 2)
        # Ordered by newest first, so Task 2 should be first
        self.assertEqual(tasks[0]['title'], "Task 2")

    def test_get_single_task(self):
        """Test retrieving a single task by ID."""
        # Create a task
        res = self.client.post('/api/tasks', json={"title": "Find Me", "priority": "Medium", "status": "Pending"})
        task_id = json.loads(res.data)["id"]

        # Fetch it
        response = self.client.get(f'/api/tasks/{task_id}')
        self.assertEqual(response.status_code, 200)
        task = json.loads(response.data)
        self.assertEqual(task['title'], "Find Me")

    def test_get_nonexistent_task(self):
        """Test retrieving a task that does not exist returns 404."""
        response = self.client.get('/api/tasks/9999')
        self.assertEqual(response.status_code, 404)
        self.assertIn("error", json.loads(response.data))

    def test_update_task(self):
        """Test updating an existing task."""
        # Create
        res = self.client.post('/api/tasks', json={"title": "Old Title", "priority": "Low", "status": "Pending"})
        task_id = json.loads(res.data)["id"]

        # Update
        response = self.client.put(f'/api/tasks/{task_id}', json={
            "title": "New Title",
            "priority": "High",
            "status": "In Progress"
        })
        self.assertEqual(response.status_code, 200)

        # Verify
        res_fetch = self.client.get(f'/api/tasks/{task_id}')
        task = json.loads(res_fetch.data)
        self.assertEqual(task['title'], "New Title")
        self.assertEqual(task['priority'], "High")
        self.assertEqual(task['status'], "In Progress")

    def test_delete_task(self):
        """Test deleting a task."""
        # Create
        res = self.client.post('/api/tasks', json={"title": "Delete Me", "priority": "Low", "status": "Pending"})
        task_id = json.loads(res.data)["id"]

        # Delete
        response = self.client.delete(f'/api/tasks/{task_id}')
        self.assertEqual(response.status_code, 200)

        # Verify it's gone (404)
        res_fetch = self.client.get(f'/api/tasks/{task_id}')
        self.assertEqual(res_fetch.status_code, 404)

    def test_statistics(self):
        """Test dashboard statistics calculation."""
        self.client.post('/api/tasks', json={"title": "T1", "priority": "Low", "status": "Pending"})
        self.client.post('/api/tasks', json={"title": "T2", "priority": "Low", "status": "In Progress"})
        self.client.post('/api/tasks', json={"title": "T3", "priority": "Low", "status": "Completed"})
        # Overdue task (due date in the past)
        self.client.post('/api/tasks', json={"title": "T4", "priority": "Low", "status": "Pending", "due_date": "2020-01-01"})

        response = self.client.get('/api/statistics')
        self.assertEqual(response.status_code, 200)
        stats = json.loads(response.data)
        
        self.assertEqual(stats['total'], 4)
        self.assertEqual(stats['pending'], 2)
        self.assertEqual(stats['in_progress'], 1)
        self.assertEqual(stats['completed'], 1)
        self.assertEqual(stats['overdue'], 1)


if __name__ == '__main__':
    unittest.main()