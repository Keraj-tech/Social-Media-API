const router = require('express').Router();
const feedController = require('../controllers/feed.controller');
const { protect } = require('../middlewares/auth.middleware');

/**
 * @swagger
 * tags:
 *   name: Feed
 *   description: Personalized news feed
 */

/**
 * @swagger
 * /feed:
 *   get:
 *     summary: Get the authenticated user's personalized feed
 *     tags: [Feed]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Feed of posts from followed users
 */
router.get('/', protect, feedController.getFeed);

module.exports = router;
