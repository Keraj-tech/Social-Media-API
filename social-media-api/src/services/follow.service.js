const User = require('../models/User');
const Follow = require('../models/Follow');
const AppError = require('../errors/AppError');

class FollowService {
  async followUser(followerId, followingId) {
    if (followerId.toString() === followingId.toString()) {
      throw AppError.badRequest('You cannot follow yourself.');
    }

    const targetUser = await User.findById(followingId);
    if (!targetUser) throw AppError.notFound('User to follow not found.');

    try {
      await Follow.create({ follower: followerId, following: followingId });
    } catch (err) {
      if (err.code === 11000) {
        throw AppError.conflict('You are already following this user.');
      }
      throw err;
    }

    await User.findByIdAndUpdate(followerId, { $addToSet: { following: followingId }, $inc: { followingCount: 1 } });
    await User.findByIdAndUpdate(followingId, { $addToSet: { followers: followerId }, $inc: { followersCount: 1 } });
  }

  async unfollowUser(followerId, followingId) {
    const record = await Follow.findOneAndDelete({ follower: followerId, following: followingId });
    if (!record) throw AppError.badRequest('You are not following this user.');

    await Promise.all([
      User.findByIdAndUpdate(followerId, { $pull: { following: followingId }, $inc: { followingCount: -1 } }),
      User.findByIdAndUpdate(followingId, { $pull: { followers: followerId }, $inc: { followersCount: -1 } }),
    ]);
  }

  async getMutualFollowers(userIdA, userIdB) {
    const [followersA, followersB] = await Promise.all([
      Follow.find({ following: userIdA }).distinct('follower'),
      Follow.find({ following: userIdB }).distinct('follower'),
    ]);
    const setB = new Set(followersB.map((id) => id.toString()));
    const mutualIds = followersA.filter((id) => setB.has(id.toString()));
    return User.find({ _id: { $in: mutualIds } }).select('firstName lastName username profilePicture');
  }
}

module.exports = new FollowService();
