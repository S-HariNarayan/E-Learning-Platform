const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Certificate = require('../models/Certificate');
const User = require('../models/User');

const enrollCourse = async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  if (course.status !== 'published') return res.status(400).json({ message: 'Course not available' });

  const existing = await Enrollment.findOne({ student: req.user._id, course: course._id });
  if (existing) return res.status(400).json({ message: 'Already enrolled' });

  if (course.price > 0 && !req.body.paymentId)
    return res.status(400).json({ message: 'Payment required' });

  const enrollment = await Enrollment.create({
    student: req.user._id,
    course: course._id,
    paymentId: req.body.paymentId || '',
    amountPaid: req.body.amountPaid || 0,
  });

  await Course.findByIdAndUpdate(course._id, { $inc: { totalEnrollments: 1 } });
  await User.findByIdAndUpdate(req.user._id, { $inc: { points: 10 } });

  res.status(201).json(enrollment);
};

const getMyEnrollments = async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate({ path: 'course', populate: [{ path: 'instructor', select: 'name avatar' }, { path: 'category', select: 'name' }] })
    .sort({ createdAt: -1 });
  res.json(enrollments);
};

const updateProgress = async (req, res) => {
  const { lessonId } = req.body;
  const enrollment = await Enrollment.findOne({ student: req.user._id, course: req.params.courseId });
  if (!enrollment) return res.status(404).json({ message: 'Not enrolled' });

  if (!enrollment.completedLessons.includes(lessonId)) {
    enrollment.completedLessons.push(lessonId);
  }

  const course = await Course.findById(req.params.courseId);
  const totalLessons = course.sections.reduce((acc, s) => acc + s.lessons.length, 0);
  enrollment.progress = totalLessons > 0 ? Math.round((enrollment.completedLessons.length / totalLessons) * 100) : 0;

  if (enrollment.progress === 100 && !enrollment.isCompleted) {
    enrollment.isCompleted = true;
    enrollment.completedAt = new Date();
    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 100 } });

    const certExists = await Certificate.findOne({ student: req.user._id, course: req.params.courseId });
    if (!certExists) await Certificate.create({ student: req.user._id, course: req.params.courseId });
  }

  await enrollment.save();
  res.json(enrollment);
};

const checkEnrollment = async (req, res) => {
  const enrollment = await Enrollment.findOne({ student: req.user._id, course: req.params.courseId });
  res.json({ enrolled: !!enrollment, enrollment });
};

const getCourseStudents = async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Not authorized' });

  const enrollments = await Enrollment.find({ course: req.params.courseId })
    .populate('student', 'name email avatar')
    .sort({ createdAt: -1 });
  res.json(enrollments);
};

module.exports = { enrollCourse, getMyEnrollments, updateProgress, checkEnrollment, getCourseStudents };
