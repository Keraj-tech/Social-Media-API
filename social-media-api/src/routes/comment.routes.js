const router = require('express').Router();
const commentController = require('../controllers/comment.controller');
const { protect } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { updateCommentValidator, commentIdParamValidator } = require('../validators/comment.validator');

/**
 * @swagger
 * tags:
 *   name: Comments
 *   description: Standalone comment operations (edit/delete by comment id)
 */

router.put('/:id', protect, updateCommentValidator, validate, commentController.updateComment);
router.delete('/:id', protect, commentIdParamValidator, validate, commentController.deleteComment);

module.exports = router;
