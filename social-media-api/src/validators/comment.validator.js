const { body, param } = require('express-validator');

const createCommentValidator = [
  param('id').isMongoId().withMessage('Invalid post id'),
  body('comment').trim().notEmpty().withMessage('Comment cannot be empty').isLength({ max: 1000 }),
  body('parentComment').optional().isMongoId(),
];

const updateCommentValidator = [
  param('id').isMongoId().withMessage('Invalid comment id'),
  body('comment').trim().notEmpty().withMessage('Comment cannot be empty').isLength({ max: 1000 }),
];

const commentIdParamValidator = [param('id').isMongoId().withMessage('Invalid comment id')];
const postIdParamValidator = [param('id').isMongoId().withMessage('Invalid post id')];

module.exports = {
  createCommentValidator,
  updateCommentValidator,
  commentIdParamValidator,
  postIdParamValidator,
};
