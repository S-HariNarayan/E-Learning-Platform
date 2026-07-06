const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const QuizAttempt = require('../models/QuizAttempt');
const Certificate = require('../models/Certificate');
const User = require('../models/User');

const createQuiz = async (req, res) => {
  const quiz = await Quiz.create({ ...req.body, course: req.params.courseId });
  res.status(201).json(quiz);
};

const getCourseQuizzes = async (req, res) => {
  const quizzes = await Quiz.find({ course: req.params.courseId });
  res.json(quizzes);
};

const getQuiz = async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
  const safeQuiz = quiz.toObject();
  // If it's a static quiz (not pool-based), hide answers
  if (safeQuiz.questions) {
    safeQuiz.questions = safeQuiz.questions.map(q => ({ ...q, correctAnswer: undefined }));
  }
  res.json(safeQuiz);
};

const startAssessment = async (req, res) => {
  const { id } = req.params; // quizId
  const quiz = await Quiz.findById(id);
  if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

  // Pull pool of questions for this course
  const pool = await Question.find({ course: quiz.course });
  if (pool.length < 10) return res.status(400).json({ message: 'Not enough questions in pool' });

  // Randomly sample 10
  const sampled = pool.sort(() => 0.5 - Math.random()).slice(0, 10);

  // Shuffle options for each question
  const shuffledQuestions = sampled.map(q => {
    const options = [...q.options];
    const correctVal = options[q.correctAnswer];
    // Fisher-Yates shuffle
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return {
      text: q.text,
      options,
      correctAnswer: options.indexOf(correctVal),
      originalId: q._id
    };
  });

  // Create an attempt record to store the session
  const attempt = await QuizAttempt.create({
    student: req.user._id,
    quiz: quiz._id,
    course: quiz.course,
    questions: shuffledQuestions,
    status: 'started'
  });

  // Return questions without correct answers
  const safeQuestions = shuffledQuestions.map(q => ({
    text: q.text,
    options: q.options
  }));

  res.json({ attemptId: attempt._id, questions: safeQuestions, title: quiz.title });
};

const submitQuiz = async (req, res) => {
  const { id } = req.params; // attemptId
  const attempt = await QuizAttempt.findById(id).populate('quiz');
  if (!attempt) return res.status(404).json({ message: 'Attempt not found' });
  if (attempt.status === 'completed') return res.status(400).json({ message: 'Quiz already submitted' });

  const { answers, timeTaken } = req.body;
  let score = 0;
  const totalPoints = attempt.questions.length;

  const gradedAnswers = attempt.questions.map((q, i) => {
    const selected = answers[i]?.selectedAnswer;
    const isCorrect = selected === q.correctAnswer;
    if (isCorrect) score += 1;
    return { questionIndex: i, selectedAnswer: selected, isCorrect };
  });

  const percentage = totalPoints > 0 ? Math.round((score / totalPoints) * 100) : 0;
  const passed = percentage >= attempt.quiz.passingScore;

  attempt.answers = gradedAnswers;
  attempt.score = score;
  attempt.totalPoints = totalPoints;
  attempt.percentage = percentage;
  attempt.passed = passed;
  attempt.status = 'completed';
  attempt.timeTaken = timeTaken || 0;
  await attempt.save();

  let certId = null;
  if (passed) {
    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 20 } });
    
    // Check if certificate already exists
    let cert = await Certificate.findOne({ student: req.user._id, course: attempt.course });
    if (!cert) {
      cert = await Certificate.create({
        student: req.user._id,
        course: attempt.course
      });
    }
    certId = cert._id;
  }

  res.json({ 
    passed, 
    percentage, 
    score, 
    certificateId: certId,
    message: passed ? 'Congratulations! You passed.' : 'Try Again. You need 50% to pass.',
    correctAnswers: attempt.questions.map(q => q.correctAnswer) 
  });
};

const getMyAttempts = async (req, res) => {
  const attempts = await QuizAttempt.find({ student: req.user._id, status: 'completed' })
    .populate('quiz', 'title')
    .populate('course', 'title')
    .sort({ createdAt: -1 });
  res.json(attempts);
};

module.exports = { createQuiz, getCourseQuizzes, getQuiz, startAssessment, submitQuiz, getMyAttempts };
