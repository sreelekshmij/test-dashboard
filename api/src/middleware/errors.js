const ApiError = require('../utils/apiError');

function notFound(req, res, next) {
  next(new ApiError(404, 'Route not found.'));
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof ApiError) {
    return res.status(error.status).json({ error: { message: error.message } });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Invalid JSON body.' } });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: { message: 'Request body is too large.' } });
  }
  if (error.name === 'MongoServerSelectionError' || error.name === 'MongooseServerSelectionError') {
    return res.status(503).json({ error: { message: 'Database unavailable.' } });
  }
  // Avoid logging connection strings or other potentially sensitive error details.
  console.error('Unhandled API error:', error.name);
  return res.status(500).json({ error: { message: 'Internal server error.' } });
}

module.exports = { notFound, errorHandler };
