// models/userModel.js - Users: find by email, create.
const db = require('../db');
function findByEmail(email) { return db.prepare('SELECT * FROM users WHERE email = ?').get(email); }
function create(email, passwordHash) {
  const info = db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)').run(email, passwordHash);
  return db.prepare('SELECT id, email, created_at FROM users WHERE id = ?').get(info.lastInsertRowid);
}
module.exports = { findByEmail, create };