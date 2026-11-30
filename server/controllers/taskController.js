// controllers/taskController.js - Uses req.user.id from auth middleware.
const model = require('../models/taskModel');
function getTasks(req, res) { res.status(200).json(model.getAll({ userId: req.user.id, status: req.query.status, search: req.query.search })); }
function getTaskById(req, res, next) {
  const t = model.getById(Number(req.params.id), req.user.id);
  if (!t) { const e = new Error('Task not found'); e.status = 404; return next(e); }
  res.status(200).json(t);
}
function createTask(req, res) { res.status(201).json(model.create({ userId: req.user.id, ...req.body })); }
function updateTask(req, res, next) {
  const t = model.update(Number(req.params.id), req.user.id, req.body);
  if (!t) { const e = new Error('Task not found'); e.status = 404; return next(e); }
  res.status(200).json(t);
}
function deleteTask(req, res, next) {
  if (!model.remove(Number(req.params.id), req.user.id)) { const e = new Error('Task not found'); e.status = 404; return next(e); }
  res.status(204).send();
}
module.exports = { getTasks, getTaskById, createTask, updateTask, deleteTask };