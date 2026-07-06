require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('../models/Course');
mongoose.connect(process.env.MONGO_URI).then(async () => {
  const result = await Course.updateOne(
    { title: 'Python for Data Science' },
    { $set: { thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bfce8?auto=format&fit=crop&q=80&w=600' } }
  );
  // Wait, let me find a better Python/Data image.
  const newThumb = 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&q=80&w=600'; // Code screen
  const result2 = await Course.updateOne(
    { title: 'Python for Data Science' },
    { $set: { thumbnail: newThumb } }
  );
  console.log('Updated Python course thumbnail.');
  process.exit(0);
});
