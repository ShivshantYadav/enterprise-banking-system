import React, { useEffect, useState } from 'react';
import { loanAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Briefcase } from 'lucide-react';

export default function Loans() {
  const [loans, setLoans] = useState([]);
  const [emi, setEmi] = useState(null);
  const [form, setForm] = useState({ loanType: 'HOME_LOAN', amount: '', tenureMonths: 12, interestRate: 8.5, purpose: '' });
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('my-loans');

  useEffect(() => {
    loanAPI.getMyLoans().then(r => setLoans(r.data.data || []));
  }, []);

  const calcEmi = async () => {
    if (!form.amount) return;
    try {
      const r = await loanAPI.calculateEmi({ amount: form.amount, rate: form.interestRate, months: form.tenureMonths });
      setEmi(r.data.data);
    } catch {}
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await loanAPI.apply(form);
      toast.success('Loan application submitted!');
      const r = await loanAPI.getMyLoans();
      setLoans(r.data.data || []);
      setTab('my-loans');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to apply');
    } finally { setLoading(false); }
  };

  const statusColor = (s) => s === 'APPROVED' ? 'badge-success' : s === 'REJECTED' ? 'badge-danger' : s === 'ACTIVE' ? 'badge-info' : 'badge-warning';

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Loans</h1>

      <div className="flex gap-2 bg-white rounded-xl p-1 shadow-sm border border-gray-100 w-fit">
        {['my-loans', 'apply'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-6 py-2 rounded-lg text-sm font-medium transition-all
              ${tab === t ? 'bg-primary-900 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
            {t === 'my-loans' ? 'My Loans' : 'Apply for Loan'}
          </button>
        ))}
      </div>

      {tab === 'my-loans' && (
        <div className="space-y-4">
          {loans.length === 0 ? (
            <div className="card text-center py-12">
              <Briefcase size={48} className="text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No loans yet</p>
              <button onClick={() => setTab('apply')} className="btn-primary mt-4">Apply for a Loan</button>
            </div>
          ) : loans.map(l => (
            <div key={l.id} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{l.loanType?.replace(/_/g, ' ')}</h3>
                  <p className="text-gray-500 text-sm mt-1">{l.purpose}</p>
                </div>
                <span className={statusColor(l.status)}>{l.status}</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-100">
                <div><p className="text-xs text-gray-400">Principal</p><p className="font-bold">₹{Number(l.amount).toLocaleString('en-IN')}</p></div>
                <div><p className="text-xs text-gray-400">EMI</p><p className="font-bold text-primary-800">₹{Number(l.emiAmount).toLocaleString('en-IN')}/mo</p></div>
                <div><p className="text-xs text-gray-400">Tenure</p><p className="font-bold">{l.tenureMonths} months</p></div>
                <div><p className="text-xs text-gray-400">Interest Rate</p><p className="font-bold">{l.interestRate}% p.a.</p></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'apply' && (
        <div className="max-w-2xl">
          <div className="card">
            <h2 className="font-semibold text-gray-900 mb-6">Loan Application</h2>
            <form onSubmit={handleApply} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Loan Type</label>
                  <select className="input-field" value={form.loanType}
                    onChange={e => setForm({...form, loanType: e.target.value})}>
                    {['HOME_LOAN', 'PERSONAL_LOAN', 'CAR_LOAN', 'EDUCATION_LOAN', 'BUSINESS_LOAN'].map(t => (
                      <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
                  <input type="number" className="input-field" placeholder="500000" required
                    value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tenure (months)</label>
                  <select className="input-field" value={form.tenureMonths}
                    onChange={e => setForm({...form, tenureMonths: parseInt(e.target.value)})}>
                    {[6,12,24,36,48,60,84,120,180,240].map(m => (
                      <option key={m} value={m}>{m} months ({Math.floor(m/12)}y {m%12}m)</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Interest Rate (%)</label>
                  <input type="number" className="input-field" step="0.1"
                    value={form.interestRate} onChange={e => setForm({...form, interestRate: parseFloat(e.target.value)})} />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Purpose</label>
                  <textarea className="input-field" rows={2} placeholder="Describe your loan purpose"
                    value={form.purpose} onChange={e => setForm({...form, purpose: e.target.value})} />
                </div>
              </div>

              <button type="button" onClick={calcEmi} className="btn-secondary w-full">
                📊 Calculate EMI
              </button>

              {emi && (
                <div className="bg-primary-50 rounded-xl p-4 grid grid-cols-3 gap-4 text-center">
                  <div><p className="text-xs text-gray-500">Monthly EMI</p><p className="text-xl font-bold text-primary-900">₹{Number(emi.emi).toLocaleString('en-IN')}</p></div>
                  <div><p className="text-xs text-gray-500">Total Interest</p><p className="text-xl font-bold text-orange-600">₹{Number(emi.totalInterest).toLocaleString('en-IN')}</p></div>
                  <div><p className="text-xs text-gray-500">Total Payable</p><p className="text-xl font-bold text-gray-900">₹{Number(emi.totalPayable).toLocaleString('en-IN')}</p></div>
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
                {loading ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
