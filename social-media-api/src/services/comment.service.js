const Post = require('../models/Post');
const Comment = require('../models/Comment');
const AppError = require('../errors/AppError');
const { PAGINATION } = require('../constants');

class CommentService {
  async addComment(postId, authorId, { comment, parentComment }) {
    const post = await Post.findOne({ _id: postId, isDeleted: false });
    if (!post) throw AppError.notFound('Post not found.');

    if (parentComment) {
      const parent = await Comment.findOne({ _id: parentComment, postId, isDeleted: false });
      if (!parent) throw AppError.notFound('Parent comment not found.');
    }

    const newComment = await Comment.create({
      postId,
      author: authorId,
      comment,
      parentComment: parentComment || null,
    });

    post.commentsCount += 1;
    await post.save();

    return newComment.populate('author', 'firstName lastName username profilePicture verified');
  }

  async getComments(postId, { page = PAGINATION.DEFAULT_PAGE, limit = PAGINATION.DEFAULT_LIMIT } = {}) {
    const skip = (page - 1) * limit;
    const filter = { postId, isDeleted: false, parentComment: null };

    const [comments, total] = await Promise.all([
      Comment.find(filter)
        .populate('author', 'firstName lastName username profilePicture verified')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Comment.countDocuments(filter),
    ]);

    return { comments, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async updateComment(commentId, userId, newText) {
    const comment = await Comment.findOne({ _id: commentId, isDeleted: false });
    if (!comment) throw AppError.notFound('Comment not found.');
    if (comment.author.toString() !== userId.toString()) {
      throw AppError.forbidden('You can only edit your own comments.');
    }
    comment.comment = newText;
    comment.isEdited = true;
    await comment.save();
    return comment.populate('author', 'firstName lastName username profilePicture verified');
  }

  async deleteComment(commentId, userId, userRole) {
    const comment = await Comment.findOne({ _id: commentId, isDeleted: false });
    if (!comment) throw AppError.notFound('Comment not found.');
    if (comment.author.toString() !== userId.toString() && userRole !== 'admin') {
      throw AppError.forbidden('You can only delete your own comments.');
    }
    comment.isDeleted = true;
    await comment.save();

    await Post.findByIdAndUpdate(comment.postId, { $inc: { commentsCount: -1 } });
  }
}

module.exports = new CommentService();
