import axios from 'axios';

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to include the auth token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export const authApi = {
    register: (data: Record<string, unknown>) => api.post('/auth/register', data),
    login: (data: Record<string, unknown>) => api.post('/auth/login', data),
    me: () => api.get('/auth/me'),
    updateAlertPreferences: (data: { alertPreferences: Record<string, unknown> }) => api.put('/auth/alert-preferences', data),
};

export const asteroidApi = {
    getUpcoming: (days = 7) => api.get(`/asteroids/upcoming?days=${days}`),
    search: (query: string) => api.get(`/asteroids/search?q=${query}`),
    getDetails: (id: string) => api.get(`/asteroids/${id}`),
};

export const watchApi = {
    getList: () => api.get('/watch'),
    add: (data: { asteroidId: string; notes?: string }) => api.post('/watch', data),
    remove: (id: string) => api.delete(`/watch/${id}`),
};

export const alertApi = {
    getAlerts: () => api.get('/alerts'),
};

export default api;
