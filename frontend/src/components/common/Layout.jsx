import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/authSlice';
import { userAPI } from '../../services/api';
import {
  Shield, Home, CreditCard, ArrowLeftRight, Users, FileText,
  Settings, LogOut, Bell, Menu, X, TrendingUp, Briefcase, ChevronRight
} from 'lucide-react';

const customerNav = [
  { to: '/dashboard', icon: Home, label: 'Dashboard' },
  { to: '/account', icon: CreditCard, label: 'My Account' },
  { to: '/transfer', icon: ArrowLeftRight, label: 'Transfer Money' },
  { to: '/transactions', icon: FileText, label: 'Transactions' },
  { to: '/beneficiaries', icon: Users, label: 'Beneficiaries' },
  { to: '/loans', icon: Briefcase, label: 'Loans' },
  { to: '/profile', icon: Settings, label: 'Profile' },
];

const adminNav = [
  { to: '/admin/dashboard', icon: Home, label: 'Dashboard' },
  { to: '/admin/users', icon: Users, label: 'Manage Users' },
  { to: '/admin/accounts', icon: CreditCard, label: 'Accounts' },
  { to: '/admin/transactions', icon: ArrowLeftRight, label: 'Transactions' },
  { to: '/admin/loans', icon: Briefcase, label: 'Loans' },
];

const managerNav = [
  { to: '/manager/dashboard', icon: Home, label: 'Dashboard' },
  { to: '/manager/loans', icon: Briefcase, label: 'Loan Approvals' },
  { to: '/manager/transactions', icon: TrendingUp, label: 'Transactions' },
];

export default function Layout({ children }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(s => s.auth);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const navItems = user?.role === 'ADMIN' ? adminNav :
                   user?.role === 'MANAGER' ? managerNav : customerNav;

  // Load unread notification count for customers
  useEffect(() => {
    if (user?.role === 'CUSTOMER') {
      userAPI.getUnreadCount()
        .then(r => setUnreadCount(r.data.data || 0))
        .catch(() => {});
    }
  }, [user]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const roleColors = {
    ADMIN: 'bg-red-100 text-red-700',
    MANAGER: 'bg-blue-100 text-blue-700',
    CUSTOMER: 'bg-green-100 text-green-700'
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-primary-900 text-white transform transition-transform duration-300 
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 flex flex-col`}>

        {/* Logo */}
        <div className="p-6 border-b border-primary-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
              <Shield className="text-primary-900" size={22} />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-none">SecureBank</h1>
              <p className="text-primary-300 text-xs mt-0.5">Enterprise Banking</p>
            </div>
          </div>
        </div>

        {/* User info */}
        <div className="p-4 border-b border-primary-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary-700 rounded-full flex items-center justify-center font-bold text-sm">
              {user?.fullName?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{user?.fullName}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColors[user?.role] || 'bg-gray-200 text-gray-700'}`}>
                {user?.role}
              </span>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                `sidebar-item text-sm ${isActive ? 'active bg-primary-700' : 'text-primary-100 hover:text-white'}`}
              onClick={() => setSidebarOpen(false)}>
              <Icon size={18} />
              <span>{label}</span>
              <ChevronRight size={14} className="ml-auto opacity-40" />
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-primary-700">
          <button onClick={handleLogout}
            className="sidebar-item w-full text-primary-200 hover:text-white hover:bg-red-600 text-sm">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-4">
          <button className="lg:hidden p-2 rounded-lg hover:bg-gray-100" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <div className="flex-1" />
          {user?.role === 'CUSTOMER' && (
            <button className="relative p-2 rounded-lg hover:bg-gray-100" onClick={() => navigate('/notifications')}>
              <Bell size={20} className="text-gray-600" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          )}
          <div className="text-sm text-gray-600">
            Welcome, <span className="font-semibold text-gray-900">{user?.fullName?.split(' ')[0]}</span>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
