const express = require('express');
const router = express.Router();
const { getCourses, getCourse, createCourse, updateCourse, deleteCourse, submitForReview, addSection, addLesson, getInstructorCourses } = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');
const multer = require('multer');

router.get('/', getCourses);
router.get('/my-courses', protect, authorize('instructor'), getInstructorCourses);
router.get('/:id', getCourse);
router.post('/', protect, authorize('instructor', 'admin'), upload.single('thumbnail'), createCourse);
router.put('/:id', protect, authorize('instructor', 'admin'), upload.single('thumbnail'), updateCourse);
router.delete('/:id', protect, authorize('instructor', 'admin'), deleteCourse);
router.put('/:id/submit', protect, authorize('instructor'), submitForReview);
router.post('/:id/sections', protect, authorize('instructor'), addSection);
router.post('/:id/sections/:sectionId/lessons', protect, authorize('instructor'),
  upload.fields([{ name: 'video', maxCount: 1 }, { name: 'notes', maxCount: 1 }]), addLesson);

module.exports = router;
