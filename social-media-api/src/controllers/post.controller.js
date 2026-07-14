const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/apiResponse');
const postService = require('../services/post.service');

exports.createPost = catchAsync(async (req, res) => {
  const images = (req.files || []).map((f) => `/uploads/${f.filename}`);
  const post = await postService.createPost(req.user.id, { ...req.body, image: images });
  ApiResponse.created(res, { data: { post } });
});

exports.getPosts = catchAsync(async (req, res) => {
  const { page, limit, author, hashtag, sort, search } = req.query;
  const result = await postService.listPosts({
    page: Number(page) || 1,
    limit: Number(limit) || 20,
    author,
    hashtag,
    sort,
    search,
  });
  ApiResponse.success(res, {
    data: { posts: result.posts },
    meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages },
  });
});

exports.getPost = catchAsync(async (req, res) => {
  const post = await postService.getById(req.params.id);
  ApiResponse.success(res, { data: { post } });
});

exports.updatePost = catchAsync(async (req, res) => {
  const post = await postService.updatePost(req.params.id, req.user.id, req.body);
  ApiResponse.success(res, { message: 'Post updated successfully.', data: { post } });
});

exports.deletePost = catchAsync(async (req, res) => {
  await postService.deletePost(req.params.id, req.user.id, req.user.role);
  ApiResponse.success(res, { message: 'Post deleted successfully.' });
});

exports.searchPosts = catchAsync(async (req, res) => {
  const { q, page, limit } = req.query;
  const result = await postService.searchPosts(q, { page: Number(page) || 1, limit: Number(limit) || 20 });
  ApiResponse.success(res, {
    data: { posts: result.posts },
    meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages },
  });
});
