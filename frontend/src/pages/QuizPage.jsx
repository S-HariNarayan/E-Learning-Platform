import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiClock, FiCheckCircle, FiXCircle, FiAward, FiRotateCcw, FiDownload } from 'react-icons/fi';
import { quizAPI, certificateAPI } from '../api/services';
import Spinner from '../components/common/Spinner';
import toast from 'react-hot-toast';

export default function QuizPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quizData, setQuizData] = useState(null); // Contains attemptId and questions
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [startTime] = useState(Date.now());

  useEffect(() => {
    // Start assessment (Randomized 10 questions)
    quizAPI.startAssessment(quizId).then(r => {
      setQuizData(r.data);
      // Time limit for assessment - 15 minutes by default if not specified
      setTimeLeft(15 * 60);
    }).catch((err) => { 
      toast.error(err.response?.data?.message || 'Failed to start assessment'); 
      navigate(-1); 
    })
      .finally(() => setLoading(false));
  }, [quizId, navigate]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft(t => {
      if (t <= 1) { clearInterval(timer); handleSubmit(); return 0; }
      return t - 1;
    }), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleSubmit = async () => {
    if (submitting || !quizData) return;
    setSubmitting(true);
    const answersArray = quizData.questions.map((_, i) => ({ 
      selectedAnswer: answers[i] !== undefined ? answers[i] : -1 
    }));
    
    try {
      const res = await quizAPI.submitAssessmentAttempt(quizData.attemptId, { 
        answers: answersArray, 
        timeTaken: Math.round((Date.now() - startTime) / 1000) 
      });
      setResult(res.data);
      if (res.data.passed) {
        toast.success('Congratulations! You passed the assessment.');
      } else {
        toast.error('You did not pass. Try again to get your certificate.');
      }
    } catch (err) { 
      toast.error(err.response?.data?.message || 'Submission failed'); 
    } finally { 
      setSubmitting(false); 
    }
  };

  const handleDownload = async () => {
    if (!result?.certificateId) return;
    try {
      toast.loading('Generating PDF...', { id: 'download-cert' });
      const res = await certificateAPI.download(result.certificateId);
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `Certificate-${quizData.title?.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Certificate downloaded!', { id: 'download-cert' });
    } catch { 
      toast.error('Download failed', { id: 'download-cert' }); 
    }
  };

  if (loading) return <Spinner fullScreen />;
  if (!quizData) return null;

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  if (result) return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="card p-8 text-center glass-morphism animate-fade-in">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${result.passed ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
          {result.passed ? <FiCheckCircle className="text-green-500 text-4xl" /> : <FiXCircle className="text-red-500 text-4xl" />}
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          {result.passed ? 'Assessment Passed!' : 'Assessment Failed'}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mb-6 text-lg">
          {result.passed 
            ? 'Your certificate has been generated and added to your profile.' 
            : 'Don\'t give up! You need at least 50% to pass and earn your certificate.'}
        </p>
        
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="card p-6 bg-white/50 dark:bg-gray-800/50">
            <p className="text-4xl font-black text-primary-600">{result.percentage}%</p>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mt-1">Final Score</p>
          </div>
          <div className="card p-6 bg-white/50 dark:bg-gray-800/50">
            <p className="text-4xl font-black text-gray-900 dark:text-white">{result.score}/10</p>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mt-1">Correct Answers</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {result.passed ? (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button onClick={handleDownload} className="btn-primary flex items-center gap-2 px-8 py-3 bg-green-600 hover:bg-green-700">
                <FiDownload /> Download PDF
              </button>
              <button onClick={() => navigate('/profile')} className="btn-secondary flex items-center gap-2 px-8 py-3">
                <FiAward /> View in Profile
              </button>
            </div>
          ) : (
            <button onClick={() => window.location.reload()} className="btn-primary flex items-center gap-2 px-8 py-3 bg-red-600 hover:bg-red-700">
              <FiRotateCcw /> Try Again
            </button>
          )}
          <button onClick={() => navigate(-1)} className="btn-secondary px-8 py-3">
            Back to Course
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8 sticky top-0 bg-gray-50 dark:bg-gray-900 py-4 z-10">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{quizData.title}</h1>
          <p className="text-sm text-gray-500">Answer 10 random questions from the pool</p>
        </div>
        {timeLeft !== null && (
          <div className={`flex items-center gap-2 font-mono font-bold text-xl px-4 py-2 rounded-full border-2 ${timeLeft < 60 ? 'border-red-500 text-red-500 animate-pulse' : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'}`}>
            <FiClock /> {formatTime(timeLeft)}
          </div>
        )}
      </div>

      <div className="space-y-8">
        {quizData.questions.map((q, i) => (
          <div key={i} className="card p-8 hover:shadow-lg transition-shadow border-l-4 border-l-primary-500">
            <p className="text-lg font-bold text-gray-900 dark:text-white mb-6">
              <span className="text-primary-600 mr-2">Question {i + 1}</span>
              {q.text}
            </p>
            <div className="grid gap-3">
              {q.options.map((opt, oi) => (
                <label key={oi} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${answers[i] === oi ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20 shadow-sm' : 'border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}>
                  <input 
                    type="radio" 
                    name={`q${i}`} 
                    value={oi} 
                    checked={answers[i] === oi}
                    onChange={() => setAnswers(a => ({ ...a, [i]: oi }))} 
                    className="w-5 h-5 text-primary-600 border-gray-300 focus:ring-primary-500" 
                  />
                  <span className="text-gray-700 dark:text-gray-200 font-medium">{opt}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 mb-20 p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl flex items-center justify-between border border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-bold text-lg">
            {Object.keys(answers).length}/10
          </div>
          <div>
            <p className="font-bold text-gray-900 dark:text-white">Progress</p>
            <p className="text-xs text-gray-500 uppercase tracking-tighter">Questions Answered</p>
          </div>
        </div>
        <button 
          onClick={handleSubmit} 
          disabled={submitting || Object.keys(answers).length < 10} 
          className={`btn-primary px-10 py-4 text-lg font-bold rounded-xl shadow-lg transform transition-transform active:scale-95 ${Object.keys(answers).length < 10 ? 'opacity-50 cursor-not-allowed grayscale' : ''}`}
        >
          {submitting ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Grading...
            </div>
          ) : 'Complete Assessment'}
        </button>
      </div>
    </div>
  );
}
