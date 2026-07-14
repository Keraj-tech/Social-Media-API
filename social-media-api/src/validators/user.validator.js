const { body, param, query } = require('express-validator');

const updateProfileValidator = [
  body('firstName').optional().trim().isLength({ max: 50 }),
  body('lastName').optional().trim().isLength({ max: 50 }),
  body('bio').optional().trim().isLength({ max: 250 }).withMessage('Bio must be under 250 characters'),
  body('location').optional().trim().isLength({ max: 100 }),
  body('website').optional().trim().isLength({ max: 200 }).isURL().withMessage('Website must be a valid URL'),
  body('isPrivate').optional().isBoolean(),
];

const userIdParamValidator = [param('id').isMongoId().withMessage('Invalid user id')];

const searchUsersValidator = [
  query('q').trim().notEmpty().withMessage('Search query "q" is required'),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];

module.exports = { updateProfileValidator, userIdParamValidator, searchUsersValidator };
