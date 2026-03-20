import React, { useEffect, useState } from 'react';
import { accountAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { CreditCard, Download, Copy } from 'lucide-react';
import { format } from 'date-fns';

export default function AccountPage() {
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    accountAPI.getBalance()
      .then(r => setAccount(r.data.data))
      .catch(() => toast.error('Failed to load account'))
      .finally(() => setLoading(false));
  }, []);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => toast.success('Copied!'));
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-800" />
    </div>
  );

  if (!account) return (
    <div className="card text-center py-16">
      <CreditCard size={48} className="text-gray-200 mx-auto mb-4" />
      <p className="text-gray-500">No account found</p>
    </div>
  );

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Account</h1>
        <p className="text-gray-500 text-sm mt-1">Account details and information</p>
      </div>

      {/* Visual Card */}
      <div className="bg-gradient-to-br from-primary-900 via-primary-800 to-primary-600 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-5 rounded-full translate-y-1/3 -translate-x-1/4" />
        <div className="relative">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-primary-200 text-xs uppercase tracking-wide">SecureBank</p>
              <p className="text-xs text-primary-300 mt-0.5">{account.accountType} ACCOUNT</p>
            </div>
            <div className={`text-xs px-2.5 py-1 rounded-full font-semibold
              ${account.approved ? 'bg-green-400/20 text-green-300 border border-green-400/30' : 'bg-yellow-400/20 text-yellow-300 border border-yellow-400/30'}`}>
              {account.approved ? '● Active' : '○ Pending'}
            </div>
          </div>
          <p className="text-2xl font-mono tracking-widest mb-6">
            {account.accountNumber?.replace(/(.{4})/g, '$1 ').trim()}
          </p>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-primary-300 text-xs">Available Balance</p>
              <p className="text-3xl font-bold mt-0.5">
                ₹{Number(account.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-primary-300 text-xs">IFSC</p>
              <p className="text-sm font-mono">{account.ifscCode}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Account Details */}
      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">Account Details</h2>
        <div className="space-y-0">
          {[
            { label: 'Account Number', value: account.accountNumber, copyable: true },
            { label: 'Account Type', value: account.accountType },
            { label: 'IFSC Code', value: account.ifscCode, copyable: true },
            { label: 'Branch', value: account.branchName },
            { label: 'Daily Transfer Limit', value: `₹${Number(account.dailyTransferLimit || 100000).toLocaleString('en-IN')}` },
            { label: 'Status', value: account.approved ? 'Active' : 'Pending Approval', badge: account.approved ? 'success' : 'warning' },
          ].map(({ label, value, copyable, badge }) => (
            <div key={label} className="flex justify-between items-center py-3 border-b border-gray-50 last:border-0">
              <span className="text-gray-500 text-sm">{label}</span>
              <div className="flex items-center gap-2">
                {badge ? (
                  <span className={`text-xs px-2 py-1 rounded-full font-medium
                    ${badge === 'success' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                    {value}
                  </span>
                ) : (
                  <span className="font-medium text-gray-900 text-sm">{value}</span>
                )}
                {copyable && (
                  <button onClick={() => copyToClipboard(value)} className="text-gray-400 hover:text-gray-600 p-1">
                    <Copy size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Tips */}
      <div className="card bg-blue-50 border-blue-100">
        <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
          <CreditCard size={16} /> Quick Tips
        </h3>
        <ul className="space-y-1.5 text-sm text-blue-800">
          <li>• Share your Account Number + IFSC to receive NEFT/RTGS transfers</li>
          <li>• Daily transfer limit applies to all outward transfers combined</li>
          <li>• Contact support to increase your transfer limit</li>
        </ul>
      </div>
    </div>
  );
}
