const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  answers: [{ questionIndex: Number, selectedAnswer: Number, isCorrect: Boolean }],
  questions: [{ 
    text: String,
    options: [String],
    correctAnswer: Number, // Stored here for grading, hidden from client
    originalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' }
  }],
  score: { type: Number, default: 0 },
  totalPoints: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },
  passed: { type: Boolean, default: false },
  status: { type: String, enum: ['started', 'completed'], default: 'started' },
  timeTaken: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
