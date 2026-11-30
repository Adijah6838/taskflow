// middleware/errorHandler.js - Central error handler. Must have 4 args.
function errorHandler(err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal server error', field: err.field || null });
}
module.exports = { errorHandler };