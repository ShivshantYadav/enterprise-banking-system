import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authAPI } from '../services/api';

export const loginUser = createAsyncThunk('auth/login', async (data, { rejectWithValue }) => {
  try {
    const res = await authAPI.login(data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Login failed');
  }
});

export const registerUser = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const res = await authAPI.register(data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Registration failed');
  }
});

export const verifyOtp = createAsyncThunk('auth/verifyOtp', async (data, { rejectWithValue }) => {
  try {
    const res = await authAPI.verifyOtp(data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'OTP verification failed');
  }
});

export const verifyRegisterOtp = createAsyncThunk('auth/verifyRegisterOtp', async (data, { rejectWithValue }) => {
  try {
    const res = await authAPI.verifyRegisterOtp(data);
    return res.data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'OTP verification failed');
  }
});

const savedUser = localStorage.getItem('user');
const initialState = {
  user: savedUser ? JSON.parse(savedUser) : null,
  token: localStorage.getItem('token'),
  loading: false,
  error: null,
  otpRequired: false,
  pendingEmail: null,
  registerOtpRequired: false,
  registerPendingEmail: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null; state.token = null;
      state.otpRequired = false; state.registerOtpRequired = false;
      localStorage.clear();
    },
    clearError: (state) => { state.error = null; },
    clearRegisterOtp: (state) => { state.registerOtpRequired = false; state.registerPendingEmail = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(loginUser.fulfilled, (s, a) => {
        s.loading = false;
        if (a.payload?.otpRequired) { s.otpRequired = true; s.pendingEmail = a.payload.email; }
      })
      .addCase(loginUser.rejected, (s, a) => { s.loading = false; s.error = a.payload; })

      .addCase(registerUser.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(registerUser.fulfilled, (s, a) => {
        s.loading = false;
        if (a.payload?.otpRequired || a.payload?.email) {
          s.registerOtpRequired = true;
          s.registerPendingEmail = a.payload.email;
        }
      })
      .addCase(registerUser.rejected, (s, a) => { s.loading = false; s.error = a.payload; })

      .addCase(verifyOtp.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(verifyOtp.fulfilled, (s, a) => {
        s.loading = false; s.otpRequired = false;
        s.user = { email: a.payload.email, fullName: a.payload.fullName, role: a.payload.role };
        s.token = a.payload.token;
        localStorage.setItem('token', a.payload.token);
        localStorage.setItem('user', JSON.stringify(s.user));
        if (a.payload.refreshToken) localStorage.setItem('refreshToken', a.payload.refreshToken);
      })
      .addCase(verifyOtp.rejected, (s, a) => { s.loading = false; s.error = a.payload; })

      .addCase(verifyRegisterOtp.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(verifyRegisterOtp.fulfilled, (s) => {
        s.loading = false; s.registerOtpRequired = false; s.registerPendingEmail = null;
      })
      .addCase(verifyRegisterOtp.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
  },
});

export const { logout, clearError, clearRegisterOtp } = authSlice.actions;
export default authSlice.reducer;
