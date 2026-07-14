const User = require('../models/User');
const AppError = require('../errors/AppError');
const catchAsync = require('../utils/catchAsync');
const { verifyAccessToken } = require('../utils/generateTokens');

/**
 * Protects a route: requires a valid JWT access token.
 * Attaches the authenticated user document to req.user.
 */
const protect = catchAsync(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    return next(AppError.unauthorized('You are not logged in. Please log in to access this resource.'));
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    return next(AppError.unauthorized('Invalid or expired token. Please log in again.'));
  }

  const currentUser = await User.findById(decoded.sub);
  if (!currentUser) {
    return next(AppError.unauthorized('The user belonging to this token no longer exists.'));
  }

  if (currentUser.changedPasswordAfter(decoded.iat)) {
    return next(AppError.unauthorized('Password was recently changed. Please log in again.'));
  }

  if (currentUser.status !== 'active') {
    return next(AppError.forbidden('Your account is not active.'));
  }

  req.user = currentUser;
  next();
});

/**
 * Optional auth: attaches req.user if a valid token is present,
 * but does not block the request if absent/invalid. Useful for
 * endpoints whose response varies for logged-in vs anonymous users.
 */
const optionalAuth = catchAsync(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) return next();

  try {
    const decoded = verifyAccessToken(token);
    const currentUser = await User.findById(decoded.sub);
    if (currentUser && currentUser.status === 'active') {
      req.user = currentUser;
    }
  } catch (err) {
    // Silently ignore invalid tokens for optional auth
  }
  next();
});

/**
 * Role-based authorization guard. Use after `protect`.
 * restrictTo('admin', 'moderator')
 */
const restrictTo = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(AppError.forbidden('You do not have permission to perform this action.'));
  }
  next();
};

module.exports = { protect, optionalAuth, restrictTo };
