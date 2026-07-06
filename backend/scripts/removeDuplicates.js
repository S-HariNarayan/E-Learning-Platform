require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('../models/Course');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const Category = require('../models/Category');
const User = require('../models/User');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const allCourses = await Course.find({}).sort({ createdAt: -1 });
  const uniqueTitles = new Set();
  const coursesToDelete = [];
  const coursesToKeep = [];

  for (const course of allCourses) {
    if (uniqueTitles.has(course.title)) {
      coursesToDelete.push(course._id);
    } else {
      uniqueTitles.add(course.title);
      coursesToKeep.push(course);
    }
  }

  console.log('Duplicates to delete:', coursesToDelete.length);

  // If after removing duplicates we have more than 10, remove the oldest ones
  while (coursesToKeep.length > 10) {
    const toRemove = coursesToKeep.pop(); // The last one is the oldest since we sorted by createdAt descending
    coursesToDelete.push(toRemove._id);
  }

  console.log('Total courses to delete:', coursesToDelete.length);
  console.log('Total courses to keep:', coursesToKeep.length);

  // Delete the courses
  if (coursesToDelete.length > 0) {
    await Course.deleteMany({ _id: { $in: coursesToDelete } });
    await Quiz.deleteMany({ course: { $in: coursesToDelete } });
    await Question.deleteMany({ course: { $in: coursesToDelete } });
    console.log('Deleted duplicated/excess courses and associated quizzes/questions.');
  } else {
    console.log('No courses to delete.');
  }

  // If we have less than 10 courses, let's add some from the seed data
  if (coursesToKeep.length < 10) {
      console.log(`We have ${coursesToKeep.length} courses. Adding ${10 - coursesToKeep.length} from basic seed data.`);
      
      const instructor = await User.findOne({ role: 'instructor' });
      const webCategory = await Category.findOne({ name: 'Web Development' });
      const dataCategory = await Category.findOne({ name: 'Data Science' });
      
      const basicCourses = [
          {
              title: 'Complete JavaScript Bootcamp 2024',
              description: 'Master JavaScript from basics to advanced concepts including ES6+, async/await, and modern frameworks.',
              instructor: instructor._id,
              category: webCategory ? webCategory._id : null,
              price: 0,
              difficulty: 'beginner',
              tags: ['javascript', 'web', 'programming'],
              status: 'published',
              sections: [{
                  title: 'Getting Started',
                  order: 0,
                  lessons: [
                  { title: 'Introduction to JavaScript', videoUrl: 'https://www.youtube.com/watch?v=W6NZfCO5SIk', duration: 15, isFree: true, order: 0 },
                  ]
              }]
          },
          {
              title: 'React.js - The Complete Guide',
              description: 'Build modern web applications with React including hooks, context, Redux, and Next.js.',
              instructor: instructor._id,
              category: webCategory ? webCategory._id : null,
              price: 999,
              difficulty: 'intermediate',
              tags: ['react', 'javascript', 'frontend'],
              status: 'published',
              sections: [{
                  title: 'React Basics',
                  order: 0,
                  lessons: [
                  { title: 'What is React?', videoUrl: 'https://www.youtube.com/watch?v=Tn6-PIqc4UM', duration: 12, isFree: true, order: 0 },
                  ]
              }]
          },
          {
              title: 'Python for Data Science',
              description: 'Learn Python programming and data science with NumPy, Pandas, Matplotlib, and Scikit-learn.',
              instructor: instructor._id,
              category: dataCategory ? dataCategory._id : null,
              price: 1499,
              difficulty: 'beginner',
              tags: ['python', 'data science', 'machine learning'],
              status: 'published',
              sections: [{
                  title: 'Python Fundamentals',
                  order: 0,
                  lessons: [
                  { title: 'Python Setup & Basics', videoUrl: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc', duration: 18, isFree: true, order: 0 },
                  ]
              }]
          }
      ];

      for (const bc of basicCourses) {
          if (coursesToKeep.length >= 10) break;
          if (!uniqueTitles.has(bc.title)) {
              await Course.create(bc);
              coursesToKeep.push(bc);
              uniqueTitles.add(bc.title);
              console.log('Added ' + bc.title);
          }
      }
  }

  process.exit(0);
};

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
