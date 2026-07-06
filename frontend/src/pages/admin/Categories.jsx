import { useEffect, useState } from 'react';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { adminAPI } from '../../api/services';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', description: '' });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    adminAPI.getCategories().then(r => setCategories(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setAdding(true);
    try {
      const res = await adminAPI.createCategory(form);
      setCategories(c => [...c, res.data]);
      setForm({ name: '', description: '' });
      toast.success('Category created!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setAdding(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await adminAPI.deleteCategory(id);
      setCategories(c => c.filter(cat => cat._id !== id));
      toast.success('Category deleted');
    } catch { toast.error('Failed'); }
  };

  if (loading) return <Spinner fullScreen />;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Manage Categories</h1>

      <form onSubmit={handleAdd} className="card p-6 mb-6 space-y-4">
        <h2 className="font-bold text-gray-900 dark:text-white">Add Category</h2>
        <input className="input" placeholder="Category name *" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
        <input className="input" placeholder="Description (optional)" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
        <button type="submit" disabled={adding} className="btn-primary flex items-center gap-2">
          <FiPlus size={14} /> {adding ? 'Adding...' : 'Add Category'}
        </button>
      </form>

      <div className="card overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="font-bold text-gray-900 dark:text-white">All Categories ({categories.length})</h2>
        </div>
        {categories.length === 0 ? (
          <p className="text-center py-8 text-gray-500">No categories yet</p>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {categories.map(cat => (
              <div key={cat._id} className="flex items-center justify-between p-4">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{cat.name}</p>
                  {cat.description && <p className="text-sm text-gray-500">{cat.description}</p>}
                </div>
                <button onClick={() => handleDelete(cat._id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                  <FiTrash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
