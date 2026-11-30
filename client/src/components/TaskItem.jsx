// src/components/TaskItem.jsx
// Props: task, onToggle, onDelete, onEdit
// Local state: isEditing + draft only. Task truth lives in App.
import { useState } from 'react';

export function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const [confirmDelete, setConfirmDelete] = useState(false);

  function saveEdit() {
    const clean = draft.trim();
    if (clean && clean.length <= 100) onEdit(task.id, clean);
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <article className="task-card">
        <input
          type="text"
          value={draft}
          maxLength={100}
          aria-label="Edit task title"
          autoFocus
          onChange={(e) => setDraft(e.target.value)}
          onBlur={saveEdit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') saveEdit();
            if (e.key === 'Escape') setIsEditing(false);
          }}
        />
        <div className="card-actions">
          <button type="button" onClick={saveEdit}>Save</button>
          <button type="button" onClick={() => setIsEditing(false)}>Cancel</button>
        </div>
      </article>
    );
  }

  return (
    <article className="task-card">
      <h2 className="task-title">{task.title}</h2>
      <p className="task-meta">
        <span className={`pill ${task.status === 'done' ? 'pill-done' : 'pill-active'}`}>
          {task.status === 'done' ? 'Done' : 'Active'}
        </span>
        <time dateTime={task.dueDate || ''}>{task.dueDate ? `Due ${task.dueDate}` : 'No due date'}</time>
      </p>
      <div className="card-actions">
        <button type="button" onClick={() => onToggle(task.id)}>
          {task.status === 'done' ? 'Mark active' : 'Mark done'}
        </button>
        <button type="button" onClick={() => { setDraft(task.title); setIsEditing(true); }}>Edit</button>
        <button
          type="button"
          onClick={() => {
            if (confirmDelete) onDelete(task.id);
            else { setConfirmDelete(true); setTimeout(() => setConfirmDelete(false), 3000); }
          }}
        >
          {confirmDelete ? 'Sure? Click again' : 'Delete'}
        </button>
      </div>
    </article>
  );
}