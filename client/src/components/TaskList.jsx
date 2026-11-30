// src/components/TaskList.jsx
import { TaskItem } from './TaskItem.jsx';
// Props: tasks (visible only), onToggle, onDelete, onEdit
// Stable key: task.id, NEVER array index.
export function TaskList({ tasks, onToggle, onDelete, onEdit }) {
  if (tasks.length === 0) {
    return <p className="empty">No tasks match. Try clearing search or filters.</p>;
  }
  return (
    <div className="task-grid">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
}