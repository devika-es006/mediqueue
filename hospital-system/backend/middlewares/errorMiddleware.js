const { error } = require('../utils/apiResponse');

// 404 handler
const notFound = (req, res, next) => {
  return error(res, 404, `Route not found: ${req.originalUrl}`);
};

// Central error handler
const errorHandler = (err, req, res, next) => {
  console.error('[Error]', err.message);

  // Mongoose duplicate key
  if (err.code === 11000) {
    return error(res, 409, 'This slot has just been booked by someone else. Please choose another slot.');
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((val) => val.message);
    return error(res, 400, messages.join(', '));
  }

  // Invalid ObjectId
  if (err.name === 'CastError') {
    return error(res, 400, `Invalid value for ${err.path}: ${err.value}`);
  }

  const statusCode = err.statusCode && err.statusCode !== 200 ? err.statusCode : 500;
  return error(res, statusCode, err.message || 'Internal Server Error');
};

module.exports = { notFound, errorHandler };
