import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth APIs
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);
export const changePassword = (data) => api.put('/auth/update-password', data);

// Admin APIs
export const getAdminStats = () => api.get('/admin/dashboard');
export const addNewUser = (data) => api.post('/admin/users', data);
export const addNewStore = (data) => api.post('/admin/stores', data);
export const getAllStoresAdmin = (params) => api.get('/admin/stores', { params });
export const getAllUsersAdmin = (params) => api.get('/admin/users', { params });
export const getUserDetailsById = (id) => api.get(`/admin/users/${id}`);

// Store APIs (for normal users)
export const getAllStores = (params) => api.get('/stores', { params });
export const submitStoreRating = (data) => api.post('/stores/rating', data);

// Owner APIs
export const getOwnerDashboard = () => api.get('/owner/dashboard');

export default api;