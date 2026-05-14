import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  verifyToken: () => api.post('/auth/verify-token'),
};

export const certificateAPI = {
  upload: (formData) => {
    return api.post('/certificate/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  list: () => api.get('/certificate/list'),
  getById: (id) => api.get(`/certificate/${id}`),
};

export const verifyAPI = {
  verify: (certificateHash) => api.post('/verify/verify', { certificateHash }),
  getByHash: (hash) => api.get(`/verify/hash/${hash}`),
  verifyFile: (formData) => {
    return api.post('/verify/verify-file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

export default api;
