import React, { useEffect, useState } from 'react';
import { managerAPI, adminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Briefcase, CheckCircle, XCircle, TrendingUp, Clock, FileText, Eye } from 'lucide-react';
import { format } from 'date-fns';

const StatCard = ({ icon, label, value, color, bg }) => (
  <div className="card">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-3xl font-bold text-gray-900 mt-1">{value ?? '—'}</p>
      </div>
      <div className={`w-14 h-14 ${bg} rounded-2xl flex items-center justify-center`}>
        {React.cloneElement(icon, { size: 26, className: color })}
      </div>
    </div>
  </div>
);

export default function ManagerDashboard() {
  const [loans, setLoans] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('loans');
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [approvedToday, setApprovedToday] = useState(0);
  const [rejectedToday, setRejectedToday] = useState(0);

  const load = () => {
    setLoading(true);
    Promise.all([
      managerAPI.getPendingLoans().catch(() => ({ data: { data: [] } })),
      managerAPI.getRecentTransactions().catch(() => ({ data: { data: [] } })),
    ]).then(([loansRes, txnRes]) => {
      setLoans(loansRes.data.data || []);
      setTransactions(txnRes.data.data || []);
    }).catch(() => toast.error('Failed to load data'))
    .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleApprove = async (id) => {
    try {
      await managerAPI.approveLoan(id);
      toast.success('Loan approved!');
      setApprovedToday(a => a + 1);
      setSelectedLoan(null);
      load();
    } catch { toast.error('Failed to approve'); }
  };

  const handleReject = async (id) => {
    try {
      await managerAPI.rejectLoan(id);
      toast.success('Loan rejected');
      setRejectedToday(r => r + 1);
      setSelectedLoan(null);
      load();
    } catch { toast.error('Failed to reject'); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-800" />
    </div>
  );

  const statCards = [
    { label: 'Pending Loans', value: loans.length, icon: <Clock />, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Approved Today', value: approvedToday, icon: <CheckCircle />, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Rejected Today', value: rejectedToday, icon: <XCircle />, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'Recent Transactions', value: transactions.length, icon: <TrendingUp />, color: 'text-blue-600', bg: 'bg-blue-50' },
  ];

  const loanTypeColors = {
    HOME_LOAN: 'bg-blue-100 text-blue-700',
    CAR_LOAN: 'bg-purple-100 text-purple-700',
    PERSONAL_LOAN: 'bg-green-100 text-green-700',
    EDUCATION_LOAN: 'bg-yellow-100 text-yellow-700',
    BUSINESS_LOAN: 'bg-pink-100 text-pink-700',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Manager Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Review loan applications and monitor transactions</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Loan Detail Modal */}
      {selectedLoan && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-900">Loan Application Details</h2>
              <button onClick={() => setSelectedLoan(null)} className="text-gray-400 hover:text-gray-600 text-xl font-bold">×</button>
            </div>
            <div className="space-y-3">
              {[
                ['Applicant', selectedLoan.userName || selectedLoan.userId],
                ['Loan Type', selectedLoan.loanType?.replace('_', ' ')],
                ['Amount', `₹${Number(selectedLoan.amount).toLocaleString('en-IN')}`],
                ['Tenure', `${selectedLoan.tenureMonths} months`],
                ['Interest Rate', `${selectedLoan.interestRate}% p.a.`],
                ['EMI Amount', selectedLoan.emiAmount ? `₹${Number(selectedLoan.emiAmount).toLocaleString('en-IN')}` : 'Calculated on approval'],
                ['Purpose', selectedLoan.purpose || '—'],
                ['Applied On', selectedLoan.appliedDate ? format(new Date(selectedLoan.appliedDate), 'dd MMM yyyy') : '—'],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
                  <span className="text-gray-500 text-sm">{label}</span>
                  <span className="font-medium text-gray-900 text-sm">{value}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => handleApprove(selectedLoan.id)}
                className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-2.5 rounded-lg hover:bg-green-700 font-medium text-sm">
                <CheckCircle size={16} /> Approve
              </button>
              <button onClick={() => handleReject(selectedLoan.id)}
                className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white py-2.5 rounded-lg hover:bg-red-700 font-medium text-sm">
                <XCircle size={16} /> Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 bg-white rounded-xl p-1 shadow-sm border border-gray-100 w-fit">
        {[
          { key: 'loans', label: `Pending Loans (${loans.length})`, icon: Briefcase },
          { key: 'transactions', label: 'Recent Transactions', icon: TrendingUp },
        ].map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all
              ${tab === key ? 'bg-primary-900 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {/* Loans Tab */}
      {tab === 'loans' && (
        <div className="card overflow-hidden p-0">
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Pending Loan Applications</h2>
          </div>
          {loans.length === 0 ? (
            <div className="p-12 text-center">
              <Briefcase size={40} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500">No pending loans to review</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {['Applicant', 'Type', 'Amount', 'Tenure', 'Interest', 'Applied', 'Actions'].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-medium text-gray-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {loans.map(loan => (
                    <tr key={loan.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{loan.userName || `User #${loan.userId}`}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${loanTypeColors[loan.loanType] || 'bg-gray-100 text-gray-700'}`}>
                          {loan.loanType?.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold">₹{Number(loan.amount).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3 text-gray-500">{loan.tenureMonths} mo</td>
                      <td className="px-4 py-3 text-gray-500">{loan.interestRate}%</td>
                      <td className="px-4 py-3 text-gray-500">
                        {loan.appliedDate ? format(new Date(loan.appliedDate), 'dd MMM yy') : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => setSelectedLoan(loan)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded">
                            <Eye size={15} />
                          </button>
                          <button onClick={() => handleApprove(loan.id)}
                            className="p-1.5 text-green-600 hover:bg-green-50 rounded">
                            <CheckCircle size={15} />
                          </button>
                          <button onClick={() => handleReject(loan.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                            <XCircle size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Transactions Tab */}
      {tab === 'transactions' && (
        <div className="card overflow-hidden p-0">
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Transactions</h2>
          </div>
          {transactions.length === 0 ? (
            <div className="p-12 text-center">
              <TrendingUp size={40} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500">No recent transactions</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {['Date', 'Transaction ID', 'Type', 'From', 'To', 'Amount', 'Status'].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-medium text-gray-500 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {transactions.map(t => (
                    <tr key={t.id} className={`hover:bg-gray-50 ${t.flagged ? 'bg-red-50/30' : ''}`}>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                        {t.transactionDate ? format(new Date(t.transactionDate), 'dd MMM, HH:mm') : '—'}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-gray-500">{t.transactionId?.substring(0, 14)}…</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium
                          ${t.type === 'DEPOSIT' ? 'bg-green-100 text-green-700' :
                            t.type === 'WITHDRAWAL' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                          {t.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">{t.fromAccount || '—'}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{t.toAccount || '—'}</td>
                      <td className="px-4 py-3 font-bold">₹{Number(t.amount).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3">
                        <span className={t.flagged ? 'badge-danger' : t.status === 'COMPLETED' ? 'badge-success' : 'badge-warning'}>
                          {t.flagged ? '⚠ FLAGGED' : t.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
