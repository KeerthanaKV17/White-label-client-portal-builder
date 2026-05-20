import api from './api'

export const chatService = {
  getMessages: (projectId, params) => api.get(`/projects/${projectId}/messages`, { params }).then(r => r.data),
  sendMessage: (projectId, data) => api.post(`/projects/${projectId}/messages`, data).then(r => r.data),
  markRead: (projectId) => api.post(`/projects/${projectId}/messages/read`).then(r => r.data),
}
