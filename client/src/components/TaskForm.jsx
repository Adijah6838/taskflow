// src/components/TaskForm.jsx
// Props: onAdd(title, dueDate)
// Controlled inputs: value + onChange, local useState for draft.
// Validation: not empty, max 100 chars, inline error.
import { useState } from 'react';

export function TaskForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) { setError('Task title cannot be empty.'); return; }
    if (clean.length > 100) { setError('Title must be 100 characters or less.'); return; }
    onAdd(clean, dueDate);
    setTitle(''); setDueDate(''); setError('');
  }

  return (
    <section className="form-section" aria-labelledby="create-heading">
      <h2 id="create-heading">Create New Task</h2>
      <form onSubmit={handleSubmit}>
        <div className="add-task">
          <label className="sr-only" htmlFor="title">Add a new task</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => { setTitle(e.target.value); setError(''); }}
            placeholder="Add task… e.g. Review homepage copy"
            maxLength={100}
          />
          <button type="submit" className="btn-add">Add task</button>
        </div>
        {error && <p role="alert" style={{ color: '#dc2626' }}>{error}</p>}
        <div className="form-group">
          <label htmlFor="due_date">Due Date</label>
          <input id="due_date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
      </form>
    </section>
  );
}