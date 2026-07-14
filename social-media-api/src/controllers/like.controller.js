const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/apiResponse');
const postService = require('../services/post.service');

exports.likePost = catchAsync(async (req, res) => {
  const post = await postService.likePost(req.params.id, req.user.id);
  ApiResponse.success(res, { message: 'Post liked.', data: { likesCount: post.likesCount } });
});

exports.unlikePost = catchAsync(async (req, res) => {
  const post = await postService.unlikePost(req.params.id, req.user.id);
  ApiResponse.success(res, { message: 'Post unliked.', data: { likesCount: post.likesCount } });
});

exports.getLikes = catchAsync(async (req, res) => {
  const { page, limit } = req.query;
  const result = await postService.getLikes(req.params.id, { page: Number(page) || 1, limit: Number(limit) || 20 });
  ApiResponse.success(res, { data: { likes: result.likes }, meta: { total: result.total } });
});
