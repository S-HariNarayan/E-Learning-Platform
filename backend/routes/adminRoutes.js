const express = require('express');
const router = express.Router();
const { getStats, getUsers, toggleBlockUser, deleteUser, getPendingCourses, approveCourse, rejectCourse, getCategories, createCategory, deleteCategory, removeReportedContent, getLeaderboard } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const adminOnly = [protect, authorize('admin')];

router.get('/stats', ...adminOnly, getStats);
router.get('/users', ...adminOnly, getUsers);
router.put('/users/:id/block', ...adminOnly, toggleBlockUser);
router.delete('/users/:id', ...adminOnly, deleteUser);
router.get('/courses/pending', ...adminOnly, getPendingCourses);
router.put('/courses/:id/approve', ...adminOnly, approveCourse);
router.put('/courses/:id/reject', ...adminOnly, rejectCourse);
router.get('/categories', getCategories);
router.post('/categories', ...adminOnly, createCategory);
router.delete('/categories/:id', ...adminOnly, deleteCategory);
router.delete('/content/:type/:id', ...adminOnly, removeReportedContent);
router.get('/leaderboard', getLeaderboard);

module.exports = router;
