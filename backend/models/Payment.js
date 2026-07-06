const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  paymentGateway: { type: String, enum: ['razorpay', 'stripe', 'free', 'upi'], default: 'razorpay' },
  paymentId: { type: String, default: '' },
  orderId: { type: String, default: '' },
  upiApp: { type: String, default: '' },
  utrNumber: { type: String, default: '' },
  screenshotUrl: { type: String, default: '' },
  receiverVpa: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'completed', 'failed', 'refunded', 'pending_verification'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
