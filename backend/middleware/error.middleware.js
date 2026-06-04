const ApiError = require('../utils/ApiError');

module.exports = (err, req, res, next) => {
  let error = { ...err, message: err.message };

  if (err.name === 'CastError') error = new ApiError('Resource not found', 404);

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    error = new ApiError(`Duplicate value for '${field}'`, 400);
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    error = new ApiError(messages.join('. '), 400);
  }

  const statusCode = error.statusCode || 500;

  if (statusCode === 500 && process.env.NODE_ENV !== 'development') {
    console.error('[ERROR]', err.stack || err.message);
  }

  res.status(statusCode).json({
    success: false,
    error: statusCode === 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : error.message || 'Server Error',
  });
};
