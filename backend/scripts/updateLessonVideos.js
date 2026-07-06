require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('../models/Course');

const videoMap = {
  "Introduction to HTML5 & CSS3": "https://www.youtube.com/watch?v=mU6anWqZJcc",
  "JavaScript Fundamentals & ES6+": "https://www.youtube.com/watch?v=W6NZfCO5SIk",
  "Building React Applications": "https://www.youtube.com/watch?v=w7ejDZ8SWv8",
  "Data Manipulation with Pandas": "https://www.youtube.com/watch?v=vmEHCJofslg",
  "Exploratory Data Analysis (EDA)": "https://www.youtube.com/watch?v=-o3AxdVcUtQ",
  "Introduction to Machine Learning Models": "https://www.youtube.com/watch?v=KNAWp2cw6E4",
  "The CIA Triad & Security Principles": "https://www.youtube.com/watch?v=U_P23SqJaDc",
  "Network Security & Firewalls": "https://www.youtube.com/watch?v=vQjbBbaE0iA",
  "Identifying Phishing & Social Engineering": "https://www.youtube.com/watch?v=vV1pI4B9iEY",
  "Foundations of Neural Networks": "https://www.youtube.com/watch?v=aircAruvnKk",
  "Natural Language Processing (NLP)": "https://www.youtube.com/watch?v=CMrHM8a3hqw",
  "Reinforcement Learning & AI Agents": "https://www.youtube.com/watch?v=JgvyzIkgxF0",
  "Search Engine Optimization (SEO) Basics": "https://www.youtube.com/watch?v=DvwS7cV9NbQ",
  "Social Media & Content Strategy": "https://www.youtube.com/watch?v=LqUvNihR4Gg",
  "Google Ads & PPC Campaigns": "https://www.youtube.com/watch?v=17XpEIFqO50",
  "Introduction to Cloud Service Models": "https://www.youtube.com/watch?v=RWgW-CgdIk0",
  "AWS Core Services & S3": "https://www.youtube.com/watch?v=3XFODcqOIVU",
  "Azure Deployment & Cloud Security": "https://www.youtube.com/watch?v=tKEkP27I63Y",
  "Design Principles & Color Theory": "https://www.youtube.com/watch?v=_2LlRvsq0yY",
  "Wireframing & Prototyping in Figma": "https://www.youtube.com/watch?v=c9Wg6Cb_YlU",
  "Usability Testing & User Research": "https://www.youtube.com/watch?v=7u7aJ2D6-bE",
  "Introduction to JavaScript": "https://www.youtube.com/watch?v=hdI2bqOjy3c",
  "What is React?": "https://www.youtube.com/watch?v=Tn6-PIqc4UM",
  "Python Setup & Basics": "https://www.youtube.com/watch?v=_uQrJ0TkZlc"
};

const updateLessonVideos = async () => {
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
      console.log(`Updated videos for: ${course.title}`);
    }
  }

  console.log('Finished updating lesson videos.');
  process.exit(0);
};

updateLessonVideos().catch(console.error);
