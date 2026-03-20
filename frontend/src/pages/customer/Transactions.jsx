import React, { useEffect, useState } from 'react';
import { transactionAPI } from '../../services/api';
import { format } from 'date-fns';
import { Search } from 'lucide-react';

export default function Transactions() {
  const [txns, setTxns] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    transactionAPI.getHistory()
      .then(r => setTxns(r.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = txns.filter(t =>
    t.transactionId?.toLowerCase().includes(search.toLowerCase()) ||
    t.type?.toLowerCase().includes(search.toLowerCase()) ||
    t.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Transaction History</h1>
        <p className="text-gray-500 text-sm mt-1">All your banking transactions</p>
      </div>

      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input type="text" className="input-field pl-10" placeholder="Search transactions..."
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="p-8 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-800" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Date', 'Transaction ID', 'Type', 'From', 'To', 'Amount', 'Balance After', 'Status'].map(h => (
                    <th key={h} className="px-4 py-3 text-left font-medium text-gray-500 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.map(t => (
                  <tr key={t.id} className={`hover:bg-gray-50 ${t.flagged ? 'bg-red-50/30' : ''}`}>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                      {t.transactionDate ? format(new Date(t.transactionDate), 'dd MMM, HH:mm') : '-'}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{t.transactionId?.substring(0, 16)}...</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium
                        ${t.type === 'DEPOSIT' ? 'bg-green-100 text-green-700' :
                          t.type === 'WITHDRAWAL' ? 'bg-red-100 text-red-700' :
                          'bg-blue-100 text-blue-700'}`}>{t.type}</span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{t.fromAccount || '-'}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{t.toAccount || '-'}</td>
                    <td className="px-4 py-3 font-bold">₹{Number(t.amount).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-gray-600">
                      {t.balanceAfter ? `₹${Number(t.balanceAfter).toLocaleString('en-IN')}` : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={t.status === 'COMPLETED' ? 'badge-success' :
                                       t.status === 'FLAGGED' ? 'badge-danger' : 'badge-warning'}>
                        {t.flagged && '⚠ '}{t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="p-8 text-center text-gray-400">No transactions found</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
