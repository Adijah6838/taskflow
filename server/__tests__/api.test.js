// __tests__/api.test.js - Integration tests: API + DB together, via HTTP.
// Not unit (not one function), not E2E (no browser). Integration = real routes + real DB.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
const request = require('supertest');
const express = require('express');
const cors = require('cors');
const taskRoutes = require('../routes/tasks');
const authRoutes = require('../routes/auth');
const { errorHandler } = require('../middleware/errorHandler');

function makeApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api/tasks', taskRoutes);
  app.use((req, res) => res.status(404).json({ error: 'Route not found', field: null }));
  app.use(errorHandler);
  return app;
}
const app = makeApp();

async function signup(email) {
  const r = await request(app).post('/api/auth/signup').send({ email, password: 'password123' });
  return r.body;
}
async function login(email) {
  const r = await request(app).post('/api/auth/login').send({ email, password: 'password123' });
  return r.body;
}

describe('Auth', () => {
  // Protects: signup silently failing / not returning token
  test('signup success returns 201 + token', async () => {
    const r = await request(app).post('/api/auth/signup').send({ email: 't1@test.com', password: 'password123' });
    expect(r.status).toBe(201);
    expect(r.body.token).toBeTruthy();
  });
  // Protects: duplicate emails creating two accounts
  test('signup duplicate email returns 400', async () => {
    await signup('dup@test.com');
    const r = await request(app).post('/api/auth/signup').send({ email: 'dup@test.com', password: 'password123' });
    expect(r.status).toBe(400);
  });
  // Protects: short passwords accepted
  test('signup short password returns 400 field=password', async () => {
    const r = await request(app).post('/api/auth/signup').send({ email: 'short@test.com', password: 'short' });
    expect(r.status).toBe(400);
    expect(r.body.field).toBe('password');
  });
  // Protects: login broken after signup
  test('login success returns 200 + token', async () => {
    await signup('login@test.com');
    const r = await request(app).post('/api/auth/login').send({ email: 'login@test.com', password: 'password123' });
    expect(r.status).toBe(200);
    expect(r.body.token).toBeTruthy();
  });
  // Protects: wrong password leaking "email exists" vs "wrong password"
  test('login wrong password returns 401 same message', async () => {
    await signup('wp@test.com');
    const r1 = await request(app).post('/api/auth/login').send({ email: 'wp@test.com', password: 'wrongpass123' });
    const r2 = await request(app).post('/api/auth/login').send({ email: 'nope@test.com', password: 'wrongpass123' });
    expect(r1.status).toBe(401);
    expect(r2.status).toBe(401);
    expect(r1.body.error).toBe(r2.body.error);
  });
});

describe('Tasks auth + validation + isolation', () => {
  // Protects: tasks readable without login
  test('task cannot be created without token -> 401', async () => {
    const r = await request(app).post('/api/tasks').send({ title: 'No auth' });
    expect(r.status).toBe(401);
  });
  // Protects: empty title slipping into DB
  test('validation empty title returns 400 field=title', async () => {
    const { token } = await signup('val@test.com');
    const r = await request(app).post('/api/tasks').set('Authorization', `Bearer ${token}`).send({ title: '' });
    expect(r.status).toBe(400);
    expect(r.body.field).toBe('title');
  });
  // Protects: User B reading / updating / deleting User A's task
  test('User B gets 404 on User A task for GET, PUT, DELETE', async () => {
    const a = await signup('a8@test.com');
    const b = await signup('b8@test.com');
    const created = await request(app).post('/api/tasks').set('Authorization', `Bearer ${a.token}`).send({ title: 'A secret' });
    const id = created.body.id;
    const g = await request(app).get(`/api/tasks/${id}`).set('Authorization', `Bearer ${b.token}`);
    const u = await request(app).put(`/api/tasks/${id}`).set('Authorization', `Bearer ${b.token}`).send({ title: 'Hacked' });
    const d = await request(app).delete(`/api/tasks/${id}`).set('Authorization', `Bearer ${b.token}`);
    expect(g.status).toBe(404);
    expect(u.status).toBe(404);
    expect(d.status).toBe(404);
    // A still owns it
    const still = await request(app).get(`/api/tasks/${id}`).set('Authorization', `Bearer ${a.token}`);
    expect(still.status).toBe(200);
    expect(still.body.title).toBe('A secret');
  });
});