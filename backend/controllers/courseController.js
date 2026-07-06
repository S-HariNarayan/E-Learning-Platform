const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Review = require('../models/Review');

const getCourses = async (req, res) => {
  const { search, category, difficulty, minPrice, maxPrice, isPaid, sort, page = 1, limit = 12 } = req.query;
  const query = { status: 'published' };

  if (search) query.$text = { $search: search };
  if (category) query.category = category;
  if (difficulty) query.difficulty = difficulty;
  if (isPaid !== undefined && isPaid !== '') query.isPaid = isPaid === 'true';
  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {};
    if (minPrice !== undefined) query.price.$gte = Number(minPrice);
    if (maxPrice !== undefined) query.price.$lte = Number(maxPrice);
  }

  const sortOptions = {
    newest: { createdAt: -1 }, oldest: { createdAt: 1 },
    'price-low': { price: 1 }, 'price-high': { price: -1 },
    rating: { averageRating: -1 }, popular: { totalEnrollments: -1 },
  };

  const courses = await Course.find(query)
    .populate('instructor', 'name avatar')
    .populate('category', 'name')
    .sort(sortOptions[sort] || { createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Course.countDocuments(query);
  res.json({ courses, total, pages: Math.ceil(total / limit), page: Number(page) });
};

const getCourse = async (req, res) => {
  const course = await Course.findById(req.params.id)
    .populate('instructor', 'name avatar bio')
    .populate('category', 'name');
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const reviews = await Review.find({ course: course._id }).populate('student', 'name avatar').limit(10);
  res.json({ ...course.toObject(), reviews });
};

const createCourse = async (req, res) => {
  const { title, description, category, price, difficulty, language, tags, requirements, whatYouLearn } = req.body;
  const course = await Course.create({
    title, description, category, price: price || 0, difficulty, language,
    tags: tags ? JSON.parse(tags) : [],
    requirements: requirements ? JSON.parse(requirements) : [],
    whatYouLearn: whatYouLearn ? JSON.parse(whatYouLearn) : [],
    instructor: req.user._id,
    thumbnail: req.file ? (req.file.path || `/uploads/${req.file.filename}`) : '',
  });
  res.status(201).json(course);
};

const updateCourse = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Not authorized' });

  const fields = ['title', 'description', 'price', 'difficulty', 'language'];
  fields.forEach(f => { if (req.body[f] !== undefined) course[f] = req.body[f]; });
  if (req.body.tags) course.tags = JSON.parse(req.body.tags);
  if (req.body.requirements) course.requirements = JSON.parse(req.body.requirements);
  if (req.body.whatYouLearn) course.whatYouLearn = JSON.parse(req.body.whatYouLearn);
  if (req.file) course.thumbnail = req.file.path || `/uploads/${req.file.filename}`;
  if (req.body.status && req.user.role === 'admin') course.status = req.body.status;

  await course.save();
  res.json(course);
};

const deleteCourse = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Not authorized' });
  await course.deleteOne();
  res.json({ message: 'Course deleted' });
};

const submitForReview = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  if (course.instructor.toString() !== req.user._id.toString())
    return res.status(403).json({ message: 'Not authorized' });
  course.status = 'pending';
  await course.save();
  res.json({ message: 'Course submitted for review', course });
};

const addSection = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  if (course.instructor.toString() !== req.user._id.toString())
    return res.status(403).json({ message: 'Not authorized' });
  course.sections.push({ title: req.body.title, order: course.sections.length });
  await course.save();
  res.json(course);
};

const addLesson = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  if (course.instructor.toString() !== req.user._id.toString())
    return res.status(403).json({ message: 'Not authorized' });

  const section = course.sections.id(req.params.sectionId);
  if (!section) return res.status(404).json({ message: 'Section not found' });

  const files = req.files || {};
  section.lessons.push({
    title: req.body.title,
    description: req.body.description || '',
    videoUrl: files.video ? (files.video[0].path || `/uploads/${files.video[0].filename}`) : (req.body.videoUrl || ''),
    notesUrl: files.notes ? (files.notes[0].path || `/uploads/${files.notes[0].filename}`) : '',
    duration: req.body.duration || 0,
    isFree: req.body.isFree === 'true',
    order: section.lessons.length,
  });
  await course.save();
  res.json(course);
};

const getInstructorCourses = async (req, res) => {
  const courses = await Course.find({ instructor: req.user._id })
    .populate('category', 'name')
    .sort({ createdAt: -1 });
  res.json(courses);
};

module.exports = { getCourses, getCourse, createCourse, updateCourse, deleteCourse, submitForReview, addSection, addLesson, getInstructorCourses };
