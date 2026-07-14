/**
 * Wraps async route handlers/controllers so rejected promises are
 * forwarded to Express's error-handling middleware instead of causing
 * an unhandled rejection or requiring try/catch in every controller.
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = catchAsync;
