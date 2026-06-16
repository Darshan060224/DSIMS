import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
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

// Response interceptor: auto-logout on 401 (expired/invalid token)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

export const authService = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    const payload = response.data.data || response.data;
    if (payload.token) {
      localStorage.setItem('token', payload.token);
      localStorage.setItem('user', JSON.stringify(payload.user));
    }
    return payload;
  },
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    const payload = response.data.data || response.data;
    if (payload.token) {
      localStorage.setItem('token', payload.token);
      localStorage.setItem('user', JSON.stringify(payload.user));
    }
    return payload;
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
};

export const incidentService = {
  getIncidents: async (params) => {
    const response = await api.get('/incidents', { params });
    return response.data;
  },
  getMetrics: async () => {
    const response = await api.get('/incidents/metrics');
    return response.data;
  },
  getIncidentById: async (id) => {
    const response = await api.get(`/incidents/${id}`);
    return response.data;
  },
  createIncident: async (data) => {
    const response = await api.post('/incidents', data);
    return response.data;
  },
  updateStatus: async (id, status) => {
    const response = await api.patch(`/incidents/${id}/status`, { status });
    return response.data;
  },
  deleteIncident: async (id) => {
    const response = await api.delete(`/incidents/${id}`);
    return response.data;
  },
  addComment: async (id, content) => {
    const response = await api.post(`/incidents/${id}/comments`, { content });
    return response.data;
  }
};

export const auditService = {
  getLogs: async (params) => {
    const response = await api.get('/audit', { params });
    return response.data;
  }
};
