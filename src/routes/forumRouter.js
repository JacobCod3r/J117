const express = require('express');

const router = express.Router();

const postController = require('../controllers/postController');
const authController = require('../controllers/authController');

router.get('/', postController.showHomePage);
router.get('/accountAccess', authController.requireGuest, authController.showAccountAccessPage);
router.post('/register', authController.requireGuest, authController.register);
router.post('/login', authController.requireGuest, authController.login);

router.post('/logout', authController.requireAuth, authController.logout);
router.get('/createPost', authController.requireAuth, postController.showCreatePost);
router.post('/createPost', authController.requireAuth, postController.createPost);

router.get('/search', postController.searchPosts);
router.get('/post/:id', postController.showPostDetails);

router.get('/post/:id/edit', authController.requireAuth, postController.showEditPost);
router.post('/post/:id/edit', authController.requireAuth, postController.updatePost);

router.post('/post/:id/delete', authController.requireAuth, postController.deletePost);

module.exports = router;