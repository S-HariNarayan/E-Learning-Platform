const Payment = require('../models/Payment');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const User = require('../models/User');

// Payment placeholder - integrate Razorpay/Stripe keys when ready
const initiatePayment = async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) return res.status(404).json({ message: 'Course not found' });

  const payment = await Payment.create({
    student: req.user._id,
    course: course._id,
    amount: course.price,
    status: 'pending',
  });

  // Placeholder order response (replace with actual Razorpay/Stripe order creation)
  res.json({
    orderId: `order_${payment._id}`,
    amount: course.price * 100,
    currency: 'INR',
    paymentId: payment._id,
    key: 'rzp_test_placeholder',
  });
};

const verifyPayment = async (req, res) => {
  const { paymentId, razorpayPaymentId, razorpayOrderId } = req.body;
  const payment = await Payment.findById(paymentId);
  if (!payment) return res.status(404).json({ message: 'Payment not found' });

  // Placeholder verification - add actual signature verification in production
  payment.status = 'completed';
  payment.paymentId = razorpayPaymentId || 'placeholder_payment_id';
  payment.orderId = razorpayOrderId || 'placeholder_order_id';
  await payment.save();

  res.json({ success: true, payment });
};

const getMyPayments = async (req, res) => {
  const payments = await Payment.find({ student: req.user._id })
    .populate('course', 'title thumbnail')
    .sort({ createdAt: -1 });
  res.json(payments);
};

// --- UPI PAYMENT FUNCTIONS ---

const initiateUpiPayment = async (req, res) => {
  const course = await Course.findById(req.params.courseId).populate('instructor', 'upiVpa');
  if (!course) return res.status(404).json({ message: 'Course not found' });

  // Determine receiver VPA
  const defaultVpa = '7010678030@paytm';
  const receiverVpa = course.instructor?.upiVpa || defaultVpa;

  const payment = await Payment.create({
    student: req.user._id,
    course: course._id,
    amount: course.price,
    paymentGateway: 'upi',
    receiverVpa: receiverVpa,
    status: 'pending',
  });

  res.json({
    paymentId: payment._id,
    amount: course.price,
    receiverVpa: receiverVpa,
    currency: 'INR'
  });
};

const submitUpiProof = async (req, res) => {
  const { utrNumber, upiApp } = req.body;
  const payment = await Payment.findById(req.params.paymentId);
  if (!payment) return res.status(404).json({ message: 'Payment not found' });
  if (payment.student.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized' });

  payment.status = 'pending_verification';
  payment.utrNumber = utrNumber;
  payment.upiApp = upiApp;
  if (req.file) {
    payment.screenshotUrl = req.file.path || `/uploads/${req.file.filename}`;
  }
  await payment.save();

  res.json({ success: true, payment });
};

const approveUpiPayment = async (req, res) => {
  const payment = await Payment.findById(req.params.paymentId).populate('course');
  if (!payment) return res.status(404).json({ message: 'Payment not found' });
  if (payment.status !== 'pending_verification') return res.status(400).json({ message: 'Payment is not pending verification' });

  // For instructor check
  if (req.user.role === 'instructor' && payment.course.instructor.toString() !== req.user._id.toString()) {
     return res.status(403).json({ message: 'Not authorized' });
  }

  payment.status = 'completed';
  await payment.save();

  // Create enrollment
  const existing = await Enrollment.findOne({ student: payment.student, course: payment.course._id });
  if (!existing) {
    await Enrollment.create({
      student: payment.student,
      course: payment.course._id,
      paymentId: payment._id.toString(),
      amountPaid: payment.amount,
    });
    // Update course enrollments count
    await Course.findByIdAndUpdate(payment.course._id, { $inc: { totalEnrollments: 1 } });
    await User.findByIdAndUpdate(payment.student, { $inc: { points: 10 } });
  }

  res.json({ success: true, payment });
};

const getPendingUpiPayments = async (req, res) => {
  let query = { status: 'pending_verification', paymentGateway: 'upi' };
  
  if (req.user.role === 'instructor') {
     // Get instructor's courses
     const instructorCourses = await Course.find({ instructor: req.user._id }).select('_id');
     const courseIds = instructorCourses.map(c => c._id);
     query.course = { $in: courseIds };
  }

  const payments = await Payment.find(query)
    .populate('student', 'name email avatar')
    .populate('course', 'title price')
    .sort({ updatedAt: -1 });

  res.json(payments);
};

module.exports = { initiatePayment, verifyPayment, getMyPayments, initiateUpiPayment, submitUpiProof, approveUpiPayment, getPendingUpiPayments };
