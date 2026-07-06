require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('../models/Course');
const Question = require('../models/Question'); // Just in case, but we aren't changing questions.

const exactCourseData = {
  "Web Development": [
    { title: "HTML5 and CSS3 Crash Course", videoUrl: "https://www.youtube.com/watch?v=mU6anWqZJcc" },
    { title: "JavaScript Tutorial for Beginners", videoUrl: "https://www.youtube.com/watch?v=W6NZfCO5SIk" },
    { title: "React.js Crash Course", videoUrl: "https://www.youtube.com/watch?v=w7ejDZ8SWv8" }
  ],
  "Data Science": [
    { title: "Data Science In 5 Minutes", videoUrl: "https://www.youtube.com/watch?v=X3paOmcrTjQ" },
    { title: "Python Pandas Tutorial", videoUrl: "https://www.youtube.com/watch?v=ZyhVh-qRZPA" },
    { title: "Exploratory Data Analysis (EDA)", videoUrl: "https://www.youtube.com/watch?v=-o3AxdVcUtQ" }
  ],
  "Cyber Security": [
    { title: "What Is Cyber Security", videoUrl: "https://www.youtube.com/watch?v=inWWhr5tnEA" },
    { title: "Cyber Security Full Course", videoUrl: "https://www.youtube.com/watch?v=U_P23SqJaDc" },
    { title: "Identifying Phishing & Social Engineering", videoUrl: "https://www.youtube.com/watch?v=lc7scxvKQOo" }
  ],
  "Artificial Intelligence": [
    { title: "What Is Artificial Intelligence?", videoUrl: "https://www.youtube.com/watch?v=ad79nYk2keg" },
    { title: "Neural Networks Explained in 5 minutes", videoUrl: "https://www.youtube.com/watch?v=bfmFfD2RIcg" },
    { title: "Natural Language Processing In 5 Minutes", videoUrl: "https://www.youtube.com/watch?v=CMrHM8a3hqw" }
  ],
  "Digital Marketing": [
    { title: "Digital Marketing Course Part 1", videoUrl: "https://www.youtube.com/watch?v=bixR-KIJKYM" }
  ],
  "Cloud Computing": [
    { title: "What Is Cloud Computing?", videoUrl: "https://www.youtube.com/watch?v=RWgW-CgdIk0" },
    { title: "AWS In 10 Minutes", videoUrl: "https://www.youtube.com/watch?v=k1RI5locZE4" },
    { title: "AWS Core Services & S3", videoUrl: "https://www.youtube.com/watch?v=3hLmDS179YE" }
  ],
  "UI/UX Design": [
    { title: "UI / UX Design Tutorial in Figma", videoUrl: "https://www.youtube.com/watch?v=c9Wg6Cb_YlU" },
    { title: "Figma UI Design Tutorial", videoUrl: "https://www.youtube.com/watch?v=HZuk6Wkx_Eg" }
  ],
  "Complete JavaScript Bootcamp 2024": [
    { title: "JavaScript Full Course for free", videoUrl: "https://www.youtube.com/watch?v=8dWL3wF_OMw" }
  ],
  "React.js - The Complete Guide": [
    { title: "React Full Course for free", videoUrl: "https://www.youtube.com/watch?v=CgkZ7MvWUAA" }
  ],
  "Python for Data Science": [
    { title: "Python for Beginners - Full Course", videoUrl: "https://www.youtube.com/watch?v=eWRfhZUzrAc" }
  ]
};

const mapPerfectVideos = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const courses = await Course.find({});

  for (const course of courses) {
    const newLessonsData = exactCourseData[course.title];
    if (newLessonsData) {
      // Rebuild the sections
      // We will keep 1 section and put all these matched lessons in it.
      // This guarantees no old IDs or broken references exist.
      const newSection = {
        title: "Course Content",
        order: 0,
        lessons: newLessonsData.map((data, idx) => ({
          title: data.title,
          videoUrl: data.videoUrl,
          duration: 15, // Mock
          isFree: true,
          order: idx
        }))
      };

      course.sections = [newSection];
      await course.save();
      console.log(`Perfectly mapped videos for: ${course.title}`);
    }
  }

  console.log('Finished mapping perfect videos.');
  process.exit(0);
};

mapPerfectVideos().catch(console.error);
