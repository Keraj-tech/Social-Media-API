const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/apiResponse');
const followService = require('../services/follow.service');
const userService = require('../services/user.service');

exports.followUser = catchAsync(async (req, res) => {
  await followService.followUser(req.user.id, req.params.id);
  ApiResponse.success(res, { statusCode: 201, message: 'User followed successfully.' });
});

exports.unfollowUser = catchAsync(async (req, res) => {
  await followService.unfollowUser(req.user.id, req.params.id);
  ApiResponse.success(res, { message: 'User unfollowed successfully.' });
});

exports.getFollowers = catchAsync(async (req, res) => {
  const { page, limit } = req.query;
  const result = await userService.getFollowers(req.params.id, { page: Number(page) || 1, limit: Number(limit) || 20 });
  ApiResponse.success(res, {
    data: { followers: result.followers },
    meta: { total: result.total, page: result.page, limit: result.limit },
  });
});

exports.getFollowing = catchAsync(async (req, res) => {
  const { page, limit } = req.query;
  const result = await userService.getFollowing(req.params.id, { page: Number(page) || 1, limit: Number(limit) || 20 });
  ApiResponse.success(res, {
    data: { following: result.following },
    meta: { total: result.total, page: result.page, limit: result.limit },
  });
});

exports.getMutualFollowers = catchAsync(async (req, res) => {
  const mutuals = await followService.getMutualFollowers(req.user.id, req.params.id);
  ApiResponse.success(res, { data: { mutualFollowers: mutuals } });
});
