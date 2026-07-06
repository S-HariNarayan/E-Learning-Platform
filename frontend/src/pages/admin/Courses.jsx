import { useEffect, useState } from 'react';
import { FiCheck, FiX, FiTrash2, FiEye } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { adminAPI, courseAPI } from '../../api/services';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

export default function AdminCourses() {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getPendingCourses().then(r => setPending(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleApprove = async (id) => {
    try { await adminAPI.approveCourse(id); setPending(p => p.filter(c => c._id !== id)); toast.success('Approved!'); }
    catch { toast.error('Failed'); }
  };

  const handleReject = async (id) => {
    try { await adminAPI.rejectCourse(id); setPending(p => p.filter(c => c._id !== id)); toast.success('Rejected'); }
    catch { toast.error('Failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this course?')) return;
    try { await courseAPI.delete(id); setPending(p => p.filter(c => c._id !== id)); toast.success('Deleted'); }
    catch { toast.error('Failed'); }
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Pending Course Approvals ({pending.length})</h1>
      {pending.length === 0 ? (
        <div className="card text-center py-12 text-gray-500">No pending courses to review</div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {['Course', 'Instructor', 'Category', 'Price', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {pending.map(course => (
                  <tr key={course._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={course.thumbnail || `https://picsum.photos/seed/${course._id}/60/40`} alt={course.title} className="w-12 h-8 object-cover rounded flex-shrink-0" />
                        <p className="font-medium text-gray-900 dark:text-white text-sm line-clamp-1">{course.title}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{course.instructor?.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{course.category?.name}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">{course.price === 0 ? 'Free' : `₹${course.price}`}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Link to={`/courses/${course._id}`} className="p-1.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded hover:bg-gray-200 transition-colors"><FiEye size={14} /></Link>
                        <button onClick={() => handleApprove(course._id)} className="p-1.5 bg-green-100 dark:bg-green-900/30 text-green-600 rounded hover:bg-green-200 transition-colors"><FiCheck size={14} /></button>
                        <button onClick={() => handleReject(course._id)} className="p-1.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 rounded hover:bg-yellow-200 transition-colors"><FiX size={14} /></button>
                        <button onClick={() => handleDelete(course._id)} className="p-1.5 bg-red-100 dark:bg-red-900/30 text-red-600 rounded hover:bg-red-200 transition-colors"><FiTrash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
