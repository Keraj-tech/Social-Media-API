const router = require('express').Router();
const userController = require('../controllers/user.controller');
const { protect } = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const { upload } = require('../middlewares/upload.middleware');
const { updateProfileValidator, userIdParamValidator, searchUsersValidator } = require('../validators/user.validator');

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User profile, search, and social graph
 */

router.get('/profile', protect, userController.getProfile);
router.put('/profile', protect, updateProfileValidator, validate, userController.updateProfile);
router.delete('/profile', protect, userController.deleteProfile);
router.post('/profile/avatar', protect, upload.single('avatar'), userController.uploadAvatar);

router.get('/search', protect, searchUsersValidator, validate, userController.searchUsers);
router.get('/suggested', protect, userController.getSuggestedUsers);

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Get a user's public profile by id
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User found
 *       404:
 *         description: User not found
 */
router.get('/:id', userIdParamValidator, validate, userController.getUserById);
router.get('/:id/followers', userIdParamValidator, validate, userController.getFollowers);
router.get('/:id/following', userIdParamValidator, validate, userController.getFollowing);

router.post('/:id/follow', protect, userIdParamValidator, validate, require('../controllers/follow.controller').followUser);
router.delete('/:id/unfollow', protect, userIdParamValidator, validate, require('../controllers/follow.controller').unfollowUser);
router.get('/:id/mutual', protect, userIdParamValidator, validate, require('../controllers/follow.controller').getMutualFollowers);

module.exports = router;
