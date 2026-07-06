const express = require('express');
const router = express.Router();
const { addReview, getCourseReviews, deleteReview } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

router.get('/course/:courseId', getCourseReviews);
router.post('/course/:courseId', protect, authorize('student'), addReview);
router.delete('/:id', protect, deleteReview);

module.exports = router;
