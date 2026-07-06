const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Category = require('../models/Category');
const Payment = require('../models/Payment');
const DiscussionPost = require('../models/DiscussionPost');
const Review = require('../models/Review');

const getStats = async (req, res) => {
  const [totalUsers, totalCourses, totalEnrollments, totalRevenue] = await Promise.all([
    User.countDocuments(),
    Course.countDocuments(),
    Enrollment.countDocuments(),
    Payment.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
  ]);
  const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt');
  const recentCourses = await Course.find().sort({ createdAt: -1 }).limit(5).populate('instructor', 'name');
  res.json({ totalUsers, totalCourses, totalEnrollments, totalRevenue: totalRevenue[0]?.total || 0, recentUsers, recentCourses });
};

const getUsers = async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  const query = {};
  if (role) query.role = role;
  if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
  const users = await User.find(query).select('-password').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit));
  const total = await User.countDocuments(query);
  res.json({ users, total });
};

const toggleBlockUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  user.isBlocked = !user.isBlocked;
  await user.save();
  res.json({ message: `User ${user.isBlocked ? 'blocked' : 'unblocked'}`, isBlocked: user.isBlocked });
};

const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  await user.deleteOne();
  res.json({ message: 'User deleted' });
};

const getPendingCourses = async (req, res) => {
  const courses = await Course.find({ status: 'pending' })
    .populate('instructor', 'name email')
    .populate('category', 'name')
    .sort({ createdAt: -1 });
  res.json(courses);
};

const approveCourse = async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.id, { status: 'published' }, { new: true });
  if (!course) return res.status(404).json({ message: 'Course not found' });
  res.json({ message: 'Course approved', course });
};

const rejectCourse = async (req, res) => {
  const course = await Course.findByIdAndUpdate(req.params.id, { status: 'rejected' }, { new: true });
  if (!course) return res.status(404).json({ message: 'Course not found' });
  res.json({ message: 'Course rejected', course });
};

const getCategories = async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json(categories);
};

const createCategory = async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json(category);
};

const deleteCategory = async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: 'Category deleted' });
};

const removeReportedContent = async (req, res) => {
  const { type, id } = req.params;
  if (type === 'post') await DiscussionPost.findByIdAndDelete(id);
  else if (type === 'review') await Review.findByIdAndDelete(id);
  res.json({ message: 'Content removed' });
};

const getLeaderboard = async (req, res) => {
  const users = await User.find({ role: 'student' }).select('name avatar points badges').sort({ points: -1 }).limit(20);
  res.json(users);
};

module.exports = { getStats, getUsers, toggleBlockUser, deleteUser, getPendingCourses, approveCourse, rejectCourse, getCategories, createCategory, deleteCategory, removeReportedContent, getLeaderboard };
