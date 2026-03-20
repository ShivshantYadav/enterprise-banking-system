import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store } from './store/store';
import Layout from './components/common/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/customer/Dashboard';
import Transfer from './pages/customer/Transfer';
import Transactions from './pages/customer/Transactions';
import Beneficiaries from './pages/customer/Beneficiaries';
import Loans from './pages/customer/Loans';
import AccountPage from './pages/customer/AccountPage';
import Profile from './pages/customer/Profile';
import Notifications from './pages/customer/Notifications';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManagerDashboard from './pages/manager/ManagerDashboard';

function ProtectedRoute({ children, roles }) {
  const { user, token } = useSelector(s => s.auth);
  if (!token) return <Navigate to="/login" />;
  if (roles && !roles.includes(user?.role)) {
    // Redirect to correct dashboard based on role
    const home = user?.role === 'ADMIN' ? '/admin/dashboard' :
                 user?.role === 'MANAGER' ? '/manager/dashboard' : '/dashboard';
    return <Navigate to={home} />;
  }
  return <Layout>{children}</Layout>;
}

function AppRoutes() {
  const { token, user } = useSelector(s => s.auth);
  const home = token ? (user?.role === 'ADMIN' ? '/admin/dashboard' :
                        user?.role === 'MANAGER' ? '/manager/dashboard' : '/dashboard') : '/login';

  return (
    <Routes>
      {/* Auth */}
      <Route path="/login" element={token ? <Navigate to={home} /> : <Login />} />
      <Route path="/register" element={token ? <Navigate to={home} /> : <Register />} />

      {/* Customer Routes */}
      <Route path="/dashboard" element={<ProtectedRoute roles={['CUSTOMER']}><Dashboard /></ProtectedRoute>} />
      <Route path="/account" element={<ProtectedRoute roles={['CUSTOMER']}><AccountPage /></ProtectedRoute>} />
      <Route path="/transfer" element={<ProtectedRoute roles={['CUSTOMER']}><Transfer /></ProtectedRoute>} />
      <Route path="/transactions" element={<ProtectedRoute roles={['CUSTOMER']}><Transactions /></ProtectedRoute>} />
      <Route path="/beneficiaries" element={<ProtectedRoute roles={['CUSTOMER']}><Beneficiaries /></ProtectedRoute>} />
      <Route path="/loans" element={<ProtectedRoute roles={['CUSTOMER']}><Loans /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute roles={['CUSTOMER']}><Profile /></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute roles={['CUSTOMER']}><Notifications /></ProtectedRoute>} />

      {/* Admin Routes */}
      <Route path="/admin/dashboard" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/accounts" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/transactions" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/loans" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />

      {/* Manager Routes */}
      <Route path="/manager/dashboard" element={<ProtectedRoute roles={['ADMIN', 'MANAGER']}><ManagerDashboard /></ProtectedRoute>} />
      <Route path="/manager/loans" element={<ProtectedRoute roles={['ADMIN', 'MANAGER']}><ManagerDashboard /></ProtectedRoute>} />
      <Route path="/manager/transactions" element={<ProtectedRoute roles={['ADMIN', 'MANAGER']}><ManagerDashboard /></ProtectedRoute>} />

      {/* Catch-all */}
      <Route path="/" element={<Navigate to={home} />} />
      <Route path="*" element={<Navigate to={home} />} />
    </Routes>
  );
}

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <AppRoutes />
      </BrowserRouter>
    </Provider>
  );
}

export default App;
