import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  register:       (data) => api.post('/auth/register', data),
  login:          (data) => api.post('/auth/login', data),
  logout:         ()     => api.post('/auth/logout'),
  me:             ()     => api.get('/auth/me'),
  updateLocation: (data) => api.patch('/auth/location', data),
}

export const casesAPI = {
  create:       (formData) => api.post('/cases', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAll:       (params)   => api.get('/cases', { params }),
  getById:      (id)       => api.get(`/cases/${id}`),
  updateStatus: (id, status) => api.put(`/cases/${id}/status`, { status }),
}

export const volunteerAPI = {
  accept: (caseId) => api.post(`/volunteer/accept/${caseId}`),
  reject: (caseId) => api.post(`/volunteer/reject/${caseId}`),
}

export const hospitalsAPI = {
  getNearest: (lat, lng) => api.get('/hospitals/nearest', { params: { lat, lng } }),
  getAll:     ()         => api.get('/hospitals'),
  create:     (data)     => api.post('/hospitals', data),
}

export const donationsAPI = {
  create:  (formData) => api.post('/donations', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAll:  (params)   => api.get('/admin/donations', { params }),
  verify:  (id, data) => api.put(`/admin/donations/${id}`, data),
}

export const adminAPI = {
  getStats:   ()       => api.get('/admin/stats'),
  getUsers:   (params) => api.get('/admin/users', { params }),
  toggleUser: (id)     => api.patch(`/admin/users/${id}/toggle`),
  getCases:   (params) => api.get('/cases', { params }),
}

export const notificationsAPI = {
  getAll:      () => api.get('/notifications'),
  markRead:    (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
}

export default api
