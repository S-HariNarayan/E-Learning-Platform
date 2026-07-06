import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiClock } from 'react-icons/fi';
import { courseAPI, upiAPI } from '../api/services';
import Spinner from '../components/common/Spinner';
import UPIGateway from '../components/Payment/UPIGateway';
import toast from 'react-hot-toast';

export default function PaymentPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentData, setPaymentData] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState('initial');

  useEffect(() => {
    courseAPI.getOne(courseId).then(r => setCourse(r.data)).catch(() => navigate('/courses'))
      .finally(() => setLoading(false));
  }, [courseId, navigate]);

  const handleInitiateUPI = async () => {
    try {
      const res = await upiAPI.initiate(courseId);
      setPaymentData(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to initiate payment');
    }
  };

  useEffect(() => {
    if (course && course.price > 0 && !paymentData) {
      handleInitiateUPI();
    }
  }, [course, paymentData]);

  const handleProofSubmitted = async (formData) => {
    try {
      await upiAPI.submitProof(paymentData.paymentId, formData);
      toast.success('Payment proof submitted successfully! Waiting for verification.');
      setPaymentStatus('pending_verification');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit proof');
    }
  };

  if (loading) return <Spinner fullScreen />;
  if (!course) return null;

  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Complete Purchase</h1>
      <div className="card p-6 mb-6">
        <div className="flex gap-4">
          <img src={course.thumbnail || `https://picsum.photos/seed/${course._id}/120/80`} alt={course.title} className="w-24 h-16 object-cover rounded-lg flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">{course.title}</h3>
            <p className="text-sm text-gray-500">{course.instructor?.name}</p>
          </div>
        </div>
        <div className="border-t border-gray-200 dark:border-gray-800 mt-4 pt-4">
          <div className="flex justify-between font-bold text-lg">
            <span className="text-gray-900 dark:text-white">Total</span>
            <span className="text-primary-600">₹{course.price}</span>
          </div>
        </div>
      </div>

      {paymentStatus === 'pending_verification' ? (
        <div className="card p-8 text-center bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-800/50 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiClock className="text-3xl text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Verification Pending</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Your payment proof has been submitted. The instructor or admin will verify it shortly. You will get access to the course once verified.
          </p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary">
            Go to Dashboard
          </button>
        </div>
      ) : (
        paymentData && (
          <UPIGateway 
            amount={paymentData.amount} 
            receiverVpa={paymentData.receiverVpa} 
            onProofSubmitted={handleProofSubmitted} 
          />
        )
      )}
    </div>
  );
}
