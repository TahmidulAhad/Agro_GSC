import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('agro_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/me'),
}

export const cropAPI = {
  getAll: () => api.get('/crops'),
  getDiseases: () => api.get('/diseases'),
}

export const diseaseAPI = {
  getAll: () => api.get('/diseases'),
}

export const detectAPI = {
  detect: (formData) => api.post('/detect', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  history: () => api.get('/history'),
  expertQueue: () => api.get('/expert/queue'),
  expertHistory: () => api.get('/expert/history'),
  accept: (id) => api.post(`/requests/${id}/accept`),
  resolve: (id, data) => api.put(`/requests/${id}/resolve`, data),
  escalate: (id) => api.post(`/requests/${id}/escalate`),
}

export const requestAPI = {
  getUserRequests: () => api.get('/history'),
  getExpertRequests: () => api.get('/expert/queue'),
}

export const marketAPI = {
  getPrices: (params) => api.get('/market/prices', { params }),
}

export const getWsUrl = (requestId) => {
  const token = localStorage.getItem('agro_token')
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${protocol}//${window.location.host}/ws/chat/${requestId}?token=${token}`
}

export default api
