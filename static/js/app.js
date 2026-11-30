// --- GLOBAL VARIABLES ---
let editingTaskId = null; // Tracks if we are editing an existing task
let allTasks = [];        // Stores the currently fetched tasks

// --- DOM ELEMENTS ---
const taskForm = document.getElementById('task-form');
const taskList = document.getElementById('task-list');
const searchInput = document.getElementById('search-input');
const filterPriority = document.getElementById('filter-priority');
const filterStatus = document.getElementById('filter-status');

// --- FETCH STATISTICS ---
async function fetchStatistics() {
    try {
        const response = await fetch('/api/statistics');
        const stats = await response.json();

        document.getElementById('stat-total').textContent = stats.total;
        document.getElementById('stat-pending').textContent = stats.pending;
        document.getElementById('stat-in-progress').textContent = stats.in_progress;
        document.getElementById('stat-completed').textContent = stats.completed;
        document.getElementById('stat-overdue').textContent = stats.overdue;
    } catch (error) {
        console.error("Error fetching statistics:", error);
    }
}

// --- FETCH AND RENDER TASKS ---
async function fetchTasks() {
    // Build the URL with search and filter parameters
    const search = searchInput.value;
    const priority = filterPriority.value;
    const status = filterStatus.value;
    
    const url = `/api/tasks?search=${search}&priority=${priority}&status=${status}`;

    try {
        const response = await fetch(url);
        allTasks = await response.json();
        renderTasks(allTasks);
    } catch (error) {
        console.error("Error fetching tasks:", error);
        taskList.innerHTML = `<p class="error-msg">Failed to load tasks. Is the server running?</p>`;
    }
}

function renderTasks(tasks) {
    taskList.innerHTML = ''; // Clear current list

    if (tasks.length === 0) {
        taskList.innerHTML = `<p style="text-align:center; color:#64748b;">No tasks found. Create one above!</p>`;
        return;
    }

    tasks.forEach(task => {
        // Determine badge colors
        const priorityColor = task.priority === 'High' ? '#ef4444' : task.priority === 'Medium' ? '#f59e0b' : '#10b981';
        const statusColor = task.status === 'Completed' ? '#10b981' : task.status === 'In Progress' ? '#8b5cf6' : '#64748b';

        const card = document.createElement('div');
        card.className = 'task-card';
        card.innerHTML = `
            <div class="task-info">
                <h4>${task.title}</h4>
                <p>${task.description || 'No description provided.'}</p>
                <div class="task-meta">
                    <span style="color: ${priorityColor}; font-weight: bold;">${task.priority} Priority</span>
                    <span style="color: ${statusColor}; font-weight: bold;">${task.status}</span>
                    <span>Due: ${task.due_date || 'N/A'}</span>
                </div>
            </div>
            <div class="task-actions">
                <button onclick="prepareEditTask(${task.id})" class="btn-edit"><i class="fa-solid fa-pen"></i></button>
                <button onclick="deleteTask(${task.id})" class="btn-delete"><i class="fa-solid fa-trash"></i></button>
            </div>
        `;
        taskList.appendChild(card);
    });
}

// --- CREATE OR UPDATE TASK (FORM SUBMISSION) ---
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('title').value.trim();
    if (!title) {
        alert("Task title cannot be empty!");
        return;
    }

    const taskData = {
        title: title,
        description: document.getElementById('description').value,
        priority: document.getElementById('priority').value,
        status: document.getElementById('status').value,
        due_date: document.getElementById('due_date').value
    };

    const url = editingTaskId ? `/api/tasks/${editingTaskId}` : '/api/tasks';
    const method = editingTaskId ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(taskData)
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.error || "Failed to save task");
        }

        // Reset form and state
        taskForm.reset();
        editingTaskId = null;
        document.querySelector('.form-section h2').textContent = "Create New Task";
        document.querySelector('.btn-primary').innerHTML = '<i class="fa-solid fa-plus"></i> Add Task';

        // Refresh data
        fetchTasks();
        fetchStatistics();

    } catch (error) {
        alert(error.message);
    }
});

// --- PREPARE EDIT TASK ---
function prepareEditTask(id) {
    const task = allTasks.find(t => t.id === id);
    if (!task) return;

    // Populate form fields
    document.getElementById('title').value = task.title;
    document.getElementById('description').value = task.description;
    document.getElementById('priority').value = task.priority;
    document.getElementById('status').value = task.status;
    document.getElementById('due_date').value = task.due_date;

    // Change UI to show we are editing
    editingTaskId = id;
    document.querySelector('.form-section h2').textContent = "Edit Task";
    document.querySelector('.btn-primary').innerHTML = '<i class="fa-solid fa-save"></i> Update Task';
    
    // Scroll to form smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// --- DELETE TASK ---
async function deleteTask(id) {
    // Confirmation dialog (Required by the brief)
    if (!confirm("Are you sure you want to delete this task? This action cannot be undone.")) {
        return;
    }

    try {
        const response = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error("Failed to delete task");

        fetchTasks();
        fetchStatistics();
    } catch (error) {
        alert(error.message);
    }
}

// --- SEARCH AND FILTERS ---
// Add event listeners so the list updates when the user types or changes a dropdown
searchInput.addEventListener('input', fetchTasks);
filterPriority.addEventListener('change', fetchTasks);
filterStatus.addEventListener('change', fetchTasks);

// --- INITIALIZE APP ---
// Run these when the page first loads
document.addEventListener('DOMContentLoaded', () => {
    fetchTasks();
    fetchStatistics();
});
