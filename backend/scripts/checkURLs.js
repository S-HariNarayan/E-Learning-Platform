require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('../models/Course');
mongoose.connect(process.env.MONGO_URI).then(async () => {
  const courses = await Course.find({ title: { $in: ['Python for Data Science', 'Data Science'] } });
  courses.forEach(c => {
    console.log('Course:', c.title);
    c.sections.forEach(s => {
      s.lessons.forEach(l => {
        console.log(' - Lesson:', l.title, 'URL:', l.videoUrl);
      });
    });
  });
  process.exit(0);
});
