import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import { Users, CreditCard, AlertTriangle, Clock, TrendingUp, CheckCircle, Eye, Activity } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const StatCard = ({ icon, label, value, color, bg }) => (
  <div className="card hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-3xl font-bold text-gray-900 mt-1">{value ?? '—'}</p>
      </div>
      <div className={`w-14 h-14 ${bg} rounded-2xl flex items-center justify-center`}>
        {React.cloneElement(icon, { size: 28, className: color })}
      </div>
    </div>
  </div>
);

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pendingAccounts, setPendingAccounts] = useState([]);
  const [flaggedTxns, setFlaggedTxns] = useState([]);
  const [recentTxns, setRecentTxns] = useState([]);
  const [tab, setTab] = useState('users');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [s, u, p, f, r] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getAllUsers(),
        adminAPI.getPendingAccounts(),
        adminAPI.getFlaggedTransactions(),
        adminAPI.getRecentTransactions(),
      ]);
      setStats(s.data.data);
      setUsers(u.data.data || []);
      setPendingAccounts(p.data.data || []);
      setFlaggedTxns(f.data.data || []);
      setRecentTxns(r.data.data || []);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleApprove = async (id) => {
    try { await adminAPI.approveAccount(id); toast.success('Account approved!'); load(); }
    catch { toast.error('Failed to approve'); }
  };

  const handleToggleBlock = async (userId) => {
    try { const res = await adminAPI.toggleBlock(userId); toast.success(res.data.data); load(); }
    catch { toast.error('Operation failed'); }
  };

  const handleKyc = async (userId) => {
    try { await adminAPI.verifyKyc(userId); toast.success('KYC verified!'); load(); }
    catch { toast.error('Failed'); }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-800" />
    </div>
  );

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers, icon: <Users />, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Active Users', value: stats?.activeUsers, icon: <CheckCircle />, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Total Accounts', value: stats?.totalAccounts, icon: <CreditCard />, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Pending Approvals', value: stats?.pendingApprovals, icon: <Clock />, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'Total Transactions', value: stats?.totalTransactions, icon: <TrendingUp />, color: 'text-primary-600', bg: 'bg-primary-50' },
    { label: 'Flagged Transactions', value: stats?.flaggedTransactions, icon: <AlertTriangle />, color: 'text-red-600', bg: 'bg-red-50' },
  ];

  const filteredUsers = users.filter(u =>
    u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.includes(search)
  );

  const tabs = [
    { key: 'users', label: `Users (${users.length})` },
    { key: 'pending', label: `Pending Accounts (${pendingAccounts.length})` },
    { key: 'flagged', label: `Flagged Txns (${flaggedTxns.length})` },
    { key: 'recent', label: 'Recent Transactions' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Manage users, accounts, and monitor activity</p>
        </div>
        <button onClick={load} className="btn-secondary text-sm flex items-center gap-2">
          <Activity size={15} /> Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 overflow-x-auto">
        <div className="flex min-w-max">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap
                ${tab === t.key ? 'border-primary-800 text-primary-800' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="card overflow-hidden p-0">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between gap-4">
            <h2 className="font-semibold text-gray-900">All Users</h2>
            <input type="text" className="input-field max-w-xs text-sm py-1.5" placeholder="Search by name, email, phone..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Name', 'Email', 'Phone', 'Role', 'KYC', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-3 text-left font-medium text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredUsers.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-800 font-bold text-xs">
                          {u.fullName?.[0]?.toUpperCase()}
                        </div>
                        {u.fullName}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{u.email}</td>
                    <td className="px-4 py-3 text-gray-500">{u.phone}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium
                        ${u.role === 'ADMIN' ? 'bg-red-100 text-red-700' :
                          u.role === 'MANAGER' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {u.kycVerified
                        ? <span className="badge-success">✓ Verified</span>
                        : <button onClick={() => handleKyc(u.id)} className="badge-warning cursor-pointer hover:bg-yellow-200 transition-colors">
                            Verify KYC
                          </button>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={u.accountNonLocked && u.enabled ? 'badge-success' : 'badge-danger'}>
                        {u.accountNonLocked && u.enabled ? 'Active' : u.enabled ? 'Locked' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleToggleBlock(u.id)}
                        className={`text-xs px-3 py-1 rounded-lg font-medium transition-colors
                          ${u.accountNonLocked ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}>
                        {u.accountNonLocked ? 'Block' : 'Unblock'}
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No users found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pending Accounts Tab */}
      {tab === 'pending' && (
        <div className="card overflow-hidden p-0">
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Pending Account Approvals</h2>
          </div>
          {pendingAccounts.length === 0 ? (
            <div className="p-12 text-center">
              <CheckCircle size={40} className="text-green-200 mx-auto mb-3" />
              <p className="text-gray-500">All accounts have been reviewed!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {['Account Number', 'Owner', 'Type', 'IFSC', 'Branch', 'Action'].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-medium text-gray-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {pendingAccounts.map(acc => (
                    <tr key={acc.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-xs">{acc.accountNumber}</td>
                      <td className="px-4 py-3 font-medium">{acc.userName || `User #${acc.userId}`}</td>
                      <td className="px-4 py-3">
                        <span className="badge-info">{acc.accountType}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{acc.ifscCode}</td>
                      <td className="px-4 py-3 text-gray-500">{acc.branchName}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => handleApprove(acc.id)}
                          className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-green-50 text-green-600 hover:bg-green-100 rounded-lg font-medium transition-colors">
                          <CheckCircle size={13} /> Approve
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Flagged Transactions Tab */}
      {tab === 'flagged' && (
        <div className="card overflow-hidden p-0">
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <AlertTriangle size={16} className="text-red-500" /> Flagged Transactions
            </h2>
          </div>
          {flaggedTxns.length === 0 ? (
            <div className="p-12 text-center">
              <CheckCircle size={40} className="text-green-200 mx-auto mb-3" />
              <p className="text-gray-500">No flagged transactions</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {['Date', 'Transaction ID', 'Type', 'From', 'To', 'Amount', 'Flag Reason'].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-medium text-gray-500 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {flaggedTxns.map(t => (
                    <tr key={t.id} className="hover:bg-red-50/30 bg-red-50/10">
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                        {t.transactionDate ? format(new Date(t.transactionDate), 'dd MMM, HH:mm') : '—'}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{t.transactionId?.substring(0, 14)}…</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium
                          ${t.type === 'DEPOSIT' ? 'bg-green-100 text-green-700' :
                            t.type === 'WITHDRAWAL' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                          {t.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">{t.fromAccount || '—'}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{t.toAccount || '—'}</td>
                      <td className="px-4 py-3 font-bold text-red-700">₹{Number(t.amount).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3">
                        <span className="badge-danger">⚠ High Amount</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Recent Transactions Tab */}
      {tab === 'recent' && (
        <div className="card overflow-hidden p-0">
          <div className="p-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Transactions</h2>
          </div>
          {recentTxns.length === 0 ? (
            <div className="p-12 text-center">
              <TrendingUp size={40} className="text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500">No recent transactions</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {['Date', 'ID', 'Type', 'From', 'To', 'Amount', 'Status'].map(h => (
                      <th key={h} className="px-4 py-3 text-left font-medium text-gray-500 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {recentTxns.map(t => (
                    <tr key={t.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">
                        {t.transactionDate ? format(new Date(t.transactionDate), 'dd MMM, HH:mm') : '—'}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-gray-400">{t.transactionId?.substring(0, 12)}…</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium
                          ${t.type === 'DEPOSIT' ? 'bg-green-100 text-green-700' :
                            t.type === 'WITHDRAWAL' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}`}>
                          {t.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">{t.fromAccount || '—'}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{t.toAccount || '—'}</td>
                      <td className="px-4 py-3 font-semibold">₹{Number(t.amount).toLocaleString('en-IN')}</td>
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
