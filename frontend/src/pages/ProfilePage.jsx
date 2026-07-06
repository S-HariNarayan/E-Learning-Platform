import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiUser, FiMail, FiEdit2, FiSave, FiAward } from 'react-icons/fi';
import { authAPI } from '../api/services';
import { updateUser } from '../store/slices/authSlice';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', bio: user?.bio || '', interests: user?.interests?.join(', ') || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = new FormData();
      data.append('name', form.name);
      data.append('bio', form.bio);
      data.append('interests', JSON.stringify(form.interests.split(',').map(s => s.trim()).filter(Boolean)));
      const res = await authAPI.updateProfile(data);
      dispatch(updateUser(res.data));
      setEditing(false);
      toast.success('Profile updated!');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await authAPI.changePassword(pwForm);
      setPwForm({ currentPassword: '', newPassword: '' });
      toast.success('Password changed!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Profile</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Avatar + Stats */}
        <div className="card p-6 text-center">
          <div className="w-20 h-20 rounded-full bg-primary-600 flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4">
            {user?.avatar ? <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" /> : user?.name?.[0]?.toUpperCase()}
          </div>
          <h2 className="font-bold text-gray-900 dark:text-white">{user?.name}</h2>
          <p className="text-sm text-gray-500 capitalize mb-4">{user?.role}</p>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Points</span>
              <span className="font-bold text-primary-600">{user?.points || 0}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Badges</span>
              <span className="font-bold text-gray-900 dark:text-white">{user?.badges?.length || 0}</span>
            </div>
          </div>
          {user?.badges?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1 justify-center">
              {user.badges.map((b, i) => <span key={i} className="badge bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">{b.icon} {b.name}</span>)}
            </div>
          )}
        </div>

        {/* Edit Form */}
        <div className="md:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900 dark:text-white">Personal Info</h3>
              <button onClick={() => setEditing(!editing)} className="btn-secondary text-sm flex items-center gap-1">
                <FiEdit2 size={14} /> {editing ? 'Cancel' : 'Edit'}
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} disabled={!editing} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <input className="input" value={user?.email} disabled />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bio</label>
                <textarea className="input" rows={3} value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} disabled={!editing} placeholder="Tell us about yourself..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Interests (comma-separated)</label>
                <input className="input" value={form.interests} onChange={e => setForm(f => ({ ...f, interests: e.target.value }))} disabled={!editing} placeholder="JavaScript, Python, Design..." />
              </div>
              {editing && <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2"><FiSave size={14} />{saving ? 'Saving...' : 'Save Changes'}</button>}
            </form>
          </div>

          <div className="card p-6">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Change Password</h3>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <input type="password" className="input" placeholder="Current password" value={pwForm.currentPassword}
                onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))} required />
              <input type="password" className="input" placeholder="New password (min 6 chars)" value={pwForm.newPassword}
                onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))} required minLength={6} />
              <button type="submit" className="btn-primary text-sm">Update Password</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
