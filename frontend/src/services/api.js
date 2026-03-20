import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  verifyOtp: (data) => api.post('/auth/verify-otp', data),
  verifyRegisterOtp: (data) => api.post('/auth/verify-register-otp', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
};

export const accountAPI = {
  getAccounts: () => api.get('/account/my-accounts'),
  getBalance: () => api.get('/account/balance'),
  getStatement: (params) => api.get('/account/statement', { params }),
};

export const transactionAPI = {
  deposit: (data) => api.post('/transaction/deposit', data),
  withdraw: (data) => api.post('/transaction/withdraw', data),
  transfer: (data) => api.post('/transaction/transfer', data),
  getHistory: (params) => api.get('/transaction/history', { params }),
  getById: (id) => api.get(`/transaction/${id}`),
};

export const beneficiaryAPI = {
  add: (data) => api.post('/beneficiary/add', data),
  list: () => api.get('/beneficiary/list'),
  remove: (id) => api.delete(`/beneficiary/${id}`),
};

export const loanAPI = {
  apply: (data) => api.post('/loan/apply', data),
  getMyLoans: () => api.get('/loan/my-loans'),
  calculateEmi: (params) => api.get('/loan/calculate-emi', { params }),
  getLoanById: (id) => api.get(`/loan/${id}`),
};

export const userAPI = {
  getProfile: () => api.get('/user/profile'),
  getNotifications: () => api.get('/user/notifications'),
  markNotificationsRead: () => api.post('/user/notifications/read'),
  getUnreadCount: () => api.get('/user/notifications/count'),
  updateProfile: (data) => api.put('/user/profile', data),
  changePassword: (data) => api.put('/user/change-password', data),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getAllUsers: () => api.get('/admin/users'),
  approveAccount: (id) => api.post(`/admin/approve-account/${id}`),
  toggleBlock: (userId) => api.post(`/admin/toggle-block/${userId}`),
  verifyKyc: (userId) => api.post(`/admin/verify-kyc/${userId}`),
  getPendingAccounts: () => api.get('/admin/pending-accounts'),
  getFlaggedTransactions: () => api.get('/admin/flagged-transactions'),
  getRecentTransactions: () => api.get('/admin/recent-transactions'),
  getAllLoans: () => api.get('/admin/loans'),
  getAuditLogs: () => api.get('/admin/audit-logs'),
};

export const managerAPI = {
  getPendingLoans: () => api.get('/manager/pending-loans'),
  approveLoan: (id) => api.post(`/manager/approve-loan/${id}`),
  rejectLoan: (id) => api.post(`/manager/reject-loan/${id}`),
  getDashboard: () => api.get('/manager/dashboard'),
  getRecentTransactions: () => api.get('/manager/transactions'),
};

export default api;
