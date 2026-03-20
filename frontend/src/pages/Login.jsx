import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser, verifyOtp, clearError } from '../store/authSlice';
import toast from 'react-hot-toast';
import { Shield, Eye, EyeOff, FlaskConical } from 'lucide-react';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, otpRequired, pendingEmail } = useSelector(s => s.auth);
  const [form, setForm] = useState({ email: '', password: '' });
  const [otp, setOtp] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [devOtp, setDevOtp] = useState(null); // OTP shown on screen for test accounts

  const handleLogin = async (e) => {
    e.preventDefault();
    dispatch(clearError());
    setDevOtp(null);
    const res = await dispatch(loginUser(form));
    if (loginUser.fulfilled.match(res) && res.payload?.otpRequired) {
      if (res.payload?.devOtp) {
        // Test account — OTP returned directly
        setDevOtp(res.payload.devOtp);
        setOtp(res.payload.devOtp); // auto-fill for convenience
        toast.success('Test mode: OTP shown on screen!');
      } else {
        toast.success('OTP sent to your email!');
      }
    }
  };

  const handleOtp = async (e) => {
    e.preventDefault();
    dispatch(clearError());
    const res = await dispatch(verifyOtp({ email: pendingEmail, otp }));
    if (verifyOtp.fulfilled.match(res)) {
      toast.success('Login successful!');
      const role = res.payload.role;
      if (role === 'ADMIN') navigate('/admin/dashboard');
      else if (role === 'MANAGER') navigate('/manager/dashboard');
      else navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 to-primary-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-900 rounded-2xl mb-4">
            <Shield className="text-white" size={32} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">SecureBank</h1>
          <p className="text-gray-500 mt-1">Enterprise Banking Platform</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4 text-sm">
            {error}
          </div>
        )}

        {!otpRequired ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
              <input type="email" className="input-field" placeholder="Enter your email"
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} className="input-field pr-10"
                  placeholder="Enter your password"
                  value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  onClick={() => setShowPwd(!showPwd)}>
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="btn-primary w-full disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtp} className="space-y-4">
            <div className="text-center mb-4">
              <div className="text-4xl mb-2">{devOtp ? '🧪' : '📧'}</div>
              {devOtp ? (
                <p className="text-gray-600 text-sm">
                  Test account detected — OTP shown below
                </p>
              ) : (
                <p className="text-gray-600 text-sm">OTP sent to <strong>{pendingEmail}</strong></p>
              )}
              <p className="text-gray-400 text-xs mt-1">OTP expires in 5 minutes</p>
            </div>

            {/* Test mode OTP display box */}
            {devOtp && (
              <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <FlaskConical size={14} className="text-amber-600" />
                  <span className="text-xs font-semibold text-amber-700 uppercase tracking-wide">
                    Test Mode — OTP
                  </span>
                </div>
                <p className="text-2xl font-bold tracking-widest text-amber-800">{devOtp}</p>
                <p className="text-xs text-amber-600 mt-1">
                  This appears because {pendingEmail} is a test account with no real email inbox.
                </p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1 text-center">Enter OTP</label>
              <input
                type="text"
                className="input-field text-center text-2xl tracking-widest font-bold"
                placeholder="••••••"
                maxLength={6}
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                required
                autoFocus
              />
            </div>
            <button type="submit" disabled={loading || otp.length < 6} className="btn-primary w-full disabled:opacity-60">
              {loading ? 'Verifying...' : 'Verify OTP'}
            </button>
            <button type="button" onClick={() => { dispatch(clearError()); setDevOtp(null); setOtp(''); }}
              className="w-full text-sm text-gray-400 hover:text-gray-600 text-center">
              ← Back to login
            </button>
          </form>
        )}

        <div className="mt-6 text-center text-sm text-gray-500">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-800 font-medium hover:underline">Register here</Link>
        </div>

        {/* Demo credentials */}
        <div className="mt-4 p-3 bg-gray-50 rounded-lg text-xs text-gray-500">
          <p className="font-semibold mb-1">🧪 Test Credentials (OTP shown on screen):</p>
          <p>Admin: admin@bank.com / Admin@123</p>
          <p>Manager: manager@bank.com / Manager@123</p>
          <p>Customer: customer@bank.com / Customer@123</p>
        </div>
      </div>
    </div>
  );
}

