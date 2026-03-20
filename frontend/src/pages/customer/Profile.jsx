import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { userAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { User, Lock, Bell, Shield, Edit2, Save, X } from 'lucide-react';

export default function Profile() {
  const { user } = useSelector(s => s.auth);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({});
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    userAPI.getProfile()
      .then(r => { setProfile(r.data.data); setForm(r.data.data); })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await userAPI.updateProfile({ phone: form.phone, address: form.address });
      setProfile(res.data.data);
      setEditing(false);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    } finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    setSaving(true);
    try {
      await userAPI.changePassword({ currentPassword: pwdForm.currentPassword, newPassword: pwdForm.newPassword });
      toast.success('Password changed successfully!');
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change password');
    } finally { setSaving(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-800" />
    </div>
  );

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your account settings</p>
      </div>

      {/* Profile Header Card */}
      <div className="card flex items-center gap-6">
        <div className="w-20 h-20 bg-primary-900 rounded-2xl flex items-center justify-center text-white text-3xl font-bold">
          {profile?.fullName?.[0]?.toUpperCase() || 'U'}
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">{profile?.fullName}</h2>
          <p className="text-gray-500 text-sm">{profile?.email}</p>
          <div className="flex gap-2 mt-2">
            <span className={`text-xs px-2 py-1 rounded-full font-medium
              ${profile?.kycVerified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
              {profile?.kycVerified ? '✓ KYC Verified' : '⏳ KYC Pending'}
            </span>
            <span className="text-xs px-2 py-1 rounded-full font-medium bg-primary-100 text-primary-800">
              {profile?.role || user?.role}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white rounded-xl p-1 shadow-sm border border-gray-100 w-fit">
        {[
          { key: 'profile', label: 'Profile', icon: User },
          { key: 'security', label: 'Security', icon: Lock },
        ].map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all
              ${tab === key ? 'bg-primary-900 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-gray-900">Personal Information</h2>
            {!editing ? (
              <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 text-sm text-primary-800 hover:underline">
                <Edit2 size={14} /> Edit
              </button>
            ) : (
              <button onClick={() => setEditing(false)} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700">
                <X size={14} /> Cancel
              </button>
            )}
          </div>

          {!editing ? (
            <div className="space-y-3">
              {[
                ['Full Name', profile?.fullName],
                ['Email', profile?.email],
                ['Phone', profile?.phone],
                ['PAN Number', profile?.panNumber || '—'],
                ['Address', profile?.address || '—'],
                ['Member Since', profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between py-2.5 border-b border-gray-50 last:border-0">
                  <span className="text-gray-500 text-sm">{label}</span>
                  <span className="font-medium text-gray-900 text-sm text-right max-w-xs">{value}</span>
                </div>
              ))}
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input type="tel" className="input-field" value={form.phone || ''}
                  onChange={e => setForm({...form, phone: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <textarea className="input-field" rows={3} value={form.address || ''}
                  onChange={e => setForm({...form, address: e.target.value})} />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 disabled:opacity-60">
                  <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button type="button" onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
              </div>
            </form>
          )}
        </div>
      )}

      {tab === 'security' && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <Shield size={18} className="text-primary-700" /> Change Password
          </h2>
          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
              <input type="password" className="input-field" required
                value={pwdForm.currentPassword}
                onChange={e => setPwdForm({...pwdForm, currentPassword: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <input type="password" className="input-field" required minLength={8}
                value={pwdForm.newPassword}
                onChange={e => setPwdForm({...pwdForm, newPassword: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
              <input type="password" className="input-field" required minLength={8}
                value={pwdForm.confirmPassword}
                onChange={e => setPwdForm({...pwdForm, confirmPassword: e.target.value})} />
            </div>
            <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
              {saving ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
