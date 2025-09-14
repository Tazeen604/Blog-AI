// src/api/api.jsx
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api', // your backend root (no /api prefix)
  headers: {
    Accept: 'application/json',
  },
});

// attach token if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, (err) => Promise.reject(err));

api.interceptors.response.use((r) => r, (err) => {
  console.error('API Error:', err.response?.status, err.response?.data || err.message);
  return Promise.reject(err);
});

export default api;
