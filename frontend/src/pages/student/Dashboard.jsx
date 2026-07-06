import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FiBookOpen, FiAward, FiTrendingUp, FiStar } from 'react-icons/fi';
import { enrollmentAPI, certificateAPI, quizAPI, recommendationAPI } from '../../api/services';
import Spinner from '../../components/common/Spinner';
import ProgressBar from '../../components/common/ProgressBar';
import CourseCard from '../../components/course/CourseCard';

export default function StudentDashboard() {
  const { user } = useSelector((s) => s.auth);
  const [enrollments, setEnrollments] = useState([]);
  const [certs, setCerts] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      enrollmentAPI.getMyEnrollments(),
      certificateAPI.getMyCertificates(),
      quizAPI.getMyAttempts(),
      recommendationAPI.get(),
    ]).then(([e, c, a, r]) => {
      setEnrollments(e.data);
      setCerts(c.data);
      setAttempts(a.data.slice(0, 5));
      setRecommendations(r.data.slice(0, 4));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner fullScreen />;

  const inProgress = enrollments.filter(e => !e.isCompleted);
  const completed = enrollments.filter(e => e.isCompleted);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-gray-500 dark:text-gray-400">Continue your learning journey</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { icon: FiBookOpen, label: 'Enrolled', value: enrollments.length, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { icon: FiTrendingUp, label: 'In Progress', value: inProgress.length, color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-900/20' },
          { icon: FiAward, label: 'Completed', value: completed.length, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
          { icon: FiStar, label: 'Points', value: user?.points || 0, color: 'text-primary-600', bg: 'bg-primary-50 dark:bg-primary-900/20' },
        ].map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className="card p-4">
            <div className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center mb-3`}>
              <Icon className={`${color} text-xl`} />
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* In Progress */}
          {inProgress.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Continue Learning</h2>
              <div className="space-y-4">
                {inProgress.map(e => (
                  <div key={e._id} className="card p-4 flex gap-4">
                    <img src={e.course?.thumbnail || `https://picsum.photos/seed/${e.course?._id}/80/60`}
                      alt={e.course?.title} className="w-20 h-14 object-cover rounded-lg flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 dark:text-white truncate">{e.course?.title}</h3>
                      <p className="text-sm text-gray-500 mb-2">{e.course?.instructor?.name}</p>
                      <ProgressBar value={e.progress} />
                    </div>
                    <Link to={`/learn/${e.course?._id}`} className="btn-primary text-sm self-center flex-shrink-0">Resume</Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quiz History */}
          {attempts.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Recent Quiz Attempts</h2>
              <div className="card overflow-hidden">
                {attempts.map((a, i) => (
                  <div key={a._id} className={`flex items-center justify-between p-4 ${i !== attempts.length - 1 ? 'border-b border-gray-100 dark:border-gray-800' : ''}`}>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-sm">{a.quiz?.title}</p>
                      <p className="text-xs text-gray-500">{a.course?.title}</p>
                    </div>
                    <div className="text-right">
                      <span className={`badge ${a.passed ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
                        {a.percentage}% {a.passed ? '✓' : '✗'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Certificates */}
          <div className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 dark:text-white">Certificates</h3>
              <Link to="/certificates" className="text-xs text-primary-600">View all</Link>
            </div>
            {certs.length === 0 ? <p className="text-sm text-gray-500">No certificates yet</p> : (
              <div className="space-y-2">
                {certs.slice(0, 3).map(c => (
                  <div key={c._id} className="flex items-center gap-2 text-sm">
                    <FiAward className="text-yellow-400 flex-shrink-0" />
                    <span className="text-gray-700 dark:text-gray-300 truncate">{c.course?.title}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Badges */}
          {user?.badges?.length > 0 && (
            <div className="card p-4">
              <h3 className="font-bold text-gray-900 dark:text-white mb-3">Badges</h3>
              <div className="flex flex-wrap gap-2">
                {user.badges.map((b, i) => (
                  <span key={i} className="badge bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">{b.icon} {b.name}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Recommended for You</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendations.map(course => <CourseCard key={course._id} course={course} />)}
          </div>
        </div>
      )}
    </div>
  );
}
