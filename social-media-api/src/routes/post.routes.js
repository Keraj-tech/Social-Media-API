const router = require('express').Router();
const postController = require('../controllers/post.controller');
const likeController = require('../controllers/like.controller');
const commentController = require('../controllers/comment.controller');
const { protect, optionalAuth } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { upload } = require('../middlewares/upload.middleware');
const {
  createPostValidator,
  updatePostValidator,
  postIdParamValidator,
  listPostsValidator,
} = require('../validators/post.validator');
const { createCommentValidator } = require('../validators/comment.validator');

/**
 * @swagger
 * tags:
 *   name: Posts
 *   description: Create, read, update, delete posts
 */

/**
 * @swagger
 * /posts:
 *   post:
 *     summary: Create a new post
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Post created
 *   get:
 *     summary: List posts (paginated, filterable)
 *     tags: [Posts]
 *     responses:
 *       200:
 *         description: A list of posts
 */
router.post('/', protect, upload.array('images', 4), createPostValidator, validate, postController.createPost);
router.get('/', optionalAuth, listPostsValidator, validate, postController.getPosts);
router.get('/search', listPostsValidator, validate, postController.searchPosts);

router.get('/:id', postIdParamValidator, validate, postController.getPost);
router.put('/:id', protect, updatePostValidator, validate, postController.updatePost);
router.delete('/:id', protect, postIdParamValidator, validate, postController.deletePost);

// Likes
router.post('/:id/like', protect, postIdParamValidator, validate, likeController.likePost);
router.delete('/:id/like', protect, postIdParamValidator, validate, likeController.unlikePost);
router.get('/:id/likes', postIdParamValidator, validate, likeController.getLikes);

// Comments (nested under posts)
router.post('/:id/comments', protect, createCommentValidator, validate, commentController.addComment);
router.get('/:id/comments', postIdParamValidator, validate, commentController.getComments);

module.exports = router;
