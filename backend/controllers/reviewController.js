const Review = require('../models/Review');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const addReview = async (req, res) => {
  const enrollment = await Enrollment.findOne({ student: req.user._id, course: req.params.courseId });
  if (!enrollment) return res.status(403).json({ message: 'Must be enrolled to review' });

  const existing = await Review.findOne({ student: req.user._id, course: req.params.courseId });
  if (existing) return res.status(400).json({ message: 'Already reviewed this course' });

  const review = await Review.create({
    student: req.user._id,
    course: req.params.courseId,
    rating: req.body.rating,
    comment: req.body.comment || '',
  });

  const reviews = await Review.find({ course: req.params.courseId });
  const avg = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
  await Course.findByIdAndUpdate(req.params.courseId, { averageRating: avg.toFixed(1), totalRatings: reviews.length });

  await review.populate('student', 'name avatar');
  res.status(201).json(review);
};

const getCourseReviews = async (req, res) => {
  const reviews = await Review.find({ course: req.params.courseId })
    .populate('student', 'name avatar')
    .sort({ createdAt: -1 });
  res.json(reviews);
};

const deleteReview = async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  if (review.student.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Not authorized' });
  await review.deleteOne();
  res.json({ message: 'Review deleted' });
};

module.exports = { addReview, getCourseReviews, deleteReview };
