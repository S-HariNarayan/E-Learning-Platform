const express = require('express');
const router = express.Router();
const { getPosts, createPost, addReply, upvotePost, upvoteReply, deletePost } = require('../controllers/discussionController');
const { protect } = require('../middleware/auth');

router.get('/course/:courseId', protect, getPosts);
router.post('/course/:courseId', protect, createPost);
router.post('/:postId/replies', protect, addReply);
router.put('/:postId/upvote', protect, upvotePost);
router.put('/:postId/replies/:replyId/upvote', protect, upvoteReply);
router.delete('/:postId', protect, deletePost);

module.exports = router;
