const env = require('../config/env');
const logger = require('../utils/logger');
const AppError = require('../errors/AppError');

const handleCastErrorDB = (err) => AppError.badRequest(`Invalid ${err.path}: ${err.value}`);

const handleDuplicateFieldsDB = (err) => {
  const field = Object.keys(err.keyValue || {})[0];
  const value = err.keyValue?.[field];
  return AppError.conflict(`Duplicate value for field "${field}": "${value}". Please use another value.`);
};

const handleValidationErrorDB = (err) => {
  const details = Object.values(err.errors).map((el) => ({ field: el.path, message: el.message }));
  return AppError.validation('Invalid input data', details);
};

const handleJWTError = () => AppError.unauthorized('Invalid token. Please log in again.');
const handleJWTExpiredError = () => AppError.unauthorized('Your token has expired. Please log in again.');

const sendErrorDev = (err, res) => {
  res.status(err.statusCode || 500).json({
    success: false,
    status: err.status,
    message: err.message,
    errorCode: err.errorCode,
    details: err.details,
    stack: err.stack,
  });
};

const sendErrorProd = (err, res) => {
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      status: err.status,
      message: err.message,
      errorCode: err.errorCode,
      details: err.details,
    });
  } else {
    logger.error('UNEXPECTED ERROR 💥', err);
    res.status(500).json({
      success: false,
      status: 'error',
      message: 'Something went wrong. Please try again later.',
    });
  }
};

/**
 * Centralized error-handling middleware. Must be registered last.
 */
// eslint-disable-next-line no-unused-vars
const globalErrorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (env.NODE_ENV !== 'production') {
    logger.error(`${err.statusCode} - ${err.message}`);
    return sendErrorDev(err, res);
  }

  let error = Object.assign(Object.create(Object.getPrototypeOf(err)), err);
  error.message = err.message;

  if (err.name === 'CastError') error = handleCastErrorDB(err);
  if (err.code === 11000) error = handleDuplicateFieldsDB(err);
  if (err.name === 'ValidationError') error = handleValidationErrorDB(err);
  if (err.name === 'JsonWebTokenError') error = handleJWTError();
  if (err.name === 'TokenExpiredError') error = handleJWTExpiredError();

  sendErrorProd(error, res);
};

module.exports = globalErrorHandler;
