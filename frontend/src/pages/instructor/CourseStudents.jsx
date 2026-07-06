import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiUser } from 'react-icons/fi';
import { enrollmentAPI } from '../../api/services';
import toast from 'react-hot-toast';

export default function CourseStudents() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const { data } = await enrollmentAPI.getCourseStudents(id);
        setStudents(data);
      } catch (err) {
        toast.error('Failed to load students');
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, [id]);

  if (loading) return <div className="p-12 text-center">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-600 mb-6">
        <FiArrowLeft /> Back
      </button>

      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800">
          <h1 className="text-xl font-bold">Enrolled Students</h1>
        </div>
        <div className="divide-y divide-gray-200 dark:divide-gray-800">
          {students.map(enrollment => (
            <div key={enrollment._id} className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600">
                  <FiUser size={24} />
                </div>
                <div>
                  <div className="font-bold">{enrollment.student?.name}</div>
                  <div className="text-sm text-gray-500">{enrollment.student?.email}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">Progress</div>
                <div className="text-lg font-bold text-primary-600">{enrollment.progress || 0}%</div>
              </div>
            </div>
          ))}
          {students.length === 0 && (
            <div className="p-12 text-center text-gray-500">No students enrolled yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
