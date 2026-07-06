import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiStar, FiUsers, FiClock, FiBookOpen, FiAward, FiChevronDown, FiChevronUp, FiPlay, FiLock } from 'react-icons/fi';
import { courseAPI, enrollmentAPI, reviewAPI } from '../api/services';
import Spinner from '../components/common/Spinner';
import StarRating from '../components/common/StarRating';
import toast from 'react-hot-toast';

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openSections, setOpenSections] = useState({});
  const [reviewForm, setReviewForm] = useState({ rating: 0, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    Promise.all([
      courseAPI.getOne(id),
      user ? enrollmentAPI.checkEnrollment(id) : Promise.resolve({ data: { enrolled: false } }),
      reviewAPI.getCourseReviews(id),
    ]).then(([c, e, r]) => {
      setCourse(c.data);
      setEnrollment(e.data);
      setReviews(r.data);
      setOpenSections({ 0: true });
    }).catch(() => toast.error('Failed to load course'))
      .finally(() => setLoading(false));
  }, [id, user]);

  const handleEnroll = async () => {
    if (!user) return navigate('/login');
    if (course.price > 0) return navigate(`/payment/${id}`);
    try {
      await enrollmentAPI.enroll(id, {});
      toast.success('Enrolled successfully!');
      setEnrollment({ enrolled: true });
    } catch (err) { toast.error(err.response?.data?.message || 'Enrollment failed'); }
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.rating) return toast.error('Please select a rating');
    setSubmittingReview(true);
    try {
      const res = await reviewAPI.addReview(id, reviewForm);
      setReviews(prev => [res.data, ...prev]);
      setReviewForm({ rating: 0, comment: '' });
      toast.success('Review submitted!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit review'); }
    finally { setSubmittingReview(false); }
  };

  if (loading) return <Spinner fullScreen />;
  if (!course) return <div className="text-center py-20 text-gray-500">Course not found</div>;

  const totalLessons = course.sections?.reduce((acc, s) => acc + s.lessons?.length, 0) || 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2">
          <p className="text-primary-600 dark:text-primary-400 font-medium mb-2">{course.category?.name}</p>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">{course.title}</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{course.description}</p>

          <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-gray-600 dark:text-gray-400">
            <span className="flex items-center gap-1"><FiStar className="text-yellow-400 fill-yellow-400" />{Number(course.averageRating).toFixed(1)} ({course.totalRatings} ratings)</span>
            <span className="flex items-center gap-1"><FiUsers size={14} />{course.totalEnrollments} students</span>
            <span className="flex items-center gap-1"><FiBookOpen size={14} />{totalLessons} lessons</span>
            <span className="capitalize badge bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">{course.difficulty}</span>
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            Instructor: <span className="font-medium text-gray-900 dark:text-white">{course.instructor?.name}</span>
          </p>

          {/* What You'll Learn */}
          {course.whatYouLearn?.length > 0 && (
            <div className="card p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">What you'll learn</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {course.whatYouLearn.map((item, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                    <span className="text-green-500 mt-0.5">✓</span>{item}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Curriculum */}
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Course Curriculum</h2>
            <div className="space-y-2">
              {course.sections?.map((section, si) => (
                <div key={section._id} className="card overflow-hidden">
                  <button onClick={() => setOpenSections(p => ({ ...p, [si]: !p[si] }))}
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <span className="font-semibold text-gray-900 dark:text-white">{section.title}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-500">{section.lessons?.length} lessons</span>
                      {openSections[si] ? <FiChevronUp /> : <FiChevronDown />}
                    </div>
                  </button>
                  {openSections[si] && (
                    <div className="border-t border-gray-100 dark:border-gray-800">
                      {section.lessons?.map((lesson) => (
                        <div key={lesson._id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                          {lesson.isFree || enrollment?.enrolled ? <FiPlay className="text-primary-600 flex-shrink-0" size={14} /> : <FiLock className="text-gray-400 flex-shrink-0" size={14} />}
                          <span className="text-sm text-gray-700 dark:text-gray-300 flex-1">{lesson.title}</span>
                          {lesson.duration > 0 && <span className="text-xs text-gray-400">{lesson.duration}m</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Student Reviews</h2>
            {enrollment?.enrolled && user?.role === 'student' && (
              <form onSubmit={handleReview} className="card p-4 mb-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Leave a Review</h3>
                <StarRating rating={reviewForm.rating} onRate={r => setReviewForm(f => ({ ...f, rating: r }))} />
                <textarea className="input mt-3" rows={3} placeholder="Share your experience..."
                  value={reviewForm.comment} onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))} />
                <button type="submit" disabled={submittingReview} className="btn-primary mt-3">
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}
            <div className="space-y-4">
              {reviews.map(review => (
                <div key={review._id} className="card p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-semibold text-sm">
                      {review.student?.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-sm">{review.student?.name}</p>
                      <StarRating rating={review.rating} size="sm" />
                    </div>
                  </div>
                  {review.comment && <p className="text-sm text-gray-600 dark:text-gray-400">{review.comment}</p>}
                </div>
              ))}
              {reviews.length === 0 && <p className="text-gray-500 dark:text-gray-400 text-sm">No reviews yet.</p>}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <img src={course.thumbnail || `https://picsum.photos/seed/${course._id}/400/225`}
              alt={course.title} className="w-full rounded-lg mb-4 object-cover h-44" />

            {/* Price + Badge */}
            <div className="flex items-center justify-between mb-4">
              <div className={`text-3xl font-bold ${course.price === 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                {course.price === 0 ? 'Free' : `₹${course.price}`}
              </div>
              {course.price === 0 ? (
                <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                  🔓 Free Access
                </span>
              ) : (
                <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-sm">
                  ⚡ Premium
                </span>
              )}
            </div>

            {enrollment?.enrolled ? (
              <Link to={`/learn/${id}`} className="btn-primary w-full py-3 text-center block">
                Continue Learning
              </Link>
            ) : (
              <button onClick={handleEnroll} className={`w-full py-3 rounded-xl font-semibold text-white transition-all ${
                course.price === 0
                  ? 'bg-emerald-500 hover:bg-emerald-600'
                  : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700'
              }`}>
                {course.price === 0 ? '🔓 Enroll for Free' : `⚡ Buy for ₹${course.price}`}
              </button>
            )}
            <div className="mt-4 space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-2"><FiBookOpen size={14} />{totalLessons} lessons</div>
              <div className="flex items-center gap-2"><FiAward size={14} />Certificate of completion</div>
              <div className="flex items-center gap-2"><FiClock size={14} />Full lifetime access</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
