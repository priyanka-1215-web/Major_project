import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to add JWT token to requests if present in localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// --- Auth Endpoints ---
export const authService = {
  registerStudent: async (data) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
  loginStudent: async (data) => {
    const response = await api.post('/auth/login', data);
    return response.data;
  },
  loginAdmin: async (data) => {
    const response = await api.post('/auth/admin/login', data);
    return response.data;
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
};

// --- Student Profile Endpoints ---
export const profileService = {
  getProfile: async () => {
    const response = await api.get('/profile');
    return response.data;
  },
  updateProfile: async (data) => {
    const response = await api.put('/profile', data);
    return response.data;
  }
};

// --- Complaint Endpoints ---
export const complaintService = {
  createComplaint: async (formData) => {
    const response = await api.post('/complaints', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },
  getComplaints: async (params = {}) => {
    const response = await api.get('/complaints', { params });
    return response.data;
  },
  getComplaintById: async (id) => {
    const response = await api.get(`/complaints/${id}`);
    return response.data;
  },
  updateComplaint: async (id, data) => {
    const response = await api.put(`/complaints/${id}`, data);
    return response.data;
  },
  deleteComplaint: async (id) => {
    const response = await api.delete(`/complaints/${id}`);
    return response.data;
  },
  voteComplaint: async (id) => {
    const response = await api.post(`/complaints/${id}/vote`);
    return response.data;
  },
  removeVote: async (id) => {
    const response = await api.delete(`/complaints/${id}/vote`);
    return response.data;
  }
};

// --- Admin Endpoints ---
export const adminService = {
  getDashboardData: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },
  updateStatus: async (id, status, remarks) => {
    const response = await api.put(`/admin/complaints/${id}/status`, { status, remarks });
    return response.data;
  },
  updatePriority: async (id, priority) => {
    const response = await api.put(`/admin/complaints/${id}/priority`, { priority });
    return response.data;
  },
  deleteComplaint: async (id) => {
    const response = await api.delete(`/admin/complaints/${id}`);
    return response.data;
  }
};

export default api;
