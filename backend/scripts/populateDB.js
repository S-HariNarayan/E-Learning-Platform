require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('../models/Category');
const Course = require('../models/Course');
const Question = require('../models/Question');
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const courseData = require('./courseData');

const populate = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Get an instructor to assign courses to
    const instructor = await User.findOne({ role: 'instructor' });
    if (!instructor) {
      console.error('No instructor found. Please run seed.js first.');
      process.exit(1);
    }

    for (const data of courseData) {
      // Find or create category
      let category = await Category.findOne({ name: data.category });
      if (!category) {
        category = await Category.create({ name: data.category, description: `${data.category} courses` });
      }

      // Create course
      const course = await Course.create({
        title: data.topic,
        description: data.description,
        instructor: instructor._id,
        category: category._id,
        price: data.price,
        isPaid: data.isPaid,
        difficulty: data.difficulty,
        status: 'published',
        sections: [{
          title: 'Main Content',
          order: 0,
          lessons: data.lessons.map((l, i) => ({
            title: l,
            videoUrl: 'https://www.youtube.com/watch?v=W6NZfCO5SIk',
            duration: 15,
            isFree: i === 0 && data.isPaid, // First lesson free if paid
            order: i
          }))
        }]
      });

      console.log(`Created course: ${course.title}`);

      // Create a Final Assessment Quiz
      const quiz = await Quiz.create({
        title: `${data.topic} - Final Assessment`,
        course: course._id,
        passingScore: 50
      });

      // Create questions
      const questions = data.questions.map(q => ({
        ...q,
        course: course._id,
        difficulty: data.difficulty
      }));
      await Question.insertMany(questions);
      console.log(`  Added ${questions.length} questions.`);
    }

    console.log('✅ Population completed!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

populate();
