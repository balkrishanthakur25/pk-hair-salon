const logger = require('../config/logger');
const env = require('../config/env');
const AppError = require('../utils/AppError');

const notFoundHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let details = err.details || null;

  // Prisma known request errors
  if (err.code === 'P2002') {
    statusCode = 409;
    const fields = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'field';
    message = `A record with this ${fields} already exists.`;
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Requested record was not found.';
  } else if (err.code === 'P2003') {
    statusCode = 400;
    message = 'Invalid reference: related record does not exist.';
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    message = `File upload error: ${err.message}`;
  }

  if (statusCode >= 500) {
    logger.error('Unhandled server error', {
      method: req.method,
      url: req.originalUrl,
      statusCode,
      error: err.message,
      stack: err.stack,
    });
  } else {
    logger.warn('Operational client error', {
      method: req.method,
      url: req.originalUrl,
      statusCode,
      message,
    });
  }

  const response = {
    success: false,
    message: env.nodeEnv === 'production' && statusCode >= 500 ? 'Internal Server Error' : message,
  };

  if (details) {
    response.errors = details;
  }

  res.status(statusCode).json(response);
};

module.exports = { notFoundHandler, errorHandler };
