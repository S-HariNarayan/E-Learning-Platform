const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String }],
  correctAnswer: { type: Number, required: true },
  explanation: { type: String, default: '' },
  points: { type: Number, default: 1 },
});

const quizSchema = new mongoose.Schema({
  title: { type: String, required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  section: { type: mongoose.Schema.Types.ObjectId },
  questions: [questionSchema],
  passingScore: { type: Number, default: 60 },
  timeLimit: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Quiz', quizSchema);
