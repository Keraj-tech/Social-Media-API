const User = require('../models/User');
const Follow = require('../models/Follow');
const AppError = require('../errors/AppError');
const { PAGINATION } = require('../constants');

class UserService {
  async getById(id) {
    const user = await User.findById(id);
    if (!user) throw AppError.notFound('User not found.');
    return user;
  }

  async updateProfile(userId, updates) {
    const allowedFields = ['firstName', 'lastName', 'bio', 'location', 'website', 'isPrivate'];
    const filtered = {};
    allowedFields.forEach((field) => {
      if (updates[field] !== undefined) filtered[field] = updates[field];
    });

    const user = await User.findByIdAndUpdate(userId, filtered, {
      new: true,
      runValidators: true,
    });
    if (!user) throw AppError.notFound('User not found.');
    return user;
  }

  async updateAvatar(userId, filePath, field = 'profilePicture') {
    const user = await User.findByIdAndUpdate(userId, { [field]: filePath }, { new: true });
    if (!user) throw AppError.notFound('User not found.');
    return user;
  }

  async deleteProfile(userId) {
    const user = await User.findByIdAndUpdate(userId, { status: 'deactivated' }, { new: true });
    if (!user) throw AppError.notFound('User not found.');
    return user;
  }

  async searchUsers(query, { page = PAGINATION.DEFAULT_PAGE, limit = PAGINATION.DEFAULT_LIMIT } = {}) {
    const skip = (page - 1) * limit;
    const filter = {
      status: 'active',
      $or: [
        { username: { $regex: query, $options: 'i' } },
        { firstName: { $regex: query, $options: 'i' } },
        { lastName: { $regex: query, $options: 'i' } },
      ],
    };

    const [users, total] = await Promise.all([
      User.find(filter).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    return { users, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getFollowers(userId, { page = PAGINATION.DEFAULT_PAGE, limit = PAGINATION.DEFAULT_LIMIT } = {}) {
    const skip = (page - 1) * limit;
    const [records, total] = await Promise.all([
      Follow.find({ following: userId })
        .populate('follower', 'firstName lastName username profilePicture verified')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Follow.countDocuments({ following: userId }),
    ]);
    return {
      followers: records.map((r) => r.follower),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getFollowing(userId, { page = PAGINATION.DEFAULT_PAGE, limit = PAGINATION.DEFAULT_LIMIT } = {}) {
    const skip = (page - 1) * limit;
    const [records, total] = await Promise.all([
      Follow.find({ follower: userId })
        .populate('following', 'firstName lastName username profilePicture verified')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Follow.countDocuments({ follower: userId }),
    ]);
    return {
      following: records.map((r) => r.following),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getSuggestedUsers(userId, limit = 10) {
    const [, alreadyFollowing] = await Promise.all([
      User.findById(userId),
      Follow.find({ follower: userId }).distinct('following'),
    ]);

    const excludeIds = [userId, ...alreadyFollowing];

    return User.find({
      _id: { $nin: excludeIds },
      status: 'active',
    })
      .sort({ followersCount: -1 })
      .limit(limit)
      .select('firstName lastName username profilePicture verified followersCount');
  }
}

module.exports = new UserService();
