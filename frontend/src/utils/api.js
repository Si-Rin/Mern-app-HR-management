import axios from 'axios';

export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3100').replace(/\/$/, '');
export const fileUrl = (filename) => `${API_URL}/uploads/${filename}`;

export const getToken = () => localStorage.getItem('token');
export const setToken = (token) => localStorage.setItem('token', token);
export const clearToken = () => localStorage.removeItem('token');

const api = axios.create({ baseURL: `${API_URL}/api` });

api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// An expired or invalid session logs the user out everywhere.
api.interceptors.response.use(undefined, (error) => {
    if (error.response?.status === 401 && error.config.url !== '/auth/login') {
        clearToken();
        window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(error);
});

export default api;
