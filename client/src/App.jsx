// src/App.jsx - API version. No useLocalStorage for tasks anymore.
import { useState, useEffect, useMemo, useCallback } from 'react';
import { api, setToken } from './api/api.js';
import { Header } from './components/Header.jsx';
import { Sidebar } from './components/Sidebar.jsx';
import { TaskForm } from './components/TaskForm.jsx';
import { TaskList } from './components/TaskList.jsx';
import { AuthForm } from './components/AuthForm.jsx';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function logout() { setToken(null); setUser(null); setTasks([]); }

  const loadTasks = useCallback(async () => {
    setLoading(true); setError('');
    try { setTasks(await api.getTasks()); }
    catch (e) { if (e.status === 401) logout(); else setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('taskflow.token');
    if (token) { setUser({ email: 'Logged in' }); loadTasks(); }
  }, [loadTasks]);

  async function handleAuth(token, u) { setUser(u); await loadTasks(); }

  async function handleAdd(title, dueDate) {
    setBusy(true); setError('');
    try { const t = await api.createTask({ title, status: 'active', dueDate }); setTasks((p) => [t, ...p]); }
    catch (e) { if (e.status === 401) logout(); else setError(e.message); }
    finally { setBusy(false); }
  }
  // Optimistic toggle: update UI first, rollback if API fails.
  async function handleToggle(id) {
    const prev = tasks;
    setTasks((p) => p.map((t) => (t.id === id ? { ...t, status: t.status === 'done' ? 'active' : 'done' } : t)));
    try {
      const cur = prev.find((t) => t.id === id);
      await api.updateTask(id, { title: cur.title, status: cur.status === 'done' ? 'active' : 'done' });
    } catch (e) {
      setTasks(prev); // rollback
      if (e.status === 401) logout(); else setError('Toggle failed, rolled back.');
    }
  }
  async function handleDelete(id) {
    setBusy(true);
    try { await api.deleteTask(id); setTasks((p) => p.filter((t) => t.id !== id)); }
    catch (e) { if (e.status === 401) logout(); else setError(e.message); }
    finally { setBusy(false); }
  }
  async function handleEdit(id, newTitle) {
    try { const updated = await api.updateTask(id, { title: newTitle }); setTasks((p) => p.map((t) => (t.id === id ? updated : t))); }
    catch (e) { if (e.status === 401) logout(); else setError(e.message); }
  }

  const visibleTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      const okF = filter === 'all' ? true : t.status === filter;
      const okS = q === '' ? true : t.title.toLowerCase().includes(q);
      return okF && okS;
    });
  }, [tasks, filter, search]);

  const counts = useMemo(() => ({
    all: tasks.length,
    active: tasks.filter((t) => t.status === 'active').length,
    done: tasks.filter((t) => t.status === 'done').length,
  }), [tasks]);

  if (!user) {
    return (<div className="layout"><Header search="" onSearchChange={() => {}} /><main className="main"><h1 className="page-title">TaskFlow</h1><AuthForm onAuth={handleAuth} /></main></div>);
  }

  return (
    <div className="layout">
      <Header search={search} onSearchChange={setSearch} />
      <Sidebar filter={filter} onFilterChange={setFilter} counts={counts} />
      <main className="main">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 className="page-title">Dashboard</h1>
          <button type="button" onClick={logout}>Logout</button>
        </div>
        {error && (
          <div role="alert" style={{ background: '#fee2e2', padding: '12px', borderRadius: '8px', marginBottom: '12px' }}>
            {error} <button type="button" onClick={loadTasks}>Retry</button>
          </div>
        )}
        <div style={{ opacity: busy ? 0.6 : 1, pointerEvents: busy ? 'none' : 'auto' }}>
          <TaskForm onAdd={handleAdd} />
        </div>
        {loading ? <p aria-live="polite">Loading tasks…</p> : (
          <section className="tasks-section"><h2>Your Tasks</h2><TaskList tasks={visibleTasks} onToggle={handleToggle} onDelete={handleDelete} onEdit={handleEdit} /></section>
        )}
      </main>
    </div>
  );
}