const { body, param, query } = require('express-validator');
const { POST_VISIBILITY } = require('../constants');

const createPostValidator = [
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Post content cannot be empty')
    .isLength({ max: 3000 })
    .withMessage('Post content must be under 3000 characters'),
  body('visibility').optional().isIn(Object.values(POST_VISIBILITY)),
  body('location').optional().trim().isLength({ max: 100 }),
];

const updatePostValidator = [
  param('id').isMongoId().withMessage('Invalid post id'),
  body('content').optional().trim().isLength({ max: 3000 }),
  body('visibility').optional().isIn(Object.values(POST_VISIBILITY)),
];

const postIdParamValidator = [param('id').isMongoId().withMessage('Invalid post id')];

const listPostsValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('author').optional().isMongoId(),
  query('hashtag').optional().isString().trim(),
  query('sort').optional().isIn(['newest', 'oldest', 'popular']),
];

module.exports = { createPostValidator, updatePostValidator, postIdParamValidator, listPostsValidator };
