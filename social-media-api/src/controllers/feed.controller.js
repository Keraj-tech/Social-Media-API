const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/apiResponse');
const feedService = require('../services/feed.service');

exports.getFeed = catchAsync(async (req, res) => {
  const { page, limit } = req.query;
  const result = await feedService.getFeed(req.user.id, { page: Number(page) || 1, limit: Number(limit) || 20 });
  ApiResponse.success(res, {
    data: { posts: result.posts },
    meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages },
  });
});
