import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, verifyRegisterOtp, clearError, clearRegisterOtp } from '../store/authSlice';
import toast from 'react-hot-toast';
import { Shield, Eye, EyeOff, CheckCircle } from 'lucide-react';

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, registerOtpRequired, registerPendingEmail } = useSelector(s => s.auth);
  const [otp, setOtp] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '', password: '',
    address: '', panNumber: '', accountType: 'SAVINGS'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());
    const res = await dispatch(registerUser(form));
    if (res.payload?.email || res.payload?.otpRequired) {
      setOtpSent(true);
      toast.success('OTP sent to your email! Please verify.');
    } else if (registerUser.fulfilled.match(res)) {
      toast.success('Registration successful! Please login.');
      navigate('/login');
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    dispatch(clearError());
    const res = await dispatch(verifyRegisterOtp({ email: registerPendingEmail || form.email, otp }));
    if (verifyRegisterOtp.fulfilled.match(res)) {
      toast.success('Email verified! Please login to continue.');
      dispatch(clearRegisterOtp());
      navigate('/login');
    }
  };

  const handleResendOtp = async () => {
    const res = await dispatch(registerUser(form));
    if (res.payload?.email) toast.success('OTP resent!');
  };

  // OTP Verification Screen
  if (registerOtpRequired || otpSent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-900 to-primary-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-2xl mb-4">
              <CheckCircle className="text-green-600" size={32} />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Verify Your Email</h1>
            <p className="text-gray-500 mt-2 text-sm">
              We've sent a 6-digit OTP to<br />
              <strong className="text-gray-800">{registerPendingEmail || form.email}</strong>
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 text-center">Enter OTP</label>
              <input
                type="text"
                className="input-field text-center text-3xl tracking-[0.5em] font-bold"
                placeholder="••••••"
                maxLength={6}
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                required
                autoFocus
              />
              <p className="text-xs text-gray-400 text-center mt-2">OTP expires in 10 minutes</p>
            </div>

            <button type="submit" disabled={loading || otp.length < 6} className="btn-primary w-full disabled:opacity-60">
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </button>
          </form>

          <div className="mt-4 text-center text-sm text-gray-500">
            Didn't receive OTP?{' '}
            <button onClick={handleResendOtp} className="text-primary-800 font-medium hover:underline">
              Resend OTP
            </button>
          </div>

          <div className="mt-2 text-center text-sm">
            <button
              onClick={() => { dispatch(clearRegisterOtp()); setOtpSent(false); }}
              className="text-gray-400 hover:text-gray-600"
            >
              ← Back to Registration
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Registration Form
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 to-primary-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-900 rounded-xl mb-3">
            <Shield className="text-white" size={24} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Open Account</h1>
          <p className="text-gray-500 text-sm mt-1">Join SecureBank today</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
              <input type="text" className="input-field" placeholder="John Doe" required
                value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
              <input type="email" className="input-field" placeholder="john@email.com" required
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
              <input type="tel" className="input-field" placeholder="9876543210" required maxLength={10}
                value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </div>
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} className="input-field pr-10" placeholder="Min 8 chars" required minLength={8}
                  value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
                <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  onClick={() => setShowPwd(!showPwd)}>
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Account Type</label>
              <select className="input-field" value={form.accountType}
                onChange={e => setForm({...form, accountType: e.target.value})}>
                <option value="SAVINGS">Savings Account</option>
                <option value="CURRENT">Current Account</option>
                <option value="FIXED_DEPOSIT">Fixed Deposit</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">PAN Number</label>
              <input type="text" className="input-field" placeholder="ABCDE1234F" maxLength={10}
                value={form.panNumber} onChange={e => setForm({...form, panNumber: e.target.value.toUpperCase()})} />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <textarea className="input-field" rows={2} placeholder="Your complete address"
                value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
            {loading ? 'Sending OTP...' : 'Continue →'}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-800 font-medium hover:underline">Sign In</Link>
        </div>
      </div>
    </div>
  );
}
