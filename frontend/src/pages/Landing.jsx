import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { FiArrowRight, FiAward, FiBookOpen, FiUsers, FiStar, FiUnlock, FiZap } from 'react-icons/fi';
import { courseAPI } from '../api/services';
import CourseCard from '../components/course/CourseCard';

const stats = [
  { icon: FiUsers, label: 'Students', value: '50,000+' },
  { icon: FiBookOpen, label: 'Courses', value: '500+' },
  { icon: FiAward, label: 'Certificates', value: '20,000+' },
  { icon: FiStar, label: 'Avg Rating', value: '4.8' },
];

const categories = ['Web Development', 'Data Science', 'Design', 'Business', 'Marketing', 'Photography'];

export default function Landing() {
  const [freeCourses, setFreeCourses] = useState([]);
  const [paidCourses, setPaidCourses] = useState([]);

  useEffect(() => {
    courseAPI.getAll({ limit: 4, sort: 'popular', isPaid: 'false' }).then(r => setFreeCourses(r.data.courses)).catch(() => {});
    courseAPI.getAll({ limit: 4, sort: 'popular', isPaid: 'true' }).then(r => setPaidCourses(r.data.courses)).catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-600 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
            Learn Without <span className="text-yellow-300">Limits</span>
          </h1>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Access 500+ expert-led courses, earn certificates, and advance your career with SmartLearn.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/courses?tab=free" className="bg-emerald-400 text-white font-bold py-3 px-8 rounded-xl hover:bg-emerald-500 transition-colors flex items-center gap-2 justify-center">
              <FiUnlock /> Free Courses
            </Link>
            <Link to="/courses?tab=paid" className="bg-indigo-500 text-white font-bold py-3 px-8 rounded-xl hover:bg-indigo-600 transition-colors flex items-center gap-2 justify-center">
              <FiZap /> Premium Courses
            </Link>
            <Link to="/register" className="border-2 border-white text-white font-bold py-3 px-8 rounded-xl hover:bg-white/10 transition-colors">
              Start for Free
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(({ icon: Icon, label, value }) => (
            <div key={label} className="text-center">
              <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Icon className="text-primary-600 text-xl" />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
              <p className="text-gray-500 dark:text-gray-400 text-sm">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">Browse by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link key={cat} to={`/courses?search=${cat}`}
                className="card p-4 text-center hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-md transition-all cursor-pointer group">
                <p className="font-medium text-gray-700 dark:text-gray-300 group-hover:text-primary-600 dark:group-hover:text-primary-400 text-sm">{cat}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Free Courses Section */}
      {freeCourses.length > 0 && (
        <section className="py-16 px-4 bg-emerald-50 dark:bg-emerald-950/20">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 font-semibold text-sm mb-3">
                  <FiUnlock size={14} /> Free Courses
                </span>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Start Learning — No Cost</h2>
              </div>
              <Link to="/courses" className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1 whitespace-nowrap">
                View all <FiArrowRight />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {freeCourses.map(course => <CourseCard key={course._id} course={course} />)}
            </div>
          </div>
        </section>
      )}

      {/* Premium Courses Section */}
      {paidCourses.length > 0 && (
        <section className="py-16 px-4 bg-indigo-50 dark:bg-indigo-950/20">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 font-semibold text-sm mb-3">
                  <FiZap size={14} /> Premium Courses
                </span>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Go Deeper — Expert Content</h2>
              </div>
              <Link to="/courses" className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 font-medium flex items-center gap-1 whitespace-nowrap">
                View all <FiArrowRight />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {paidCourses.map(course => <CourseCard key={course._id} course={course} />)}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 px-4 bg-primary-600 text-white text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to Start Learning?</h2>
        <p className="text-primary-100 mb-8 text-lg">Join thousands of students already learning on SmartLearn.</p>
        <Link to="/register" className="bg-white text-primary-700 font-bold py-3 px-10 rounded-xl hover:bg-primary-50 transition-colors inline-flex items-center gap-2">
          Get Started Free <FiArrowRight />
        </Link>
      </section>
    </div>
  );
}

