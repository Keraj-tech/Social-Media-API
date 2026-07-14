const { validationResult } = require('express-validator');
const AppError = require('../errors/AppError');

/**
 * Runs after express-validator chains; collects validation errors
 * and forwards a single formatted 422 AppError if any exist.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  const details = errors.array().map((e) => ({ field: e.path, message: e.msg }));
  return next(AppError.validation('Validation failed', details));
};

module.exports = validate;
