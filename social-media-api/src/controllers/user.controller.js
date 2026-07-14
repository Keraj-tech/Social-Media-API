const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/apiResponse');
const userService = require('../services/user.service');

exports.getProfile = catchAsync(async (req, res) => {
  ApiResponse.success(res, { data: { user: req.user.toPublicProfile() } });
});

exports.getUserById = catchAsync(async (req, res) => {
  const user = await userService.getById(req.params.id);
  ApiResponse.success(res, { data: { user: user.toPublicProfile() } });
});

exports.updateProfile = catchAsync(async (req, res) => {
  const user = await userService.updateProfile(req.user.id, req.body);
  ApiResponse.success(res, { message: 'Profile updated successfully.', data: { user: user.toPublicProfile() } });
});

exports.uploadAvatar = catchAsync(async (req, res) => {
  if (!req.file) {
    return ApiResponse.success(res, { statusCode: 400, message: 'No file uploaded.' });
  }
  const field = req.query.type === 'cover' ? 'coverPhoto' : 'profilePicture';
  const user = await userService.updateAvatar(req.user.id, `/uploads/${req.file.filename}`, field);
  ApiResponse.success(res, { message: 'Image uploaded successfully.', data: { user: user.toPublicProfile() } });
});

exports.deleteProfile = catchAsync(async (req, res) => {
  await userService.deleteProfile(req.user.id);
  ApiResponse.success(res, { message: 'Account deactivated successfully.' });
});

exports.searchUsers = catchAsync(async (req, res) => {
  const { q, page, limit } = req.query;
  const result = await userService.searchUsers(q, { page: Number(page) || 1, limit: Number(limit) || 20 });
  ApiResponse.success(res, {
    data: { users: result.users.map((u) => ({ ...u, id: u._id })) },
    meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages },
  });
});

exports.getFollowers = catchAsync(async (req, res) => {
  const { page, limit } = req.query;
  const result = await userService.getFollowers(req.params.id, { page: Number(page) || 1, limit: Number(limit) || 20 });
  ApiResponse.success(res, {
    data: { followers: result.followers },
    meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages },
  });
});

exports.getFollowing = catchAsync(async (req, res) => {
  const { page, limit } = req.query;
  const result = await userService.getFollowing(req.params.id, { page: Number(page) || 1, limit: Number(limit) || 20 });
  ApiResponse.success(res, {
    data: { following: result.following },
    meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages },
  });
});

exports.getSuggestedUsers = catchAsync(async (req, res) => {
  const users = await userService.getSuggestedUsers(req.user.id, Number(req.query.limit) || 10);
  ApiResponse.success(res, { data: { users } });
});
