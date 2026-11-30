// server.js - Entry point. Wires: logger -> routes -> 404 -> error handler.
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const taskRoutes = require('./routes/tasks');
const authRoutes = require('./routes/auth');
const { errorHandler } = require('./middleware/errorHandler');
const app = express();
const PORT = process.env.PORT || 3001;
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });
  next();
});
app.use(helmet());
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found', field: null });
});
app.use(errorHandler);
app.listen(PORT, () => console.log(`TaskFlow API on http://localhost:${PORT}`));