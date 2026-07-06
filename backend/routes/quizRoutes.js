const express = require('express');
const router = express.Router();
const { createQuiz, getCourseQuizzes, getQuiz, startAssessment, submitQuiz, getMyAttempts } = require('../controllers/quizController');
const { protect, authorize } = require('../middleware/auth');

router.get('/my-attempts', protect, getMyAttempts);
router.get('/course/:courseId', protect, getCourseQuizzes);
router.post('/course/:courseId', protect, authorize('instructor', 'admin'), createQuiz);
router.get('/:id', protect, getQuiz);
router.get('/:id/start-assessment', protect, authorize('student'), startAssessment);
router.post('/attempt/:id/submit', protect, authorize('student'), submitQuiz);

module.exports = router;
