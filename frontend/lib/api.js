import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({ baseURL: API_URL });

// Attach JWT token to every request if present
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  signup: (data) => api.post('/api/auth/signup', data),
  login: (data) => api.post('/api/auth/login', data),
  me: () => api.get('/api/auth/me'),
  upgrade: () => api.put('/api/auth/upgrade'),
};

// ── Agents ────────────────────────────────────────────────────────────────────
export const agentsAPI = {
  getAll: (params) => api.get('/api/agents', { params }),
  getOne: (id) => api.get(`/api/agents/${id}`),
  create: (data) => api.post('/api/agents', data),
  update: (id, data) => api.put(`/api/agents/${id}`, data),
  delete: (id) => api.delete(`/api/agents/${id}`),
  myAgents: () => api.get('/api/agents/developer/my-agents'),
  recommend: (params) => api.get('/api/agents/recommend', { params }),
};

// ── Chat ──────────────────────────────────────────────────────────────────────
export const chatAPI = {
  send: (agentId, data) => api.post(`/api/chat/${agentId}`, data),
  history: (agentId, sessionId) => api.get(`/api/chat/history/${agentId}`, { params: { sessionId } }),
};

// ── Reviews ───────────────────────────────────────────────────────────────────
export const reviewsAPI = {
  get: (agentId) => api.get(`/api/reviews/${agentId}`),
  post: (agentId, data) => api.post(`/api/reviews/${agentId}`, data),
};

export default api;
