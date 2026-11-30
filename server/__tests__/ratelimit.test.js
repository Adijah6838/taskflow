// __tests__/ratelimit.test.js - Proves login rate limit works.
// Protects: brute-force password guessing forever.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
const request = require('supertest');
const express = require('express');
const authRoutes = require('../routes/auth');
const { errorHandler } = require('../middleware/errorHandler');

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use(errorHandler);

test('6th login attempt in 15 min returns 429', async () => {
  // 5 attempts (any email, wrong password) - should be 401
  for (let i = 0; i < 5; i++) {
    const r = await request(app).post('/api/auth/login').send({ email: 'rate@test.com', password: 'wrongpass123' });
    expect([401, 400]).toContain(r.status);
  }
  // 6th - rate limited
  const blocked = await request(app).post('/api/auth/login').send({ email: 'rate@test.com', password: 'wrongpass123' });
  expect(blocked.status).toBe(429);
  expect(blocked.body.error).toMatch(/too many/i);
});