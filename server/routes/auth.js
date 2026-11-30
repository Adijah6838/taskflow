// routes/auth.js - Login rate-limited: 5 attempts / 15 min / IP.
const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const c = require('../controllers/authController');
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5, message: { error: 'Too many login attempts, try again later.', field: null }, standardHeaders: true, legacyHeaders: false });
router.post('/signup', c.signup);
router.post('/login', loginLimiter, c.login);
module.exports = router;