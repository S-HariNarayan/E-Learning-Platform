require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('../models/Course');

const mediaMap = {
  'Web Development': {
    thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=600',
    videoUrl: 'https://www.youtube.com/watch?v=mU6anWqZJcc'
  },
  'Data Science': {
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=600',
    videoUrl: 'https://www.youtube.com/watch?v=X3paOmcrTjQ'
  },
  'Cyber Security': {
    thumbnail: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=600',
    videoUrl: 'https://www.youtube.com/watch?v=U_P23SqJaDc'
  },
  'Artificial Intelligence': {
    thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&q=80&w=600',
    videoUrl: 'https://www.youtube.com/watch?v=JMUxmLyrhSk'
  },
  'Digital Marketing': {
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=600',
    videoUrl: 'https://www.youtube.com/watch?v=bixR-KIJKYM'
  },
  'Cloud Computing': {
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&q=80&w=600',
    videoUrl: 'https://www.youtube.com/watch?v=RWgW-CgdIk0'
  },
  'UI/UX Design': {
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&q=80&w=600',
    videoUrl: 'https://www.youtube.com/watch?v=c9Wg6Cb_YlU'
  },
  'Complete JavaScript Bootcamp 2024': {
    thumbnail: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?auto=format&fit=crop&q=80&w=600',
    videoUrl: 'https://www.youtube.com/watch?v=hdI2bqOjy3c'
  },
  'React.js - The Complete Guide': {
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&q=80&w=600',
    videoUrl: 'https://www.youtube.com/watch?v=w7ejDZ8SWv8'
  },
  'Python for Data Science': {
    thumbnail: 'https://images.unsplash.com/photo-1526379095098-d400fd0bfce8?auto=format&fit=crop&q=80&w=600',
    videoUrl: 'https://www.youtube.com/watch?v=edvAzhfR0c0'
  }
};

const updateMedia = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const courses = await Course.find({});

  for (const course of courses) {
    const media = mediaMap[course.title];
    if (media) {
      course.thumbnail = media.thumbnail;
      // Update all lessons with the same related video for demo purposes
      course.sections.forEach(section => {
        section.lessons.forEach(lesson => {
          lesson.videoUrl = media.videoUrl;
        });
      });
      await course.save();
      console.log(`Updated ${course.title}`);
    }
  }

  console.log('Finished updating course media.');
  process.exit(0);
};

updateMedia().catch(console.error);
