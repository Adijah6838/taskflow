// models/taskModel.js - ALL queries filter by user_id. No cross-user access.
const db = require('../db');
function getAll({ userId, status, search }) {
  let sql = 'SELECT id, title, status, due_date AS dueDate, created_at AS createdAt FROM tasks WHERE user_id = ?';
  const params = [userId];
  if (status) { sql += ' AND status = ?'; params.push(status); }
  if (search) { sql += ' AND title LIKE ?'; params.push(`%${search}%`); }
  sql += ' ORDER BY id DESC';
  return db.prepare(sql).all(...params);
}
function getById(id, userId) {
  return db.prepare('SELECT id, title, status, due_date AS dueDate, created_at AS createdAt FROM tasks WHERE id = ? AND user_id = ?').get(id, userId);
}
function create({ userId, title, status, dueDate }) {
  const info = db.prepare('INSERT INTO tasks (title, status, due_date, user_id) VALUES (?, ?, ?, ?)').run(title, status || 'active', dueDate || '', userId);
  return getById(info.lastInsertRowid, userId);
}
function update(id, userId, { title, status, dueDate }) {
  const cur = getById(id, userId);
  if (!cur) return null;
  db.prepare('UPDATE tasks SET title = ?, status = ?, due_date = ? WHERE id = ? AND user_id = ?').run(
    title !== undefined ? title : cur.title,
    status !== undefined ? status : cur.status,
    dueDate !== undefined ? dueDate : cur.dueDate,
    id, userId);
  return getById(id, userId);
}
function remove(id, userId) {
  return db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(id, userId).changes > 0;
}
module.exports = { getAll, getById, create, update, remove };