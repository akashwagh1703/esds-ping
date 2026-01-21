import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const customError = {
      message: error.response?.data?.message || error.message || 'Something went wrong',
      status: error.response?.status,
      data: error.response?.data,
    }

    if (error.response?.status === 401) {
      localStorage.removeItem('authToken')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }

    if (error.response?.status === 403) {
      customError.message = 'You do not have permission to perform this action'
    }

    if (error.response?.status >= 500) {
      customError.message = 'Server error. Please try again later.'
    }

    return Promise.reject(customError)
  }
)

// Authentication API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  getMe: () => api.get('/auth/me'),
  refreshToken: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
}

// Contacts API
export const contactsAPI = {
  getAll: (params) => api.get('/contacts', { params }),
  getById: (id) => api.get(`/contacts/${id}`),
  create: (data) => api.post('/contacts', data),
  update: (id, data) => api.put(`/contacts/${id}`, data),
  delete: (id) => api.delete(`/contacts/${id}`),
  importFromExcel: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/contacts/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  export: () => api.get('/contacts/export', { responseType: 'blob' }),
  bulkTag: (contactIds, tags) => api.post('/contacts/bulk-tag', { contactIds, tags }),
}

// Templates API
export const templatesAPI = {
  getAll: (params) => api.get('/templates', { params }),
  getById: (id) => api.get(`/templates/${id}`),
  create: (data) => {
    if (data instanceof FormData) {
      return api.post('/templates', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
    }
    return api.post('/templates', data)
  },
  update: (id, data) => api.put(`/templates/${id}`, data),
  delete: (id) => api.delete(`/templates/${id}`),
  syncWithMeta: (id) => api.post(`/templates/${id}/sync-meta`),
  syncFromWhatsApp: () => api.post('/templates/sync-from-whatsapp'),
  checkStatus: (id) => api.post(`/templates/${id}/check-status`),
  preview: (data) => api.post('/templates/preview', data),
}

// Campaigns API
export const campaignsAPI = {
  getAll: (params) => api.get('/campaigns', { params }),
  getById: (id) => api.get(`/campaigns/${id}`),
  create: (data) => api.post('/campaigns', data),
  update: (id, data) => api.put(`/campaigns/${id}`, data),
  delete: (id) => api.delete(`/campaigns/${id}`),
  start: (id) => api.post(`/campaigns/${id}/start`),
  pause: (id) => api.post(`/campaigns/${id}/pause`),
  execute: (id) => api.post(`/campaigns/${id}/execute`),
  getStats: (id) => api.get(`/campaigns/${id}/stats`),
}

// Messages API
export const messagesAPI = {
  getAll: (params) => api.get('/messages', { params }),
  getById: (id) => api.get(`/messages/${id}`),
  send: (data) => api.post('/messages/send', data),
  bulkSend: (data) => api.post('/messages/bulk-send', data),
  getStatus: (id) => api.get(`/messages/${id}/status`),
  resend: (id) => api.post(`/messages/resend/${id}`),
}

// Interactive Templates API
export const interactiveAPI = {
  sendButton: (data) => api.post('/interactive/send-button', data),
  sendList: (data) => api.post('/interactive/send-list', data),
  getResponses: (params) => api.get('/interactive/responses', { params }),
}

// Users API
export const usersAPI = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  updateRole: (id, role) => api.put(`/users/${id}/role`, { role }),
}

// Reports API
export const reportsAPI = {
  getDashboard: (params) => api.get('/reports/dashboard', { params }),
  getMessages: (params) => api.get('/reports/messages', { params }),
  getCampaigns: (params) => api.get('/reports/campaigns', { params }),
  getTemplates: (params) => api.get('/reports/templates', { params }),
  export: (data) => api.post('/reports/export', data, { responseType: 'blob' }),
}

// AI API
export const aiAPI = {
  generateTemplate: (data) => api.post('/ai/generate-template', data),
  checkCompliance: (data) => api.post('/ai/check-compliance', data),
  mapExcel: (data) => api.post('/ai/map-excel', data),
  chat: (data) => api.post('/ai/chat', data),
  executeAction: (data) => api.post('/ai/execute-action', data),
}

// Media API
export const mediaAPI = {
  upload: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/media/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },
  get: (id) => api.get(`/media/${id}`),
  delete: (id) => api.delete(`/media/${id}`),
}

// Settings API
export const settingsAPI = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
  getWhatsApp: () => api.get('/settings/whatsapp'),
  updateWhatsApp: (data) => api.put('/settings/whatsapp', data),
}

// Webhooks API
export const webhooksAPI = {
  getLogs: (params) => api.get('/webhooks/logs', { params }),
}

// Inbox API
export const inboxAPI = {
  getConversations: (params) => api.get('/inbox/conversations', { params }),
  getMessages: (conversationId) => api.get(`/inbox/conversations/${conversationId}/messages`),
  sendMessage: (conversationId, data) => api.post(`/inbox/conversations/${conversationId}/messages`, data),
  markAsRead: (conversationId) => api.put(`/inbox/conversations/${conversationId}/read`),
  archiveConversation: (conversationId) => api.put(`/inbox/conversations/${conversationId}/archive`),
}

// Notifications API
export const notificationsAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/mark-all-read'),
  delete: (id) => api.delete(`/notifications/${id}`),
}

// Approvals API
export const approvalsAPI = {
  getAll: (params) => api.get('/approvals', { params }),
  getById: (id) => api.get(`/approvals/${id}`),
  getStats: () => api.get('/approvals/stats'),
  approve: (id, data) => api.post(`/approvals/${id}/approve`, data),
  reject: (id, data) => api.post(`/approvals/${id}/reject`, data),
}

// Contact Groups API
export const contactGroupsAPI = {
  getAll: () => api.get('/contact-groups'),
  create: (data) => api.post('/contact-groups', data),
  addContacts: (groupId, contactIds) => api.post(`/contact-groups/${groupId}/contacts`, { contactIds }),
  getContacts: (groupId) => api.get(`/contact-groups/${groupId}/contacts`),
  delete: (groupId) => api.delete(`/contact-groups/${groupId}`),
}

export default api
