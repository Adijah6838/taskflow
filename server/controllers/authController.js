// controllers/authController.js - Signup + login. Never store/log plain passwords.
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const SALT_ROUNDS = 10;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' });
}
function validateAuth(req, res) {
  const { email, password } = req.body || {};
  if (!email || !EMAIL_RE.test(email)) return res.status(400).json({ error: 'Valid email is required.', field: 'email' });
  if (!password || password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.', field: 'password' });
  return null;
}
async function signup(req, res, next) {
  try {
    if (validateAuth(req, res)) return;
    const { email, password } = req.body;
    if (userModel.findByEmail(email)) return res.status(400).json({ error: 'Email already in use.', field: 'email' });
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = userModel.create(email, hash);
    res.status(201).json({ user, token: signToken(user) });
  } catch (e) { next(e); }
}
async function login(req, res, next) {
  try {
    if (validateAuth(req, res)) return;
    const { email, password } = req.body;
    const user = userModel.findByEmail(email);
    // SAME message for wrong email AND wrong password - don't leak which one exists.
    if (!user) return res.status(401).json({ error: 'Invalid email or password.', field: null });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid email or password.', field: null });
    const safe = { id: user.id, email: user.email, created_at: user.created_at };
    res.status(200).json({ user: safe, token: signToken(safe) });
  } catch (e) { next(e); }
}
module.exports = { signup, login };