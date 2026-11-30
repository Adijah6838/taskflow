// Component tests: render component, simulate user, assert output.
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, test, expect, vi } from 'vitest';
import { TaskForm } from '../TaskForm.jsx';
import { TaskItem } from '../TaskItem.jsx';
import { TaskList } from '../TaskList.jsx';

describe('TaskForm', () => {
  // Protects: empty tasks created by submitting blank form
  test('shows error for empty title', () => {
    render(<TaskForm onAdd={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /add task/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/cannot be empty/i);
  });
  // Protects: 101-char title slipping through
  test('shows error for over-100-char title', () => {
    const onAdd = vi.fn();
    render(<TaskForm onAdd={onAdd} />);
    fireEvent.change(screen.getByLabelText(/add a new task/i), { target: { value: 'x'.repeat(101) } });
    fireEvent.click(screen.getByRole('button', { name: /add task/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/100 characters/i);
    expect(onAdd).not.toHaveBeenCalled();
  });
});

describe('TaskItem', () => {
  const task = { id: 1, title: 'Test task', status: 'active', dueDate: '2026-12-03' };
  // Protects: toggle button wired to wrong handler
  test('calls onToggle when Mark done clicked', () => {
    const onToggle = vi.fn();
    render(<TaskItem task={task} onToggle={onToggle} onDelete={vi.fn()} onEdit={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /mark done/i }));
    expect(onToggle).toHaveBeenCalledWith(1);
  });
  // Protects: delete button doing nothing / deleting wrong id
  test('calls onDelete on second click (confirm step)', () => {
    const onDelete = vi.fn();
    render(<TaskItem task={task} onToggle={vi.fn()} onDelete={onDelete} onEdit={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /delete/i }));
    expect(onDelete).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /sure/i }));
    expect(onDelete).toHaveBeenCalledWith(1);
  });
});

describe('TaskList', () => {
  // Protects: blank screen with no tasks, user thinks app broke
  test('shows empty-state with no tasks', () => {
    render(<TaskList tasks={[]} onToggle={vi.fn()} onDelete={vi.fn()} onEdit={vi.fn()} />);
    expect(screen.getByText(/no tasks match/i)).toBeInTheDocument();
  });
});