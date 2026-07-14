const ROLES = Object.freeze({
  USER: 'user',
  ADMIN: 'admin',
  MODERATOR: 'moderator',
});

const POST_VISIBILITY = Object.freeze({
  PUBLIC: 'public',
  FOLLOWERS: 'followers',
  PRIVATE: 'private',
});

const USER_STATUS = Object.freeze({
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
  DEACTIVATED: 'deactivated',
});

const NOTIFICATION_TYPES = Object.freeze({
  LIKE: 'like',
  COMMENT: 'comment',
  FOLLOW: 'follow',
  MENTION: 'mention',
});

const PAGINATION = Object.freeze({
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
});

module.exports = {
  ROLES,
  POST_VISIBILITY,
  USER_STATUS,
  NOTIFICATION_TYPES,
  PAGINATION,
};
