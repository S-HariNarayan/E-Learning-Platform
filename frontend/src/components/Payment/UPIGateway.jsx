import { useState } from 'react';
import { FiUploadCloud, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function UPIGateway({ amount, receiverVpa, onProofSubmitted }) {
  const [activeApp, setActiveApp] = useState(null);
  const [utrNumber, setUtrNumber] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const generateUPILink = (app) => {
    // Generate a standard UPI URI
    const uri = `upi://pay?pa=${receiverVpa}&pn=SmartLearn%20Platform&am=${amount}&cu=INR`;
    
    // Prefix based on the selected app
    if (app === 'gpay') return `googlepay://${uri}`; 
    if (app === 'phonepe') return `phonepe://${uri}`;
    if (app === 'paytm') return `paytmmp://${uri}`;
    return uri;
  };

  const handleAppClick = (app) => {
    setActiveApp(app);
    const link = generateUPILink(app);
    
    // Check if on mobile (basic check)
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) {
      window.location.href = link;
    } else {
      toast('UPI deep links work best on mobile. Scan QR or copy VPA on desktop.', { icon: 'ℹ️' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!utrNumber) return toast.error('Please enter the UTR / Transaction ID');
    
    setSubmitting(true);
    
    // Create FormData for the request
    const formData = new FormData();
    formData.append('utrNumber', utrNumber);
    formData.append('upiApp', activeApp || 'other');
    if (screenshot) {
      formData.append('screenshot', screenshot);
    }

    try {
      await onProofSubmitted(formData);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Pay via UPI</h3>
      
      <div className="mb-6">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">1. Select your preferred UPI app to pay <span className="font-bold text-gray-900 dark:text-white">₹{amount}</span> to <span className="font-mono bg-gray-100 dark:bg-gray-700 px-1 rounded">{receiverVpa}</span></p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button 
            type="button"
            onClick={() => handleAppClick('gpay')}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 transition-all ${activeApp === 'gpay' ? 'border-[#4285F4] bg-[#4285F4]/10 text-[#4285F4]' : 'border-gray-200 dark:border-gray-700 hover:border-[#4285F4] text-gray-700 dark:text-gray-300'}`}
          >
            <span className="font-bold">GPay</span>
          </button>
          <button 
            type="button"
            onClick={() => handleAppClick('phonepe')}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 transition-all ${activeApp === 'phonepe' ? 'border-[#5f259f] bg-[#5f259f]/10 text-[#5f259f]' : 'border-gray-200 dark:border-gray-700 hover:border-[#5f259f] text-gray-700 dark:text-gray-300'}`}
          >
            <span className="font-bold">PhonePe</span>
          </button>
          <button 
            type="button"
            onClick={() => handleAppClick('paytm')}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border-2 transition-all ${activeApp === 'paytm' ? 'border-[#00BAF2] bg-[#00BAF2]/10 text-[#00BAF2]' : 'border-gray-200 dark:border-gray-700 hover:border-[#00BAF2] text-gray-700 dark:text-gray-300'}`}
          >
            <span className="font-bold">Paytm</span>
          </button>
        </div>
      </div>

      <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">2. Submit your payment proof</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              UTR / Transaction ID *
            </label>
            <input
              type="text"
              required
              className="input w-full"
              placeholder="e.g. 123456789012"
              value={utrNumber}
              onChange={(e) => setUtrNumber(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Payment Screenshot (Optional)
            </label>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-4 text-center">
              <input
                type="file"
                id="screenshot"
                accept="image/*"
                className="hidden"
                onChange={(e) => setScreenshot(e.target.files[0])}
              />
              <label htmlFor="screenshot" className="cursor-pointer flex flex-col items-center justify-center">
                <FiUploadCloud className="text-gray-400 text-2xl mb-2" />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {screenshot ? screenshot.name : 'Click to upload screenshot'}
                </span>
              </label>
            </div>
          </div>
          <button 
            type="submit" 
            disabled={submitting}
            className="w-full bg-primary-600 text-white font-semibold py-3 rounded-xl hover:bg-primary-700 transition-colors flex justify-center items-center gap-2"
          >
            {submitting ? 'Submitting...' : <><FiCheckCircle /> Confirm Payment</>}
          </button>
        </form>
      </div>
    </div>
  );
}
