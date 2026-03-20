import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { transactionAPI, beneficiaryAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { ArrowLeftRight, TrendingUp, TrendingDown } from 'lucide-react';

const tabs = [
  { key: 'transfer', label: 'Transfer', icon: ArrowLeftRight },
  { key: 'deposit', label: 'Deposit', icon: TrendingUp },
  { key: 'withdraw', label: 'Withdraw', icon: TrendingDown },
];

export default function Transfer() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState(params.get('type') || 'transfer');
  const [form, setForm] = useState({ toAccountNumber: '', amount: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [result, setResult] = useState(null);

  useEffect(() => {
    beneficiaryAPI.list().then(r => setBeneficiaries(r.data.data || [])).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      let res;
      if (tab === 'deposit') {
        res = await transactionAPI.deposit({ amount: parseFloat(form.amount), description: form.description });
      } else if (tab === 'withdraw') {
        res = await transactionAPI.withdraw({ amount: parseFloat(form.amount), description: form.description });
      } else {
        res = await transactionAPI.transfer({
          toAccountNumber: form.toAccountNumber,
          amount: parseFloat(form.amount),
          description: form.description
        });
      }
      setResult(res.data.data);
      toast.success(res.data.message || 'Transaction successful!');
      setForm({ toAccountNumber: '', amount: '', description: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Transaction failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Money Operations</h1>
        <p className="text-gray-500 text-sm mt-1">Deposit, withdraw, or transfer funds securely</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-white rounded-xl p-1 shadow-sm border border-gray-100">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => { setTab(key); setResult(null); }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all
              ${tab === key ? 'bg-primary-900 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50'}`}>
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-6 flex items-center gap-2">
          {tab === 'deposit' && <><TrendingUp size={20} className="text-green-600" /> Deposit Money</>}
          {tab === 'withdraw' && <><TrendingDown size={20} className="text-red-600" /> Withdraw Money</>}
          {tab === 'transfer' && <><ArrowLeftRight size={20} className="text-blue-600" /> Transfer Money</>}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'transfer' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Recipient Account Number</label>
              <input type="text" className="input-field" placeholder="Enter account number" required
                value={form.toAccountNumber} onChange={e => setForm({...form, toAccountNumber: e.target.value})} />

              {beneficiaries.length > 0 && (
                <div className="mt-2">
                  <p className="text-xs text-gray-500 mb-2">Or select from beneficiaries:</p>
                  <div className="grid grid-cols-2 gap-2">
                    {beneficiaries.map(b => (
                      <button type="button" key={b.id}
                        onClick={() => setForm({...form, toAccountNumber: b.accountNumber})}
                        className={`text-left p-2 border rounded-lg text-sm transition-colors
                          ${form.toAccountNumber === b.accountNumber ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                        <p className="font-medium">{b.nickname || b.name}</p>
                        <p className="text-xs text-gray-500">{b.accountNumber}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">₹</span>
              <input type="number" className="input-field pl-8" placeholder="0.00" min="1" step="0.01" required
                value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
            </div>
            {/* Quick amount buttons */}
            <div className="flex gap-2 mt-2">
              {[500, 1000, 5000, 10000].map(amt => (
                <button type="button" key={amt} onClick={() => setForm({...form, amount: amt.toString()})}
                  className="text-xs px-3 py-1 bg-gray-100 rounded-full hover:bg-gray-200 text-gray-600">
                  ₹{amt.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
            <input type="text" className="input-field" placeholder="Add a note..."
              value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
          </div>

          <button type="submit" disabled={loading}
            className={`w-full py-3 rounded-xl font-semibold text-white transition-colors disabled:opacity-60
              ${tab === 'deposit' ? 'bg-green-600 hover:bg-green-700' :
                tab === 'withdraw' ? 'bg-red-600 hover:bg-red-700' :
                'bg-primary-800 hover:bg-primary-900'}`}>
            {loading ? 'Processing...' :
              tab === 'deposit' ? '💰 Deposit Now' :
              tab === 'withdraw' ? '🏧 Withdraw Now' : '➡️ Transfer Now'}
          </button>
        </form>
      </div>

      {/* Success Result */}
      {result && (
        <div className="card bg-green-50 border border-green-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-green-600 text-xl">✓</span>
            </div>
            <div>
              <p className="font-semibold text-green-800">Transaction Successful!</p>
              <p className="text-green-600 text-sm">Your transaction has been processed</p>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Transaction ID</span>
              <span className="font-mono font-medium">{result.transactionId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Amount</span>
              <span className="font-bold text-lg">₹{Number(result.amount).toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Status</span>
              <span className={result.status === 'COMPLETED' ? 'badge-success' : 'badge-warning'}>{result.status}</span>
            </div>
            {result.balanceAfter && (
              <div className="flex justify-between pt-2 border-t border-green-200">
                <span className="text-gray-500">Balance After</span>
                <span className="font-semibold">₹{Number(result.balanceAfter).toLocaleString('en-IN')}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
