const crypto = require('crypto');
const User = require('../models/User');
const AppError = require('../errors/AppError');
const { generateAuthTokens, verifyRefreshToken, signAccessToken } = require('../utils/generateTokens');

class AuthService {
  async register({ firstName, lastName, username, email, password }) {
    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      const field = existing.email === email ? 'email' : 'username';
      throw AppError.conflict(`An account with this ${field} already exists.`);
    }

    const user = await User.create({ firstName, lastName, username, email, password });
    const tokens = generateAuthTokens(user);
    user.refreshTokens = [tokens.refreshToken];
    await user.save({ validateBeforeSave: false });

    return { user, tokens };
  }

  async login({ email, password }) {
    const user = await User.findOne({ email }).select('+password +refreshTokens');
    if (!user || !(await user.comparePassword(password))) {
      throw AppError.unauthorized('Incorrect email or password.');
    }
    if (user.status !== 'active') {
      throw AppError.forbidden('Your account is not active. Please contact support.');
    }

    const tokens = generateAuthTokens(user);
    user.refreshTokens = [...(user.refreshTokens || []), tokens.refreshToken].slice(-5); // keep last 5 devices
    await user.save({ validateBeforeSave: false });

    return { user, tokens };
  }

  async logout(userId, refreshToken) {
    await User.findByIdAndUpdate(userId, { $pull: { refreshTokens: refreshToken } });
  }

  async refreshToken(refreshToken) {
    if (!refreshToken) throw AppError.unauthorized('Refresh token is required.');

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (err) {
      throw AppError.unauthorized('Invalid or expired refresh token.');
    }

    const user = await User.findById(decoded.sub).select('+refreshTokens');
    if (!user || !user.refreshTokens.includes(refreshToken)) {
      throw AppError.unauthorized('Refresh token is no longer valid. Please log in again.');
    }

    const accessToken = signAccessToken(user._id.toString(), user.role);
    return { accessToken, user };
  }

  async forgotPassword(email) {
    const user = await User.findOne({ email });
    // Always respond generically to avoid leaking which emails are registered
    if (!user) return null;

    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });
    return { user, resetToken };
  }

  async resetPassword(token, newPassword) {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    }).select('+passwordResetToken +passwordResetExpires');

    if (!user) throw AppError.badRequest('Token is invalid or has expired.');

    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.refreshTokens = []; // invalidate all sessions
    await user.save();

    const tokens = generateAuthTokens(user);
    user.refreshTokens = [tokens.refreshToken];
    await user.save({ validateBeforeSave: false });

    return { user, tokens };
  }

  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findById(userId).select('+password +refreshTokens');
    if (!(await user.comparePassword(currentPassword))) {
      throw AppError.unauthorized('Current password is incorrect.');
    }
    user.password = newPassword;
    user.refreshTokens = []; // force re-login on all other devices
    await user.save();

    const tokens = generateAuthTokens(user);
    user.refreshTokens = [tokens.refreshToken];
    await user.save({ validateBeforeSave: false });
    return { user, tokens };
  }

  async deleteAccount(userId, password) {
    const user = await User.findById(userId).select('+password');
    if (!(await user.comparePassword(password))) {
      throw AppError.unauthorized('Password is incorrect.');
    }
    user.status = 'deactivated';
    user.refreshTokens = [];
    await user.save({ validateBeforeSave: false });
  }
}

module.exports = new AuthService();
