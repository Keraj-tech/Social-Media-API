const Follow = require('../models/Follow');
const Post = require('../models/Post');
const { PAGINATION } = require('../constants');

class FeedService {
  /**
   * Personalized news feed: posts from users the current user follows,
   * plus the user's own posts, newest first, paginated.
   */
  async getFeed(userId, { page = PAGINATION.DEFAULT_PAGE, limit = PAGINATION.DEFAULT_LIMIT } = {}) {
    const safeLimit = Math.min(limit, PAGINATION.MAX_LIMIT);
    const skip = (page - 1) * safeLimit;

    const followingIds = await Follow.find({ follower: userId }).distinct('following');
    const authorIds = [...followingIds, userId];

    const filter = {
      author: { $in: authorIds },
      isDeleted: false,
      visibility: { $in: ['public', 'followers'] },
    };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate('author', 'firstName lastName username profilePicture verified')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      Post.countDocuments(filter),
    ]);

    return { posts, total, page, limit: safeLimit, totalPages: Math.ceil(total / safeLimit) };
  }
}

module.exports = new FeedService();
