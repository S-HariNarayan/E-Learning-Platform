import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiBook, FiUsers, FiStar, FiCheckCircle } from 'react-icons/fi';
import { courseAPI, upiAPI } from '../../api/services';
import toast from 'react-hot-toast';

export default function InstructorDashboard() {
  const [courses, setCourses] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalCourses: 0, totalStudents: 0, avgRating: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseRes, pendingRes] = await Promise.all([
          courseAPI.getMyCourses(),
          upiAPI.getPending()
        ]);
        
        setCourses(courseRes.data);
        setPendingPayments(pendingRes.data);
        
        const totalStudents = courseRes.data.reduce((acc, c) => acc + (c.totalEnrollments || 0), 0);
        const avgRating = courseRes.data.length ? (courseRes.data.reduce((acc, c) => acc + (c.averageRating || 0), 0) / courseRes.data.length).toFixed(1) : 0;
        setStats({ totalCourses: courseRes.data.length, totalStudents, avgRating });
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleApprovePayment = async (paymentId) => {
    try {
      await upiAPI.approve(paymentId);
      toast.success('Payment approved! Student is now enrolled.');
      setPendingPayments(prev => prev.filter(p => p._id !== paymentId));
    } catch (err) {
      toast.error('Failed to approve payment');
    }
  };

  if (loading) return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Instructor Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your courses and track performance</p>
        </div>
        <Link to="/instructor/courses/create" className="btn-primary flex items-center gap-2">
          <FiPlus /> Create New Course
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <StatCard title="Total Courses" value={stats.totalCourses} icon={<FiBook />} color="blue" />
        <StatCard title="Total Students" value={stats.totalStudents} icon={<FiUsers />} color="green" />
        <StatCard title="Average Rating" value={stats.avgRating} icon={<FiStar />} color="yellow" />
      </div>

      {/* Pending Payments Section */}
      {pendingPayments.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-yellow-300 dark:border-yellow-700 overflow-hidden mb-8 shadow-sm">
          <div className="px-6 py-4 bg-yellow-50 dark:bg-yellow-900/20 border-b border-yellow-200 dark:border-yellow-800">
            <h2 className="text-lg font-semibold text-yellow-800 dark:text-yellow-400 flex items-center gap-2">
              <FiCheckCircle /> Pending UPI Verifications ({pendingPayments.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-sm uppercase font-medium">
                <tr>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Course</th>
                  <th className="px-6 py-4">App & UTR</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {pendingPayments.map(payment => (
                  <tr key={payment._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={payment.student?.avatar || 'https://via.placeholder.com/40'} alt="" className="w-8 h-8 rounded-full" />
                        <div>
                          <div className="font-medium text-gray-900 dark:text-white">{payment.student?.name}</div>
                          <div className="text-xs text-gray-500">{payment.student?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                      {payment.course?.title} <span className="text-primary-600 block text-sm">₹{payment.amount}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <span className="font-semibold uppercase text-gray-700 dark:text-gray-300">{payment.upiApp}</span>
                        <div className="font-mono bg-gray-100 dark:bg-gray-800 px-1 py-0.5 mt-1 rounded text-xs">{payment.utrNumber}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => handleApprovePayment(payment._id)}
                        className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors"
                      >
                        Approve & Enroll
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Courses List */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Your Courses</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-sm uppercase font-medium">
              <tr>
                <th className="px-6 py-4 font-semibold">Course</th>
                <th className="px-6 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 font-semibold">Enrollments</th>
                <th className="px-6 py-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {courses.map(course => (
                <tr key={course._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={course.thumbnail || 'https://via.placeholder.com/40'} alt="" className="w-10 h-10 rounded object-cover" />
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">{course.title}</div>
                        <div className="text-sm text-gray-500">{course.category?.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${
                      course.status === 'published' ? 'bg-green-100 text-green-700' : 
                      course.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {course.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                    {course.totalEnrollments || 0} students
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-3">
                      <Link to={`/instructor/courses/${course._id}/edit`} className="text-primary-600 hover:text-primary-700 font-medium text-sm">Edit</Link>
                      <Link to={`/instructor/courses/${course._id}/students`} className="text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white font-medium text-sm">Students</Link>
                    </div>
                  </td>
                </tr>
              ))}
              {courses.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center text-gray-500">
                    You haven't created any courses yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
    green: 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400',
    yellow: 'bg-yellow-50 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400',
  };
  return (
    <div className="card p-6 flex items-center gap-4">
      <div className={`p-3 rounded-lg ${colors[color]}`}>{icon}</div>
      <div>
        <div className="text-sm text-gray-500 dark:text-gray-400">{title}</div>
        <div className="text-2xl font-bold text-gray-900 dark:text-white">{value}</div>
      </div>
    </div>
  );
}
