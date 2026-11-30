// routes/tasks.js - All routes require auth.
const express = require('express');
const router = express.Router();
const c = require('../controllers/taskController');
const { validateTask } = require('../middleware/validate');
const { auth } = require('../middleware/auth');
router.use(auth);
router.get('/', c.getTasks);
router.get('/:id', c.getTaskById);
router.post('/', validateTask, c.createTask);
router.put('/:id', validateTask, c.updateTask);
router.delete('/:id', c.deleteTask);
module.exports = router;