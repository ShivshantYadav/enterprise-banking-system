import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { accountAPI, transactionAPI, userAPI } from '../../services/api';
import { TrendingUp, TrendingDown, ArrowLeftRight, Eye, EyeOff, Plus, Send, Download } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler } from 'chart.js';
import { format } from 'date-fns';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

const QuickAction = ({ icon: Icon, label, color, bg, onClick }) => (
  <button onClick={onClick}
    className={`flex flex-col items-center gap-2 p-4 rounded-xl ${bg} hover:opacity-90 transition-opacity`}>
    <div className={`w-10 h-10 rounded-full ${color} bg-white/30 flex items-center justify-center`}>
      <Icon size={18} className="text-white" />
    </div>
    <span className="text-xs font-medium text-white">{label}</span>
  </button>
);

const StatCard = ({ icon, label, value, color, sub }) => (
  <div className="card flex items-start gap-4">
    <div className={`p-3 rounded-xl ${color}`}>{icon}</div>
    <div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-xl font-bold text-gray-900 mt-0.5">{value}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useSelector(s => s.auth);
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showBalance, setShowBalance] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      accountAPI.getBalance().then(r => setAccount(r.data.data)).catch(() => {}),
      transactionAPI.getHistory().then(r => setTransactions(r.data.data || [])).catch(() => {}),
      userAPI.getNotifications().then(r => setNotifications(r.data.data || [])).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-800" />
    </div>
  );

  const credits = transactions.filter(t => t.type === 'DEPOSIT' || (t.type === 'TRANSFER' && t.toAccount === account?.accountNumber));
  const debits = transactions.filter(t => t.type === 'WITHDRAWAL' || (t.type === 'TRANSFER' && t.fromAccount === account?.accountNumber));
  const totalCredit = credits.reduce((s, t) => s + (t.amount || 0), 0);
  const totalDebit = debits.reduce((s, t) => s + (t.amount || 0), 0);

  const last7 = [...transactions].slice(0, 7).reverse();
  const chartData = {
    labels: last7.map(t => {
      try { return format(new Date(t.transactionDate), 'dd MMM'); } catch { return ''; }
    }),
    datasets: [{
      label: 'Amount (₹)',
      data: last7.map(t => t.amount || 0),
      borderColor: '#3f51b5',
      backgroundColor: 'rgba(63,81,181,0.08)',
      tension: 0.4,
      fill: true,
      pointBackgroundColor: '#3f51b5',
      pointRadius: 4,
    }]
  };

  const unreadNotifs = notifications.filter(n => !n.read);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.fullName?.split(' ')[0]}! 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">{format(new Date(), 'EEEE, dd MMMM yyyy')}</p>
        </div>
        {unreadNotifs.length > 0 && (
          <button onClick={() => navigate('/notifications')}
            className="flex items-center gap-2 text-sm bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors">
            🔔 {unreadNotifs.length} new notification{unreadNotifs.length > 1 ? 's' : ''}
          </button>
        )}
      </div>

      {/* Account Not Approved Banner */}
      {account && !account.approved && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3">
          <span className="text-2xl">⏳</span>
          <div>
            <p className="font-medium text-yellow-800">Account Pending Approval</p>
            <p className="text-sm text-yellow-600">Your account is under review. You'll be notified once approved.</p>
          </div>
        </div>
      )}

      {/* Balance Card */}
      {account && (
        <div className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-600 rounded-2xl p-6 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/4" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-5 rounded-full translate-y-1/2 -translate-x-1/4" />
          <div className="relative">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-primary-200 text-sm">Total Balance</p>
                <p className="text-primary-300 text-xs mt-0.5 font-mono">{account.accountNumber}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setShowBalance(!showBalance)}
                  className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors">
                  {showBalance ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-4xl font-bold tracking-tight">
                {showBalance
                  ? `₹${Number(account.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
                  : '₹ •••••••'}
              </p>
              <div className="flex items-center gap-3 mt-2">
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold
                  ${account.approved ? 'bg-green-400/20 text-green-300 border border-green-400/30' : 'bg-yellow-400/20 text-yellow-300 border border-yellow-400/30'}`}>
                  {account.approved ? '● Active' : '○ Pending'}
                </span>
                <span className="text-primary-300 text-xs">{account.accountType}</span>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-3 gap-3">
              <QuickAction icon={Send} label="Transfer" color="text-white" bg="bg-white/10 hover:bg-white/20" onClick={() => navigate('/transfer?type=transfer')} />
              <QuickAction icon={Download} label="Deposit" color="text-white" bg="bg-white/10 hover:bg-white/20" onClick={() => navigate('/transfer?type=deposit')} />
              <QuickAction icon={ArrowLeftRight} label="Withdraw" color="text-white" bg="bg-white/10 hover:bg-white/20" onClick={() => navigate('/transfer?type=withdraw')} />
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          icon={<TrendingUp size={20} className="text-green-600" />}
          label="Total Credits"
          value={`₹${totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 0 })}`}
          color="bg-green-50"
          sub={`${credits.length} transaction${credits.length !== 1 ? 's' : ''}`}
        />
        <StatCard
          icon={<TrendingDown size={20} className="text-red-600" />}
          label="Total Debits"
          value={`₹${totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 0 })}`}
          color="bg-red-50"
          sub={`${debits.length} transaction${debits.length !== 1 ? 's' : ''}`}
        />
        <StatCard
          icon={<ArrowLeftRight size={20} className="text-blue-600" />}
          label="All Transactions"
          value={transactions.length}
          color="bg-blue-50"
          sub="lifetime"
        />
      </div>

      {/* Chart + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Chart */}
        {last7.length > 0 && (
          <div className="card lg:col-span-3">
            <h2 className="font-semibold text-gray-900 mb-4">Transaction Activity</h2>
            <Line data={chartData} options={{
              responsive: true,
              plugins: { legend: { display: false } },
              scales: {
                y: { beginAtZero: true, grid: { color: '#f3f4f6' }, ticks: { callback: v => `₹${v}` } },
                x: { grid: { display: false } }
              }
            }} />
          </div>
        )}

        {/* Recent Transactions */}
        <div className={`card ${last7.length > 0 ? 'lg:col-span-2' : 'lg:col-span-5'}`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Recent Activity</h2>
            <button onClick={() => navigate('/transactions')}
              className="text-sm text-primary-800 hover:underline">View all</button>
          </div>
          <div className="space-y-3">
            {transactions.slice(0, 6).map(t => {
              const isCredit = t.type === 'DEPOSIT' || (t.type === 'TRANSFER' && t.toAccount === account?.accountNumber);
              return (
                <div key={t.id} className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0
                    ${t.type === 'DEPOSIT' ? 'bg-green-100' : t.type === 'WITHDRAWAL' ? 'bg-red-100' : 'bg-blue-100'}`}>
                    {t.type === 'DEPOSIT' ? <TrendingUp size={16} className="text-green-600" /> :
                     t.type === 'WITHDRAWAL' ? <TrendingDown size={16} className="text-red-600" /> :
                     <ArrowLeftRight size={16} className="text-blue-600" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {t.description || t.type}
                    </p>
                    <p className="text-xs text-gray-400">
                      {t.transactionDate ? (() => { try { return format(new Date(t.transactionDate), 'dd MMM, hh:mm a'); } catch { return ''; } })() : ''}
                    </p>
                  </div>
                  <span className={`text-sm font-bold flex-shrink-0 ${isCredit ? 'text-green-600' : 'text-red-600'}`}>
                    {isCredit ? '+' : '-'}₹{Number(t.amount).toLocaleString('en-IN')}
                  </span>
                </div>
              );
            })}
            {transactions.length === 0 && (
              <div className="text-center py-8">
                <ArrowLeftRight size={32} className="text-gray-200 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">No transactions yet</p>
                <button onClick={() => navigate('/transfer')} className="text-primary-800 text-sm hover:underline mt-1">
                  Make your first transaction
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
