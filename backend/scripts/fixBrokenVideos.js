require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('../models/Course');

const videoMap = {
  "Introduction to Machine Learning Models": "https://www.youtube.com/watch?v=aircAruvnKk", // Neural Networks (works)
  "Network Security & Firewalls": "https://www.youtube.com/watch?v=inWWhr5tnEA", // Works
  "Identifying Phishing & Social Engineering": "https://www.youtube.com/watch?v=lc7scxvKQOo", // Works
  "Search Engine Optimization (SEO) Basics": "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  "Social Media & Content Strategy": "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
  "Google Ads & PPC Campaigns": "http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "AWS Core Services & S3": "https://www.youtube.com/watch?v=3hLmDS179YE", // Works
  "Azure Deployment & Cloud Security": "https://www.youtube.com/watch?v=RWgW-CgdIk0", // Works
  "Design Principles & Color Theory": "https://www.youtube.com/watch?v=c9Wg6Cb_YlU", // Works
  "Usability Testing & User Research": "https://www.youtube.com/watch?v=c9Wg6Cb_YlU" // Works
};

const fixBrokenVideos = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const courses = await Course.find({});

  for (const course of courses) {
    let modified = false;
    course.sections.forEach(section => {
      section.lessons.forEach(lesson => {
        const url = videoMap[lesson.title];
        if (url) {
          lesson.videoUrl = url;
          modified = true;
        }
      });
    });
    
    if (modified) {
      await course.save();
      console.log(`Fixed broken videos for: ${course.title}`);
    }
  }

  console.log('Finished fixing broken lesson videos.');
  process.exit(0);
};

fixBrokenVideos().catch(console.error);
