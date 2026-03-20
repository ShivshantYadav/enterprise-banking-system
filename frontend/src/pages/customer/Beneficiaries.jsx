import React, { useEffect, useState } from 'react';
import { beneficiaryAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { UserPlus, Trash2, Users } from 'lucide-react';

export default function Beneficiaries() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ name: '', accountNumber: '', ifscCode: '', bankName: '', nickname: '' });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = () => beneficiaryAPI.list().then(r => setList(r.data.data || []));
  useEffect(() => { load(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await beneficiaryAPI.add(form);
      toast.success('Beneficiary added!');
      setForm({ name: '', accountNumber: '', ifscCode: '', bankName: '', nickname: '' });
      setShowForm(false);
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setLoading(false); }
  };

  const handleRemove = async (id) => {
    try { await beneficiaryAPI.remove(id); toast.success('Removed'); load(); }
    catch { toast.error('Failed'); }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Beneficiaries</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your saved recipients</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <UserPlus size={18} /> Add Beneficiary
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Add New Beneficiary</h2>
          <form onSubmit={handleAdd} className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input type="text" className="input-field" required
                value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nickname (optional)</label>
              <input type="text" className="input-field"
                value={form.nickname} onChange={e => setForm({...form, nickname: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
              <input type="text" className="input-field" required
                value={form.accountNumber} onChange={e => setForm({...form, accountNumber: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">IFSC Code</label>
              <input type="text" className="input-field" required
                value={form.ifscCode} onChange={e => setForm({...form, ifscCode: e.target.value})} />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
              <input type="text" className="input-field"
                value={form.bankName} onChange={e => setForm({...form, bankName: e.target.value})} />
            </div>
            <div className="col-span-2 flex gap-3">
              <button type="submit" disabled={loading} className="btn-primary disabled:opacity-60">
                {loading ? 'Adding...' : 'Add Beneficiary'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {list.length === 0 ? (
        <div className="card text-center py-12">
          <Users size={48} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No beneficiaries added yet</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {list.map(b => (
            <div key={b.id} className="card flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 bg-primary-100 rounded-full flex items-center justify-center font-bold text-primary-800">
                  {(b.nickname || b.name)[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{b.nickname || b.name}</p>
                  {b.nickname && <p className="text-xs text-gray-400">{b.name}</p>}
                  <p className="text-sm text-gray-500 mt-0.5">{b.accountNumber} • {b.ifscCode}</p>
                  {b.bankName && <p className="text-xs text-gray-400">{b.bankName}</p>}
                </div>
              </div>
              <button onClick={() => handleRemove(b.id)}
                className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
