import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiBookOpen, FiTrendingUp, FiDollarSign, FiCheck, FiX } from 'react-icons/fi';
import { adminAPI } from '../../api/services';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminAPI.getStats(), adminAPI.getPendingCourses()])
      .then(([s, p]) => { setStats(s.data); setPending(p.data); })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleApprove = async (id) => {
    try {
      await adminAPI.approveCourse(id);
      setPending(p => p.filter(c => c._id !== id));
      toast.success('Course approved!');
    } catch { toast.error('Failed'); }
  };

  const handleReject = async (id) => {
    try {
      await adminAPI.rejectCourse(id);
      setPending(p => p.filter(c => c._id !== id));
      toast.success('Course rejected');
    } catch { toast.error('Failed'); }
  };

  if (loading) return <Spinner fullScreen />;

  const statCards = [
    { icon: FiUsers, label: 'Total Users', value: stats?.totalUsers || 0, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20', link: '/admin/users' },
    { icon: FiBookOpen, label: 'Total Courses', value: stats?.totalCourses || 0, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20', link: '/admin/courses' },
    { icon: FiTrendingUp, label: 'Enrollments', value: stats?.totalEnrollments || 0, color: 'text-yellow-600', bg: 'bg-yellow-50 dark:bg-yellow-900/20', link: null },
    { icon: FiDollarSign, label: 'Revenue (₹)', value: stats?.totalRevenue || 0, color: 'text-primary-600', bg: 'bg-primary-50 dark:bg-primary-900/20', link: null },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Admin Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ icon: Icon, label, value, color, bg, link }) => (
          <div key={label} className="card p-6">
            <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center mb-4`}>
              <Icon className={`${color} text-2xl`} />
            </div>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{value.toLocaleString()}</p>
            <p className="text-gray-500 dark:text-gray-400 text-sm">{label}</p>
            {link && <Link to={link} className="text-xs text-primary-600 mt-1 block">Manage →</Link>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pending Courses */}
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <h2 className="font-bold text-gray-900 dark:text-white">Pending Approval ({pending.length})</h2>
            <Link to="/admin/courses" className="text-xs text-primary-600">View all</Link>
          </div>
          {pending.length === 0 ? (
            <p className="text-center py-8 text-gray-500 text-sm">No pending courses</p>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {pending.slice(0, 5).map(course => (
                <div key={course._id} className="p-4 flex items-center gap-3">
                  <img src={course.thumbnail || `https://picsum.photos/seed/${course._id}/60/40`} alt={course.title} className="w-12 h-8 object-cover rounded flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white text-sm truncate">{course.title}</p>
                    <p className="text-xs text-gray-500">{course.instructor?.name}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => handleApprove(course._id)} className="p-1.5 bg-green-100 dark:bg-green-900/30 text-green-600 rounded hover:bg-green-200 transition-colors"><FiCheck size={14} /></button>
                    <button onClick={() => handleReject(course._id)} className="p-1.5 bg-red-100 dark:bg-red-900/30 text-red-600 rounded hover:bg-red-200 transition-colors"><FiX size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Users */}
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <h2 className="font-bold text-gray-900 dark:text-white">Recent Users</h2>
            <Link to="/admin/users" className="text-xs text-primary-600">View all</Link>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {stats?.recentUsers?.map(u => (
              <div key={u._id} className="p-4 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-semibold text-sm flex-shrink-0">
                  {u.name[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white text-sm">{u.name}</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </div>
                <span className={`badge capitalize text-xs ${u.role === 'admin' ? 'bg-red-100 text-red-700' : u.role === 'instructor' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>{u.role}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
        {[
          { label: 'Manage Users', link: '/admin/users', color: 'bg-blue-600' },
          { label: 'Manage Courses', link: '/admin/courses', color: 'bg-green-600' },
          { label: 'Categories', link: '/admin/categories', color: 'bg-yellow-600' },
          { label: 'Leaderboard', link: '/leaderboard', color: 'bg-primary-600' },
        ].map(({ label, link, color }) => (
          <Link key={label} to={link} className={`${color} text-white p-4 rounded-xl font-semibold text-center hover:opacity-90 transition-opacity`}>{label}</Link>
        ))}
      </div>
    </div>
  );
}
