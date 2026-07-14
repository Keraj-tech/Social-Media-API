const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/apiResponse');
const commentService = require('../services/comment.service');

exports.addComment = catchAsync(async (req, res) => {
  const comment = await commentService.addComment(req.params.id, req.user.id, req.body);
  ApiResponse.created(res, { data: { comment } });
});

exports.getComments = catchAsync(async (req, res) => {
  const { page, limit } = req.query;
  const result = await commentService.getComments(req.params.id, { page: Number(page) || 1, limit: Number(limit) || 20 });
  ApiResponse.success(res, {
    data: { comments: result.comments },
    meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages },
  });
});

exports.updateComment = catchAsync(async (req, res) => {
  const comment = await commentService.updateComment(req.params.id, req.user.id, req.body.comment);
  ApiResponse.success(res, { message: 'Comment updated.', data: { comment } });
});

exports.deleteComment = catchAsync(async (req, res) => {
  await commentService.deleteComment(req.params.id, req.user.id, req.user.role);
  ApiResponse.success(res, { message: 'Comment deleted.' });
});
