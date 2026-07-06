const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const getRecommendations = async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id }).select('course');
  const enrolledIds = enrollments.map(e => e.course);

  const user = req.user;
  const query = { status: 'published', _id: { $nin: enrolledIds } };

  // Interest-based
  if (user.interests?.length > 0) {
    const interestCourses = await Course.find({
      ...query,
      $or: [
        { tags: { $in: user.interests } },
        { title: { $regex: user.interests.join('|'), $options: 'i' } },
      ],
    }).populate('instructor', 'name avatar').populate('category', 'name').limit(6);

    if (interestCourses.length >= 3) return res.json(interestCourses);
  }

  // Search history based
  if (user.searchHistory?.length > 0) {
    const recentSearches = user.searchHistory.slice(-5).map(s => s.query);
    const searchCourses = await Course.find({
      ...query,
      $text: { $search: recentSearches.join(' ') },
    }).populate('instructor', 'name avatar').populate('category', 'name').limit(6);

    if (searchCourses.length >= 3) return res.json(searchCourses);
  }

  // Fallback: top-rated courses
  const topCourses = await Course.find(query)
    .populate('instructor', 'name avatar')
    .populate('category', 'name')
    .sort({ averageRating: -1, totalEnrollments: -1 })
    .limit(8);

  res.json(topCourses);
};

module.exports = { getRecommendations };
