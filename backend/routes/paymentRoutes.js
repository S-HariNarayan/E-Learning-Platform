const express = require('express');
const router = express.Router();
const { 
  initiatePayment, 
  verifyPayment, 
  getMyPayments,
  initiateUpiPayment,
  submitUpiProof,
  approveUpiPayment,
  getPendingUpiPayments
} = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.post('/initiate/:courseId', protect, authorize('student'), initiatePayment);
router.post('/verify', protect, verifyPayment);
router.get('/my', protect, getMyPayments);

// UPI Routes
router.post('/upi/initiate/:courseId', protect, authorize('student'), initiateUpiPayment);
router.post('/upi/submit-proof/:paymentId', protect, authorize('student'), upload.single('screenshot'), submitUpiProof);
router.put('/upi/approve/:paymentId', protect, authorize('admin', 'instructor'), approveUpiPayment);
router.get('/upi/pending', protect, authorize('admin', 'instructor'), getPendingUpiPayments);

module.exports = router;
