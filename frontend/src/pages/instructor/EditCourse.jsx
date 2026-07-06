import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiPlus, FiTrash2, FiVideo, FiFileText } from 'react-icons/fi';
import { courseAPI } from '../../api/services';
import toast from 'react-hot-toast';

export default function EditCourse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const { data } = await courseAPI.getOne(id);
        setCourse(data);
      } catch (err) {
        toast.error('Failed to load course');
        navigate('/instructor/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id, navigate]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await courseAPI.update(id, course);
      toast.success('Course updated successfully');
    } catch (err) {
      toast.error('Failed to update course');
    } finally {
      setSaving(false);
    }
  };

  const addSection = async () => {
    const title = prompt('Enter section title:');
    if (!title) return;
    try {
      const { data } = await courseAPI.addSection(id, { title });
      setCourse(data);
      toast.success('Section added');
    } catch (err) {
      toast.error('Failed to add section');
    }
  };

  if (loading) return <div className="p-12 text-center">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <button onClick={() => navigate('/instructor/dashboard')} className="flex items-center gap-2 text-gray-600">
          <FiArrowLeft /> Back to Dashboard
        </button>
        <button onClick={() => courseAPI.submit(id).then(() => toast.success('Submitted!'))} className="btn-primary">
          Submit for Review
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="card p-6">
            <h2 className="text-xl font-bold mb-4">Course Content</h2>
            <div className="space-y-4">
              {course.sections?.map((section, sIdx) => (
                <div key={section._id} className="border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
                  <div className="bg-gray-50 dark:bg-gray-800 px-4 py-3 flex justify-between items-center">
                    <span className="font-medium">Section {sIdx + 1}: {section.title}</span>
                  </div>
                  <div className="p-4 space-y-2">
                    {section.lessons?.map((lesson, lIdx) => (
                      <div key={lesson._id} className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded">
                        <div className="flex items-center gap-3">
                          <FiVideo className="text-gray-400" />
                          <span>{lesson.title}</span>
                        </div>
                      </div>
                    ))}
                    <button className="text-primary-600 text-sm font-medium flex items-center gap-1 mt-2">
                      <FiPlus /> Add Lesson
                    </button>
                  </div>
                </div>
              ))}
              <button onClick={addSection} className="w-full py-3 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg text-gray-500 hover:text-primary-600 hover:border-primary-600 transition-all flex items-center justify-center gap-2">
                <FiPlus /> Add New Section
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="card p-6">
            <h2 className="text-lg font-bold mb-4">Course Info</h2>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="label">Title</label>
                <input type="text" className="input" value={course.title} onChange={e => setCourse({...course, title: e.target.value})} />
              </div>
              <div>
                <label className="label">Price</label>
                <input type="number" className="input" value={course.price} onChange={e => setCourse({...course, price: e.target.value})} />
              </div>
              <button type="submit" disabled={saving} className="btn-primary w-full">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
