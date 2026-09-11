/**
 * Custom Application Error class
 * Use for operational errors that should be returned to clients
 */
class AppError extends Error {
  constructor(message, statusCode, code = 'ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true; // Distinguish from programming errors
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Global error handler middleware
 * Must be registered AFTER all routes in server.js
 */
const errorHandler = (err, req, res, next) => {
  // Default to 500 server error
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Внутрішня помилка сервера';
  let code = err.code || 'INTERNAL_SERVER_ERROR';

  // Log 500+ errors for monitoring
  if (statusCode >= 500) {
    console.error('❌ Server Error:', {
      message: err.message,
      stack: err.stack,
      url: req.originalUrl,
      method: req.method,
      userId: req.userId,
      timestamp: new Date().toISOString()
    });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Помилка валідації даних';
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_ERROR';
    message = 'Дублікат запису в базі даних';
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    code = 'INVALID_ID';
    message = 'Невірний формат ідентифікатора';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 403;
    code = 'INVALID_TOKEN';
    message = 'Невірний токен';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    code = 'TOKEN_EXPIRED';
    message = 'Токен застарів';
  }

  // Build response
  const response = {
    success: false,
    error: {
      code,
      message
    }
  };

  // Include stack trace only in development for operational errors
  if (process.env.NODE_ENV === 'development' && err.isOperational) {
    response.error.stack = err.stack;
  }

  // For unexpected errors (500+), don't expose details in production
  if (statusCode >= 500 && process.env.NODE_ENV === 'production') {
    response.error.message = 'Внутрішня помилка сервера';
  }

  res.status(statusCode).json(response);
};

module.exports = { AppError, errorHandler };
