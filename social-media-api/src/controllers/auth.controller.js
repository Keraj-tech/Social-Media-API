const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/apiResponse');
const authService = require('../services/auth.service');
const env = require('../config/env');

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const sendAuthResponse = (res, statusCode, { user, tokens }) => {
  if (tokens?.refreshToken) {
    res.cookie('refreshToken', tokens.refreshToken, cookieOptions);
  }
  return ApiResponse.success(res, {
    statusCode,
    message: 'Success',
    data: {
      user: user.toPublicProfile ? user.toPublicProfile() : user,
      accessToken: tokens?.accessToken,
    },
  });
};

exports.register = catchAsync(async (req, res) => {
  const result = await authService.register(req.body);
  sendAuthResponse(res, 201, result);
});

exports.login = catchAsync(async (req, res) => {
  const result = await authService.login(req.body);
  sendAuthResponse(res, 200, result);
});

exports.logout = catchAsync(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
  await authService.logout(req.user.id, refreshToken);
  res.clearCookie('refreshToken', cookieOptions);
  ApiResponse.success(res, { message: 'Logged out successfully.' });
});

exports.refreshToken = catchAsync(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;
  const { accessToken } = await authService.refreshToken(refreshToken);
  ApiResponse.success(res, { message: 'Token refreshed.', data: { accessToken } });
});

exports.forgotPassword = catchAsync(async (req, res) => {
  const result = await authService.forgotPassword(req.body.email);
  // In production, the reset token would be emailed to the user rather than returned.
  const data = env.NODE_ENV !== 'production' && result ? { resetToken: result.resetToken } : undefined;
  ApiResponse.success(res, {
    message: 'If an account with that email exists, a password reset link has been sent.',
    data,
  });
});

exports.resetPassword = catchAsync(async (req, res) => {
  const { token, password } = req.body;
  const result = await authService.resetPassword(token, password);
  sendAuthResponse(res, 200, result);
});

exports.changePassword = catchAsync(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const result = await authService.changePassword(req.user.id, currentPassword, newPassword);
  sendAuthResponse(res, 200, result);
});

exports.deleteAccount = catchAsync(async (req, res) => {
  await authService.deleteAccount(req.user.id, req.body.password);
  res.clearCookie('refreshToken', cookieOptions);
  ApiResponse.success(res, { message: 'Account deactivated successfully.' });
});

exports.getMe = catchAsync(async (req, res) => {
  ApiResponse.success(res, { data: { user: req.user.toPublicProfile() } });
});
