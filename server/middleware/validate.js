// middleware/validate.js - 400 with { error, field }
function validateTask(req, res, next) {
  const { title, status } = req.body || {};
  if (typeof title !== 'string' || title.trim().length < 1 || title.trim().length > 100) {
    return res.status(400).json({ error: 'Title is required and must be 1 to 100 characters.', field: 'title' });
  }
  if (status !== undefined && status !== 'active' && status !== 'done') {
    return res.status(400).json({ error: 'Status must be "active" or "done".', field: 'status' });
  }
  if (req.body.dueDate !== undefined && req.body.dueDate !== '' && isNaN(Date.parse(req.body.dueDate))) return res.status(400).json({ error: 'Due date must be a valid date.', field: 'dueDate' });
  req.body.title = title.trim();
  next();
}
module.exports = { validateTask };