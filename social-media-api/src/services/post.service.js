const Post = require('../models/Post');
const AppError = require('../errors/AppError');
const { PAGINATION } = require('../constants');

class PostService {
  async createPost(authorId, data) {
    const post = await Post.create({ ...data, author: authorId });
    return post.populate('author', 'firstName lastName username profilePicture verified');
  }

  async getById(postId) {
    const post = await Post.findOne({ _id: postId, isDeleted: false }).populate(
      'author',
      'firstName lastName username profilePicture verified',
    );
    if (!post) throw AppError.notFound('Post not found.');
    return post;
  }

  async listPosts({ page = PAGINATION.DEFAULT_PAGE, limit = PAGINATION.DEFAULT_LIMIT, author, hashtag, sort = 'newest', search }) {
    const safeLimit = Math.min(limit, PAGINATION.MAX_LIMIT);
    const skip = (page - 1) * safeLimit;

    const filter = { isDeleted: false, visibility: 'public' };
    if (author) filter.author = author;
    if (hashtag) filter.hashtags = hashtag.toLowerCase();
    if (search) filter.$text = { $search: search };

    let sortOption = { createdAt: -1 };
    if (sort === 'oldest') sortOption = { createdAt: 1 };
    if (sort === 'popular') sortOption = { likesCount: -1, createdAt: -1 };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate('author', 'firstName lastName username profilePicture verified')
        .sort(sortOption)
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      Post.countDocuments(filter),
    ]);

    return { posts, total, page, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) };
  }

  async updatePost(postId, userId, updates) {
    const post = await Post.findOne({ _id: postId, isDeleted: false });
    if (!post) throw AppError.notFound('Post not found.');
    if (post.author.toString() !== userId.toString()) {
      throw AppError.forbidden('You can only edit your own posts.');
    }

    const allowedFields = ['content', 'visibility', 'location'];
    allowedFields.forEach((field) => {
      if (updates[field] !== undefined) post[field] = updates[field];
    });
    post.isEdited = true;
    await post.save();
    return post.populate('author', 'firstName lastName username profilePicture verified');
  }

  async deletePost(postId, userId, userRole) {
    const post = await Post.findOne({ _id: postId, isDeleted: false });
    if (!post) throw AppError.notFound('Post not found.');
    if (post.author.toString() !== userId.toString() && userRole !== 'admin') {
      throw AppError.forbidden('You can only delete your own posts.');
    }
    post.isDeleted = true;
    await post.save();
  }

  async likePost(postId, userId) {
    const post = await Post.findOne({ _id: postId, isDeleted: false });
    if (!post) throw AppError.notFound('Post not found.');

    const alreadyLiked = post.likes.some((id) => id.toString() === userId.toString());
    if (alreadyLiked) throw AppError.conflict('You already liked this post.');

    post.likes.push(userId);
    post.likesCount = post.likes.length;
    await post.save();
    return post;
  }

  async unlikePost(postId, userId) {
    const post = await Post.findOne({ _id: postId, isDeleted: false });
    if (!post) throw AppError.notFound('Post not found.');

    const wasLiked = post.likes.some((id) => id.toString() === userId.toString());
    if (!wasLiked) throw AppError.badRequest('You have not liked this post.');

    post.likes = post.likes.filter((id) => id.toString() !== userId.toString());
    post.likesCount = post.likes.length;
    await post.save();
    return post;
  }

  async getLikes(postId, { page = PAGINATION.DEFAULT_PAGE, limit = PAGINATION.DEFAULT_LIMIT } = {}) {
    const post = await Post.findOne({ _id: postId, isDeleted: false }).populate({
      path: 'likes',
      select: 'firstName lastName username profilePicture verified',
      options: { skip: (page - 1) * limit, limit },
    });
    if (!post) throw AppError.notFound('Post not found.');
    return { likes: post.likes, total: post.likesCount, page, limit };
  }

  async searchPosts(query, opts) {
    return this.listPosts({ ...opts, search: query });
  }
}

module.exports = new PostService();
