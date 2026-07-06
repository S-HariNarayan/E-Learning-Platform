require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Category = require('./models/Category');
const Course = require('./models/Course');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear existing data
  await Promise.all([User.deleteMany(), Category.deleteMany(), Course.deleteMany()]);

  // Create categories
  const categories = await Category.insertMany([
    { name: 'Web Development', description: 'HTML, CSS, JavaScript, React, Node.js' },
    { name: 'Data Science', description: 'Python, ML, AI, Data Analysis' },
    { name: 'Design', description: 'UI/UX, Figma, Graphic Design' },
    { name: 'Business', description: 'Entrepreneurship, Management, Finance' },
    { name: 'Mobile Development', description: 'React Native, Flutter, iOS, Android' },
    { name: 'DevOps', description: 'Docker, Kubernetes, CI/CD, AWS' },
  ]);

  // Create users
  const hashedPass = async (p) => bcrypt.hash(p, 12);

  const [admin, instructor, student] = await User.insertMany([
    { name: 'Admin User', email: 'admin@demo.com', password: await hashedPass('admin123'), role: 'admin' },
    { name: 'John Instructor', email: 'instructor@demo.com', password: await hashedPass('instructor123'), role: 'instructor', bio: 'Senior developer with 10+ years experience' },
    { name: 'Jane Student', email: 'student@demo.com', password: await hashedPass('student123'), role: 'student', interests: ['Web Development', 'JavaScript'], points: 150 },
  ]);

  // Create sample courses
  await Course.insertMany([
    {
      title: 'Complete JavaScript Bootcamp 2024',
      description: 'Master JavaScript from basics to advanced concepts including ES6+, async/await, and modern frameworks.',
      instructor: instructor._id,
      category: categories[0]._id,
      price: 0,
      difficulty: 'beginner',
      tags: ['javascript', 'web', 'programming'],
      status: 'published',
      totalEnrollments: 1250,
      averageRating: 4.8,
      totalRatings: 320,
      whatYouLearn: ['JavaScript fundamentals', 'ES6+ features', 'Async programming', 'DOM manipulation'],
      requirements: ['Basic computer knowledge', 'No prior programming experience needed'],
      sections: [{
        title: 'Getting Started',
        order: 0,
        lessons: [
          { title: 'Introduction to JavaScript', videoUrl: 'https://www.youtube.com/watch?v=W6NZfCO5SIk', duration: 15, isFree: true, order: 0 },
          { title: 'Variables and Data Types', videoUrl: 'https://www.youtube.com/watch?v=W6NZfCO5SIk', duration: 20, isFree: true, order: 1 },
          { title: 'Functions and Scope', videoUrl: 'https://www.youtube.com/watch?v=W6NZfCO5SIk', duration: 25, order: 2 },
        ],
      }, {
        title: 'Advanced Concepts',
        order: 1,
        lessons: [
          { title: 'Promises and Async/Await', videoUrl: 'https://www.youtube.com/watch?v=W6NZfCO5SIk', duration: 30, order: 0 },
          { title: 'ES6+ Features', videoUrl: 'https://www.youtube.com/watch?v=W6NZfCO5SIk', duration: 25, order: 1 },
        ],
      }],
    },
    {
      title: 'React.js - The Complete Guide',
      description: 'Build modern web applications with React including hooks, context, Redux, and Next.js.',
      instructor: instructor._id,
      category: categories[0]._id,
      price: 999,
      isPaid: true,
      difficulty: 'intermediate',
      tags: ['react', 'javascript', 'frontend'],
      status: 'published',
      totalEnrollments: 890,
      averageRating: 4.9,
      totalRatings: 215,
      whatYouLearn: ['React fundamentals', 'Hooks', 'State management', 'API integration'],
      requirements: ['JavaScript basics', 'HTML & CSS knowledge'],
      sections: [{
        title: 'React Basics',
        order: 0,
        lessons: [
          { title: 'What is React?', videoUrl: 'https://www.youtube.com/watch?v=Tn6-PIqc4UM', duration: 12, isFree: true, order: 0 },
          { title: 'Components and Props', videoUrl: 'https://www.youtube.com/watch?v=Tn6-PIqc4UM', duration: 22, order: 1 },
          { title: 'State and Lifecycle', videoUrl: 'https://www.youtube.com/watch?v=Tn6-PIqc4UM', duration: 28, order: 2 },
        ],
      }],
    },
    {
      title: 'Python for Data Science',
      description: 'Learn Python programming and data science with NumPy, Pandas, Matplotlib, and Scikit-learn.',
      instructor: instructor._id,
      category: categories[1]._id,
      price: 1499,
      isPaid: true,
      difficulty: 'beginner',
      tags: ['python', 'data science', 'machine learning'],
      status: 'published',
      totalEnrollments: 2100,
      averageRating: 4.7,
      totalRatings: 540,
      whatYouLearn: ['Python basics', 'Data manipulation with Pandas', 'Data visualization', 'ML basics'],
      requirements: ['No prior experience needed', 'Basic math knowledge'],
      sections: [{
        title: 'Python Fundamentals',
        order: 0,
        lessons: [
          { title: 'Python Setup & Basics', videoUrl: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc', duration: 18, isFree: true, order: 0 },
          { title: 'Data Structures', videoUrl: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc', duration: 24, order: 1 },
        ],
      }],
    },
    {
      title: 'UI/UX Design Masterclass',
      description: 'Learn design principles, Figma, user research, and create stunning interfaces.',
      instructor: instructor._id,
      category: categories[2]._id,
      price: 799,
      isPaid: true,
      difficulty: 'beginner',
      tags: ['design', 'figma', 'ui', 'ux'],
      status: 'published',
      totalEnrollments: 650,
      averageRating: 4.6,
      totalRatings: 180,
      whatYouLearn: ['Design principles', 'Figma mastery', 'User research', 'Prototyping'],
      requirements: ['No design experience needed'],
      sections: [{
        title: 'Design Fundamentals',
        order: 0,
        lessons: [
          { title: 'Introduction to UI/UX', videoUrl: 'https://www.youtube.com/watch?v=c9Wg6Cb_YlU', duration: 15, isFree: true, order: 0 },
          { title: 'Color Theory', videoUrl: 'https://www.youtube.com/watch?v=c9Wg6Cb_YlU', duration: 20, order: 1 },
        ],
      }],
    },
  ]);

  console.log('✅ Seed completed!');
  console.log('Demo accounts:');
  console.log('  Admin:      admin@demo.com / admin123');
  console.log('  Instructor: instructor@demo.com / instructor123');
  console.log('  Student:    student@demo.com / student123');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
