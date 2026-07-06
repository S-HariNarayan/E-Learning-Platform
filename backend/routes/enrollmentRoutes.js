const express = require('express');
const router = express.Router();
const { enrollCourse, getMyEnrollments, updateProgress, checkEnrollment, getCourseStudents } = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/auth');

router.post('/:courseId', protect, authorize('student'), enrollCourse);
router.get('/my', protect, getMyEnrollments);
router.get('/:courseId/check', protect, checkEnrollment);
router.put('/:courseId/progress', protect, authorize('student'), updateProgress);
router.get('/:courseId/students', protect, authorize('instructor', 'admin'), getCourseStudents);

module.exports = router;
